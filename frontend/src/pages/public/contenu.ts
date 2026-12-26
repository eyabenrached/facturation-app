// Contenu éditorial du site vitrine uniquement.
export const VISUELS = {
  hero: "/images/visiteurs/mediterranee.webp",
  transport: "/images/visiteurs/transport.webp",
  transfert: "/images/visiteurs/transfert.webp",
  contact: "/images/visiteurs/contact.webp",
  hotel: "/images/visiteurs/hotel.webp",
  conseil: "/images/visiteurs/conseil.webp",
  excursion: "/images/visiteurs/excursion.webp",
  hammamet: "/images/visiteurs/hammamet.webp",
  eljem: "/images/visiteurs/eljem.webp",
  djerba: "/images/visiteurs/djerba.webp",
  kairouan: "/images/visiteurs/kairouan.webp",
  gastronomie: "/images/visiteurs/gastronomie.webp",
  groupes: "/images/visiteurs/groupes.webp",
  tabarka: "/images/visiteurs/tabarka.webp",
  tunis: "/images/visiteurs/tunis.webp",
  carthage: "/images/visiteurs/carthage.webp",
};

export const services = [
  {
    id: "transferts",
    titre: "Transferts aéroports & hôtels",
    court: "De votre arrivée en Tunisie jusqu'à votre destination, un trajet organisé selon vos horaires et vos besoins.",
    image: VISUELS.transfert,
    alt: "Voyageurs accueillis à leur arrivée à un terminal aéroportuaire",
    description: "Préparez vos déplacements dès la réservation de votre séjour. Nous organisons les transferts entre les aéroports, les hôtels, les gares et les lieux de rendez-vous, pour les voyageurs individuels comme pour les groupes. Le choix du véhicule tient compte du nombre de passagers, des bagages et de l'itinéraire.",
    details: ["Aéroports de Tunis-Carthage, Enfidha, Monastir et Djerba", "Transferts aller, retour et inter-hôtels", "Organisation des horaires de prise en charge", "Transport individuel, familial ou collectif"],
    supplement: "Un transfert bien préparé permet de consacrer plus de temps au séjour lui-même. Pour les groupes arrivant sur des vols différents, communiquez les horaires et points de rendez-vous afin d'étudier une organisation adaptée.",
    preparation: "Numéro de vol, date, heure d'arrivée, destination, nombre de passagers et quantité de bagages.",
  },
  {
    id: "circuits",
    titre: "Circuits & excursions",
    court: "Médinas, vestiges historiques, paysages du Sud et littoral : composez une découverte de la Tunisie à votre rythme.",
    image: VISUELS.excursion,
    alt: "Oasis de palmiers et paysages désertiques du Sud tunisien",
    description: "Du littoral méditerranéen aux portes du Sahara, découvrez la diversité du pays à travers des excursions d'une journée ou des circuits de plusieurs jours. Que vous souhaitiez explorer les sites historiques, découvrir les traditions locales ou admirer les paysages naturels, votre programme peut être adapté à votre groupe.",
    details: ["Excursions à la journée et circuits itinérants", "Programmes culturels et découverte des paysages", "Itinéraires pour couples, familles, groupes et séminaires", "Combinaison de visites, étapes balnéaires et périodes de détente"],
    supplement: "Prolongez la découverte au-delà des lieux incontournables : alternez une médina animée, une route panoramique, une escale artisanale et une pause en bord de mer. Les visites et les prestations de guidage éventuelles sont précisées dans la proposition.",
    preparation: "Durée du séjour, villes souhaitées, centres d'intérêt, rythme des visites et composition du groupe.",
  },
  {
    id: "location",
    titre: "Location avec chauffeur",
    court: "Voitures, minibus et autocars pour vos circuits, déplacements professionnels et événements.",
    image: VISUELS.transport,
    alt: "Minibus et autocar de tourisme, illustration",
    description: "Vous avez besoin d'un véhicule pour une journée, plusieurs jours ou une succession de déplacements ? Nous proposons des solutions avec chauffeur adaptées à la taille de votre groupe et à la nature de votre mission. Précisez vos horaires, votre destination et les éventuels arrêts pour définir une prestation cohérente.",
    details: ["Mise à disposition selon le programme convenu", "Voitures, minibus et autocars selon les besoins", "Séminaires, événements et déplacements de groupe", "Organisation des étapes et lieux de prise en charge"],
    supplement: "Pour une réunion professionnelle, un circuit itinérant ou une sortie en famille, l'organisation du transport doit tenir compte des distances, des pauses, des bagages et du temps disponible. Nous définissons avec vous les informations nécessaires à l'étude de votre demande.",
    preparation: "Programme détaillé, durée de mise à disposition, effectif, horaires des rendez-vous et arrêts prévus.",
  },
  {
    id: "hotels",
    titre: "Hôtels & réservations",
    court: "Des solutions d'hébergement adaptées à votre circuit, à votre budget et aux attentes de vos voyageurs.",
    image: VISUELS.hotel,
    alt: "Terrasse et piscine d'un hôtel méditerranéen au bord de la mer",
    description: "L'hébergement fait partie intégrante d'un voyage réussi. Nous accompagnons les demandes de réservation hôtelière en Tunisie, en tenant compte de la destination, des dates, du nombre de chambres et du type de séjour. Pour les agences partenaires, nous assurons également le suivi des dossiers liés aux prestations hôtelières.",
    details: ["Séjours balnéaires et étapes de circuits", "Demandes individuelles et groupes", "Coordination des dossiers et des réservations", "Étude des besoins en chambres et des formules de séjour"],
    supplement: "Un hébergement peut être le point de départ d'excursions ou une étape d'un parcours de plusieurs jours. Les demandes sont examinées selon les critères de confort, la localisation et les disponibilités. Le détail des prestations et les conditions de confirmation sont communiqués lors de la proposition.",
    preparation: "Dates d'arrivée et de départ, nombre de nuitées, répartition des chambres, budget et formule souhaitée.",
  },
  {
    id: "partenariats",
    titre: "Partenariats agences & tour-opérateurs",
    court: "Un interlocuteur local pour coordonner les prestations de vos clients en Tunisie.",
    image: VISUELS.conseil,
    alt: "Professionnels du voyage préparant un itinéraire",
    description: "EURAFR TOURS accompagne les professionnels dans la préparation et le suivi de leurs programmes de voyage. Notre objectif est de faciliter la coordination entre transports, hébergements et excursions, tout en tenant compte des particularités de chaque dossier et du calendrier de vos clients.",
    details: ["Organisation des prestations pour les groupes", "Devis et suivi des demandes professionnelles", "Coordination et facturation des services convenus", "Préparation des programmes réceptifs selon le cahier des charges"],
    supplement: "Pour les professionnels du voyage, nous étudions les demandes à partir du programme, des rotations, des effectifs, des étapes hôtelières et des contraintes opérationnelles. Un échange préalable permet de clarifier le périmètre et les éléments attendus avant la confirmation.",
    preparation: "Nom de l'agence, période du programme, effectifs, itinéraire, prestations demandées et coordonnées du responsable.",
  },
];

