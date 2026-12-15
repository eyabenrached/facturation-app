import enum
from datetime import date, time, datetime

from sqlalchemy import (
    String, Integer, Date, Time, DateTime, ForeignKey, Numeric, Enum, Text, Boolean, func
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class StatutFacture(str, enum.Enum):
    payee = "payee"
    impayee = "impayee"
    partielle = "partielle"


class RoleUtilisateur(str, enum.Enum):
    administrateur = "administrateur"
    gestionnaire = "gestionnaire"


class TypeVehicule(str, enum.Enum):
    mini_bus = "mini_bus"
    microbus = "microbus"
    bus = "bus"
    quatre_quatre = "quatre_quatre"


class CategorieDepense(str, enum.Enum):
    """Catégories de dépenses d'exploitation, utilisées pour le module financier."""

    salaire_chauffeur = "salaire_chauffeur"
    cnss = "cnss"
    carburant = "carburant"
    entretien = "entretien"
    assurance = "assurance"
    taxe = "taxe"
    autre = "autre"


class EtatReservation(str, enum.Enum):
    en_attente = "en_attente"
    option = "option"
    confirmee = "confirmee"
    refusee = "refusee"
    annulee = "annulee"


class TypePension(str, enum.Enum):
    sans_pension = "sans_pension"
    petit_dejeuner = "petit_dejeuner"
    demi_pension = "demi_pension"
    pension_complete = "pension_complete"
    all_inclusive = "all_inclusive"


class Utilisateur(Base):
    __tablename__ = "utilisateurs"

    id: Mapped[int] = mapped_column(primary_key=True)
    nom: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(150), unique=True, index=True)
    mot_de_passe_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[RoleUtilisateur] = mapped_column(
        Enum(RoleUtilisateur, name="role_utilisateur"), default=RoleUtilisateur.gestionnaire
    )
    actif: Mapped[bool] = mapped_column(default=True)
    date_creation: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())


class Chauffeur(Base):
    __tablename__ = "chauffeurs"

    id: Mapped[int] = mapped_column(primary_key=True)
    nom: Mapped[str] = mapped_column(String(100))
    prenom: Mapped[str] = mapped_column(String(100))
    cin: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    telephone: Mapped[str] = mapped_column(String(30))
    date_embauche: Mapped[date] = mapped_column(Date)
    date_fin_contrat: Mapped[date | None] = mapped_column(Date, nullable=True)
    # Désactivé automatiquement (jamais supprimé physiquement) dès que
    # date_fin_contrat est dépassée : voir desactiver_chauffeurs_expires()
    # dans routers/chauffeurs.py. Un chauffeur inactif disparaît des listes
    # de sélection pour les nouveaux mouvements/dépenses mais reste visible,
    # avec son nom, sur tous les mouvements passés qui lui sont liés.
    actif: Mapped[bool] = mapped_column(default=True)

    mouvements: Mapped[list["Mouvement"]] = relationship(back_populates="chauffeur")
    depenses: Mapped[list["Depense"]] = relationship(back_populates="chauffeur")


class Client(Base):
    __tablename__ = "clients"

    id: Mapped[int] = mapped_column(primary_key=True)
    nom_societe: Mapped[str] = mapped_column(String(150), unique=True, index=True)
    responsable: Mapped[str] = mapped_column(String(100))
    telephone: Mapped[str] = mapped_column(String(30))
    email: Mapped[str] = mapped_column(String(150))
    adresse: Mapped[str | None] = mapped_column(String(255), default=None, nullable=True)
    matricule_fiscal: Mapped[str | None] = mapped_column(String(50), default=None, nullable=True)
    taux_tva: Mapped[float] = mapped_column(Numeric(5, 2), default=19)
    remise: Mapped[float] = mapped_column(Numeric(5, 2), default=0)

    mouvements: Mapped[list["Mouvement"]] = relationship(back_populates="client")
    factures: Mapped[list["Facture"]] = relationship(back_populates="client")
    tarifs: Mapped[list["TarifClient"]] = relationship(back_populates="client")


