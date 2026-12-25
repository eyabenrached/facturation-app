import { Link } from "react-router-dom";
import PageHero from "./PageHero";
import { services, processus } from "./contenu";

export default function Services() {
  return (
    <>
      <PageHero titre="Nos services" sous="Des solutions de transport, de découverte et d'hébergement pour organiser vos séjours en Tunisie." />
      <section className="pub-section">
        <header className="pub-head pub-head-left"><div><span className="pub-eyebrow pub-eyebrow-dark">Une offre sur mesure</span><h2>Votre voyage, étape par étape</h2></div><p>Vous pouvez demander une prestation seule ou associer plusieurs services. Nous étudions la demande en fonction de la période, de votre itinéraire, des voyageurs et des disponibilités.</p></header>
        <nav className="pub-service-nav" aria-label="Accès aux services">{services.map(s => <a key={s.id} href={`#${s.id}`}>{s.title}</a>)}</nav>
        <div className="pub-rows">{services.map(({ icon: Icon, ...s }) => (
          <article key={s.id} id={s.id} className="pub-row">
            <div className="pub-ico pub-ico-big"><Icon /></div>
            <div><h3>{s.title}</h3><p className="pub-row-intro">{s.intro}</p><p>{s.description}</p><ul className="pub-checks">{s.items.map(i => <li key={i}>{i}</li>)}</ul><Link to={`/contact?service=${encodeURIComponent(s.title)}`} className="pub-text-link">Demander un devis pour ce service ↗</Link></div>
          </article>
        ))}</div>
      </section>
      <section className="pub-section pub-section-alt"><header className="pub-head"><h2>De la demande à la préparation</h2><p>Les informations échangées permettent de préciser progressivement votre programme.</p></header><div className="pub-steps">{processus.map(s => <article key={s.title}><h3>{s.title}</h3><p>{s.text}</p></article>)}</div></section>
      <section className="pub-section pub-narrow"><header className="pub-head"><h2>Questions fréquentes</h2></header><div className="pub-faq">
        <details><summary>Puis-je combiner plusieurs services ?</summary><p>Oui, précisez dans votre demande les transferts, excursions, véhicules ou hébergements souhaités. L'équipe étudiera un programme d'ensemble.</p></details>
        <details><summary>Quels renseignements fournir pour un devis ?</summary><p>Indiquez idéalement les dates, les lieux de prise en charge, le nombre de personnes, les bagages et le programme envisagé. Pour un transfert, ajoutez les informations de vol si elles sont connues.</p></details>
        <details><summary>Comment connaître les tarifs et disponibilités ?</summary><p>Ils dépendent de votre itinéraire, des dates, du type de véhicule ou d'hébergement et de l'effectif. Contactez-nous pour une proposition adaptée.</p></details>
        <details><summary>Travaillez-vous avec les agences de voyages ?</summary><p>Nous étudions les demandes des agences, tour-opérateurs et organisateurs de groupes, du programme de transport au suivi des dossiers.</p></details>
      </div></section>
      <section className="pub-cta"><div><h2>Parlons de votre programme</h2><p>Une demande de devis permet de préciser les prestations selon vos besoins.</p></div><Link to="/contact" className="pub-btn">Nous contacter ↗</Link></section>
    </>
  );
}
