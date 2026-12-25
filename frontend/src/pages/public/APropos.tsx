import { Link } from "react-router-dom";
import PageHero from "./PageHero";
import { IcClock, IcShield, IcHandshake } from "./icons";

export default function APropos() {
  return (
    <>
      <PageHero titre="À propos de nous" sous="Une agence à Hammamet, un trait d'union entre l'Europe et l'Afrique." />
      <section className="pub-section pub-story">
        <div className="pub-story-image"><img src="/images/dest-hammamet.jpg" alt="Paysage côtier de Hammamet" /><span>Hammamet, notre point d'ancrage</span></div>
        <div><span className="pub-eyebrow pub-eyebrow-dark">Notre identité</span><h2>Faire de chaque déplacement une partie du voyage.</h2><p className="pub-lead">EURAFR TOURS est une agence de voyages et de transport touristique basée à Hammamet, en Tunisie.</p><p>Notre activité s'adresse aux agences de voyages, tour-opérateurs, entreprises et particuliers qui souhaitent organiser des déplacements et des séjours dans le pays. Du premier transfert aux différentes étapes d'un circuit, nous privilégions une préparation attentive et une coordination adaptée.</p><p>La richesse de la Tunisie se découvre autant dans ses villes historiques que sur ses plages, dans ses traditions et ses paysages désertiques. Nous souhaitons rendre cette découverte plus simple, en proposant des prestations qui respectent les besoins de chaque voyageur.</p></div>
      </section>
      <section className="pub-section pub-section-alt"><header className="pub-head"><h2>Ce qui guide notre travail</h2><p>Préparer, organiser et accompagner : trois dimensions au cœur de nos services.</p></header>
        <div className="pub-values pub-values-three">
          <article className="pub-value"><div className="pub-ico"><IcClock /></div><h3>Fiabilité</h3><p>Nous étudions les horaires, les étapes et les besoins de transport afin d'anticiper les contraintes du programme et de faciliter les déplacements.</p></article>
          <article className="pub-value"><div className="pub-ico"><IcHandshake /></div><h3>Proximité</h3><p>Notre implantation à Hammamet favorise les échanges directs avec nos partenaires et les voyageurs qui construisent un itinéraire en Tunisie.</p></article>
          <article className="pub-value"><div className="pub-ico"><IcShield /></div><h3>Transparence</h3><p>Nous privilégions des prestations décrites clairement et un suivi des demandes, depuis l'étude du programme jusqu'à la facturation.</p></article>
        </div>
      </section>
      <section className="pub-section pub-intro"><div><span className="pub-eyebrow pub-eyebrow-dark">Pour qui ?</span><h2>Des besoins différents.<br/>Une même attention.</h2></div><div><h3>Voyageurs et familles</h3><p>Des trajets pratiques, des découvertes culturelles et des excursions adaptées aux envies du séjour.</p><h3>Groupes et entreprises</h3><p>Des solutions de transport et de coordination étudiées selon l'effectif, le planning et les étapes de l'événement.</p><h3>Agences et tour-opérateurs</h3><p>Un contact local pour les prestations touristiques, les dossiers de réservation et le suivi des opérations.</p></div></section>
      <section className="pub-cta"><div><h2>Rencontrons-nous à travers votre projet</h2><p>Nous sommes à votre disposition pour étudier votre prochain voyage ou partenariat en Tunisie.</p></div><Link className="pub-btn" to="/contact">Prendre contact ↗</Link></section>
    </>
  );
}
