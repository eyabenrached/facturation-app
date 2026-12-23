import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { api } from "../../api";
import { Compte, comptaApi, DossierCle, Ecriture, fmtMontant, isoLocal } from "../../comptaApi";
import { nombre } from "./EditeurEcriture";

interface Props {
  dossier: "client" | "fournisseur";
  comptes: Compte[];
  onEnregistre: (e: Ecriture) => void;
}

const COMPTE_TIERS = { client: "411000", fournisseur: "401000" };
// Ordre de la touche Entrée : première ligne, puis compte de la seconde.
const ORDRE = ["date", "piece", "tiers", "libelle", "compte1", "debit", "credit", "reference", "observation", "compte2"] as const;
type Cle = (typeof ORDRE)[number];

/** « 5 » → jour 5 du mois en cours, « 2312 » ou « 23/12/26 » → 23/12/2026. Renvoie null si invalide. */
function lireDate(texte: string): Date | null {
  const t = texte.trim();
  let p = t.split(/[/\-. ]+/);
  if (p.length === 1) p = [t.slice(0, 2), t.slice(2, 4), t.slice(4)];
  const auj = new Date();
  const j = Number(p[0]);
  const m = Number(p[1] || auj.getMonth() + 1);
  let a = Number(p[2] || auj.getFullYear());
  if (a < 100) a += 2000;
  const d = new Date(a, m - 1, j);
  return j > 0 && d.getDate() === j && d.getMonth() === m - 1 ? d : null;
}
const afficherDate = (d: Date) => d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });

