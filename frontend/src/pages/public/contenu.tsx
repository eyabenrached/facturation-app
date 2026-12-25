import { IcPlane, IcMap, IcBus, IcHotel, IcHandshake } from "./icons";

export const services = [
  {
    id: "transferts", icon: IcPlane, title: "Transferts & navettes",
    intro: "De l'aéroport à votre hébergement, commencez et terminez votre séjour avec un transport organisé selon votre itinéraire.",
    description: "EURAFR TOURS organise vos déplacements entre les principaux aéroports tunisiens, les hôtels, les gares et les lieux de rendez-vous. Les horaires et le type de véhicule sont étudiés en fonction de vos vols, du nombre de voyageurs et des bagages.",
    items: ["Transferts arrivée et départ (Tunis-Carthage, Enfidha, Monastir, Djerba)", "Navettes entre hôtels et sites touristiques", "Déplacements privés ou en groupe"],
  },
  {
    id: "circuits", icon: IcMap, title: "Circuits & excursions",
    intro: "Explorez les médinas, les sites antiques, le littoral méditerranéen et les paysages du Sud, à votre rythme.",
    description: "D'une excursion à la journée à un circuit de plusieurs jours, nous préparons un parcours adapté à vos centres d'intérêt. Culture, patrimoine, artisanat, nature ou détente : chaque étape peut être étudiée selon la durée et les envies du groupe.",
    items: ["Programmes à la journée ou sur plusieurs jours", "Circuits culturels et découvertes du Sud", "Organisation pour familles, groupes et séminaires"],
  },
  {
    id: "location", icon: IcBus, title: "Location avec chauffeur",
    intro: "Des voitures, minibus et autocars pour les sorties, séjours, événements et déplacements professionnels.",
    description: "Choisissez une solution de transport avec chauffeur en fonction de votre groupe et du programme envisagé. Nous étudions les trajets, les heures de prise en charge et les besoins de disponibilité pour que vos déplacements s'intègrent à votre planning.",
    items: ["Mise à disposition à la journée ou sur plusieurs jours", "Transport de groupes et événements", "Véhicules adaptés à l'effectif et au parcours"],
  },
  {
    id: "hotels", icon: IcHotel, title: "Hébergement & réservations",
    intro: "Trouvez des hébergements adaptés aux étapes de votre programme et simplifiez la coordination des réservations.",
    description: "Selon votre destination, votre budget, votre période de voyage et la composition de votre groupe, nous étudions les possibilités d'hébergement. Nous assurons le suivi des dossiers de réservation en lien avec les prestations de transport.",
    items: ["Recherche d'hébergements en Tunisie", "Dossiers de réservation individuels ou groupes", "Coordination des étapes et des transferts"],
  },
  {
    id: "partenariats", icon: IcHandshake, title: "Partenariats professionnels",
    intro: "Un interlocuteur local pour coordonner les opérations de vos agences et tour-opérateurs.",
    description: "Nous accompagnons les professionnels du tourisme dans la préparation et le suivi de leurs prestations en Tunisie. Notre organisation réunit la gestion des mouvements, les dossiers hôteliers et la facturation afin de faciliter les échanges et le suivi administratif.",
    items: ["Étude des demandes et des programmes de groupes", "Suivi des mouvements et réservations", "Tarification professionnelle et facturation détaillée"],
  },
];

export const destinations = [
  { k: "hammamet", title: "Hammamet", category: "Méditerranée", description: "Une escapade entre plages, médina, jardins et douceur de vivre. Idéale pour alterner découverte et détente." },
  { k: "sahara", title: "Sahara tunisien", category: "Nature & aventure", description: "Les oasis, les dunes et les paysages du Sud invitent à explorer une autre facette de la Tunisie." },
  { k: "carthage", title: "Carthage & Sidi Bou Saïd", category: "Culture & patrimoine", description: "Des vestiges antiques aux ruelles bleues et blanches, plongez dans l'histoire et l'architecture du littoral." },
  { k: "djerba", title: "Djerba", category: "Île & traditions", description: "Découvrez les villages, les marchés et les plages d'une île au charme méditerranéen." },
  { k: "kairouan", title: "Kairouan", category: "Histoire & artisanat", description: "Une ville de patrimoine, de savoir-faire et de traditions, au cœur de la Tunisie." },
];

export const processus = [
  { title: "Partagez votre projet", text: "Indiquez les dates, le nombre de voyageurs, les destinations et vos besoins de transport ou d'hébergement." },
  { title: "Étudions votre programme", text: "Nous analysons votre demande pour proposer des prestations adaptées à votre groupe et à vos contraintes." },
  { title: "Préparons votre départ", text: "Après accord sur le programme et le devis, les détails des prestations et les rendez-vous sont précisés ensemble." },
];