class Agence(Base):
    __tablename__ = "agences"

    id: Mapped[int] = mapped_column(primary_key=True)
    nom_agence: Mapped[str] = mapped_column(String(150), unique=True, index=True)
    responsable: Mapped[str] = mapped_column(String(100))
    telephone: Mapped[str] = mapped_column(String(30))
    email: Mapped[str] = mapped_column(String(150))

    vehicules: Mapped[list["Vehicule"]] = relationship(back_populates="agence")


class Vehicule(Base):
    __tablename__ = "vehicules"

    id: Mapped[int] = mapped_column(primary_key=True)
    matricule: Mapped[str] = mapped_column(String(30), unique=True, index=True)
    agence_id: Mapped[int] = mapped_column(ForeignKey("agences.id"))
    type_vehicule: Mapped[TypeVehicule] = mapped_column(
        Enum(TypeVehicule, name="type_vehicule"), default=TypeVehicule.mini_bus
    )
    ambiance_voyage: Mapped[str | None] = mapped_column(String(100), nullable=True)
    remarque: Mapped[str | None] = mapped_column(Text, nullable=True)
    nb_places: Mapped[int | None] = mapped_column(nullable=True)

    agence: Mapped["Agence"] = relationship(back_populates="vehicules")
    mouvements: Mapped[list["Mouvement"]] = relationship(back_populates="vehicule")
    depenses: Mapped[list["Depense"]] = relationship(back_populates="vehicule")


class Circuit(Base):
    __tablename__ = "circuits"

    id: Mapped[int] = mapped_column(primary_key=True)
    point_depart: Mapped[str] = mapped_column(String(150))
    point_arrivee: Mapped[str] = mapped_column(String(150))
    prix_jour: Mapped[float] = mapped_column(Numeric(10, 3))
    prix_nuit: Mapped[float] = mapped_column(Numeric(10, 3))

    mouvements: Mapped[list["Mouvement"]] = relationship(back_populates="circuit")
    tarifs: Mapped[list["TarifClient"]] = relationship(back_populates="circuit")


class TarifClient(Base):
    """Surcharge de prix pour un couple client + circuit (+ créneau horaire optionnel)."""

    __tablename__ = "tarifs_clients"

    id: Mapped[int] = mapped_column(primary_key=True)
    client_id: Mapped[int] = mapped_column(ForeignKey("clients.id"))
    circuit_id: Mapped[int] = mapped_column(ForeignKey("circuits.id"))
    type_vehicule: Mapped[TypeVehicule | None] = mapped_column(
        Enum(TypeVehicule, name="type_vehicule"), nullable=True
    )
    heure_debut: Mapped[time | None] = mapped_column(Time, nullable=True)
    heure_fin: Mapped[time | None] = mapped_column(Time, nullable=True)
    prix: Mapped[float] = mapped_column(Numeric(10, 3))

    client: Mapped["Client"] = relationship(back_populates="tarifs")
    circuit: Mapped["Circuit"] = relationship(back_populates="tarifs")


class Mouvement(Base):
    __tablename__ = "mouvements"

    id: Mapped[int] = mapped_column(primary_key=True)
    date: Mapped[date] = mapped_column(Date)
    heure: Mapped[time] = mapped_column(Time)
    client_id: Mapped[int] = mapped_column(ForeignKey("clients.id"))
    circuit_id: Mapped[int] = mapped_column(ForeignKey("circuits.id"))
    chauffeur_id: Mapped[int | None] = mapped_column(ForeignKey("chauffeurs.id"), nullable=True)
    vehicule_id: Mapped[int | None] = mapped_column(ForeignKey("vehicules.id"), nullable=True)
    transporteur_id: Mapped[int | None] = mapped_column(ForeignKey("agences.id"), nullable=True)
    nb_personnes: Mapped[int | None] = mapped_column(nullable=True)
    prix_applique: Mapped[float] = mapped_column(Numeric(10, 3))
    # Véhicule offert gratuitement (ex : complément de places) : prix = 0, jamais mémorisé comme tarif client.
    offert: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    # Remarque libre sur le mouvement (usage interne, n'apparaît pas sur la facture).
    remarque: Mapped[str | None] = mapped_column(String(500), nullable=True)
    # Remplacement de véhicule : type demandé par le client quand le véhicule fourni est d'un autre type
    # (ex : microbus demandé, mini bus fourni) et règle de prix retenue : demande | fourni | manuel.
    type_vehicule_demande: Mapped[TypeVehicule | None] = mapped_column(
        Enum(TypeVehicule, name="type_vehicule"), nullable=True
    )
    mode_prix_remplacement: Mapped[str | None] = mapped_column(String(10), nullable=True)
    facture_id: Mapped[int | None] = mapped_column(ForeignKey("factures.id"), nullable=True)

    client: Mapped["Client"] = relationship(back_populates="mouvements")
    circuit: Mapped["Circuit"] = relationship(back_populates="mouvements")
    chauffeur: Mapped["Chauffeur | None"] = relationship(back_populates="mouvements")
    vehicule: Mapped["Vehicule | None"] = relationship(back_populates="mouvements")
    transporteur: Mapped["Agence | None"] = relationship(foreign_keys=[transporteur_id])
    facture: Mapped["Facture | None"] = relationship(back_populates="mouvements")


