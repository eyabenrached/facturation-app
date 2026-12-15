import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from .database import Base, engine, SessionLocal
from . import models  # noqa: F401 (nécessaire pour enregistrer les tables)
from . import models_compta  # noqa: F401 (tables du module Comptabilité)
from . import compta_service
from .security import hash_password
from .routers import (
    chauffeurs, clients, agences, vehicules, circuits, mouvements, mouvements_location,
    factures, factures_location, auth, utilisateurs, dashboard, depenses, finances, parametres,
    messagerie, hotels, dossiers_hotels, reservations_hotels, comptabilite,
)

app = FastAPI(title="API EURAFR TOURS", version="1.0.0")

origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def creer_admin_par_defaut():
    """Crée un compte administrateur au tout premier démarrage, si aucun utilisateur n'existe."""
    db = SessionLocal()
    try:
        if db.query(models.Utilisateur).count() == 0:
            email = os.getenv("ADMIN_EMAIL", "admin@facturation-transport.com")
            password = os.getenv("ADMIN_PASSWORD", "admin123")
            admin = models.Utilisateur(
                nom="Administrateur",
                email=email,
                mot_de_passe_hash=hash_password(password),
                role=models.RoleUtilisateur.administrateur,
            )
            db.add(admin)
            db.commit()
            print(f"[INFO] Compte administrateur créé : {email} / {password}")
            print("[INFO] Merci de changer ce mot de passe dès que possible.")
    finally:
        db.close()


def migrer_colonnes_manquantes():
    """create_all() ne modifie jamais une table déjà existante : si le
    projet a été mis à jour avec de nouvelles colonnes sur une table
    préexistante (ex : parametres_app), il faut les ajouter nous-mêmes.
    Sans migration Alembic en place, on fait cette petite rustine, sûre
    à rejouer à chaque démarrage (IF NOT EXISTS)."""
    with engine.begin() as conn:
        conn.execute(text(
            "ALTER TABLE parametres_app ADD COLUMN IF NOT EXISTS "
            "duplication_mouvements_active BOOLEAN NOT NULL DEFAULT TRUE"
        ))
        conn.execute(text(
            "ALTER TABLE parametres_app ADD COLUMN IF NOT EXISTS "
            "prix_automatique_actif BOOLEAN NOT NULL DEFAULT TRUE"
        ))
        conn.execute(text(
            "ALTER TABLE chauffeurs ADD COLUMN IF NOT EXISTS "
            "actif BOOLEAN NOT NULL DEFAULT TRUE"
        ))
        conn.execute(text(
            "ALTER TABLE factures ADD COLUMN IF NOT EXISTS "
            "timbre NUMERIC(6,3) NOT NULL DEFAULT 0"
        ))
        # Comptabilité : traçabilité (origine / dossier) et devises.
        for ddl in (
            "ALTER TABLE ecritures_comptables ADD COLUMN IF NOT EXISTS origine VARCHAR(12) NOT NULL DEFAULT 'manuelle'",
            "ALTER TABLE ecritures_comptables ADD COLUMN IF NOT EXISTS dossier VARCHAR(20)",
            "ALTER TABLE ecritures_comptables ADD COLUMN IF NOT EXISTS tiers VARCHAR(150)",
            "ALTER TABLE ecritures_comptables ADD COLUMN IF NOT EXISTS observation VARCHAR(500)",
            "ALTER TABLE ecritures_comptables ADD COLUMN IF NOT EXISTS regularise_id INTEGER",
            "ALTER TABLE lignes_ecritures ADD COLUMN IF NOT EXISTS devise VARCHAR(3) NOT NULL DEFAULT 'TND'",
            "ALTER TABLE lignes_ecritures ADD COLUMN IF NOT EXISTS montant_devise NUMERIC(14,3)",
            "ALTER TABLE lignes_ecritures ADD COLUMN IF NOT EXISTS taux_change NUMERIC(14,6)",
            "CREATE INDEX IF NOT EXISTS ix_ecritures_comptables_origine ON ecritures_comptables(origine)",
            "CREATE INDEX IF NOT EXISTS ix_ecritures_comptables_dossier ON ecritures_comptables(dossier)",
            "CREATE INDEX IF NOT EXISTS ix_ecritures_comptables_regularise_id ON ecritures_comptables(regularise_id)",
        ):
            try:
                conn.execute(text("SAVEPOINT s_compta"))
                conn.execute(text(ddl))
                conn.execute(text("RELEASE SAVEPOINT s_compta"))
            except Exception as exc:  # noqa: BLE001 (table pas encore créée : create_all s'en charge)
                conn.execute(text("ROLLBACK TO SAVEPOINT s_compta"))
                print(f"[WARN] Migration comptabilité ignorée ({exc.__class__.__name__}) : {ddl[:60]}…")
        # Véhicule : nombre de places ; mouvement : véhicule offert gratuitement.
        conn.execute(text("ALTER TABLE vehicules ADD COLUMN IF NOT EXISTS nb_places INTEGER"))
        conn.execute(text("ALTER TABLE mouvements ADD COLUMN IF NOT EXISTS offert BOOLEAN NOT NULL DEFAULT FALSE"))
        # Remplacement de véhicule (type demandé + règle de prix).
        conn.execute(text("ALTER TABLE mouvements ADD COLUMN IF NOT EXISTS remarque VARCHAR(500)"))
        conn.execute(text("ALTER TABLE mouvements ADD COLUMN IF NOT EXISTS type_vehicule_demande type_vehicule"))
        conn.execute(text("ALTER TABLE mouvements ADD COLUMN IF NOT EXISTS mode_prix_remplacement VARCHAR(10)"))
        # Mouvements location : heure d'arrivee.
        try:
            conn.execute(text("SAVEPOINT s_mvt_loc"))
            conn.execute(text("ALTER TABLE mouvements_location ADD COLUMN IF NOT EXISTS heure_arrivee TIME"))
            conn.execute(text("RELEASE SAVEPOINT s_mvt_loc"))
        except Exception as exc:  # noqa: BLE001
            conn.execute(text("ROLLBACK TO SAVEPOINT s_mvt_loc"))
            print(f"[WARN] Migration mouvements_location ignoree ({exc.__class__.__name__})")
        # Dossiers hôtels : agence et circuit en saisie libre (texte).
        conn.execute(text("ALTER TABLE dossiers_hotels ADD COLUMN IF NOT EXISTS agence_nom VARCHAR(150)"))
        conn.execute(text("ALTER TABLE dossiers_hotels ADD COLUMN IF NOT EXISTS circuit_nom VARCHAR(200)"))
        conn.execute(text(
            "UPDATE dossiers_hotels d SET agence_nom = a.nom_agence FROM agences a "
            "WHERE d.agence_id = a.id AND d.agence_nom IS NULL"
        ))
        conn.execute(text(
            "UPDATE dossiers_hotels d SET circuit_nom = c.point_depart || ' - ' || c.point_arrivee "
            "FROM circuits c WHERE d.circuit_id = c.id AND d.circuit_nom IS NULL"
        ))


