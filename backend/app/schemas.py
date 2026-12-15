from datetime import date, time, datetime
from typing import Literal
from pydantic import BaseModel, EmailStr, ConfigDict, Field
from .models import (
    StatutFacture, RoleUtilisateur, TypeVehicule, CategorieDepense,
    EtatReservation, TypePension,
)


# ---------- Authentification / Utilisateurs ----------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UtilisateurCreate(BaseModel):
    nom: str
    email: EmailStr
    password: str
    role: RoleUtilisateur = RoleUtilisateur.gestionnaire


class UtilisateurUpdate(BaseModel):
    nom: str
    email: EmailStr
    role: RoleUtilisateur
    password: str | None = None  # si fourni, réinitialise le mot de passe


class UtilisateurOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    nom: str
    email: EmailStr
    role: RoleUtilisateur
    actif: bool


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    utilisateur: UtilisateurOut


# ---------- Messagerie interne ----------
class MessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    conversation_id: int
    expediteur_id: int
    contenu: str
    date_envoi: datetime
    expediteur: UtilisateurOut | None = None


class MessageCreate(BaseModel):
    contenu: str


class ConversationPriveeCreate(BaseModel):
    utilisateur_id: int


class ConversationDetailOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    type: str
    nom: str | None = None
    date_creation: datetime
    membres: list[UtilisateurOut] = []
    dernier_message: MessageOut | None = None
    non_lus: int = 0


# ---------- Chauffeurs ----------
class ChauffeurBase(BaseModel):
    nom: str
    prenom: str
    cin: str
    telephone: str
    date_embauche: date
    date_fin_contrat: date | None = None


class ChauffeurCreate(ChauffeurBase):
    pass


