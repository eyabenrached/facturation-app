import { Link } from "react-router-dom";
import PageHero from "./PageHero";
import { services, VISUELS } from "./contenu";
import { AppelAction, Etapes, Questions } from "./Blocs";

export default function Services() {
  return (
    <>
      <PageHero titre="Nos services" sous="Des solutions adaptées à vos voyages, déplacements touristiques et programmes professionnels en Tunisie." image={VISUELS.transport} />
      <section className="pub-section">
        <header className="pub-head">
          <span className="pub-eyebrow pub-eyebrow-dark">Voyager en toute sérénité</span>
          <h2>Des prestations pensées pour votre séjour</h2>
          <p>EURAFR TOURS vous accompagne de la préparation de votre itinéraire au suivi des prestations convenues. Découvrez nos domaines d'intervention et choisissez ceux qui correspondent à votre projet.</p>
          <div className="pub-rule" />
        </header>
        <nav className="pub-service-nav" aria-label="Accès aux services">
          {services.map((s) => <a key={s.id} href={`#${s.id}`}>{s.titre}</a>)}
        </nav>
        <div className="pub-service-list">
          {services.map((s, n) => (
            <article id={s.id} key={s.id} className={`pub-split pub-service-detail${n % 2 ? " pub-reverse" : ""}`}>
              <figure className="pub-figure"><img src={s.image} alt={s.alt} loading="lazy" /></figure>
              <div className="pub-split-copy">
                <h2>{s.titre}</h2>
                <p className="pub-lead">{s.court}</p>
                <p>{s.description}</p>
                <ul className="pub-checklist">{s.details.map((d) => <li key={d}>{d}</li>)}</ul>
                <Link to="/contact" className="pub-text-link">Demander une proposition <span aria-hidden="true">→</span></Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <Etapes />
      <Questions />
      <AppelAction titre="Préparez votre prochaine prestation" texte="Indiquez-nous vos dates, votre itinéraire, le nombre de voyageurs et les services qui vous intéressent. Nous étudierons votre demande." />
    </>
  );
}
