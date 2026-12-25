import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import "./public.css";

export const SOCIETE = {
  nom: "EURAFR TOURS",
  adresse: "Avenue Abou Dhabi, Hammamet 8050, Tunisie — BP 268",
  tel: "+216 72 266 899",
  email: "eurafr.tours@orange.tn",
};

export default function PublicLayout() {
  const [ouvert, setOuvert] = useState(false);
  const { pathname, hash } = useLocation();
  useEffect(() => {
    setOuvert(false);
    if (hash) {
      const element = document.getElementById(hash.slice(1));
      if (element) { element.scrollIntoView(); return; }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  const fermer = () => setOuvert(false);
  const cls = ({ isActive }: { isActive: boolean }) => isActive ? "active" : "";

  return (
    <div className="pub">
      <a className="pub-skip" href="#contenu">Aller au contenu</a>
      <header className="pub-header">
        <Link to="/" className="pub-brand" onClick={fermer}><img src="/logo.png" alt="" /><span>EURAFR TOURS<small>Voyages & transport</small></span></Link>
        <button type="button" className="pub-burger" aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={ouvert} aria-controls="menu-public" onClick={() => setOuvert(v => !v)}>{ouvert ? "×" : "☰"}</button>
        <nav id="menu-public" aria-label="Navigation principale" className={`pub-nav${ouvert ? " ouvert" : ""}`} onClick={fermer}>
          <NavLink to="/" end className={cls}>Accueil</NavLink>
          <NavLink to="/services" className={cls}>Services</NavLink>
          <NavLink to="/a-propos" className={cls}>À propos</NavLink>
          <NavLink to="/contact" className={cls}>Contact</NavLink>
          <Link to="/connexion" className="pub-btn pub-btn-sm">Espace professionnel ↗</Link>
        </nav>
      </header>
      <main id="contenu"><Outlet /></main>
      <footer className="pub-footer">
        <div className="pub-foot-about"><Link to="/" className="pub-foot-brand"><img src="/logo.png" alt="" /><strong>{SOCIETE.nom}</strong></Link><p>Agence de voyages et transport touristique à Hammamet. Transferts, circuits, location avec chauffeur et réservations en Tunisie.</p></div>
        <div><h3>Explorer</h3><Link to="/">Accueil</Link><Link to="/services">Nos services</Link><Link to="/a-propos">À propos</Link><Link to="/contact">Demander un devis</Link></div>
        <div><h3>Nous contacter</h3><p>{SOCIETE.adresse}</p><a href={`tel:${SOCIETE.tel.replace(/\s/g, "")}`}>{SOCIETE.tel}</a><a href={`mailto:${SOCIETE.email}`}>{SOCIETE.email}</a></div>
        <div><h3>Professionnels</h3><p>Accédez à votre espace de gestion.</p><Link to="/connexion">Se connecter ↗</Link></div>
        <p className="pub-copy">© {new Date().getFullYear()} {SOCIETE.nom}. Tous droits réservés.</p>
      </footer>
    </div>
  );
}