def initialiser_comptabilite():
    """Plan comptable par défaut (uniquement si la table est vide) + comptes système.
    Ne doit jamais empêcher le démarrage de l'application."""
    try:
        compta_service.initialiser_plan_comptable()
    except Exception as exc:  # noqa: BLE001
        print(f"[WARN] Initialisation du plan comptable impossible : {exc}")


def creer_canal_general():
    """Crée le canal général de la messagerie interne s'il n'existe pas
    encore, et y ajoute tout utilisateur actif qui n'en est pas déjà
    membre (nouveaux comptes créés avant l'ajout de cette fonctionnalité,
    par exemple)."""
    db = SessionLocal()
    try:
        canal = db.query(models.Conversation).filter(models.Conversation.type == "generale").first()
        if not canal:
            canal = models.Conversation(type="generale", nom="Général")
            db.add(canal)
            db.flush()
        ids_existants = {
            m.utilisateur_id
            for m in db.query(models.ConversationMembre)
            .filter(models.ConversationMembre.conversation_id == canal.id)
            .all()
        }
        for u in db.query(models.Utilisateur).all():
            if u.id not in ids_existants:
                db.add(models.ConversationMembre(conversation_id=canal.id, utilisateur_id=u.id))
        db.commit()
    finally:
        db.close()


def desactiver_chauffeurs_expires_au_demarrage():
    """Au cas où l'app est restée éteinte le jour où un contrat a expiré :
    on rattrape la désactivation dès le démarrage, sans attendre qu'un
    utilisateur ouvre la page Chauffeurs."""
    db = SessionLocal()
    try:
        chauffeurs.desactiver_chauffeurs_expires(db)
    finally:
        db.close()


@app.on_event("startup")
def on_startup():
    # Pour démarrer rapidement en développement.
    # En production, préférer les migrations Alembic (voir dossier alembic/).
    Base.metadata.create_all(bind=engine)
    migrer_colonnes_manquantes()
    creer_admin_par_defaut()
    initialiser_comptabilite()
    creer_canal_general()
    desactiver_chauffeurs_expires_au_demarrage()


app.include_router(auth.router)
app.include_router(utilisateurs.router)
app.include_router(chauffeurs.router)
app.include_router(clients.router)
app.include_router(agences.router)
app.include_router(vehicules.router)
app.include_router(circuits.router)
app.include_router(mouvements.router)
app.include_router(mouvements_location.router)
app.include_router(factures.router)
app.include_router(factures_location.router)
app.include_router(dashboard.router)
app.include_router(depenses.router)
app.include_router(finances.router)
app.include_router(parametres.router)
app.include_router(messagerie.router)
app.include_router(hotels.router)
app.include_router(dossiers_hotels.router)
app.include_router(reservations_hotels.router)
app.include_router(comptabilite.router)


@app.get("/")
def root():
    return {"status": "ok", "message": "API EURAFR TOURS"}