class MouvementLocation(Base):
    """Mouvement de location indépendant de la facturation classique : client, circuit et
    prix sont saisis librement (texte/numérique), sans lien avec les tables
    référentielles Client/Circuit. Peut néanmoins être rattaché à une FactureLocation."""

    __tablename__ = "mouvements_location"

    id: Mapped[int] = mapped_column(primary_key=True)
    date: Mapped[date] = mapped_column(Date)
    heure: Mapped[time] = mapped_column(Time)  # heure de depart
    heure_arrivee: Mapped[time | None] = mapped_column(Time, nullable=True)
    client: Mapped[str] = mapped_column(String(150))
    circuit: Mapped[str] = mapped_column(String(200))
    prix: Mapped[float] = mapped_column(Numeric(10, 3))
    chauffeur_id: Mapped[int | None] = mapped_column(ForeignKey("chauffeurs.id"), nullable=True)
    vehicule_id: Mapped[int | None] = mapped_column(ForeignKey("vehicules.id"), nullable=True)
    transporteur_id: Mapped[int | None] = mapped_column(ForeignKey("agences.id"), nullable=True)
    nb_personnes: Mapped[int | None] = mapped_column(nullable=True)
    remarque: Mapped[str | None] = mapped_column(Text, nullable=True)
    facture_id: Mapped[int | None] = mapped_column(ForeignKey("factures_location.id"), nullable=True)

    chauffeur: Mapped["Chauffeur | None"] = relationship(foreign_keys=[chauffeur_id])
    vehicule: Mapped["Vehicule | None"] = relationship(foreign_keys=[vehicule_id])
    transporteur: Mapped["Agence | None"] = relationship(foreign_keys=[transporteur_id])
    facture: Mapped["FactureLocation | None"] = relationship(back_populates="mouvements")


class FactureLocation(Base):
    """Facture indépendante, adossée aux MouvementLocation. Le client y est un texte
    libre (pas de FK vers la table Client) et le taux de TVA est saisi manuellement,
    faute de fiche client associée."""

    __tablename__ = "factures_location"

    id: Mapped[int] = mapped_column(primary_key=True)
    client: Mapped[str] = mapped_column(String(150))
    numero_facture: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    date_debut: Mapped[date] = mapped_column(Date)
    date_fin: Mapped[date] = mapped_column(Date)
    montant_ht: Mapped[float] = mapped_column(Numeric(12, 3))
    taux_tva: Mapped[float] = mapped_column(Numeric(5, 2))
    montant_tva: Mapped[float] = mapped_column(Numeric(12, 3))
    montant_ttc: Mapped[float] = mapped_column(Numeric(12, 3))
    statut: Mapped[StatutFacture] = mapped_column(
        Enum(StatutFacture, name="statut_facture"), default=StatutFacture.impayee
    )
    date_creation: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    date_paiement: Mapped[date | None] = mapped_column(Date, nullable=True)

    mouvements: Mapped[list["MouvementLocation"]] = relationship(back_populates="facture")