export const destinations = [
  { k: "hammamet", t: "Hammamet", s: "Mer & douceur de vivre", image: VISUELS.hammamet, d: "Au Cap Bon, Hammamet invite à alterner détente au bord de l'eau, découverte de la médina et promenades dans une ambiance méditerranéenne. C'est aussi un point de départ pour explorer plusieurs régions tunisiennes.", ideal: "Séjour balnéaire, visite de la médina et excursions au départ de l'hôtel." },
  { k: "tunis", t: "Tunis & Sidi Bou Saïd", s: "Mémoire & art de vivre", image: VISUELS.tunis, d: "Entre les souks de la capitale et les maisons blanches aux portes bleues de Sidi Bou Saïd, découvrez deux visages complémentaires de la Tunisie. Les ruelles, cafés et ateliers offrent de belles occasions de prendre le temps d'observer.", ideal: "Promenades culturelles, architecture et artisanat." },
  { k: "carthage", t: "Carthage", s: "Patrimoine antique", image: VISUELS.carthage, d: "Au bord du golfe de Tunis, les vestiges de Carthage racontent différentes périodes de l'histoire méditerranéenne. Une visite peut s'intégrer à un programme culturel associant Tunis et Sidi Bou Saïd.", ideal: "Sites archéologiques et panoramas sur la Méditerranée." },
  { k: "kairouan", t: "Kairouan", s: "Spiritualité & artisanat", image: VISUELS.kairouan, d: "Ville historique au patrimoine remarquable, Kairouan séduit par ses édifices, ses ruelles et son savoir-faire artisanal. Respecter les conditions de visite des lieux de culte fait partie de la préparation de cette étape.", ideal: "Architecture, patrimoine et traditions locales." },
  { k: "eljem", t: "El Jem", s: "Héritage romain", image: VISUELS.eljem, d: "Les grandes arcades de l'amphithéâtre d'El Jem donnent à cette escale une dimension spectaculaire. Le site s'intègre naturellement à un itinéraire axé sur l'histoire et les monuments de la Tunisie.", ideal: "Découverte du patrimoine et photographie architecturale." },
  { k: "sahara", t: "Le Sahara tunisien", s: "Oasis & grands horizons", image: VISUELS.excursion, d: "Le Sud tunisien révèle des contrastes saisissants : palmeraies, reliefs minéraux, dunes et paysages de sel. Les étapes s'organisent selon la saison, les distances et le rythme des voyageurs.", ideal: "Circuit itinérant, paysages et escales dans les oasis." },
  { k: "djerba", t: "Djerba", s: "Île & traditions", image: VISUELS.djerba, d: "Djerba associe les plages, les villages blanchis à la chaux, les ateliers artisanaux et des traditions singulières. Au-delà des séjours balnéaires, l'île offre des promenades et des rencontres à inscrire dans un programme personnalisé.", ideal: "Détente, poterie, villages et découvertes insulaires." },
  { k: "tabarka", t: "Tabarka & le Nord-Ouest", s: "Nature & littoral", image: VISUELS.tabarka, d: "Le Nord-Ouest dévoile une autre Tunisie, entre forêts, reliefs et côte rocheuse. Tabarka peut devenir l'étape idéale d'un séjour consacré à la nature, aux panoramas marins et aux routes verdoyantes.", ideal: "Paysages naturels, promenades et séjour en bord de mer." },
];

