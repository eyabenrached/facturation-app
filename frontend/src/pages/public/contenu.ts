// Contenu éditorial du site vitrine uniquement.
export const VISUELS = {
  hero: "/images/visiteurs/mediterranee.webp",
  transport: "/images/visiteurs/transport.webp",
  transfert: "/images/visiteurs/transfert.webp",
  contact: "/images/visiteurs/contact.webp",
  hotel: "/images/visiteurs/hotel.webp",
  conseil: "/images/visiteurs/conseil.webp",
  excursion: "/images/visiteurs/excursion.webp",
};

export const services = [
  {
    id: "transferts",
    titre: "Transferts aéroports & hôtels",
    court: "De votre arrivée en Tunisie jusqu'à votre destination, un trajet organisé selon vos horaires et vos besoins.",
    image: VISUELS.transfert,
    alt: "Voyageurs accueillis à leur arrivée à un terminal aéroportuaire",
    description: "Préparez vos déplacements dès la réservation de votre séjour. Nous organisons les transferts entre les aéroports, les hôtels, les gares et les lieux de rendez-vous, pour les voyageurs individuels comme pour les groupes. Le choix du véhicule tient compte du nombre de passagers, des bagages et de l'itinéraire.",
    details: ["Aéroports de Tunis-Carthage, Enfidha, Monastir et Djerba", "Transferts aller, retour et inter-hôtels", "Organisation des horaires de prise en charge"],
  },
  {
    id: "circuits",
    titre: "Circuits & excursions",
    court: "Médinas, vestiges historiques, paysages du Sud et littoral : composez une découverte de la Tunisie à votre rythme.",
    image: VISUELS.excursion,
    alt: "Oasis de palmiers et paysages désertiques du Sud tunisien",
    description: "Du littoral méditerranéen aux portes du Sahara, découvrez la diversité du pays à travers des excursions d'une journée ou des circuits de plusieurs jours. Que vous souhaitiez explorer les sites historiques, découvrir les traditions locales ou admirer les paysages naturels, votre programme peut être adapté à votre groupe.",
    details: ["Excursions à la journée et circuits itinérants", "Programmes culturels et découverte des paysages", "Itinéraires pour couples, familles, groupes et séminaires"],
  },
  {
    id: "location",
    titre: "Location avec chauffeur",
    court: "Voitures, minibus et autocars pour vos circuits, déplacements professionnels et événements.",
    image: VISUELS.transport,
    alt: "Minibus et autocar de tourisme, illustration",
    description: "Vous avez besoin d'un véhicule pour une journée, plusieurs jours ou une succession de déplacements ? Nous proposons des solutions avec chauffeur adaptées à la taille de votre groupe et à la nature de votre mission. Précisez vos horaires, votre destination et les éventuels arrêts pour définir une prestation cohérente.",
    details: ["Mise à disposition selon le programme convenu", "Voitures, minibus et autocars selon les besoins", "Séminaires, événements et déplacements de groupe"],
  },
  {
    id: "hotels",
    titre: "Hôtels & réservations",
    court: "Des solutions d'hébergement adaptées à votre circuit, à votre budget et aux attentes de vos voyageurs.",
    image: VISUELS.hotel,
    alt: "Terrasse et piscine d'un hôtel méditerranéen au bord de la mer",
    description: "L'hébergement fait partie intégrante d'un voyage réussi. Nous accompagnons les demandes de réservation hôtelière en Tunisie, en tenant compte de la destination, des dates, du nombre de chambres et du type de séjour. Pour les agences partenaires, nous assurons également le suivi des dossiers liés aux prestations hôtelières.",
    details: ["Séjours balnéaires et étapes de circuits", "Demandes individuelles et groupes", "Coordination des dossiers et des réservations"],
  },
  {
    id: "partenariats",
    titre: "Partenariats agences & tour-opérateurs",
    court: "Un interlocuteur local pour coordonner les prestations de vos clients en Tunisie.",
    image: VISUELS.conseil,
    alt: "Professionnels du voyage préparant un itinéraire",
    description: "EURAFR TOURS accompagne les professionnels dans la préparation et le suivi de leurs programmes de voyage. Notre objectif est de faciliter la coordination entre transports, hébergements et excursions, tout en tenant compte des particularités de chaque dossier et du calendrier de vos clients.",
    details: ["Organisation des prestations pour les groupes", "Devis et suivi des demandes professionnelles", "Coordination et facturation des services convenus"],
  },
];

export const destinations = [
  { k: "hammamet", t: "Hammamet", s: "Plages & détente", d: "Une médina au bord de la mer, des plages lumineuses et une ambiance méditerranéenne propice à la détente." },
  { k: "sahara", t: "Le Sahara tunisien", s: "Dunes & oasis", d: "Des étendues de sable aux oasis du Sud, découvrez des paysages qui invitent à l'évasion." },
  { k: "carthage", t: "Carthage & Sidi Bou Saïd", s: "Histoire & architecture", d: "Vestiges antiques, ruelles blanches et bleues, panoramas sur le golfe de Tunis : une invitation à explorer." },
  { k: "djerba", t: "Djerba", s: "Île & traditions", d: "Une île aux paysages singuliers, entre villages, artisanat, architecture locale et plages." },
  { k: "kairouan", t: "Kairouan", s: "Patrimoine & culture", d: "Explorez les ruelles, le patrimoine architectural et les traditions artisanales de cette ville historique." },
];

export const etapes = [
  { titre: "Décrivez votre projet", texte: "Communiquez-nous vos dates, les destinations envisagées, le nombre de voyageurs et vos attentes." },
  { titre: "Échangeons sur vos besoins", texte: "Nous étudions les prestations adaptées à votre itinéraire et les précisions nécessaires à votre demande." },
  { titre: "Recevez une proposition", texte: "Les services, conditions et disponibilités sont précisés avant toute confirmation de votre programme." },
];

export const questions = [
  { q: "Pouvez-vous organiser un transfert depuis un aéroport ?", r: "Oui. Indiquez l'aéroport, le numéro de vol si vous le connaissez, l'heure d'arrivée, le nombre de passagers, les bagages et la destination souhaitée." },
  { q: "Proposez-vous des services pour les groupes et les agences ?", r: "Oui, les prestations peuvent être étudiées pour des groupes, tour-opérateurs, agences de voyages ou entreprises, selon le programme et les disponibilités." },
  { q: "Est-il possible de créer un circuit personnalisé ?", r: "Vous pouvez nous communiquer les villes, sites, étapes et dates que vous souhaitez inclure. Nous étudions avec vous une proposition adaptée à votre séjour." },
  { q: "Comment obtenir un devis ?", r: "Utilisez la page Contact, ou contactez-nous par téléphone ou e-mail. Plus votre demande est précise, plus il sera facile de préparer une proposition pertinente." },
  { q: "Comment confirmer une prestation ?", r: "Contactez notre équipe pour connaître les disponibilités et les conditions applicables à votre demande. L'envoi d'un message ne constitue pas à lui seul une réservation confirmée." },
];
