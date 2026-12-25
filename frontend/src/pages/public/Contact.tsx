import { FormEvent, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SOCIETE } from "./PublicLayout";
import PageHero from "./PageHero";
import { IcPin, IcPhone, IcMail } from "./icons";
import { services } from "./contenu";

export default function Contact() {
  const [params] = useSearchParams();
  const [prepare, setPrepare] = useState(false);
  const destination = params.get("destination");
  const selectedService = params.get("service");
  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const sujet = encodeURIComponent(`Demande de devis — ${f.get("nom")}`);
    const corps = encodeURIComponent(
      `Nom : ${f.get("nom")}\nE-mail : ${f.get("email")}\nTéléphone : ${f.get("tel") || "-"}\nService : ${f.get("service") || "-"}\nDates : ${f.get("dates") || "-"}\nVoyageurs : ${f.get("voyageurs") || "-"}\n\n${f.get("message")}`
    );
    setPrepare(true);
    window.location.href = `mailto:${SOCIETE.email}?subject=${sujet}&body=${corps}`;
  }
  return (
    <>
      <PageHero titre="Contact & devis" sous="Racontez-nous votre projet en Tunisie. Ensemble, précisons les prestations dont vous avez besoin." />
      <section className="pub-section">
        <div className="pub-contact">
          <div className="pub-infos">
            <span className="pub-eyebrow pub-eyebrow-dark">À votre écoute</span>
            <h2>Parlons de votre prochain voyage.</h2><p>Pour un transfert, un circuit de groupe, une réservation hôtelière ou une collaboration professionnelle, contactez notre équipe à Hammamet.</p>
            <div className="pub-info"><div className="pub-ico"><IcPin /></div><div><strong>Nous trouver</strong><p>{SOCIETE.adresse}</p></div></div>
            <div className="pub-info"><div className="pub-ico"><IcPhone /></div><div><strong>Nous appeler</strong><p><a href={`tel:${SOCIETE.tel.replace(/\s/g, "")}`}>{SOCIETE.tel}</a></p></div></div>
            <div className="pub-info"><div className="pub-ico"><IcMail /></div><div><strong>Nous écrire</strong><p><a href={`mailto:${SOCIETE.email}`}>{SOCIETE.email}</a></p></div></div>
            <div className="pub-note"><strong>Avant de nous écrire</strong><p>Si possible, préparez les dates, les lieux de départ et d'arrivée, le nombre de voyageurs et les prestations souhaitées.</p></div>
          </div>
          <form onSubmit={envoyer} className="pub-form" key={params.toString()}>
            <h2>Votre demande de devis</h2><p>Les champs marqués d'un * sont obligatoires.</p>
            <div className="pub-form-2"><label>Nom complet / société *<input name="nom" autoComplete="name" placeholder="Votre nom" required /></label><label>Téléphone<input name="tel" type="tel" autoComplete="tel" placeholder="+216 …" /></label></div>
            <label>Adresse e-mail *<input name="email" type="email" autoComplete="email" placeholder="nom@exemple.com" required /></label>
            <label>Prestation souhaitée<select name="service" defaultValue={services.some(s => s.title === selectedService) ? selectedService! : ""}><option value="">Choisir un service</option>{services.map(s => <option key={s.id}>{s.title}</option>)}<option>Plusieurs services / autre demande</option></select></label>
            <div className="pub-form-2"><label>Dates envisagées<input name="dates" placeholder="Ex. du 10 au 17 juin" /></label><label>Nombre de voyageurs<input name="voyageurs" type="number" min="1" step="1" placeholder="Ex. 4" /></label></div>
            <label>Décrivez votre projet *<textarea name="message" rows={6} defaultValue={destination ? `Destination souhaitée : ${destination}\n` : ""} placeholder="Votre itinéraire, horaires, besoins particuliers…" required /></label>
            <button className="pub-btn" type="submit">Préparer mon e-mail ↗</button>
            <p className="pub-form-hint" role="status">{prepare ? "Votre demande a été préparée. Vérifiez puis envoyez le message depuis votre messagerie." : "Le formulaire ouvre votre messagerie avec les informations préremplies. Vous devrez ensuite envoyer le message."}</p>
          </form>
        </div>
      </section>
    </>
  );
}