class ChauffeurOut(ChauffeurBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    actif: bool = True


# ---------- Clients ----------
class ClientBase(BaseModel):
    nom_societe: str
    responsable: str
    telephone: str
    email: EmailStr
    adresse: str | None = None
    matricule_fiscal: str | None = None
    taux_tva: float = 19
    remise: float = 0


class ClientCreate(ClientBase):
    pass


class ClientOut(ClientBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


# ---------- Agences ----------
class AgenceBase(BaseModel):
    nom_agence: str
    responsable: str
    telephone: str
    email: EmailStr


class AgenceCreate(AgenceBase):
    pass


class AgenceOut(AgenceBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


# ---------- Véhicules ----------
class VehiculeBase(BaseModel):
    matricule: str
    agence_id: int
    type_vehicule: TypeVehicule = TypeVehicule.mini_bus
    ambiance_voyage: str | None = None
    remarque: str | None = None
    nb_places: int | None = None


class VehiculeCreate(VehiculeBase):
    pass


class VehiculeOut(VehiculeBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    agence: AgenceOut | None = None


# ---------- Circuits ----------
class CircuitBase(BaseModel):
    point_depart: str
    point_arrivee: str
    prix_jour: float
    prix_nuit: float


class CircuitCreate(CircuitBase):
    pass


class CircuitOut(CircuitBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


# ---------- Tarifs spécifiques client ----------
class TarifClientBase(BaseModel):
    client_id: int
    circuit_id: int
    type_vehicule: TypeVehicule | None = None  # None = valable pour tous les types
    heure_debut: time | None = None
    heure_fin: time | None = None
    prix: float


class TarifClientCreate(TarifClientBase):
    pass


class TarifClientOut(TarifClientBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    circuit: CircuitOut | None = None


class TarifsSuppressionGroupee(BaseModel):
    ids: list[int]


# ---------- Mouvements ----------
class MouvementBase(BaseModel):
    date: date
    heure: time
    client_id: int
    circuit_id: int
    chauffeur_id: int | None = None
    vehicule_id: int | None = None
    transporteur_id: int | None = None
    nb_personnes: int | None = None
    offert: bool = False
    remarque: str | None = Field(default=None, max_length=500)
    # Remplacement : type demandé par le client (si différent du véhicule fourni) et règle de prix.
    type_vehicule_demande: TypeVehicule | None = None
    mode_prix_remplacement: Literal["demande", "fourni", "manuel"] | None = None


class MouvementCreate(MouvementBase):
    """prix_applique est calculé côté serveur si non fourni."""
    prix_applique: float | None = None
    # Doublon (même date + client + circuit + heure) : True pour enregistrer malgré l'avertissement.
    forcer: bool = False


class MouvementOut(MouvementBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    prix_applique: float
    facture_id: int | None = None
    client: ClientOut | None = None
    circuit: CircuitOut | None = None
    chauffeur: ChauffeurOut | None = None
    vehicule: VehiculeOut | None = None
    transporteur: AgenceOut | None = None


class MouvementsDupliquerGroupeIn(BaseModel):
    """Duplication groupée à une nouvelle date pour une sélection de mouvements (à refaire)."""
    ids: list[int]
    nouvelle_date: date
    # Optionnelle : si fournie, remplace l'heure de toutes les copies ;
    # sinon chaque copie garde l'heure du mouvement d'origine.
    nouvelle_heure: time | None = None
    # True pour créer les copies même si certaines tombent sur un doublon (avertissement ignoré).
    forcer: bool = False


class MouvementsPrixGroupeIn(BaseModel):
    """Modification groupée du prix pour une sélection de mouvements."""
    ids: list[int]
    nouveau_prix: float = Field(ge=0)


class MouvementsDoublonsGroupeOut(BaseModel):
    """Groupe de mouvements non offerts partageant la même date + client + circuit + heure."""
    date: date
    heure: time
    client_id: int
    circuit_id: int
    mouvements: list[MouvementOut]


class MouvementsPrixGroupeOut(BaseModel):
    modifies: int
    ignores_factures: list[int] = []
    ignores_offerts: list[int] = []


# ---------- Mouvements Location (indépendants de la facturation) ----------
class MouvementLocationBase(BaseModel):
    date: date
    heure: time  # heure de depart
    heure_arrivee: time | None = None
    client: str
    circuit: str
    prix: float
    chauffeur_id: int | None = None
    vehicule_id: int | None = None
    transporteur_id: int | None = None
    nb_personnes: int | None = None
    remarque: str | None = None


class MouvementLocationCreate(MouvementLocationBase):
    pass


class MouvementLocationOut(MouvementLocationBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    facture_id: int | None = None
    chauffeur: ChauffeurOut | None = None
    vehicule: VehiculeOut | None = None
    transporteur: AgenceOut | None = None


# ---------- Factures Location ----------
class FactureLocationGenerateRequest(BaseModel):
    client: str  # doit correspondre (insensible à la casse/espaces) au champ "client" des mouvements
    date_debut: date
    date_fin: date
    numero_facture: str  # pré-rempli automatiquement côté frontend, modifiable avant validation
    taux_tva: float = 19  # saisi manuellement : pas de fiche client associée


class FactureLocationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    client: str
    numero_facture: str
    date_debut: date
    date_fin: date
    montant_ht: float
    taux_tva: float
    montant_tva: float
    montant_ttc: float
    statut: StatutFacture
    date_creation: datetime
    date_paiement: date | None = None
    mouvements: list[MouvementLocationOut] = []


# ---------- Récapitulatif transporteurs (chrono par heure) ----------
class RecapLigneOut(BaseModel):
    heure: time
    comptes: dict[str, int]
    total: int


class RecapTransporteursOut(BaseModel):
    transporteurs: list[AgenceOut]
    lignes: list[RecapLigneOut]
    totaux: dict[str, int]
    total_general: int


# ---------- Factures ----------
class FactureGenerateRequest(BaseModel):
    client_id: int
    date_debut: date
    date_fin: date
    numero_facture: str  # pré-rempli automatiquement côté frontend, modifiable avant validation
    # "detaillee" (par défaut, une ligne par mouvement) ou "recap_heures"
    # (une ligne par heure de départ, regroupement automatique).
    type_facture: str = "detaillee"


class FactureOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    client_id: int
    numero_facture: str
    date_debut: date
    date_fin: date
    montant_ht: float
    taux_tva: float
    montant_tva: float
    montant_ttc: float
    timbre: float = 0
    statut: StatutFacture
    date_creation: datetime
    date_paiement: date | None = None
    type_facture: str = "detaillee"
    client: ClientOut | None = None
    mouvements: list[MouvementOut] = []


class FactureListeOut(BaseModel):
    """Facture sans ses mouvements : utilisée pour la liste (beaucoup plus léger)."""
    model_config = ConfigDict(from_attributes=True)
    id: int
    client_id: int
    numero_facture: str
    date_debut: date
    date_fin: date
    montant_ht: float
    taux_tva: float
    montant_tva: float
    montant_ttc: float
    timbre: float = 0
    statut: StatutFacture
    date_creation: datetime
    date_paiement: date | None = None
    type_facture: str = "detaillee"
    client: ClientOut | None = None


class FactureStatutUpdate(BaseModel):
    statut: StatutFacture
    date_paiement: date | None = None


class NextNumeroOut(BaseModel):
    numero_suggere: str


# ---------- Paramètres de l'application (réglages admin) ----------
class ParametresOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    duplication_mouvements_active: bool
    prix_automatique_actif: bool


class ParametresUpdate(BaseModel):
    duplication_mouvements_active: bool | None = None
    prix_automatique_actif: bool | None = None


# ---------- Fiche client détaillée ----------
class ClientFicheOut(BaseModel):
    """Vue agrégée d'un client : ses tarifs spécifiques, son historique de
    mouvements, ses factures et son chiffre d'affaires cumulé (facturé et encaissé)."""
    client: ClientOut
    tarifs: list[TarifClientOut] = []
    mouvements: list[MouvementOut] = []
    factures: list[FactureOut] = []
    nb_mouvements: int
    chiffre_affaires_facture: float  # somme TTC de toutes les factures
    chiffre_affaires_encaisse: float  # somme TTC des factures payées uniquement
    chiffre_affaires_impaye: float  # somme TTC des factures impayées/partielles


# ---------- Dépenses (module financier) ----------
class DepenseBase(BaseModel):
    categorie: CategorieDepense
    date: date
    montant: float
    description: str | None = None
    vehicule_id: int | None = None
    chauffeur_id: int | None = None
    transporteur_id: int | None = None


class DepenseCreate(DepenseBase):
    pass


class DepenseOut(DepenseBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    date_creation: datetime
    vehicule: VehiculeOut | None = None
    chauffeur: ChauffeurOut | None = None
    transporteur: AgenceOut | None = None


# ================================================================
# Module Réservations Hôtels
# ================================================================

class HotelBase(BaseModel):
    nom: str
    ville: str
    pays: str
    categorie_etoiles: int | None = None
    adresse: str | None = None
    telephone: str | None = None
    email: str | None = None
    contact_reservation: str | None = None
    observations: str | None = None
    actif: bool = True


class HotelCreate(HotelBase):
    pass


class HotelOut(HotelBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


class ReservationHotelCreate(BaseModel):
    hotel_id: int
    date_arrivee: date
    date_depart: date
    nb_personnes: int | None = None
    nb_chambres: int | None = None
    chambres_single: int = 0
    chambres_double: int = 0
    chambres_twin: int = 0
    chambres_triple: int = 0
    type_pension: TypePension | None = None
    etat: EtatReservation = EtatReservation.en_attente
    hotel_remplacement_id: int | None = None
    observations: str | None = None


class ReservationHotelOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    dossier_id: int
    hotel_id: int
    date_arrivee: date
    date_depart: date
    nb_nuits: int
    nb_personnes: int | None
    nb_chambres: int | None
    chambres_single: int
    chambres_double: int
    chambres_twin: int
    chambres_triple: int
    type_pension: TypePension | None
    etat: EtatReservation
    hotel_remplacement_id: int | None
    observations: str | None
    hotel: HotelOut | None = None
    hotel_remplacement: HotelOut | None = None


class DossierHotelCreate(BaseModel):
    agence_nom: str | None = None
    circuit_nom: str | None = None
    date_arrivee: date | None = None
    heure_arrivee: time | None = None
    numero_vol_arrivee: str | None = None
    compagnie_arrivee: str | None = None
    date_depart: date | None = None
    heure_depart: time | None = None
    numero_vol_depart: str | None = None
    compagnie_depart: str | None = None
    nb_personnes: int | None = None
    nb_chambres: int | None = None
    observations: str | None = None


class DossierHotelOut(DossierHotelCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    numero_dossier: str
    date_creation: datetime
    statut_global: str
    reservations: list[ReservationHotelOut] = []


class NextNumeroDossierOut(BaseModel):
    numero_suggere: str