export function SaisieRapide({ dossier, comptes, onEnregistre }: Props) {
  const libelleCompte = (c: Compte) => `${c.numero} — ${c.libelle}`;
  const actifs = comptes.filter((c) => c.actif);
  const trouverCompte = (texte: string) => {
    const t = texte.trim().toLowerCase();
    if (!t) return undefined;
    const exact = actifs.find((c) => c.numero === t || libelleCompte(c).toLowerCase() === t);
    if (exact) return exact;
    const proches = actifs.filter((c) => c.numero.startsWith(t) || c.libelle.toLowerCase().startsWith(t));
    return proches.length === 1 ? proches[0] : undefined;
  };

  const vide = (date: string): Record<Cle, string> => ({
    date, piece: "", tiers: "", libelle: "", compte1: COMPTE_TIERS[dossier], debit: "", credit: "",
    reference: "", observation: "", compte2: "",
  });
  const [v, setV] = useState(() => vide(afficherDate(new Date())));
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [seconde, setSeconde] = useState(false);
  const [cible, setCible] = useState<Cle | null>(null);
  const [noms, setNoms] = useState<string[]>([]);
  const champs = useRef<Partial<Record<Cle, HTMLInputElement | null>>>({});

  useEffect(() => { comptaApi.tiers(dossier as DossierCle).then(setNoms).catch(() => undefined); }, [dossier]);

  useEffect(() => {
    if (!cible) return;
    champs.current[cible]?.focus();
    champs.current[cible]?.select();
    setCible(null);
  }, [cible]);

  const montant = nombre(v.debit) || nombre(v.credit);

  function modifier(cle: Cle, valeur: string) {
    setErreur("");
    setV((x) => ({
      ...x,
      [cle]: valeur,
      ...(cle === "debit" && valeur ? { credit: "" } : {}),
      ...(cle === "credit" && valeur ? { debit: "" } : {}),
    }));
  }

  function refuser(cle: Cle, message: string) {
    setErreur(message);
    setCible(cle);
  }

  /** Contrôle la première ligne ; renvoie true si elle est complète. */
  function controler(): boolean {
    const c = trouverCompte(v.compte1);
    if (!lireDate(v.date)) refuser("date", "Date invalide.");
    else if (!v.tiers.trim()) refuser("tiers", `Indiquez le ${dossier}.`);
    else if (!v.libelle.trim()) refuser("libelle", "Le libellé est obligatoire.");
    else if (!c) refuser("compte1", "Compte introuvable.");
    else if (!montant) refuser("debit", "Saisissez un débit ou un crédit.");
    else return true;
    return false;
  }

  async function enregistrer() {
    if (!controler()) return;
    const c1 = trouverCompte(v.compte1)!;
    const c2 = trouverCompte(v.compte2);
    if (!c2 || c2.id === c1.id) return refuser("compte2", "Choisissez un second compte, différent du premier.");
    if (c1.numero !== COMPTE_TIERS[dossier] && c2.numero !== COMPTE_TIERS[dossier])
      return refuser("compte2", `L'un des deux comptes doit être ${COMPTE_TIERS[dossier]}.`);
    const debit = nombre(v.debit) > 0;
    const ligne = (compte_id: number, auDebit: boolean) => ({
      compte_id, compte_auxiliaire: v.tiers.trim(), devise: "TND",
      debit: auDebit ? montant : 0, credit: auDebit ? 0 : montant,
    });
    setEnvoi(true);
    try {
      const e = await api.post<Ecriture>("/comptabilite/ecritures", {
        dossier,
        date: isoLocal(lireDate(v.date)!),
        libelle: v.libelle.trim(),
        numero_piece: v.piece.trim() || null,
        tiers: v.tiers.trim(),
        reference: v.reference.trim() || null,
        observation: v.observation.trim() || null,
        lignes: [ligne(c1.id, debit), ligne(c2.id, !debit)],
      });
      setV(vide(v.date));
      setSeconde(false);
      setCible("date");
      onEnregistre(e);
    } catch (err) {
      setErreur((err as Error).message);
    } finally {
      setEnvoi(false);
    }
  }

  function touche(ev: KeyboardEvent<HTMLInputElement>, cle: Cle) {
    if (ev.key !== "Enter") return;
    ev.preventDefault();
    if (envoi) return;
    let i = ORDRE.indexOf(cle);
    if (ev.shiftKey) {
      if (i > 0) setCible(ORDRE[i - 1]);
      return;
    }
    if (cle === "date") {
      const d = lireDate(v.date);
      if (!d) return setErreur("Date invalide.");
      modifier("date", afficherDate(d));
    }
    if (cle === "compte1" || cle === "compte2") {
      const c = trouverCompte(v[cle]);
      if (!c) return setErreur("Compte introuvable : tapez son numéro ou choisissez-le dans la liste.");
      modifier(cle, libelleCompte(c));
    }
    if (cle === "compte2") return void enregistrer();
    if (cle === "observation") {
      if (!controler()) return;
      setSeconde(true);
      return setCible("compte2");
    }
    if (cle === "debit" && nombre(v.debit) > 0) i += 1; // débit rempli : on saute le crédit
    setCible(ORDRE[i + 1]);
  }

  const champ = (cle: Cle, titre: string, extra: { list?: string; placeholder?: string; className?: string } = {}) => (
    <input
      ref={(el) => (champs.current[cle] = el)}
      value={v[cle]}
      aria-label={titre}
      readOnly={envoi}
      onChange={(e) => modifier(cle, e.target.value)}
      onKeyDown={(e) => touche(e, cle)}
      {...extra}
    />
  );

  return (
    <tbody className="saisie-rapide no-print">
      <tr>
        <td>{champ("date", "Date", { placeholder: "jj/mm/aaaa" })}</td>
        <td>{champ("piece", "N° pièce", { placeholder: "Auto" })}</td>
        <td>{champ("tiers", dossier, { list: "saisie-tiers" })}</td>
        <td>{champ("libelle", "Libellé")}</td>
        <td>{champ("compte1", "Compte", { list: "saisie-comptes" })}</td>
        <td>{champ("debit", "Débit", { placeholder: "0,000", className: "montant" })}</td>
        <td>{champ("credit", "Crédit", { placeholder: "0,000", className: "montant" })}</td>
        <td>{champ("reference", "Référence")}</td>
        <td>{champ("observation", "Observation")}</td>
        <td />
      </tr>
      {seconde && (
        <tr>
          <td colSpan={4} />
          <td>{champ("compte2", "Compte de contrepartie", { list: "saisie-comptes", placeholder: "Compte de contrepartie" })}</td>
          <td className="num">{nombre(v.credit) > 0 ? fmtMontant(montant) : ""}</td>
          <td className="num">{nombre(v.debit) > 0 ? fmtMontant(montant) : ""}</td>
          <td colSpan={3} />
        </tr>
      )}
      <tr>
        <td colSpan={10}>
          {erreur ? <span className="error-msg">{erreur}</span> : <span className="muted">{envoi ? "Enregistrement…" : "Entrée : case suivante · Maj + Entrée : case précédente"}</span>}
          <datalist id="saisie-tiers">{noms.map((n) => <option key={n} value={n} />)}</datalist>
          <datalist id="saisie-comptes">{actifs.map((c) => <option key={c.id} value={libelleCompte(c)} />)}</datalist>
        </td>
      </tr>
    </tbody>
  );
}
