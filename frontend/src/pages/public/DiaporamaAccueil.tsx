import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { VISUELS } from "./contenu";

const slides = [
  {
    image: VISUELS.hero,
    position: "62% center",
    rubrique: "Agence de voyages · Hammamet, Tunisie",
    titre: "Entre Europe et Afrique,",
    accent: "chaque voyage est une escale d'exception.",
    description: "Explorez la Tunisie autrement avec EURAFR TOURS. Transferts, circuits, location de véhicules avec chauffeur et réservations hôtelières : nous vous accompagnons dans la préparation de vos voyages et déplacements.",
    lien: "/services",
    bouton: "Découvrir nos services",
    nom: "Bienvenue en Tunisie",
  },
  {
    image: VISUELS.excursion,
    position: "64% center",
    rubrique: "Circuits & excursions",
    titre: "À la découverte",
    accent: "des merveilles de la Tunisie.",
    description: "Des médinas historiques aux oasis du Sahara, partez à la découverte de paysages, de traditions et de destinations exceptionnelles. Imaginez un circuit adapté à vos envies et à votre rythme.",
    lien: "/services#circuits",
    bouton: "Explorer nos circuits",
    nom: "Circuits et excursions",
  },
  {
    image: VISUELS.transport,
    position: "66% center",
    rubrique: "Transferts & location avec chauffeur",
    titre: "Chaque déplacement,",
    accent: "en toute sérénité.",
    description: "De votre arrivée à votre destination, nous organisons vos trajets selon votre itinéraire, vos horaires et les besoins de votre groupe, en voiture, minibus ou autocar avec chauffeur.",
    lien: "/services#transferts",
    bouton: "Découvrir nos transports",
    nom: "Transport touristique",
  },
  {
    image: VISUELS.hotel,
    position: "65% center",
    rubrique: "Hôtels & réservations",
    titre: "Votre séjour,",
    accent: "entre détente et découverte.",
    description: "Choisissez les étapes et les hébergements qui correspondent à votre projet. Du littoral méditerranéen aux villes historiques, nous vous accompagnons dans la préparation de vos demandes de réservation.",
    lien: "/services#hotels",
    bouton: "Découvrir nos hébergements",
    nom: "Hôtels et séjours",
  },
  {
    image: VISUELS.hammamet,
    position: "67% center",
    rubrique: "Hammamet & le Cap Bon",
    titre: "Au bord de la Méditerranée,",
    accent: "le temps de s'évader.",
    description: "Entre mer turquoise, médina et douceur de vivre, partez à la découverte de Hammamet et des paysages du Cap Bon. Imaginez vos journées entre visites, détente et escapades.",
    lien: "/#destinations",
    bouton: "Découvrir les destinations",
    nom: "Hammamet et le littoral",
  },
  {
    image: VISUELS.eljem,
    position: "65% center",
    rubrique: "Histoire & patrimoine",
    titre: "Des siècles d'histoire,",
    accent: "à chaque escale.",
    description: "Des vestiges de Carthage aux arcades d'El Jem, des médinas aux monuments de Kairouan : créez votre parcours à travers les grands témoignages historiques de la Tunisie.",
    lien: "/#inspirations",
    bouton: "Voir les idées de circuits",
    nom: "Patrimoine tunisien",
  },
  {
    image: VISUELS.gastronomie,
    position: "67% center",
    rubrique: "Art de vivre & traditions",
    titre: "Des rencontres, des saveurs,",
    accent: "et de beaux souvenirs.",
    description: "Prenez le temps de parcourir les souks, d'apprécier les traditions artisanales et de découvrir les saveurs tunisiennes. Chaque voyage devient une occasion de vivre de nouvelles expériences.",
    lien: "/#experiences",
    bouton: "Explorer les expériences",
    nom: "Saveurs et traditions",
  },
  {
    image: VISUELS.groupes,
    position: "68% center",
    rubrique: "Groupes, agences & tour-opérateurs",
    titre: "Partir ensemble,",
    accent: "découvrir autrement.",
    description: "Vous préparez un circuit de groupe ou un programme professionnel ? EURAFR TOURS étudie vos demandes de transport, d'hébergement et de coordination selon les étapes de votre voyage.",
    lien: "/services#partenariats",
    bouton: "Découvrir nos partenariats",
    nom: "Voyages en groupe",
  },
];

