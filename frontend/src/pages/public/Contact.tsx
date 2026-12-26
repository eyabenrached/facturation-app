import { FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { SOCIETE } from "./PublicLayout";
import PageHero from "./PageHero";
import { IcPin, IcPhone, IcMail } from "./icons";
import { VISUELS } from "./contenu";
import { Questions } from "./Blocs";

export default function Contact() {
  const [params] = useSearchParams();
  const projet = (params.get("projet") || "").slice(0, 180);
  // Fonctionnement d'origine : ouvre le client e-mail, sans modification du backend.
  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const sujet = encodeURIComponent(`Demande de devis — ${f.get("nom")}${projet ? " — " + projet : ""}`);
    const corps = encodeURIComponent(
      `Nom : ${f.get("nom")}\nE-mail : ${f.get("email")}\nTéléphone : ${f.get("tel") || "-"}\n\n${f.get("message")}`
    );
    window.location.href = `mailto:${SOCIETE.email}?subject=${sujet}&body=${corps}`;
  }

  return (
    <>
      <PageHero titre="Contactez-nous" sous="Une question, une demande de devis ou un projet de séjour ? Notre équipe est à votre écoute." image={VISUELS.contact} />
      <section className="pub-section">
        <header className="pub-head">
          <span className="pub-eyebrow pub-eyebrow-dark">Parlons de votre voyage</span>
          <h2>Construisons votre prochain séjour</h2>
          <p>Pour une excursion, un transfert, des réservations hôtelières ou un programme de groupe, contactez-nous afin de nous présenter votre projet. Nous étudierons les prestations qui correspondent à vos attentes.</p>
          <div className="pub-rule" />
        </header>
        <div className="pub-contact">
          <div className="pub-infos">
            <h3>Nos coordonnées</h3>
            <div className="pub-info"><div className="pub-ico pub-ico-gold"><IcPin /></div><div><strong>Adresse</strong><p>{SOCIETE.adresse}</p></div></div>
            <div className="pub-info"><div className="pub-ico pub-ico-gold"><IcPhone /></div><div><strong>Téléphone</strong><p><a href={`tel:${SOCIETE.tel.replace(/\s/g, "")}`}>{SOCIETE.tel}</a></p></div></div>
            <div className="pub-info"><div className="pub-ico pub-ico-gold"><IcMail /></div><div><strong>E-mail</strong><p><a href={`mailto:${SOCIETE.email}`}>{SOCIETE.email}</a></p></div></div>
            <div className="pub-info"><div className="pub-ico pub-ico-gold"><IcPhone /></div><div><strong>WhatsApp</strong><p><a href={`https://wa.me/${SOCIETE.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">{SOCIETE.whatsapp}</a></p></div></div>
            <figure className="pub-figure pub-contact-photo"><img src={VISUELS.hammamet} alt="Littoral de Hammamet, Tunisie" loading="lazy" /></figure>
          </div>
          <form onSubmit={envoyer} className="pub-form">
            <h3>Votre demande de devis</h3>
            <p>Complétez les informations ci-dessous. Précisez le service souhaité, vos dates, les étapes et le nombre de voyageurs dans votre message.</p>
            <div className="pub-form-2">
              <label>Nom complet *<input name="nom" required autoComplete="name" placeholder="Votre nom" /></label>
              <label>Téléphone<input name="tel" type="tel" autoComplete="tel" placeholder="+216 ..." /></label>
            </div>
            <label>E-mail *<input name="email" type="email" required autoComplete="email" placeholder="vous@exemple.com" /></label>
            <label>Votre projet *<textarea key={projet} name="message" rows={7} required defaultValue={projet ? `Projet : ${projet}\n\nDates : \nNombre de voyageurs : \nPrécisions : \n` : ""} placeholder="Dates, nombre de personnes, destinations, services souhaités, besoins particuliers…" /></label>
            <p className="pub-form-note">* Champs obligatoires. Le bouton ouvre votre application de messagerie avec votre demande préremplie. Pensez à envoyer le message depuis celle-ci.</p>
            <button className="pub-btn" type="submit">Envoyer ma demande</button>
          </form>
        </div>
      </section>
      <section className="pub-section pub-section-alt">
        <header className="pub-head"><h2>Les informations utiles à votre demande</h2><p>Pour faciliter la préparation de votre devis, voici quelques éléments à nous communiquer.</p><div className="pub-rule" /></header>
        <div className="pub-audiences">
          <article><h3>Vos dates et lieux</h3><p>Dates de séjour, aéroport d'arrivée, hébergement, horaires souhaités et étapes prévues.</p></article>
          <article><h3>Votre groupe</h3><p>Nombre d'adultes et d'enfants, bagages et besoins spécifiques liés au transport ou à l'hébergement.</p></article>
          <article><h3>Vos prestations</h3><p>Type de véhicule, durée du circuit, excursions, catégorie d'hôtel ou toute autre demande particulière.</p></article>
        </div>
      </section>
      <section className="pub-section pub-split">
        <figure className="pub-figure"><img src={VISUELS.conseil} alt="Préparation d'un itinéraire touristique, illustration" loading="lazy" /></figure>
        <div className="pub-split-copy">
          <span className="pub-eyebrow pub-eyebrow-dark">Avant votre départ</span>
          <h2>Des échanges clairs pour mieux vous accompagner</h2>
          <p>Vous avez déjà réservé votre vol ou votre hôtel ? Communiquez-nous les informations disponibles, notamment les horaires, les lieux de rendez-vous et les prestations qui restent à organiser. Si votre projet n'est pas encore défini, expliquez-nous simplement ce que vous souhaitez découvrir.</p>
          <p>Pour un groupe ou une agence, indiquez également le programme prévisionnel, les effectifs et les coordonnées de la personne responsable du dossier. Nous pourrons ainsi étudier votre demande de manière plus structurée.</p>
          <p>Ce premier échange ne vaut pas confirmation de réservation. Les disponibilités et conditions vous seront communiquées selon la proposition retenue.</p>
        </div>
      </section>
      <Questions />
    </>
  );
}