export const inspirations = [
  { titre: "Du littoral à la capitale", image: VISUELS.hammamet, alt: "Côte méditerranéenne de Hammamet", tag: "Mer & culture", texte: "Associez la douceur de Hammamet à l'effervescence de Tunis, aux vestiges de Carthage et aux ruelles bleues de Sidi Bou Saïd. Un parcours modulable pour un premier contact avec la Tunisie.", escales: ["Hammamet", "Tunis", "Carthage", "Sidi Bou Saïd"] },
  { titre: "Sur les chemins du patrimoine", image: VISUELS.eljem, alt: "Amphithéâtre d'El Jem", tag: "Histoire & architecture", texte: "Consacrez plusieurs étapes au patrimoine et à l'artisanat. Les villes de Kairouan et d'El Jem offrent deux univers complémentaires, à associer à d'autres visites selon vos envies.", escales: ["Kairouan", "El Jem", "Médinas", "Artisanat"] },
  { titre: "Vers le Sud et les oasis", image: VISUELS.excursion, alt: "Palmeraie et paysages du Sud", tag: "Nature & évasion", texte: "Laissez place à de grands paysages, aux palmeraies, aux reliefs désertiques et à un rythme de découverte qui tient compte des distances. Une étape insulaire à Djerba peut compléter le voyage.", escales: ["Tozeur", "Oasis", "Douz", "Djerba"] },
];

