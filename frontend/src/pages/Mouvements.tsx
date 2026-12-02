import { useEffect, useState, useRef } from "react";
import { api, ApiError } from "../api";
import { Mouvement, Client, Circuit, Chauffeur, Vehicule, Agence, Parametres, TarifClient, MouvementsDoublonsGroupe, TypeVehicule, ModePrixRemplacement, LABELS_TYPE_VEHICULE } from "../types";
import { DataTable } from "../components/DataTable";
import { Modal } from "../components/Modal";
import { RecapTransporteurs } from "../components/RecapTransporteurs";
import { useAuth } from "../auth/AuthContext";

function bornesMoisCourant(): { du: string; au: string } {
  const n = new Date();
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return {
    du: fmt(new Date(n.getFullYear(), n.getMonth(), 1)),
    au: fmt(new Date(n.getFullYear(), n.getMonth() + 1, 0)),
  };
}

const TYPES_VEHICULE_FILTRE: TypeVehicule[] = ["mini_bus", "microbus", "quatre_quatre"];

const LISTE_PRIX = [70, 80, 90, 100, 110, 120, 125, 130, 135, 150, 160, 180, 225];

const VIDE_MOUVEMENT = {
  date: "",
  heure: "",
  client_id: 0,
  circuit_id: 0,
  chauffeur_id: null as number | null,
  vehicule_id: null as number | null,
  transporteur_id: null as number | null,
  nb_personnes: null as number | null,
  offert: false,
  remarque: "",
  // Remplacement de véhicule (ex : microbus demandé, mini bus fourni).
  type_vehicule_demande: null as TypeVehicule | null,
  mode_prix_remplacement: "demande" as ModePrixRemplacement,
};

/** Vrai si le véhicule fourni n'est pas du type demandé par le client. */
function estRemplacement(m: Mouvement): boolean {
  return !!(m.type_vehicule_demande && m.vehicule && m.type_vehicule_demande !== m.vehicule.type_vehicule);
}

function detailRemplacement(m: Mouvement): string {
  if (!m.type_vehicule_demande || !m.vehicule) return "";
  const d = LABELS_TYPE_VEHICULE[m.type_vehicule_demande];
  const f = LABELS_TYPE_VEHICULE[m.vehicule.type_vehicule];
  const regle = m.mode_prix_remplacement === "fourni" ? `tarif ${f}` : m.mode_prix_remplacement === "manuel" ? "prix négocié" : `prix ${d} maintenu`;
  return `${d} remplacé par ${f} — ${regle}`;
}

// Le backend ne renvoie par défaut que les chauffeurs actifs (contrat en
// cours). Si le mouvement affiché/édité était lié à un chauffeur depuis
// désactivé (contrat terminé), on le rajoute quand même dans les options du
// select — sinon le champ paraîtrait vide alors qu'un chauffeur lui est bien
// rattaché — en le signalant comme désactivé.
function optionsChauffeurs(chauffeurs: Chauffeur[], chauffeurActuel?: Chauffeur | null): Chauffeur[] {
  if (chauffeurActuel && !chauffeurs.some((c) => c.id === chauffeurActuel.id)) {
    return [...chauffeurs, chauffeurActuel];
  }
  return chauffeurs;
}

