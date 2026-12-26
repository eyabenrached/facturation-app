import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import "./public.css";
import WhatsAppFlottant from "./WhatsAppFlottant";

export const SOCIETE = {
  nom: "EURAFR TOURS",
  adresse: "Avenue Abou Dhabi, Hammamet 8050, Tunisie — BP 268",
  tel: "+216 72 266 899",
  whatsapp: "+216 29 647 607",
  email: "eurafr.tours@orange.tn",
};

const liens = [
  { to: "/", label: "Accueil" },
  { to: "/services", label: "Services" },
  { to: "/a-propos", label: "À propos" },
  { to: "/contact", label: "Contact" },
];

export default function PublicLayout() {
  const [ouvert, setOuvert] = useState(false);
  const [defile, setDefile] = useState(false);
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const f = () => setDefile(window.scrollY > 40);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    setOuvert(false);
    const frame = requestAnimationFrame(() => {
      if (hash) {
        const cible = document.getElementById(hash.slice(1));
        if (cible) { cible.scrollIntoView(); return; }
      }
      window.scrollTo(0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);
  const fermer = () => setOuvert(false);
  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? "active" : "");

  return (
    <div className="pub">
      <header className={`pub-header${defile || ouvert ? " solide" : ""}`}>
        <Link to="/" className="pub-brand" onClick={fermer}>
          <img src="/logo.png" alt="" />
          <span>EURAFR TOURS</span>
        </Link>
        <button className="pub-burger" type="button" aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={ouvert} aria-controls="pub-navigation" onClick={() => setOuvert((v) => !v)}>{ouvert ? "✕" : "☰"}</button>
        <nav id="pub-navigation" aria-label="Navigation principale" className={`pub-nav${ouvert ? " ouvert" : ""}`} onClick={fermer}>
          {liens.map((l) => <NavLink key={l.to} to={l.to} end={l.to === "/"} className={cls}>{l.label}</NavLink>)}
          <Link to="/connexion" className="pub-btn pub-btn-sm">Espace professionnel</Link>
        </nav>
      </header>

      <main><Outlet /></main>

      <footer className="pub-footer">
        <div className="pub-footer-columns">
          <div>
            <div className="pub-foot-brand">
              <img src="/logo.png" alt="" />
              <div><strong>{SOCIETE.nom}</strong><p>Agence de voyages & transport touristique</p></div>
            </div>
            <p className="pub-footer-desc">Votre partenaire local pour organiser des transferts, circuits, déplacements de groupe et séjours à travers la Tunisie.</p>
          </div>
          <div>
            <h3>Explorer</h3>
            <nav aria-label="Navigation de pied de page" className="pub-footer-links">
              {liens.map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}
            </nav>
          </div>
          <div>
            <h3>Nos coordonnées</h3>
            <p>{SOCIETE.adresse}</p>
            <p><a href={`tel:${SOCIETE.tel.replace(/\s/g, "")}`}>{SOCIETE.tel}</a></p>
            <p><a href={`mailto:${SOCIETE.email}`}>{SOCIETE.email}</a></p>
          </div>
        </div>
        <div className="pub-copy">
          <p>© {new Date().getFullYear()} {SOCIETE.nom}. Tous droits réservés.</p>
          <p>Visuels d'illustration, dont des images générées pour évoquer les destinations et les prestations.</p>
        </div>
      </footer>
      <WhatsAppFlottant numero={SOCIETE.whatsapp} />
    </div>
  );
}