export const experiences = [
  { titre: "L'âme des médinas", image: VISUELS.tunis, alt: "Souk traditionnel tunisien", texte: "Les souks, passages voûtés et ateliers racontent une histoire de métiers, de matières et de gestes transmis. Prévoyez des moments libres pour profiter de cette atmosphère et découvrir les produits locaux à votre rythme." },
  { titre: "Les saveurs de la Tunisie", image: VISUELS.gastronomie, alt: "Table de cuisine tunisienne", texte: "Couscous, brik, méchouia, huile d'olive et pâtisseries constituent autant de pistes pour découvrir la diversité de la table tunisienne. Les habitudes et besoins alimentaires peuvent être signalés lors de la préparation de votre séjour." },
  { titre: "La nature en grand", image: VISUELS.tabarka, alt: "Littoral rocheux de Tabarka", texte: "Du vert des collines du Nord aux oasis du Sud, choisissez un itinéraire qui accorde une vraie place aux paysages. La saison, les conditions locales et les distances guident le choix des étapes." },
];

export const lienProjet = (titre: string) => "/contact?projet=" + encodeURIComponent(titre);

export const etapes = [
  { titre: "Décrivez votre projet", texte: "Communiquez-nous vos dates, les destinations envisagées, le nombre de voyageurs et vos attentes." },
  { titre: "Échangeons sur vos besoins", texte: "Nous étudions les prestations adaptées à votre itinéraire et les précisions nécessaires à votre demande." },
  { titre: "Recevez une proposition", texte: "Les services, conditions et disponibilités sont précisés avant toute confirmation de votre programme." },
];

export const questions = [
  { q: "Pouvez-vous organiser un transfert depuis un aéroport ?", r: "Oui. Indiquez l'aéroport, le numéro de vol si vous le connaissez, l'heure d'arrivée, le nombre de passagers, les bagages et la destination souhaitée." },
  { q: "Proposez-vous des services pour les groupes et les agences ?", r: "Oui, les prestations peuvent être étudiées pour des groupes, tour-opérateurs, agences de voyages ou entreprises, selon le programme et les disponibilités." },
  { q: "Est-il possible de créer un circuit personnalisé ?", r: "Vous pouvez nous communiquer les villes, sites, étapes et dates que vous souhaitez inclure. Nous étudions avec vous une proposition adaptée à votre séjour." },
  { q: "Comment obtenir un devis ?", r: "Utilisez la page Contact, ou contactez-nous par téléphone, WhatsApp ou e-mail. Plus votre demande est précise, plus il sera facile de préparer une proposition pertinente." },
  { q: "Puis-je combiner transport, excursions et hôtels ?", r: "Oui, décrivez les différentes composantes de votre séjour. Les services peuvent être étudiés dans une même demande ; le périmètre et les conditions seront précisés dans la proposition." },
  { q: "Quels renseignements fournir pour un hébergement ?", r: "Indiquez la destination, les dates, le nombre de chambres et leur répartition, ainsi que la catégorie ou la formule recherchée. La disponibilité et les conditions dépendent de la prestation proposée." },
  { q: "Puis-je demander un programme adapté à ma famille ?", r: "Précisez l'âge des voyageurs, leur rythme, les besoins d'accessibilité éventuels et les activités souhaitées. Ces informations aident à construire une proposition adaptée." },
  { q: "Comment signaler un changement d'horaire ou de programme ?", r: "Contactez l'agence dès que possible avec la référence ou les informations de votre dossier et le changement précis. L'équipe vous indiquera les possibilités selon les prestations et disponibilités." },
  { q: "Comment confirmer une prestation ?", r: "Contactez notre équipe pour connaître les disponibilités et les conditions applicables à votre demande. L'envoi d'un message ne constitue pas à lui seul une réservation confirmée." },
];
