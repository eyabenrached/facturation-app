import PageHero from "./PageHero";
import { IcClock, IcShield, IcHandshake, IcStar } from "./icons";
import { VISUELS } from "./contenu";
import { AppelAction } from "./Blocs";

export default function APropos() {
  return (
    <>
      <PageHero titre="À propos d'EURAFR TOURS" sous="Un trait d'union entre l'Europe et l'Afrique, au service de vos voyages en Tunisie." image={VISUELS.hero} />
      <section className="pub-section pub-split">
        <div className="pub-split-copy">
          <span className="pub-eyebrow pub-eyebrow-dark">Notre agence</span>
          <h2>La proximité d'une équipe locale</h2>
          <p className="pub-lead">Basée à Hammamet, EURAFR TOURS accompagne agences de voyages, tour-opérateurs, entreprises et particuliers dans l'organisation de leurs transports et séjours en Tunisie.</p>
          <p>Notre activité s'articule autour des transferts, des circuits et excursions, de la mise à disposition de véhicules avec chauffeur et de la coordination des réservations hôtelières.</p>
          <p>Nous considérons chaque voyage comme un projet à part entière. En tenant compte du rythme des voyageurs, de leurs centres d'intérêt, de leur budget et des contraintes de leur itinéraire, nous recherchons des solutions adaptées aux besoins exprimés.</p>
        </div>
        <figure className="pub-figure"><img src={VISUELS.conseil} alt="Professionnels du tourisme préparant un circuit, image d'illustration" loading="lazy" /><figcaption>La préparation et la coordination au cœur de chaque projet.</figcaption></figure>
      </section>

      <section className="pub-section pub-section-alt">
        <div className="pub-split pub-inner-split">
          <figure className="pub-figure"><img src={VISUELS.hero} alt="Maisons blanches et bleues en bord de Méditerranée" loading="lazy" /></figure>
          <div className="pub-split-copy">
            <span className="pub-eyebrow pub-eyebrow-dark">Notre vision</span>
            <h2>Faire découvrir une Tunisie authentique</h2>
            <p>La Tunisie offre des expériences variées, des cités historiques aux stations balnéaires, des villages du littoral aux paysages du Sud. Notre ambition est de faciliter la découverte de cette diversité et de permettre à chacun de construire un séjour qui lui ressemble.</p>
            <p>Notre mission consiste à simplifier l'organisation des prestations sur place et à offrir un accompagnement cohérent, depuis l'expression de vos besoins jusqu'au suivi des services réservés.</p>
          </div>
        </div>
      </section>
      <section className="pub-section">
        <header className="pub-head"><span className="pub-eyebrow pub-eyebrow-dark">Nos valeurs</span><h2>Des engagements au quotidien</h2><div className="pub-rule" /></header>
        <div className="pub-values">
          <div className="pub-value"><div className="pub-ico pub-ico-gold"><IcClock /></div><h3>Fiabilité</h3><p>Une attention portée à la préparation et à la coordination des horaires.</p></div>
          <div className="pub-value"><div className="pub-ico pub-ico-gold"><IcHandshake /></div><h3>Proximité</h3><p>Une relation fondée sur les échanges et la compréhension des besoins.</p></div>
          <div className="pub-value"><div className="pub-ico pub-ico-gold"><IcShield /></div><h3>Transparence</h3><p>Des prestations définies clairement et des conditions précisées avant confirmation.</p></div>
          <div className="pub-value"><div className="pub-ico pub-ico-gold"><IcStar /></div><h3>Qualité</h3><p>Une organisation attentive aux détails et aux spécificités de chaque dossier.</p></div>
        </div>
      </section>
      <section className="pub-section pub-section-alt">
        <header className="pub-head"><h2>À qui s'adressent nos services ?</h2><p>Nous adaptons notre approche au type de déplacement et au profil des voyageurs.</p><div className="pub-rule" /></header>
        <div className="pub-audiences">
          <article><h3>Voyageurs & familles</h3><p>Transferts, excursions et séjours pour découvrir le pays en fonction de vos envies.</p></article>
          <article><h3>Agences & tour-opérateurs</h3><p>Coordination des programmes de groupe, transports et réservations hôtelières.</p></article>
          <article><h3>Entreprises & événements</h3><p>Organisation des déplacements liés à un séminaire, un événement ou une mission professionnelle.</p></article>
        </div>
      </section>
      <AppelAction titre="Rencontrons-nous autour de votre projet" />
    </>
  );
}