class Facture(Base):
    __tablename__ = "factures"

    id: Mapped[int] = mapped_column(primary_key=True)
    client_id: Mapped[int] = mapped_column(ForeignKey("clients.id"))
    numero_facture: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    date_debut: Mapped[date] = mapped_column(Date)
    date_fin: Mapped[date] = mapped_column(Date)
    montant_ht: Mapped[float] = mapped_column(Numeric(12, 3))
    taux_tva: Mapped[float] = mapped_column(Numeric(5, 2))
    montant_tva: Mapped[float] = mapped_column(Numeric(12, 3))
    montant_ttc: Mapped[float] = mapped_column(Numeric(12, 3))
    statut: Mapped[StatutFacture] = mapped_column(
        Enum(StatutFacture, name="statut_facture"), default=StatutFacture.impayee
    )
    date_creation: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    date_paiement: Mapped[date | None] = mapped_column(Date, nullable=True)

    # Type de facture : "detaillee" (une ligne par mouvement, comportement
    # historique) ou "recap_heures" (une ligne par heure de départ, avec le
    # nombre de mouvements et le montant total réel de cette heure — calculé
    # automatiquement à partir des mouvements liés, pas de saisie manuelle).
    type_facture: Mapped[str] = mapped_column(String(20), default="detaillee")

    # Timbre fiscal (1 DT), ajouté au TTC. 0 pour les clients à TVA 0 % et
    # pour les factures créées avant l'introduction du timbre.
    timbre: Mapped[float] = mapped_column(Numeric(6, 3), default=0, server_default="0")

    client: Mapped["Client"] = relationship(back_populates="factures")
    mouvements: Mapped[list["Mouvement"]] = relationship(back_populates="facture")


class Depense(Base):
    """Dépense d'exploitation de l'entreprise : carburant, entretien, assurance,
    CNSS/charges sociales, salaires chauffeurs, taxes ou toute autre charge.

    vehicule_id et chauffeur_id sont optionnels et permettent de rattacher une
    dépense à un véhicule ou à un chauffeur précis (ex. plein de carburant sur
    un véhicule donné, salaire d'un chauffeur donné) pour calculer le bénéfice
    par véhicule / par chauffeur. Une dépense générale de l'entreprise (loyer,
    taxe globale, etc.) peut laisser les deux champs vides.
    """

    __tablename__ = "depenses"

    id: Mapped[int] = mapped_column(primary_key=True)
    categorie: Mapped[CategorieDepense] = mapped_column(
        Enum(CategorieDepense, name="categorie_depense")
    )
    date: Mapped[date] = mapped_column(Date)
    montant: Mapped[float] = mapped_column(Numeric(12, 3))
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    vehicule_id: Mapped[int | None] = mapped_column(ForeignKey("vehicules.id"), nullable=True)
    chauffeur_id: Mapped[int | None] = mapped_column(ForeignKey("chauffeurs.id"), nullable=True)
    transporteur_id: Mapped[int | None] = mapped_column(ForeignKey("agences.id"), nullable=True)
    date_creation: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    vehicule: Mapped["Vehicule | None"] = relationship(back_populates="depenses")
    chauffeur: Mapped["Chauffeur | None"] = relationship(back_populates="depenses")
    transporteur: Mapped["Agence | None"] = relationship(foreign_keys=[transporteur_id])


class Conversation(Base):
    """Conversation de la messagerie interne : soit le canal général (type
    'generale', unique, contenant tous les utilisateurs actifs), soit une
    conversation privée à deux (type 'privee')."""

    __tablename__ = "conversations"

    id: Mapped[int] = mapped_column(primary_key=True)
    type: Mapped[str] = mapped_column(String(20), default="privee")
    nom: Mapped[str | None] = mapped_column(String(150), nullable=True)
    date_creation: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    membres: Mapped[list["ConversationMembre"]] = relationship(
        back_populates="conversation", cascade="all, delete-orphan"
    )
    messages: Mapped[list["Message"]] = relationship(
        back_populates="conversation", cascade="all, delete-orphan"
    )


class ConversationMembre(Base):
    """Appartenance d'un utilisateur à une conversation, avec la date de
    dernière lecture (sert à calculer le nombre de messages non lus)."""

    __tablename__ = "conversation_membres"

    id: Mapped[int] = mapped_column(primary_key=True)
    conversation_id: Mapped[int] = mapped_column(ForeignKey("conversations.id"))
    utilisateur_id: Mapped[int] = mapped_column(ForeignKey("utilisateurs.id"))
    dernier_lu_a: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    date_ajout: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    conversation: Mapped["Conversation"] = relationship(back_populates="membres")
    utilisateur: Mapped["Utilisateur"] = relationship()


