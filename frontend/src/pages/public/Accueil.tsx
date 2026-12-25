import { Link } from "react-router-dom";
import { IcShield, IcClock, IcHandshake, IcStar } from "./icons";
import { services, destinations, processus } from "./contenu";

const valeurs = [
  { i: <IcClock />, t: "Organisation", d: "Des horaires et étapes étudiés en amont pour faciliter chaque déplacement." },
  { i: <IcShield />, t: "Confort & sécurité", d: "Une attention portée au choix du véhicule, au confort du groupe et à la qualité des trajets." },
  { i: <IcHandshake />, t: "Un suivi de proximité", d: "Une équipe locale à Hammamet pour échanger sur votre programme et coordonner vos besoins." },
  { i: <IcStar />, t: "Clarté", d: "Des prestations définies avec vous et des informations utiles pour préparer votre voyage." },
];

export default function Accueil() {
  return (
    <>
      <section className="pub-hero">
        <div className="pub-hero-in">
          <span className="pub-eyebrow">Voyages & transport · Tunisie</span>
          <h1>La Tunisie,<br /> à votre rythme.</h1>
          <p className="pub-hero-lead">Du premier accueil au dernier souvenir.</p>
          <p>Depuis Hammamet, EURAFR TOURS accompagne vos voyages, vos transferts et vos séjours. Découvrez un pays de contrastes et construisez un itinéraire qui vous ressemble, en famille, en groupe ou avec votre agence.</p>
          <div className="pub-actions">
            <Link to="/contact" className="pub-btn">Organiser mon voyage <span aria-hidden="true">↗</span></Link>
            <Link to="/services" className="pub-btn pub-btn-light">Explorer nos services</Link>
          </div>
        </div>
        <div className="pub-hero-photo" role="img" aria-label="Paysage méditerranéen tunisien au coucher du soleil">
          <div className="pub-hero-caption">De la Méditerranée aux portes du Sahara</div>
        </div>
      </section>
      <section className="pub-section pub-intro">
        <div className="pub-intro-title"><span className="pub-eyebrow pub-eyebrow-dark">Votre partenaire en Tunisie</span><h2>Le plaisir de voyager.<br/><em>La sérénité d'être accompagné.</em></h2></div>
        <div><p className="pub-lead">Un voyage réussi se prépare dans les moindres détails.</p><p>Notre rôle est de réunir les prestations essentielles à votre séjour : les trajets entre vos étapes, les excursions, la location avec chauffeur et l'hébergement. Nous prenons en compte le rythme de votre groupe, vos priorités et votre budget pour étudier une organisation cohérente.</p><Link to="/a-propos" className="pub-text-link">Découvrir EURAFR TOURS <span aria-hidden>↗</span></Link></div>
      </section>
      <section className="pub-section pub-section-alt">
        <header className="pub-head pub-head-left">
          <div><span className="pub-eyebrow pub-eyebrow-dark">Nos métiers</span><h2>Des solutions pour chaque étape</h2></div>
          <p>Que vous veniez pour quelques jours, un circuit complet ou une mission professionnelle, découvrez les prestations à combiner selon votre programme.</p>
        </header>
        <div className="pub-grid">
          {services.slice(0, 4).map(({ icon: Icon, ...s }) => (
            <article key={s.id} className="pub-card">
              <div className="pub-ico"><Icon /></div><h3>{s.title}</h3><p>{s.intro}</p>
              <Link to={`/services#${s.id}`} className="pub-text-link">En savoir plus <span aria-hidden>↗</span></Link>
            </article>
          ))}
        </div>
      </section>
      <section className="pub-section">
        <header className="pub-head pub-head-left">
          <div><span className="pub-eyebrow pub-eyebrow-dark">Inspirations de voyage</span><h2>Cinq façons de découvrir la Tunisie</h2></div>
          <p>Du littoral aux oasis du Sud, chaque région a son caractère. Ces destinations peuvent servir de point de départ à votre prochain itinéraire.</p>
        </header>
        <div className="pub-dest">
          {destinations.map(d => (
            <article className="pub-dest-card" key={d.k}>
              <Link to={`/contact?destination=${encodeURIComponent(d.title)}`} className="pub-dest-photo" aria-label={`Organiser un voyage vers ${d.title}`}>
                <img src={`/images/dest-${d.k}.jpg`} alt={d.title} loading="lazy" /><span className="pub-dest-category">{d.category}</span>
              </Link>
              <div className="pub-dest-body"><h3>{d.title}</h3><p>{d.description}</p><Link to={`/contact?destination=${encodeURIComponent(d.title)}`} className="pub-text-link">Préparer une visite <span aria-hidden>↗</span></Link></div>
            </article>
          ))}
        </div>
      </section>
      <section className="pub-partner">
        <img src="/images/banner.jpg" alt="Vue touristique en Tunisie" loading="lazy" />
        <div><span className="pub-eyebrow">Agences & tour-opérateurs</span><h2>Vos opérations en Tunisie, avec un partenaire local.</h2><p>Nous accompagnons les professionnels qui organisent des voyages de groupes et des séjours. Centralisez vos besoins de transport, circuits et dossiers hôteliers pour faciliter la préparation et le suivi de vos prestations.</p><Link className="pub-btn" to="/services#partenariats">Découvrir les partenariats ↗</Link></div>
      </section>
      <section className="pub-section">
        <header className="pub-head"><span className="pub-eyebrow pub-eyebrow-dark">Nos engagements</span><h2>Une attention à chaque détail</h2><p>Notre approche associe préparation, écoute et coordination.</p></header>
        <div className="pub-values">{valeurs.map(v => <article key={v.t} className="pub-value"><div className="pub-ico">{v.i}</div><h3>{v.t}</h3><p>{v.d}</p></article>)}</div>
      </section>
      <section className="pub-section pub-section-alt">
        <header className="pub-head"><h2>Comment préparer votre voyage ?</h2></header>
        <div className="pub-steps">{processus.map(s => <article key={s.title}><h3>{s.title}</h3><p>{s.text}</p></article>)}</div>
      </section>
      <section className="pub-cta"><div><h2>Envie de découvrir la Tunisie autrement ?</h2><p>Présentez-nous votre projet, vos dates et vos envies. Construisons ensemble un programme adapté.</p></div><Link to="/contact" className="pub-btn">Demander un devis ↗</Link></section>
    </>
  );
}