const DUREE = 7000;

export default function DiaporamaAccueil() {
  const [index, setIndex] = useState(0);
  const [pause, setPause] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [survol, setSurvol] = useState(false);
  const [focusInterne, setFocusInterne] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => typeof document === "undefined" || !document.hidden);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const slide = slides[index];
  const automatique = !pause && !survol && !focusInterne && pageVisible;

  useEffect(() => {
    const changement = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", changement);
    return () => document.removeEventListener("visibilitychange", changement);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const changement = () => { if (media.matches) setPause(true); };
    media.addEventListener("change", changement);
    return () => media.removeEventListener("change", changement);
  }, []);

  useEffect(() => {
    if (!automatique) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), DUREE);
    return () => window.clearTimeout(timer);
  }, [index, automatique]);

  function naviguer(i: number) {
    setIndex((i + slides.length) % slides.length);
  }

  return (
    <section
      className="pub-hero pub-hero-slider"
      aria-label="Présentation d'EURAFR TOURS"
      aria-roledescription="carrousel"
      onMouseEnter={() => setSurvol(true)}
      onMouseLeave={() => setSurvol(false)}
      onFocusCapture={() => setFocusInterne(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusInterne(false); }}
      onTouchStart={(event) => {
        if ((event.target as Element).closest("button, a")) { touch.current = null; return; }
        touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
      }}
      onTouchEnd={(event) => {
        if (!touch.current || !event.changedTouches.length) return;
        const dx = event.changedTouches[0].clientX - touch.current.x;
        const dy = event.changedTouches[0].clientY - touch.current.y;
        if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.3) naviguer(index + (dx < 0 ? 1 : -1));
        touch.current = null;
      }}
      onTouchCancel={() => { touch.current = null; }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") { event.preventDefault(); naviguer(index - 1); }
        if (event.key === "ArrowRight") { event.preventDefault(); naviguer(index + 1); }
      }}
    >
      <div className="pub-slides-visuels" aria-hidden="true">
        {slides.map((s, i) => (
          <div key={s.nom} className={`pub-slide-image${i === index ? " actif" : ""}`}>
            <img src={s.image} alt="" style={{ objectPosition: s.position }} loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : "auto"} />
          </div>
        ))}
      </div>
      <div className="pub-slider-voile" aria-hidden="true" />
      <div className="pub-hero-in pub-slide-texte" key={index} aria-live={automatique ? "off" : "polite"} aria-atomic="true">
        <span className="pub-eyebrow">{slide.rubrique}</span>
        <h1>{slide.titre}<br /><em>{slide.accent}</em></h1>
        <p>{slide.description}</p>
        <div className="pub-actions">
          <Link to="/contact" className="pub-btn">Demander un devis</Link>
          <Link to={slide.lien} className="pub-btn pub-btn-light">{slide.bouton}</Link>
        </div>
      </div>
      <div className="pub-slider-navigation" aria-label="Commandes du diaporama">
        <button type="button" className="pub-slider-fleche" onClick={() => naviguer(index - 1)} aria-label="Diapositive précédente">‹</button>
        <span className="pub-slider-compteur" aria-hidden="true">{index + 1} / {slides.length}</span>
        <div className="pub-slider-points" role="group" aria-label="Choisir une diapositive">
          {slides.map((s, i) => <button type="button" key={s.nom} className={i === index ? "actif" : ""} aria-label={`Diapositive ${i + 1} : ${s.nom}`} aria-current={i === index ? "true" : undefined} onClick={() => naviguer(i)} />)}
        </div>
        <button type="button" className="pub-slider-fleche" onClick={() => naviguer(index + 1)} aria-label="Diapositive suivante">›</button>
        <button type="button" className="pub-slider-pause" onClick={() => setPause((p) => !p)} aria-label={pause ? "Reprendre le défilement automatique" : "Mettre le défilement automatique en pause"}>
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="currentColor">
            {pause ? <path d="M6 3.5 16 10 6 16.5Z" /> : <><rect x="5" y="4" width="3" height="12" rx="1" /><rect x="12" y="4" width="3" height="12" rx="1" /></>}
          </svg>
        </button>
      </div>
      <a href="#decouvrir" className="pub-scroll pub-slider-scroll" aria-label="Découvrir la suite">↓</a>
    </section>
  );
}
