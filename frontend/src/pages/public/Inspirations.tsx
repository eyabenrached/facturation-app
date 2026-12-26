import { Link } from "react-router-dom";
import { experiences, inspirations, lienProjet } from "./contenu";

export function IdeesCircuits() {
  return (
    <section className="pub-section pub-section-alt" id="inspirations">
      <header className="pub-head">
        <span className="pub-eyebrow pub-eyebrow-dark">Votre voyage sur mesure</span>
        <h2>Trois idées pour imaginer votre circuit</h2>
        <p>Ces suggestions d'itinéraires sont des sources d'inspiration, non des offres forfaitaires fixes. Les étapes, le rythme, les hébergements et les transports sont à définir ensemble selon vos dates et votre groupe.</p>
        <div className="pub-rule" />
      </header>
      <div className="pub-inspiration-grid">
        {inspirations.map((c) => (
          <article className="pub-inspiration" key={c.titre}>
            <img src={c.image} alt={c.alt} loading="lazy" />
            <div className="pub-inspiration-body">
              <span className="pub-eyebrow pub-eyebrow-dark">{c.tag}</span>
              <h3>{c.titre}</h3>
              <p>{c.texte}</p>
              <ul className="pub-escales" aria-label="Idées d'étapes">
                {c.escales.map((e) => <li key={e}>{e}</li>)}
              </ul>
              <Link to={lienProjet(c.titre)} className="pub-text-link">Étudier ce circuit <span aria-hidden="true">→</span></Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function CarnetVoyage() {
  return (
    <section className="pub-section" id="experiences">
      <header className="pub-head">
        <span className="pub-eyebrow pub-eyebrow-dark">Expériences & rencontres</span>
        <h2>Vivre la Tunisie, au-delà des paysages</h2>
        <p>Les moments qui donnent du sens à un séjour : prendre le temps de découvrir, de goûter, d'écouter et d'explorer.</p>
        <div className="pub-rule" />
      </header>
      <div className="pub-experience-grid">
        {experiences.map((e) => <article key={e.titre} className="pub-experience"><img src={e.image} alt={e.alt} loading="lazy" /><div><h3>{e.titre}</h3><p>{e.texte}</p></div></article>)}
      </div>
      <div className="pub-center"><Link to={lienProjet("Séjour avec expériences et découvertes")} className="pub-btn">Imaginer mon séjour</Link></div>
    </section>
  );
}