class Message(Base):
    """Message envoyé dans une conversation de la messagerie interne."""

    __tablename__ = "messages"

    id: Mapped[int] = mapped_column(primary_key=True)
    conversation_id: Mapped[int] = mapped_column(ForeignKey("conversations.id"))
    expediteur_id: Mapped[int] = mapped_column(ForeignKey("utilisateurs.id"))
    contenu: Mapped[str] = mapped_column(Text)
    date_envoi: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    conversation: Mapped["Conversation"] = relationship(back_populates="messages")
    expediteur: Mapped["Utilisateur"] = relationship()


class ParametresApp(Base):
    """Réglages globaux de l'application, valables pour tous les utilisateurs.

    Une seule ligne (id=1) est utilisée en pratique. Créée automatiquement
    au démarrage de l'application si elle n'existe pas encore.
    """

    __tablename__ = "parametres_app"

    id: Mapped[int] = mapped_column(primary_key=True)
    duplication_mouvements_active: Mapped[bool] = mapped_column(default=True)
    prix_automatique_actif: Mapped[bool] = mapped_column(default=True)


# ================================================================
# Module Réservations Hôtels
# ================================================================

class Hotel(Base):
    """Référentiel des hôtels partenaires : ville/pays/catégorie, coordonnées
    et contact réservation. Un hôtel peut être désactivé (actif=False) sans
    être supprimé s'il est déjà lié à des réservations existantes."""

    __tablename__ = "hotels"

    id: Mapped[int] = mapped_column(primary_key=True)
    nom: Mapped[str] = mapped_column(String(150), index=True)
    ville: Mapped[str] = mapped_column(String(100))
    pays: Mapped[str] = mapped_column(String(100))
    categorie_etoiles: Mapped[int | None] = mapped_column(Integer, nullable=True)
    adresse: Mapped[str | None] = mapped_column(String(255), nullable=True)
    telephone: Mapped[str | None] = mapped_column(String(30), nullable=True)
    email: Mapped[str | None] = mapped_column(String(150), nullable=True)
    contact_reservation: Mapped[str | None] = mapped_column(String(150), nullable=True)
    observations: Mapped[str | None] = mapped_column(Text, nullable=True)
    actif: Mapped[bool] = mapped_column(default=True)


class DossierHotel(Base):
    """Dossier hôtelier : arrivée/départ d'un groupe (agence + circuit),
    informations de vol, et une ou plusieurs réservations hôtelières. Le
    statut global (`statut_global`) n'est pas stocké : il est calculé à la
    volée à partir de l'état des réservations liées, pour ne jamais se
    désynchroniser d'une modification faite sur une réservation."""

    __tablename__ = "dossiers_hotels"

    id: Mapped[int] = mapped_column(primary_key=True)
    numero_dossier: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    # Agence et circuit sont saisis à la main (texte libre) : ils ne sont plus
    # liés aux tables agences / circuits. Les anciennes colonnes agence_id et
    # circuit_id restent en base pour les dossiers existants (recopiés dans
    # agence_nom / circuit_nom à la migration) mais ne sont plus utilisées.
    agence_nom: Mapped[str | None] = mapped_column(String(150), nullable=True)
    circuit_nom: Mapped[str | None] = mapped_column(String(200), nullable=True)
    date_arrivee: Mapped[date | None] = mapped_column(Date, nullable=True)
    heure_arrivee: Mapped[time | None] = mapped_column(Time, nullable=True)
    numero_vol_arrivee: Mapped[str | None] = mapped_column(String(30), nullable=True)
    compagnie_arrivee: Mapped[str | None] = mapped_column(String(100), nullable=True)
    date_depart: Mapped[date | None] = mapped_column(Date, nullable=True)
    heure_depart: Mapped[time | None] = mapped_column(Time, nullable=True)
    numero_vol_depart: Mapped[str | None] = mapped_column(String(30), nullable=True)
    compagnie_depart: Mapped[str | None] = mapped_column(String(100), nullable=True)
    nb_personnes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    nb_chambres: Mapped[int | None] = mapped_column(Integer, nullable=True)
    observations: Mapped[str | None] = mapped_column(Text, nullable=True)
    date_creation: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    reservations: Mapped[list["ReservationHotel"]] = relationship(
        back_populates="dossier", cascade="all, delete-orphan", order_by="ReservationHotel.date_arrivee"
    )
    historique: Mapped[list["HistoriqueDossierHotel"]] = relationship(
        back_populates="dossier",
        cascade="all, delete-orphan",
        order_by="HistoriqueDossierHotel.date_action",
    )

    @property
    def statut_global(self) -> str:
        """Calculé à partir des états des réservations liées :
        - aucune réservation, ou au moins une en attente/option/refusée non
          résolue → "en_cours" (le dossier a encore du travail à faire) ;
        - toutes annulées → "annule" ;
        - toutes confirmées ou annulées (au moins une confirmée) → "confirme"."""
        etats = [r.etat for r in self.reservations]
        if not etats:
            return "en_cours"
        if all(e == EtatReservation.annulee for e in etats):
            return "annule"
        if all(e in (EtatReservation.confirmee, EtatReservation.annulee) for e in etats) and any(
            e == EtatReservation.confirmee for e in etats
        ):
            return "confirme"
        return "en_cours"


