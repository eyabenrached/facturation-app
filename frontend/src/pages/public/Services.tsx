import { Link } from "react-router-dom";
import PageHero from "./PageHero";
import { services, VISUELS, lienProjet } from "./contenu";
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
                <p>{s.supplement}</p>
                <ul className="pub-checklist">{s.details.map((d) => <li key={d}>{d}</li>)}</ul>
                <aside className="pub-preparation">
                  <strong>Pour préparer votre demande</strong>
                  <p>{s.preparation}</p>
                </aside>
                <Link to={lienProjet(s.titre)} className="pub-text-link">Demander une proposition <span aria-hidden="true">→</span></Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="pub-section pub-section-alt">
        <div className="pub-split pub-inner-split">
          <figure className="pub-figure"><img src={VISUELS.groupes} alt="Voyageurs en visite dans une médina tunisienne" loading="lazy" /></figure>
          <div className="pub-split-copy">
            <span className="pub-eyebrow pub-eyebrow-dark">Des voyages selon vos attentes</span>
            <h2>Une organisation à l'échelle de votre projet</h2>
            <p>Un transfert individuel ne se prépare pas de la même manière qu'un circuit pour un autocar complet. Pour un voyage de groupe, le nombre de participants, la répartition des chambres, les étapes et les temps de trajet constituent les éléments centraux du programme.</p>
            <p>Pour les familles et les voyageurs individuels, nous étudions les prestations qui permettent de combiner des périodes de détente, de découverte et de déplacement. Chaque demande peut être construite à partir d'un besoin précis, ou d'un ensemble de prestations à coordonner.</p>
            <Link to={lienProjet("Organisation d'un programme sur mesure")} className="pub-text-link">Décrire mon programme <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
      <section className="pub-section">
        <header className="pub-head"><h2>Les points clés avant de confirmer</h2><p>Quelques repères utiles pour préparer un projet de voyage clair et éviter les imprévus.</p><div className="pub-rule" /></header>
        <div className="pub-audiences">
          <article><h3>Un programme précis</h3><p>Indiquez les dates, l'ordre des étapes, les horaires déjà fixés et les déplacements qui restent à organiser. Les durées sont à ajuster selon les distances et le rythme souhaité.</p></article>
          <article><h3>Des prestations définies</h3><p>Vérifiez les services inclus, les options demandées et les conditions de modification ou d'annulation qui s'appliquent à la proposition.</p></article>
          <article><h3>Des informations à jour</h3><p>Transmettez les changements d'effectif, de vol ou d'hôtel dès qu'ils sont connus afin de faciliter le suivi du dossier.</p></article>
        </div>
      </section>
      <Etapes />
      <Questions />
      <AppelAction titre="Préparez votre prochaine prestation" texte="Indiquez-nous vos dates, votre itinéraire, le nombre de voyageurs et les services qui vous intéressent. Nous étudierons votre demande." />
    </>
  );
}
