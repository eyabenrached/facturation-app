import io
from datetime import date, timedelta

from fastapi import APIRouter, Depends, HTTPException, Response
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from sqlalchemy import func
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..deps import exiger_admin, exiger_utilisateur_connecte

router = APIRouter(prefix="/chauffeurs", tags=["Chauffeurs"])


def desactiver_chauffeurs_expires(db: Session) -> None:
    """Désactive (sans jamais les supprimer) tous les chauffeurs dont la date
    de fin de contrat est dépassée. Un chauffeur inactif n'apparaît plus dans
    les listes de sélection pour de nouveaux mouvements/dépenses, mais reste
    en base avec tout son historique : les mouvements passés qui lui sont
    liés continuent d'afficher son nom normalement.

    Appelée au démarrage de l'application et à chaque consultation de la
    liste des chauffeurs, pour rester à jour même sans redémarrage quotidien.
    """
    (
        db.query(models.Chauffeur)
        .filter(models.Chauffeur.actif.is_(True))
        .filter(models.Chauffeur.date_fin_contrat.isnot(None))
        .filter(models.Chauffeur.date_fin_contrat < date.today())
        .update({"actif": False}, synchronize_session=False)
    )
    db.commit()


@router.get("/", response_model=list[schemas.ChauffeurOut], dependencies=[Depends(exiger_utilisateur_connecte)])
def liste_chauffeurs(
    recherche: str | None = None,
    inclure_inactifs: bool = False,
    db: Session = Depends(get_db),
):
    desactiver_chauffeurs_expires(db)
    q = db.query(models.Chauffeur)
    if not inclure_inactifs:
        q = q.filter(models.Chauffeur.actif.is_(True))
    if recherche:
        like = f"%{recherche}%"
        q = q.filter(
            (models.Chauffeur.nom.ilike(like))
            | (models.Chauffeur.prenom.ilike(like))
            | (models.Chauffeur.cin.ilike(like))
        )
    return q.order_by(models.Chauffeur.nom).all()


@router.get("/planning", dependencies=[Depends(exiger_utilisateur_connecte)])
def planning_chauffeurs(du: date, au: date, db: Session = Depends(get_db)):
    """Nombre de navettes et de locations par chauffeur et par jour, entre du et au inclus."""
    if au < du:
        raise HTTPException(400, "La date de fin doit être après la date de début.")
    if (au - du).days > 61:
        raise HTTPException(400, "La période est limitée à 62 jours.")

    stats: dict[int, dict[str, dict[str, int]]] = {}
    for cle, modele in (("navettes", models.Mouvement), ("locations", models.MouvementLocation)):
        lignes = (
            db.query(modele.chauffeur_id, modele.date, func.count(modele.id))
            .filter(modele.chauffeur_id.isnot(None), modele.date >= du, modele.date <= au)
            .group_by(modele.chauffeur_id, modele.date)
            .all()
        )
        for chauffeur_id, jour, nb in lignes:
            case = stats.setdefault(chauffeur_id, {}).setdefault(jour.isoformat(), {"navettes": 0, "locations": 0})
            case[cle] = nb

    # Les chauffeurs désactivés depuis restent visibles s'ils ont travaillé sur la période.
    chauffeurs = (
        db.query(models.Chauffeur)
        .filter(models.Chauffeur.id.in_(list(stats)))
        .order_by(models.Chauffeur.nom, models.Chauffeur.prenom)
        .all()
    )
    return {
        "jours": [(du + timedelta(days=i)).isoformat() for i in range((au - du).days + 1)],
        "chauffeurs": [{"id": c.id, "nom": c.nom, "prenom": c.prenom, "jours": stats[c.id]} for c in chauffeurs],
    }


