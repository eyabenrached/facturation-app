import { Link } from "react-router-dom";
import { IcClock, IcShield, IcHandshake, IcStar } from "./icons";
import { services, destinations, VISUELS, lienProjet } from "./contenu";
import { AppelAction, Etapes } from "./Blocs";
import DiaporamaAccueil from "./DiaporamaAccueil";
import { IdeesCircuits, CarnetVoyage } from "./Inspirations";

const valeurs = [
  { i: <IcClock />, t: "Ponctualité", d: "Des déplacements préparés autour de vos horaires, itinéraires et impératifs." },
  { i: <IcShield />, t: "Sécurité", d: "Des chauffeurs qualifiés et des véhicules entretenus, pour voyager en toute sérénité." },
  { i: <IcHandshake />, t: "Partenariat", d: "Une collaboration de proximité avec les agences, entreprises et voyageurs." },
  { i: <IcStar />, t: "Qualité de service", d: "Une attention portée à chaque détail, du premier contact au suivi de votre dossier." },
];

export default function Accueil() {
  return (
    <>
      <DiaporamaAccueil />

      <section className="pub-section pub-split" id="decouvrir">
        <div className="pub-split-copy">
          <span className="pub-eyebrow pub-eyebrow-dark">Bienvenue en Tunisie</span>
          <h2>Votre voyage commence avec une équipe locale</h2>
          <p className="pub-lead">De la lumière des médinas aux paysages du Sahara, la Tunisie se découvre au fil de rencontres, d'escales et d'expériences.</p>
          <p>Basée à Hammamet, EURAFR TOURS accompagne les voyageurs, agences et entreprises dans l'organisation de leurs séjours. Nous réunissons les services essentiels pour faciliter vos déplacements : transport, hébergement, excursions et coordination des prestations.</p>
          <p>Que vous prépariez un premier séjour, un circuit culturel ou l'accueil d'un groupe, notre approche privilégie l'écoute et des solutions adaptées à votre programme.</p>
          <p>Imaginez un séjour où les étapes s'enchaînent naturellement : une arrivée organisée, une première nuit au bord de la mer, des visites au fil des régions, puis un retour préparé en tenant compte de vos horaires. Notre rôle est de vous aider à réunir ces éléments dans un programme cohérent.</p>
          <Link to="/a-propos" className="pub-text-link">En savoir plus sur notre agence <span aria-hidden="true">→</span></Link>
        </div>
        <figure className="pub-figure">
          <img src={VISUELS.hammamet} alt="Littoral méditerranéen de Hammamet" loading="lazy" />
          <figcaption>La Tunisie, des rivages méditerranéens aux portes du désert.</figcaption>
        </figure>
      </section>

      <section className="pub-section pub-section-alt">
        <header className="pub-head">
          <span className="pub-eyebrow pub-eyebrow-dark">Nos savoir-faire</span>
          <h2>Un service complet, de l'arrivée au départ</h2>
          <p>Un même interlocuteur pour organiser les grandes étapes de votre séjour, selon vos besoins et les prestations convenues.</p>
          <div className="pub-rule" />
        </header>
        <div className="pub-grid pub-service-grid">
          {services.slice(0, 4).map((s) => (
            <article key={s.id} className="pub-card pub-photo-card">
              <img src={s.image} alt={s.alt} loading="lazy" />
              <div className="pub-card-body">
                <h3>{s.titre}</h3>
                <p>{s.court}</p>
                <Link to={`/services#${s.id}`} className="pub-text-link">Découvrir le service <span aria-hidden="true">→</span></Link>
              </div>
            </article>
          ))}
        </div>
        <div className="pub-center"><Link to="/services" className="pub-btn">Voir tous nos services</Link></div>
      </section>

      <section className="pub-section" id="destinations">
        <header className="pub-head">
          <span className="pub-eyebrow pub-eyebrow-dark">Destinations</span>
          <h2>La Tunisie, sous tous ses visages</h2>
          <p>Du nord au sud, inspirez-vous de ces destinations pour créer un séjour à votre image, entre culture, nature et mer.</p>
          <div className="pub-rule" />
        </header>
        <div className="pub-dest pub-dest-rich pub-dest-v3">
          {destinations.map((d) => (
            <article key={d.k} className="pub-destination">
              <div className="pub-destination-photo">
                <img src={d.image} alt={d.t} loading="lazy" />
                <div className="pub-destination-title"><span>{d.s}</span><h3>{d.t}</h3></div>
              </div>
              <div className="pub-card-body">
                <p>{d.d}</p>
                <p className="pub-destination-ideal"><strong>À explorer :</strong> {d.ideal}</p>
                <Link to={lienProjet("Découvrir " + d.t)} className="pub-text-link">Préparer une visite <span aria-hidden="true">→</span></Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <IdeesCircuits />
      <CarnetVoyage />

      <section className="pub-section pub-section-alt">
        <div className="pub-split pub-inner-split">
          <figure className="pub-figure"><img src={VISUELS.groupes} alt="Groupe de voyageurs découvrant une médina tunisienne" loading="lazy" /></figure>
          <div className="pub-split-copy">
            <span className="pub-eyebrow pub-eyebrow-dark">Agences et professionnels</span>
            <h2>Un partenaire pour vos programmes en Tunisie</h2>
            <p>Vous organisez des circuits, des séjours de groupe, des événements ou des voyages d'affaires ? Nous étudions vos besoins en transport, hébergement et coordination pour vous aider à préparer vos prestations sur place.</p>
            <p>Chaque demande est examinée selon son calendrier, ses étapes et les besoins des participants. Notre équipe vous accompagne dans les échanges liés à la préparation et au suivi du dossier.</p>
            <p>Construire un circuit de groupe suppose également de réfléchir à la répartition des chambres, à la durée des étapes, aux points de rendez-vous et aux besoins de transport. Partagez votre programme et vos contraintes pour que nous puissions étudier l’organisation de vos prestations.</p>
            <Link to="/services#partenariats" className="pub-text-link">Découvrir nos partenariats <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      <section className="pub-section">
        <header className="pub-head">
          <span className="pub-eyebrow pub-eyebrow-dark">Nos engagements</span><h2>Pourquoi choisir EURAFR TOURS</h2><div className="pub-rule" />
        </header>
        <div className="pub-values">
          {valeurs.map((v) => (
            <div key={v.t} className="pub-value"><div className="pub-ico pub-ico-gold">{v.i}</div><h3>{v.t}</h3><p>{v.d}</p></div>
          ))}
        </div>
      </section>
      <Etapes />
      <AppelAction />
    </>
  );
}