class ReservationHotel(Base):
    """Une réservation hôtelière au sein d'un dossier : un hôtel, une période
    de séjour, une répartition de chambres et un état. Si l'état est
    "refusee", `hotel_remplacement_id` peut pointer vers l'hôtel de
    repli choisi. `nb_nuits` n'est pas stocké : calculé depuis les dates."""

    __tablename__ = "reservations_hotels"

    id: Mapped[int] = mapped_column(primary_key=True)
    dossier_id: Mapped[int] = mapped_column(ForeignKey("dossiers_hotels.id", ondelete="CASCADE"))
    hotel_id: Mapped[int] = mapped_column(ForeignKey("hotels.id"))
    date_arrivee: Mapped[date] = mapped_column(Date)
    date_depart: Mapped[date] = mapped_column(Date)
    nb_personnes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    nb_chambres: Mapped[int | None] = mapped_column(Integer, nullable=True)
    chambres_single: Mapped[int] = mapped_column(Integer, default=0)
    chambres_double: Mapped[int] = mapped_column(Integer, default=0)
    chambres_twin: Mapped[int] = mapped_column(Integer, default=0)
    chambres_triple: Mapped[int] = mapped_column(Integer, default=0)
    type_pension: Mapped[TypePension | None] = mapped_column(
        Enum(TypePension, name="type_pension"), nullable=True
    )
    etat: Mapped[EtatReservation] = mapped_column(
        Enum(EtatReservation, name="etat_reservation"), default=EtatReservation.en_attente
    )
    hotel_remplacement_id: Mapped[int | None] = mapped_column(ForeignKey("hotels.id"), nullable=True)
    observations: Mapped[str | None] = mapped_column(Text, nullable=True)

    dossier: Mapped["DossierHotel"] = relationship(back_populates="reservations")
    hotel: Mapped["Hotel"] = relationship(foreign_keys=[hotel_id])
    hotel_remplacement: Mapped["Hotel | None"] = relationship(foreign_keys=[hotel_remplacement_id])

    @property
    def nb_nuits(self) -> int:
        if not self.date_arrivee or not self.date_depart:
            return 0
        delta = (self.date_depart - self.date_arrivee).days
        return delta if delta > 0 else 0


class HistoriqueDossierHotel(Base):
    """Journal des actions effectuées sur un dossier hôtelier (création,
    modification, ajout/modification/suppression d'une réservation)."""

    __tablename__ = "historique_dossiers_hotels"

    id: Mapped[int] = mapped_column(primary_key=True)
    dossier_id: Mapped[int] = mapped_column(
        ForeignKey("dossiers_hotels.id", ondelete="CASCADE"), index=True
    )
    date_action: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    action: Mapped[str] = mapped_column(String(100))
    details: Mapped[str | None] = mapped_column(Text, nullable=True)
    utilisateur_id: Mapped[int | None] = mapped_column(
        ForeignKey("utilisateurs.id", ondelete="SET NULL"), nullable=True
    )

    dossier: Mapped["DossierHotel"] = relationship(back_populates="historique")
    utilisateur: Mapped["Utilisateur | None"] = relationship(foreign_keys=[utilisateur_id])