@router.get("/planning/pdf", dependencies=[Depends(exiger_utilisateur_connecte)])
def planning_chauffeurs_pdf(du: date, au: date, db: Session = Depends(get_db)):
    """Même planning que /planning, en PDF A4 paysage (14 jours par tableau)."""
    data = planning_chauffeurs(du, au, db)
    styles = getSampleStyleSheet()
    contenu = [
        Paragraph("EURAFR TOURS - Planning des chauffeurs", styles["Title"]),
        Paragraph(f"Du {du:%d/%m/%Y} au {au:%d/%m/%Y} (N = navette, L = location)", styles["Normal"]),
        Spacer(1, 5 * mm),
    ]

    def nb(c):
        return c["navettes"] + c["locations"] if c else 0

    def case(c):
        if not c:
            return "-"
        detail = " ".join(f"{c[k]}{lettre}" for k, lettre in (("navettes", "N"), ("locations", "L")) if c[k])
        return f"{nb(c)}\n{detail}"

    jours, chauffeurs = data["jours"], data["chauffeurs"]
    if not chauffeurs:
        contenu.append(Paragraph("Aucun chauffeur n'a de mouvement sur cette période.", styles["Normal"]))

    for debut in range(0, len(jours) if chauffeurs else 0, 14):
        bloc = jours[debut:debut + 14]
        lignes = [["Chauffeur"] + [f"{j[8:]}/{j[5:7]}" for j in bloc] + ["Total*"]]
        for c in chauffeurs:
            nom = Paragraph(f"{c['nom']} {c['prenom']}".replace("&", "&amp;").replace("<", "&lt;"), styles["BodyText"])
            total = sum(nb(x) for x in c["jours"].values())
            lignes.append([nom] + [case(c["jours"].get(j)) for j in bloc] + [total])
        lignes.append(
            ["Total par jour"]
            + [sum(nb(c["jours"].get(j)) for c in chauffeurs) for j in bloc]
            + [sum(nb(x) for c in chauffeurs for x in c["jours"].values())]
        )
        table = Table(lignes, colWidths=[48 * mm] + [14.5 * mm] * len(bloc) + [16 * mm], repeatRows=1)
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#173A6A")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("BACKGROUND", (0, -1), (-1, -1), colors.HexColor("#FAF1DA")),
            ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 8),
            ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#CBD3DF")),
            ("ALIGN", (1, 0), (-1, -1), "CENTER"),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ]))
        contenu += [table, Spacer(1, 6 * mm)]

    if chauffeurs:
        contenu.append(Paragraph("* Total sur toute la période.", styles["Normal"]))
    tampon = io.BytesIO()
    SimpleDocTemplate(
        tampon, pagesize=landscape(A4), leftMargin=10 * mm, rightMargin=10 * mm, topMargin=10 * mm, bottomMargin=10 * mm
    ).build(contenu)
    return Response(
        tampon.getvalue(),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="planning-chauffeurs-{du}-{au}.pdf"'},
    )


@router.post("/", response_model=schemas.ChauffeurOut, status_code=201, dependencies=[Depends(exiger_utilisateur_connecte)])
def creer_chauffeur(payload: schemas.ChauffeurCreate, db: Session = Depends(get_db)):
    if db.query(models.Chauffeur).filter(models.Chauffeur.cin == payload.cin).first():
        raise HTTPException(400, "Un chauffeur avec ce CIN existe déjà.")
    obj = models.Chauffeur(**payload.model_dump())
    # Si une date de fin de contrat déjà passée est saisie dès la création,
    # le chauffeur est directement créé inactif.
    obj.actif = not (obj.date_fin_contrat and obj.date_fin_contrat < date.today())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@router.put("/{chauffeur_id}", response_model=schemas.ChauffeurOut, dependencies=[Depends(exiger_admin)])
def modifier_chauffeur(chauffeur_id: int, payload: schemas.ChauffeurCreate, db: Session = Depends(get_db)):
    obj = db.query(models.Chauffeur).get(chauffeur_id)
    if not obj:
        raise HTTPException(404, "Chauffeur introuvable.")
    for k, v in payload.model_dump().items():
        setattr(obj, k, v)
    # Recalcule le statut à chaque modification : permet de "réactiver" un
    # chauffeur en repoussant/supprimant sa date de fin de contrat, ou au
    # contraire de le désactiver immédiatement en saisissant une date passée.
    obj.actif = not (obj.date_fin_contrat and obj.date_fin_contrat < date.today())
    db.commit()
    db.refresh(obj)
    return obj


@router.delete("/{chauffeur_id}", status_code=204, dependencies=[Depends(exiger_admin)])
def supprimer_chauffeur(chauffeur_id: int, db: Session = Depends(get_db)):
    obj = db.query(models.Chauffeur).get(chauffeur_id)
    if not obj:
        raise HTTPException(404, "Chauffeur introuvable.")
    if db.query(models.Mouvement).filter(models.Mouvement.chauffeur_id == chauffeur_id).first():
        raise HTTPException(400, "Ce chauffeur est lié à des mouvements existants : suppression bloquée.")
    db.delete(obj)
    db.commit()