export default function Mouvements() {
  const { utilisateur } = useAuth();
  const estAdmin = utilisateur?.role === "administrateur";

  // Référentiels
  const [clients, setClients] = useState<Client[]>([]);
  const [circuits, setCircuits] = useState<Circuit[]>([]);
  const [chauffeurs, setChauffeurs] = useState<Chauffeur[]>([]);
  const [vehicules, setVehicules] = useState<Vehicule[]>([]);
  const [agences, setAgences] = useState<Agence[]>([]);

  // Filtres
  // Par défaut : mois en cours (évite de charger tout l'historique à chaque ouverture).
  const [dateDu, setDateDu] = useState(() => bornesMoisCourant().du);
  const [dateAu, setDateAu] = useState(() => bornesMoisCourant().au);
  const [filtreClient, setFiltreClient] = useState("");
  const [filtreCircuit, setFiltreCircuit] = useState("");
  // Circuits proposés dans le filtre : uniquement ceux qui ont un tarif client (celui du client filtré s'il y en a un).
  const [circuitsFiltreIds, setCircuitsFiltreIds] = useState<number[] | null>(null);
  const [filtreStatutMvt, setFiltreStatutMvt] = useState("");
  const [filtreHeure, setFiltreHeure] = useState("");
  const [filtreTransporteur, setFiltreTransporteur] = useState("");
  const [filtreChauffeur, setFiltreChauffeur] = useState("");
  const [filtreTypeVehicule, setFiltreTypeVehicule] = useState("");
  const [filtreRemplacement, setFiltreRemplacement] = useState(false);
  const [filtrePrixMin, setFiltrePrixMin] = useState("");
  const [filtrePrixMax, setFiltrePrixMax] = useState("");

  const [mouvements, setMouvements] = useState<Mouvement[]>([]);

  // Modal ajout mouvement
  const [modalMvtOuvert, setModalMvtOuvert] = useState(false);
  const [mouvementEnEdition, setMouvementEnEdition] = useState<Mouvement | null>(null);
  const [formMvt, setFormMvt] = useState(VIDE_MOUVEMENT);
  const [prixSuggere, setPrixSuggere] = useState<number | null>(null);
  const [erreurMvt, setErreurMvt] = useState("");

  // Sélection de mouvements "à refaire" (pour changer leur date en une fois)
  const [modeSelection, setModeSelection] = useState(false);
  const [selectionnes, setSelectionnes] = useState<Set<number>>(new Set());
  const [modalDateGroupeOuvert, setModalDateGroupeOuvert] = useState(false);
  const [nouvelleDateGroupe, setNouvelleDateGroupe] = useState("");
  const [nouvelleHeureGroupe, setNouvelleHeureGroupe] = useState("");
  const [erreurDateGroupe, setErreurDateGroupe] = useState("");
  // Écran « Doublons suspects » (même date + client + circuit + heure)
  const [modalDoublonsOuvert, setModalDoublonsOuvert] = useState(false);
  const [groupesDoublons, setGroupesDoublons] = useState<MouvementsDoublonsGroupe[]>([]);
  const [chargementDoublons, setChargementDoublons] = useState(false);
  const [erreurDoublons, setErreurDoublons] = useState("");
  const [modalPrixGroupeOuvert, setModalPrixGroupeOuvert] = useState(false);
  const [nouveauPrixGroupe, setNouveauPrixGroupe] = useState("");
  const [erreurPrixGroupe, setErreurPrixGroupe] = useState("");

  // Blocage global (admin) de la fonctionnalité de sélection groupée
  const [parametres, setParametres] = useState<Parametres | null>(null);
  const selectionActive = parametres?.duplication_mouvements_active ?? true;
  // L'admin garde toujours accès à la fonctionnalité (pour pouvoir la débloquer
  // au besoin) ; le gestionnaire n'y a accès que si elle n'est pas bloquée.
  const selectionAutorisee = estAdmin || selectionActive;
  const prixAutoActif = parametres?.prix_automatique_actif ?? true;
  // L'auto-remplissage du prix s'applique au gestionnaire (verrouillé, non
  // modifiable) et à l'admin (pré-rempli mais toujours modifiable). Le bouton
  // admin bloque/débloque cet auto-remplissage pour le gestionnaire uniquement ;
  // l'admin reçoit toujours la suggestion.
  const prixAutoEffectif = !estAdmin && prixAutoActif;
  const prixSuggestionActive = estAdmin || prixAutoActif;

  async function chargerParametres() {
    try {
      setParametres(await api.get<Parametres>("/parametres/"));
    } catch (e) {
      console.error("Impossible de charger les paramètres globaux :", e);
    }
  }

  async function basculerParametre(champ: keyof Parametres, messageBlocage: string) {
    if (!parametres) return;
    const nouvelleValeur = !parametres[champ];
    if (!nouvelleValeur && !confirm(messageBlocage)) return;
    try {
      const maj = await api.put<Parametres>("/parametres/", { [champ]: nouvelleValeur });
      setParametres(maj);
      if (champ === "duplication_mouvements_active" && !maj.duplication_mouvements_active) {
        setModeSelection(false);
        setSelectionnes(new Set());
      }
    } catch (e) {
      alert((e as Error).message);
    }
  }

  useEffect(() => {
    const q = filtreClient ? `?client_id=${filtreClient}` : "";
    api
      .get<number[]>(`/circuits/avec-tarifs${q}`)
      .then((ids) => {
        setCircuitsFiltreIds(ids);
        // Le circuit filtré n'existe pas dans les tarifs de ce client : on retire ce filtre.
        setFiltreCircuit((actuel) => (actuel && !ids.includes(Number(actuel)) ? "" : actuel));
      })
      .catch(() => setCircuitsFiltreIds(null)); // en cas d'erreur : liste complète
  }, [filtreClient]);

  useEffect(() => {
    api.get<Client[]>("/clients/").then(setClients);
    api.get<Circuit[]>("/circuits/").then((data) =>
      setCircuits(
        [...data].sort((a, b) =>
          `${a.point_depart} ${a.point_arrivee}`.localeCompare(`${b.point_depart} ${b.point_arrivee}`, "fr", { sensitivity: "base" })
        )
      )
    );
    api.get<Chauffeur[]>("/chauffeurs/").then((data) =>
      setChauffeurs(
        [...data].sort((a, b) =>
          a.prenom.localeCompare(b.prenom, "fr", { sensitivity: "base" })
        )
      )
    );
    api.get<Vehicule[]>("/vehicules/").then(setVehicules);
    api.get<Agence[]>("/agences/").then(setAgences);
    chargerParametres();
  }, []);

  // Anti-rafale : seule la réponse de la dernière requête est prise en compte.
  const derniereRequeteMvt = useRef(0);

  async function chargerMouvements() {
    const numero = ++derniereRequeteMvt.current;
    const params = new URLSearchParams();
    if (dateDu) params.set("date_du", dateDu);
    if (dateAu) params.set("date_au", dateAu);
    if (filtreClient) params.set("client_id", filtreClient);
    if (filtreCircuit) params.set("circuit_id", filtreCircuit);
    if (filtreStatutMvt) params.set("statut", filtreStatutMvt);
    if (filtreHeure) params.set("heure", filtreHeure);
    if (filtreTransporteur) params.set("transporteur_id", filtreTransporteur);
    if (filtreChauffeur) params.set("chauffeur_id", filtreChauffeur);
    if (filtreTypeVehicule) params.set("type_vehicule", filtreTypeVehicule);
    if (filtreRemplacement) params.set("remplacement", "true");
    if (filtrePrixMin) params.set("prix_min", filtrePrixMin);
    if (filtrePrixMax) params.set("prix_max", filtrePrixMax);
    const data = await api.get<Mouvement[]>(`/mouvements/?${params.toString()}`);
    if (numero === derniereRequeteMvt.current) setMouvements(data);
  }

  // Délai de 350 ms : évite une requête à chaque frappe (prix min/max, dates).
  useEffect(() => {
    const t = setTimeout(() => chargerMouvements(), 350);
    return () => clearTimeout(t);
  }, [dateDu, dateAu, filtreClient, filtreCircuit, filtreStatutMvt, filtreHeure, filtreTransporteur, filtreChauffeur, filtreTypeVehicule, filtreRemplacement, filtrePrixMin, filtrePrixMax]);

  // ---------- Ajout d'un mouvement ----------
  function ouvrirAjoutMouvement() {
    setMouvementEnEdition(null);
    setFormMvt(VIDE_MOUVEMENT);
    setPrixSuggere(null);
    setErreurMvt("");
    setModalMvtOuvert(true);
  }

  function ouvrirEditionMouvement(m: Mouvement) {
    setMouvementEnEdition(m);
    setFormMvt({
      date: m.date,
      heure: m.heure,
      client_id: m.client_id,
      circuit_id: m.circuit_id,
      chauffeur_id: m.chauffeur_id,
      vehicule_id: m.vehicule_id,
      transporteur_id: m.transporteur_id,
      nb_personnes: m.nb_personnes,
      offert: m.offert ?? false,
      remarque: m.remarque ?? "",
      type_vehicule_demande: m.type_vehicule_demande ?? null,
      mode_prix_remplacement: m.mode_prix_remplacement ?? "demande",
    });
    setPrixSuggere(m.prix_applique);
    setErreurMvt("");
    setModalMvtOuvert(true);
  }

  function dupliquerMouvement(m: Mouvement) {
    // Toujours en mode "création" : même en partant d'un mouvement déjà
    // facturé, la copie créée est un nouveau mouvement non facturé.
    setMouvementEnEdition(null);
    setFormMvt({
      date: m.date,
      heure: m.heure,
      client_id: m.client_id,
      circuit_id: m.circuit_id,
      chauffeur_id: m.chauffeur_id,
      vehicule_id: m.vehicule_id,
      transporteur_id: m.transporteur_id,
      nb_personnes: m.nb_personnes,
      offert: m.offert ?? false,
      remarque: m.remarque ?? "",
      type_vehicule_demande: m.type_vehicule_demande ?? null,
      mode_prix_remplacement: m.mode_prix_remplacement ?? "demande",
    });
    setPrixSuggere(m.prix_applique);
    setErreurMvt("");
    setModalMvtOuvert(true);
  }

  function majFormMvt(champs: Partial<typeof formMvt>) {
    setFormMvt({ ...formMvt, ...champs });
  }

  // Remplacement de véhicule : le véhicule choisi n'est pas du type demandé par le client.
  const vehiculeFourni = vehicules.find((v) => v.id === formMvt.vehicule_id);
  const remplacement = !!(formMvt.type_vehicule_demande && vehiculeFourni && formMvt.type_vehicule_demande !== vehiculeFourni.type_vehicule);
  const prixManuelPossible = estAdmin || !prixAutoActif;

  // Récupère automatiquement le prix suggéré par le backend (qui tient compte
  // de l'heure, du client, du circuit et du type de véhicule) dès que ces
  // champs sont renseignés dans le formulaire.
  useEffect(() => {
    if (!modalMvtOuvert) return;
    // Remplacement avec prix « demande » ou « fourni » : le prix vient toujours du serveur.
    const remplacementAuto = remplacement && formMvt.mode_prix_remplacement !== "manuel";
    if (!prixSuggestionActive && !remplacementAuto) return;
    if (formMvt.offert) return; // véhicule offert : prix = 0, pas de suggestion
    if (remplacement && formMvt.mode_prix_remplacement === "manuel") return; // prix saisi à la main : on ne l'écrase pas
    if (!formMvt.client_id || !formMvt.circuit_id || !formMvt.heure) return;

    const params = new URLSearchParams();
    params.set("client_id", String(formMvt.client_id));
    params.set("circuit_id", String(formMvt.circuit_id));
    params.set("heure", formMvt.heure);
    if (formMvt.vehicule_id) params.set("vehicule_id", String(formMvt.vehicule_id));
    if (formMvt.type_vehicule_demande) params.set("type_demande", formMvt.type_vehicule_demande);
    if (remplacement) params.set("mode", formMvt.mode_prix_remplacement);

    let annule = false;
    api
      .get<{ prix_suggere: number; type_vehicule: string }>(`/mouvements/prix-suggere?${params.toString()}`)
      .then((res) => {
        if (!annule) setPrixSuggere(res.prix_suggere);
      })
      .catch(() => {
        /* Si le calcul échoue (ex : aucun tarif défini), on laisse l'utilisateur choisir manuellement. */
      });

    return () => {
      annule = true;
    };
  }, [modalMvtOuvert, prixSuggestionActive, formMvt.offert, formMvt.client_id, formMvt.circuit_id, formMvt.heure, formMvt.vehicule_id, formMvt.type_vehicule_demande, formMvt.mode_prix_remplacement, remplacement]);

  // Tarifs spécifiques du client sélectionné dans le formulaire de mouvement,
  // pour filtrer les circuits proposés et afficher l'horaire/prix connus
  // (ex : FEINMETALL -> Ben Dsahha → Zi Kram, à telle heure, à tel prix).
  const [tarifsClientActuel, setTarifsClientActuel] = useState<TarifClient[]>([]);

  useEffect(() => {
    if (!modalMvtOuvert || !formMvt.client_id) {
      setTarifsClientActuel([]);
      return;
    }
    let annule = false;
    api
      .get<TarifClient[]>(`/circuits/tarifs/?client_id=${formMvt.client_id}`)
      .then((data) => {
        if (!annule) setTarifsClientActuel(data);
      })
      .catch(() => {
        if (!annule) setTarifsClientActuel([]);
      });
    return () => {
      annule = true;
    };
  }, [modalMvtOuvert, formMvt.client_id]);

  // Si le client a des tarifs spécifiques définis, on ne propose que les
  // circuits concernés ; sinon on laisse la liste complète des circuits.
  const circuitsPourClient =
    tarifsClientActuel.length > 0
      ? circuits.filter((c) => tarifsClientActuel.some((t) => t.circuit_id === c.id))
      : circuits;

  function tarifsDuCircuit(circuitId: number) {
    return tarifsClientActuel.filter((t) => t.circuit_id === circuitId);
  }

  function libelleCircuitAvecTarif(c: Circuit) {
    const tarifs = tarifsDuCircuit(c.id);
    const base = `${c.point_depart} → ${c.point_arrivee}`;
    if (tarifs.length === 1) {
      const t = tarifs[0];
      return `${base} — ${t.heure_debut || "toute heure"} — ${t.prix} TND`;
    }
    if (tarifs.length > 1) {
      return `${base} (${tarifs.length} tarifs)`;
    }
    return base;
  }

  function choisirCircuit(circuitId: number) {
    const tarifs = tarifsDuCircuit(circuitId);
    if (tarifs.length === 1 && tarifs[0].heure_debut) {
      majFormMvt({ circuit_id: circuitId, heure: tarifs[0].heure_debut });
    } else {
      majFormMvt({ circuit_id: circuitId });
    }
  }

  // Places manquantes : nb de personnes demandé - capacité du véhicule choisi.
  const vehiculeChoisi = vehicules.find((v) => v.id === formMvt.vehicule_id);
  const placesManquantes =
    !formMvt.offert && vehiculeChoisi?.nb_places && formMvt.nb_personnes && formMvt.nb_personnes > vehiculeChoisi.nb_places
      ? formMvt.nb_personnes - vehiculeChoisi.nb_places
      : 0;

  async function enregistrerMouvement(ajouterOffert = false, forcer = false) {
    setErreurMvt("");
    const prixFinal = formMvt.offert ? 0 : prixSuggere;
    if (prixFinal === null) {
      setErreurMvt("Veuillez sélectionner un prix dans la liste avant d'enregistrer.");
      return;
    }
    try {
      // Si le mouvement est payant et dépasse la capacité du véhicule, on enregistre
      // ce mouvement avec le nombre de places réel du véhicule (ex : 26 sur 29 demandés).
      const manque = ajouterOffert ? placesManquantes : 0;
      const donnees = {
        ...formMvt,
        nb_personnes: manque && vehiculeChoisi?.nb_places ? vehiculeChoisi.nb_places : formMvt.nb_personnes,
        prix_applique: prixFinal,
        forcer,
      };
      if (mouvementEnEdition) {
        await api.put(`/mouvements/${mouvementEnEdition.id}`, donnees);
      } else {
        await api.post("/mouvements/", donnees);
      }
      chargerMouvements();
      if (manque) {
        // Nouveau mouvement pré-rempli : même client/circuit/date/heure, véhicule offert pour les places manquantes.
        setMouvementEnEdition(null);
        setFormMvt({ ...formMvt, vehicule_id: null, chauffeur_id: null, nb_personnes: manque, offert: true });
        setPrixSuggere(0);
        return;
      }
      setModalMvtOuvert(false);
    } catch (e) {
      // Doublon (même date + client + circuit + heure) : avertissement, l'utilisateur peut forcer.
      if (e instanceof ApiError && e.code === "doublon") {
        if (confirm(`${e.message}\n\nEnregistrer quand même ?`)) {
          return enregistrerMouvement(ajouterOffert, true);
        }
        return;
      }
      setErreurMvt((e as Error).message);
    }
  }

  async function supprimerMouvement(m: Mouvement) {
    if (!confirm("Supprimer ce mouvement ?")) return;
    try {
      await api.delete(`/mouvements/${m.id}`);
      chargerMouvements();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  // ---------- Sélection de mouvements à refaire (changement de date groupé) ----------
  function basculerModeSelection() {
    setModeSelection(!modeSelection);
    setSelectionnes(new Set());
  }

  function basculerSelection(id: number) {
    setSelectionnes((prec) => {
      const suivant = new Set(prec);
      if (suivant.has(id)) suivant.delete(id);
      else suivant.add(id);
      return suivant;
    });
  }

  const mouvementsSelectionnables = mouvements;
  const toutSelectionne =
    mouvementsSelectionnables.length > 0 &&
    mouvementsSelectionnables.every((m) => selectionnes.has(m.id));

  function basculerToutSelectionner() {
    if (toutSelectionne) {
      setSelectionnes(new Set());
    } else {
      setSelectionnes(new Set(mouvementsSelectionnables.map((m) => m.id)));
    }
  }

  function ouvrirModalDateGroupe() {
    setNouvelleDateGroupe("");
    setNouvelleHeureGroupe("");
    setErreurDateGroupe("");
    setModalDateGroupeOuvert(true);
  }

  async function appliquerDateGroupe(forcer = false) {
    setErreurDateGroupe("");
    if (!nouvelleDateGroupe) {
      setErreurDateGroupe("Veuillez choisir une date.");
      return;
    }
    try {
      await api.post("/mouvements/dupliquer-groupe", {
        ids: Array.from(selectionnes),
        nouvelle_date: nouvelleDateGroupe,
        ...(nouvelleHeureGroupe ? { nouvelle_heure: nouvelleHeureGroupe } : {}),
        forcer,
      });
      setModalDateGroupeOuvert(false);
      setModeSelection(false);
      setSelectionnes(new Set());
      chargerMouvements();
    } catch (e) {
      if (e instanceof ApiError && e.code === "doublon") {
        if (confirm(`${e.message}\n\nDupliquer quand même ?`)) {
          return appliquerDateGroupe(true);
        }
        return;
      }
      setErreurDateGroupe((e as Error).message);
    }
  }

  // ---------- Doublons suspects ----------
  async function chargerDoublons() {
    setChargementDoublons(true);
    setErreurDoublons("");
    try {
      const params = new URLSearchParams();
      if (dateDu) params.set("date_du", dateDu);
      if (dateAu) params.set("date_au", dateAu);
      setGroupesDoublons(await api.get<MouvementsDoublonsGroupe[]>(`/mouvements/doublons?${params.toString()}`));
    } catch (e) {
      setErreurDoublons((e as Error).message);
    } finally {
      setChargementDoublons(false);
    }
  }

  function ouvrirDoublons() {
    setModalDoublonsOuvert(true);
    chargerDoublons();
  }

  async function supprimerDoublon(m: Mouvement) {
    if (!confirm("Supprimer ce mouvement ?")) return;
    try {
      await api.delete(`/mouvements/${m.id}`);
      await chargerDoublons();
      chargerMouvements();
    } catch (e) {
      setErreurDoublons((e as Error).message);
    }
  }

  function ouvrirModalPrixGroupe() {
    setNouveauPrixGroupe("");
    setErreurPrixGroupe("");
    setModalPrixGroupeOuvert(true);
  }

  async function appliquerPrixGroupe() {
    setErreurPrixGroupe("");
    const prix = Number(nouveauPrixGroupe);
    if (nouveauPrixGroupe === "" || Number.isNaN(prix) || prix < 0) {
      setErreurPrixGroupe("Veuillez saisir un prix valide.");
      return;
    }
    try {
      const res = await api.post<{ modifies: number; ignores_factures: number[]; ignores_offerts: number[] }>(
        "/mouvements/modifier-prix-groupe",
        { ids: Array.from(selectionnes), nouveau_prix: prix }
      );
      setModalPrixGroupeOuvert(false);
      setModeSelection(false);
      setSelectionnes(new Set());
      chargerMouvements();
      const ignores = res.ignores_factures.length + res.ignores_offerts.length;
      if (ignores > 0) {
        alert(
          `${res.modifies} mouvement(s) modifié(s). ${ignores} ignoré(s) : ` +
          `${res.ignores_factures.length} déjà facturé(s), ${res.ignores_offerts.length} offert(s).`
        );
      }
    } catch (e) {
      setErreurPrixGroupe((e as Error).message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h2>Mouvements</h2>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {selectionAutorisee && modeSelection && selectionnes.size > 0 && (
            <button className="btn" onClick={ouvrirModalDateGroupe}>
              Dupliquer à une nouvelle date ({selectionnes.size} sélectionné{selectionnes.size > 1 ? "s" : ""})
            </button>
          )}
          {selectionAutorisee && modeSelection && selectionnes.size > 0 && prixManuelPossible && (
            <button className="btn" onClick={ouvrirModalPrixGroupe}>
              Modifier le prix ({selectionnes.size} sélectionné{selectionnes.size > 1 ? "s" : ""})
            </button>
          )}
          {selectionAutorisee && (
            <button className="btn secondary" onClick={basculerModeSelection}>
              {modeSelection ? "Annuler la sélection" : "Sélectionner des mouvements à refaire"}
            </button>
          )}
          {estAdmin && (
            <button
              className="btn secondary"
              onClick={() =>
                basculerParametre(
                  "duplication_mouvements_active",
                  "Bloquer la sélection de mouvements à refaire pour tous les utilisateurs ?"
                )
              }
              title={
                selectionActive
                  ? "Bloquer cette fonctionnalité pour tous les utilisateurs"
                  : "Débloquer cette fonctionnalité pour tous les utilisateurs"
              }
            >
              {selectionActive ? "🔒 Bloquer la sélection" : "🔓 Débloquer la sélection"}
            </button>
          )}
          {estAdmin && (
            <button
              className="btn secondary"
              onClick={() =>
                basculerParametre(
                  "prix_automatique_actif",
                  "Bloquer la saisie automatique des tarifs pour le gestionnaire ? Il devra saisir le prix manuellement."
                )
              }
              title={
                prixAutoActif
                  ? "Bloquer la saisie automatique des tarifs pour le gestionnaire (vous, admin, saisissez déjà toujours le prix manuellement)"
                  : "Débloquer la saisie automatique des tarifs pour le gestionnaire"
              }
            >
              {prixAutoActif ? "🔒 Bloquer tarifs auto" : "🔓 Débloquer tarifs auto"}
            </button>
          )}
          <button className="btn secondary" onClick={ouvrirDoublons}>Doublons suspects</button>
          <button className="btn" onClick={ouvrirAjoutMouvement}>+ Ajouter un mouvement</button>
        </div>
      </div>

      <div className="toolbar">
        <div className="form-field">
          <label>Date du</label>
          <input type="date" value={dateDu} onChange={(e) => setDateDu(e.target.value)} />
        </div>
        <div className="form-field">
          <label>Date au</label>
          <input type="date" value={dateAu} onChange={(e) => setDateAu(e.target.value)} />
        </div>
        <div className="form-field">
          <label>Client</label>
          <select value={filtreClient} onChange={(e) => setFiltreClient(e.target.value)}>
            <option value="">Tous les clients</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.nom_societe}</option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label>Circuit</label>
          <select value={filtreCircuit} onChange={(e) => setFiltreCircuit(e.target.value)}>
            <option value="">{filtreClient ? "Tous les circuits du client" : "Tous les circuits tarifés"}</option>
            {circuits
              .filter((c) => circuitsFiltreIds === null || circuitsFiltreIds.includes(c.id))
              .map((c) => (
                <option key={c.id} value={c.id}>{c.point_depart} → {c.point_arrivee}</option>
              ))}
          </select>
        </div>
        <div className="form-field">
          <label>Statut</label>
          <select value={filtreStatutMvt} onChange={(e) => setFiltreStatutMvt(e.target.value)}>
            <option value="">Tous</option>
            <option value="non_facture">Non facturés</option>
            <option value="facture">Déjà facturés</option>
          </select>
        </div>
        <div className="form-field">
          <label>Heure</label>
          <input type="time" value={filtreHeure} onChange={(e) => setFiltreHeure(e.target.value)} />
        </div>
        <div className="form-field">
          <label>Transporteur</label>
          <select value={filtreTransporteur} onChange={(e) => setFiltreTransporteur(e.target.value)}>
            <option value="">Tous les transporteurs</option>
            {agences.map((a) => (
              <option key={a.id} value={a.id}>{a.nom_agence}</option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label>Chauffeur</label>
          <select value={filtreChauffeur} onChange={(e) => setFiltreChauffeur(e.target.value)}>
            <option value="">Tous les chauffeurs</option>
            {chauffeurs.map((c) => (
              <option key={c.id} value={c.id}>{c.prenom} {c.nom}</option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label>Type de véhicule</label>
          <select value={filtreTypeVehicule} onChange={(e) => setFiltreTypeVehicule(e.target.value)}>
            <option value="">Tous les types</option>
            {TYPES_VEHICULE_FILTRE.map((t) => (
              <option key={t} value={t}>{LABELS_TYPE_VEHICULE[t]}</option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label>Remplacements</label>
          <label style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontWeight: 400, padding: "0.45rem 0" }}>
            <input type="checkbox" checked={filtreRemplacement} onChange={(e) => setFiltreRemplacement(e.target.checked)} />
            Véhicule de remplacement uniquement
          </label>
        </div>
        <div className="form-field">
          <label>Prix min (TND)</label>
          <input type="number" min="0" step="any" value={filtrePrixMin} onChange={(e) => setFiltrePrixMin(e.target.value)} />
        </div>
        <div className="form-field">
          <label>Prix max (TND)</label>
          <input type="number" min="0" step="any" value={filtrePrixMax} onChange={(e) => setFiltrePrixMax(e.target.value)} />
        </div>
      </div>

      <RecapTransporteurs endpoint="/mouvements/recap-transporteurs" dateDu={dateDu} dateAu={dateAu} />

      <p style={{ margin: "0.5rem 0", fontWeight: 600 }}>
        {mouvements.length} mouvement{mouvements.length > 1 ? "s" : ""}
      </p>

      <DataTable<Mouvement>
        rows={mouvements}
        columns={[
          ...(modeSelection
            ? [
                {
                  header: (
                    <input
                      type="checkbox"
                      checked={toutSelectionne}
                      onChange={basculerToutSelectionner}
                      title="Tout sélectionner"
                    />
                  ),
                  render: (m: Mouvement) => (
                    <input
                      type="checkbox"
                      checked={selectionnes.has(m.id)}
                      onChange={() => basculerSelection(m.id)}
                    />
                  ),
                },
              ]
            : []),
          { header: "Date", nowrap: true, render: (m) => m.date },
          { header: "Heure", nowrap: true, render: (m) => m.heure },
          { header: "Client", render: (m) => m.client?.nom_societe || "—" },
          { header: "Circuit", render: (m) => (m.circuit ? `${m.circuit.point_depart} → ${m.circuit.point_arrivee}` : "—") },
          { header: "Transporteur", render: (m) => m.transporteur?.nom_agence || "—" },
          { header: "Chauffeur", render: (m) => (m.chauffeur ? `${m.chauffeur.prenom} ${m.chauffeur.nom}` : "—") },
          {
            header: "Véhicule",
            nowrap: true,
            render: (m) => (
              <>
                {m.vehicule?.matricule || "—"}
                {estRemplacement(m) && (
                  <div title={detailRemplacement(m)} style={{ marginTop: 2 }}>
                    <span style={{ background: "#fef3c7", color: "#92400e", border: "1px solid #f59e0b", borderRadius: 10, padding: "1px 7px", fontSize: "0.7rem", whiteSpace: "nowrap" }}>
                      Remplace {LABELS_TYPE_VEHICULE[m.type_vehicule_demande as TypeVehicule]}
                    </span>
                  </div>
                )}
              </>
            ),
          },
          { header: "Nb pers.", nowrap: true, render: (m) => m.nb_personnes ?? "—" },
          {
            header: "Remarque",
            render: (m: Mouvement) =>
              m.remarque ? (
                <span title={m.remarque} style={{ display: "block", maxWidth: 150, fontSize: "0.82rem", whiteSpace: "pre-wrap" }}>{m.remarque}</span>
              ) : (
                "—"
              ),
          },
          {
            header: "Prix",
            nowrap: true,
            render: (m: Mouvement) => (
              <>
                {m.offert ? "Offert (0 TND)" : `${m.prix_applique} TND`}
                {estRemplacement(m) && !m.offert && (
                  <div style={{ fontSize: "0.7rem", color: "#6b7280" }}>
                    {m.mode_prix_remplacement === "fourni" ? "tarif véhicule fourni" : m.mode_prix_remplacement === "manuel" ? "prix négocié" : "prix véhicule demandé"}
                  </div>
                )}
              </>
            ),
          },
          { header: "Statut", nowrap: true, render: (m) => (m.facture_id ? "Facturé" : "Non facturé") },
          {
            header: "Actions",
            nowrap: true,
            render: (m) => (
              <>
                <button className="btn-link" onClick={() => dupliquerMouvement(m)}>Dupliquer</button>
                {!m.facture_id && (
                  <>
                    <button className="btn-link" onClick={() => ouvrirEditionMouvement(m)}>Modifier</button>
                    <button className="btn-link" onClick={() => supprimerMouvement(m)}>Supprimer</button>
                  </>
                )}
              </>
            ),
          },
        ]}
      />

      {/* Modal : ajout d'un mouvement */}
      {modalMvtOuvert && (
        <Modal title={mouvementEnEdition ? "Modifier le mouvement" : "Nouveau mouvement"} onClose={() => setModalMvtOuvert(false)}>
          {erreurMvt && <p className="error-msg">{erreurMvt}</p>}
          <div className="form-grid">
            <div className="form-field">
              <label>Date</label>
              <input type="date" value={formMvt.date} onChange={(e) => majFormMvt({ date: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Heure</label>
              <input type="time" value={formMvt.heure} onChange={(e) => majFormMvt({ heure: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Client (sélection)</label>
              <select
                value={formMvt.client_id || ""}
                onChange={(e) => majFormMvt({ client_id: Number(e.target.value), circuit_id: 0 })}
              >
                <option value="">— Sélectionner —</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.nom_societe}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label>Circuit / destination (sélection)</label>
              <select value={formMvt.circuit_id || ""} onChange={(e) => choisirCircuit(Number(e.target.value))}>
                <option value="">— Sélectionner —</option>
                {circuitsPourClient.map((c) => (
                  <option key={c.id} value={c.id}>{libelleCircuitAvecTarif(c)}</option>
                ))}
                {formMvt.circuit_id > 0 && !circuitsPourClient.some((c) => c.id === formMvt.circuit_id) && (
                  (() => {
                    const c = circuits.find((x) => x.id === formMvt.circuit_id);
                    return c ? <option key={c.id} value={c.id}>{libelleCircuitAvecTarif(c)}</option> : null;
                  })()
                )}
              </select>
              {formMvt.client_id > 0 && (
                <p style={{ fontSize: "0.75rem", color: "#6b7280", marginTop: "0.3rem" }}>
                  {tarifsClientActuel.length > 0
                    ? `${circuitsPourClient.length} circuit(s) avec tarif spécifique pour ce client.`
                    : "Aucun tarif spécifique pour ce client — tous les circuits sont proposés."}
                </p>
              )}
            </div>
            <div className="form-field">
              <label>Transporteur (optionnel)</label>
              <select value={formMvt.transporteur_id || ""} onChange={(e) => setFormMvt({ ...formMvt, transporteur_id: e.target.value ? Number(e.target.value) : null })}>
                <option value="">—</option>
                {agences.map((a) => <option key={a.id} value={a.id}>{a.nom_agence}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label>Chauffeur (optionnel)</label>
              <select value={formMvt.chauffeur_id || ""} onChange={(e) => majFormMvt({ chauffeur_id: e.target.value ? Number(e.target.value) : null })}>
                <option value="">—</option>
                {optionsChauffeurs(chauffeurs, mouvementEnEdition?.chauffeur).map((c) => (
                  <option key={c.id} value={c.id}>{c.prenom} {c.nom}{!c.actif ? " (désactivé)" : ""}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Véhicule (optionnel)</label>
              <select value={formMvt.vehicule_id || ""} onChange={(e) => majFormMvt({ vehicule_id: e.target.value ? Number(e.target.value) : null })}>
                <option value="">—</option>
                {vehicules.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.matricule} ({LABELS_TYPE_VEHICULE[v.type_vehicule] ?? v.type_vehicule})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Type demandé par le client (optionnel)</label>
              <select
                value={formMvt.type_vehicule_demande ?? ""}
                onChange={(e) => majFormMvt({ type_vehicule_demande: e.target.value ? (e.target.value as TypeVehicule) : null })}
              >
                <option value="">— Même type que le véhicule —</option>
                {TYPES_VEHICULE_FILTRE.map((t) => (
                  <option key={t} value={t}>{LABELS_TYPE_VEHICULE[t]}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Nombre de personnes (optionnel)</label>
              <input
                type="number"
                min={0}
                value={formMvt.nb_personnes ?? ""}
                onChange={(e) => setFormMvt({ ...formMvt, nb_personnes: e.target.value ? Number(e.target.value) : null })}
              />
            </div>
            <div className="form-field" style={{ gridColumn: "1 / -1" }}>
              <label>Remarque (optionnel, interne : n'apparaît pas sur la facture)</label>
              <textarea
                rows={2}
                maxLength={500}
                value={formMvt.remarque}
                onChange={(e) => setFormMvt({ ...formMvt, remarque: e.target.value })}
                placeholder="Ex : client prévenu du remplacement, passager supplémentaire…"
              />
            </div>
          </div>
          {placesManquantes > 0 && (
            <div style={{ background: "#fef3c7", border: "1px solid #f59e0b", borderRadius: 6, padding: "0.6rem 0.75rem", marginBottom: "1rem", fontSize: "0.85rem" }}>
              ⚠️ Ce véhicule a {vehiculeChoisi?.nb_places} places : il manque <b>{placesManquantes} place(s)</b>.
              <div style={{ marginTop: "0.4rem" }}>
                <button type="button" className="btn secondary" onClick={() => enregistrerMouvement(true)}>
                  Enregistrer et ajouter un véhicule offert ({placesManquantes} places)
                </button>
              </div>
            </div>
          )}
          {remplacement && vehiculeFourni && formMvt.type_vehicule_demande && !formMvt.offert && (
            <div style={{ background: "#eff6ff", border: "1px solid #93c5fd", borderRadius: 6, padding: "0.6rem 0.75rem", marginBottom: "1rem", fontSize: "0.85rem" }}>
              🔁 <b>Remplacement :</b> {LABELS_TYPE_VEHICULE[formMvt.type_vehicule_demande]} demandé,{" "}
              {LABELS_TYPE_VEHICULE[vehiculeFourni.type_vehicule]} fourni. Quel prix facturer ?
              {([
                ["demande", `Prix du ${LABELS_TYPE_VEHICULE[formMvt.type_vehicule_demande]} demandé (le client ne paie pas plus)`],
                ["fourni", `Tarif du ${LABELS_TYPE_VEHICULE[vehiculeFourni.type_vehicule]} fourni`],
                ...(prixManuelPossible ? [["manuel", "Prix saisi à la main (négocié)"]] : []),
              ] as [ModePrixRemplacement, string][]).map(([mode, texte]) => (
                <label key={mode} style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.35rem", fontWeight: 400 }}>
                  <input
                    type="radio"
                    name="mode_prix_remplacement"
                    checked={formMvt.mode_prix_remplacement === mode}
                    onChange={() => majFormMvt({ mode_prix_remplacement: mode })}
                  />
                  {texte}
                </label>
              ))}
              <div style={{ marginTop: "0.4rem", color: "#6b7280" }}>
                Le prix d'un remplacement n'est jamais mémorisé comme tarif du client. La facture indiquera le remplacement.
              </div>
            </div>
          )}
          <div className="form-field" style={{ marginBottom: "1rem" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <input
                type="checkbox"
                checked={formMvt.offert}
                onChange={(e) => {
                  majFormMvt({ offert: e.target.checked });
                  if (e.target.checked) setPrixSuggere(0);
                }}
              />
              Véhicule offert (gratuit — apparaît sur la facture à 0 TND)
            </label>
          </div>
          <div className="form-field" style={{ marginBottom: "1rem" }}>
            <label>
              Prix *{" "}
              {!estAdmin && prixAutoEffectif && (
                <span style={{ fontWeight: 400, color: "#6b7280" }}>(rempli automatiquement — non modifiable)</span>
              )}
              {estAdmin && (
                <span style={{ fontWeight: 400, color: "#6b7280" }}>(rempli automatiquement — modifiable)</span>
              )}
              {!estAdmin && !prixAutoEffectif && (
                <span style={{ fontWeight: 400, color: "#6b7280" }}>(saisie manuelle — tarifs auto bloqués)</span>
              )}
            </label>
            {formMvt.offert ? (
              <div style={{ padding: "0.5rem 0.75rem", border: "1px solid #d1d5db", borderRadius: "6px", background: "#ecfdf5", fontWeight: 600 }}>
                0 TND (offert)
              </div>
            ) : remplacement && formMvt.mode_prix_remplacement !== "manuel" ? (
              // Remplacement « prix demandé » ou « tarif fourni » : prix calculé par le serveur, non modifiable ici.
              <div style={{ padding: "0.5rem 0.75rem", border: "1px solid #d1d5db", borderRadius: "6px", background: "#f3f4f6", fontWeight: 600 }}>
                {prixSuggere !== null ? `${prixSuggere} TND` : "Calcul en cours…"}
              </div>
            ) : !estAdmin && prixAutoEffectif && prixSuggere !== null ? (
              // Gestionnaire + tarif automatique trouvé : affichage figé, aucune interaction possible.
              <div
                style={{
                  padding: "0.5rem 0.75rem",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  background: "#f3f4f6",
                  color: "#111827",
                  fontWeight: 600,
                }}
              >
                {prixSuggere} TND
              </div>
            ) : estAdmin ? (
              // Admin : prix pré-rempli automatiquement dès que possible, mais toujours modifiable librement.
              <input
                type="number"
                min={0}
                step="0.001"
                placeholder="Prix en TND"
                value={prixSuggere !== null ? prixSuggere : ""}
                onChange={(e) => setPrixSuggere(e.target.value ? Number(e.target.value) : null)}
              />
            ) : (
              <select
                value={prixSuggere !== null ? prixSuggere : ""}
                onChange={(e) => setPrixSuggere(e.target.value ? Number(e.target.value) : null)}
              >
                <option value="">— Sélectionner —</option>
                {LISTE_PRIX.map((p) => (
                  <option key={p} value={p}>{p} TND</option>
                ))}
                {prixSuggere !== null && !LISTE_PRIX.includes(prixSuggere) && (
                  <option value={prixSuggere}>{prixSuggere} TND</option>
                )}
              </select>
            )}
          </div>
          <div className="form-actions">
            <button className="btn secondary" onClick={() => setModalMvtOuvert(false)}>Annuler</button>
            <button className="btn" onClick={() => enregistrerMouvement()}>Enregistrer</button>
          </div>
        </Modal>
      )}

      {/* Modal : modification groupée du prix des mouvements sélectionnés */}
      {modalPrixGroupeOuvert && (
        <Modal
          title={`Modifier le prix de ${selectionnes.size} mouvement${selectionnes.size > 1 ? "s" : ""}`}
          onClose={() => setModalPrixGroupeOuvert(false)}
        >
          {erreurPrixGroupe && <p className="error-msg">{erreurPrixGroupe}</p>}
          <p style={{ marginBottom: "0.75rem", color: "var(--text-muted, #666)" }}>
            Le même prix sera appliqué à tous les mouvements sélectionnés. Les mouvements déjà facturés
            et les mouvements offerts sont ignorés.
          </p>
          <div className="form-field" style={{ marginBottom: "1rem" }}>
            <label>Nouveau prix (TND)</label>
            <input
              type="number"
              min="0"
              step="any"
              list="liste-prix-groupe"
              value={nouveauPrixGroupe}
              onChange={(e) => setNouveauPrixGroupe(e.target.value)}
            />
            <datalist id="liste-prix-groupe">
              {LISTE_PRIX.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
          </div>
          <div className="form-actions">
            <button className="btn secondary" onClick={() => setModalPrixGroupeOuvert(false)}>Annuler</button>
            <button className="btn" onClick={appliquerPrixGroupe}>Appliquer</button>
          </div>
        </Modal>
      )}

      {/* Modal : doublons suspects (même date + client + circuit + heure, hors mouvements offerts) */}
      {modalDoublonsOuvert && (
        <Modal title="Doublons suspects" onClose={() => setModalDoublonsOuvert(false)}>
          {erreurDoublons && <p className="error-msg">{erreurDoublons}</p>}
          <p style={{ marginBottom: "0.75rem", color: "var(--text-muted, #666)" }}>
            Mouvements ayant la même date, le même client, le même circuit et la même heure, sur la période
            affichée ({dateDu || "…"} → {dateAu || "…"}). Supprimez ceux en trop ; un mouvement déjà facturé
            ne peut pas être supprimé.
          </p>
          {chargementDoublons ? (
            <p>Chargement…</p>
          ) : groupesDoublons.length === 0 ? (
            <p>Aucun doublon trouvé sur cette période.</p>
          ) : (
            groupesDoublons.map((g) => {
              const premier = g.mouvements[0];
              return (
                <div
                  key={`${g.date}-${g.heure}-${g.client_id}-${g.circuit_id}`}
                  style={{ border: "1px solid #e5e7eb", borderRadius: 8, padding: "0.6rem", marginBottom: "0.75rem" }}
                >
                  <strong>
                    {g.date.split("-").reverse().join("/")} à {g.heure.slice(0, 5)} — {premier?.client?.nom_societe ?? `client ${g.client_id}`}
                  </strong>
                  <div style={{ fontSize: "0.85rem", color: "#6b7280", marginBottom: "0.4rem" }}>
                    {premier?.circuit ? `${premier.circuit.point_depart} → ${premier.circuit.point_arrivee}` : `circuit ${g.circuit_id}`}
                  </div>
                  {g.mouvements.map((m) => (
                    <div
                      key={m.id}
                      style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", padding: "0.25rem 0" }}
                    >
                      <span style={{ fontSize: "0.88rem" }}>
                        #{m.id} — {m.chauffeur ? `${m.chauffeur.prenom} ${m.chauffeur.nom}` : "sans chauffeur"}
                        {" · "}{m.vehicule?.matricule ?? "sans véhicule"}
                        {" · "}{m.prix_applique} TND
                        {" · "}{m.facture_id ? "Facturé" : "Non facturé"}
                      </span>
                      <button
                        className="btn-link"
                        disabled={m.facture_id !== null}
                        title={m.facture_id !== null ? "Déjà facturé : suppression impossible" : "Supprimer ce mouvement"}
                        onClick={() => supprimerDoublon(m)}
                      >
                        Supprimer
                      </button>
                    </div>
                  ))}
                </div>
              );
            })
          )}
          <div className="form-actions">
            <button className="btn secondary" onClick={() => setModalDoublonsOuvert(false)}>Fermer</button>
          </div>
        </Modal>
      )}

      {/* Modal : duplication groupée à une nouvelle date (mouvements à refaire) */}
      {modalDateGroupeOuvert && (
        <Modal
          title={`Dupliquer ${selectionnes.size} mouvement${selectionnes.size > 1 ? "s" : ""} à une nouvelle date`}
          onClose={() => setModalDateGroupeOuvert(false)}
        >
          {erreurDateGroupe && <p className="error-msg">{erreurDateGroupe}</p>}
          <p style={{ marginBottom: "0.75rem", color: "var(--text-muted, #666)" }}>
            Les mouvements sélectionnés seront conservés tels quels ; une copie de chacun sera créée
            à la date choisie ci-dessous (non facturée). Si vous ne renseignez pas d'heure, chaque copie
            garde l'heure de son mouvement d'origine.
          </p>
          <div className="form-field" style={{ marginBottom: "1rem" }}>
            <label>Nouvelle date</label>
            <input
              type="date"
              value={nouvelleDateGroupe}
              onChange={(e) => setNouvelleDateGroupe(e.target.value)}
            />
          </div>
          <div className="form-field" style={{ marginBottom: "1rem" }}>
            <label>Nouvelle heure (optionnel)</label>
            <input
              type="time"
              value={nouvelleHeureGroupe}
              onChange={(e) => setNouvelleHeureGroupe(e.target.value)}
            />
          </div>
          <div className="form-actions">
            <button className="btn secondary" onClick={() => setModalDateGroupeOuvert(false)}>Annuler</button>
            <button className="btn" onClick={() => appliquerDateGroupe()}>Dupliquer</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
