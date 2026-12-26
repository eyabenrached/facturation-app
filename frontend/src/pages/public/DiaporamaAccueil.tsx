import { useEffect, useState } from "react";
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
];

const DUREE = 6500;

export default function DiaporamaAccueil() {
  const [index, setIndex] = useState(0);
  const [pause, setPause] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [survol, setSurvol] = useState(false);
  const [focusInterne, setFocusInterne] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => typeof document === "undefined" || !document.hidden);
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
