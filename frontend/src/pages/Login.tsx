import { useState, FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { IcShield, IcBus, IcHotel } from "./public/icons";

export default function Login() {
  const { connecter } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [erreur, setErreur] = useState("");
  const [enCours, setEnCours] = useState(false);

  async function soumettre(e: FormEvent) {
    e.preventDefault();
    setErreur("");
    setEnCours(true);
    try { await connecter(email, password); }
    catch (err) { setErreur((err as Error).message || "Connexion impossible."); }
    finally { setEnCours(false); }
  }

  return (
    <section className="pro-login">
      <div className="pro-login-intro">
        <span className="pub-eyebrow">EURAFR TOURS · Professionnels</span>
        <h1>Votre activité,<br />en un seul espace.</h1>
        <p>Retrouvez les outils de gestion de vos opérations touristiques, de la préparation des mouvements au suivi administratif.</p>
        <ul><li><IcBus /> Mouvements et transport</li><li><IcHotel /> Dossiers et réservations hôtelières</li><li><IcShield /> Accès selon vos autorisations</li></ul>
      </div>
      <div className="pro-login-panel">
        <form className="pro-login-form" onSubmit={soumettre}>
          <img src="/logo.png" alt="EURAFR TOURS" />
          <h2>Connexion</h2><p>Connectez-vous avec votre compte professionnel pour retrouver votre espace de travail.</p>
          {erreur && <p className="error-msg" role="alert">{erreur}</p>}
          <div className="form-field"><label htmlFor="pro-email">Adresse e-mail</label><input id="pro-email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></div>
          <div className="form-field"><label htmlFor="pro-password">Mot de passe</label><div className="pro-password"><input id="pro-password" type={visible ? "text" : "password"} autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /><button type="button" onClick={() => setVisible(v => !v)} aria-pressed={visible}>{visible ? "Masquer" : "Afficher"}</button></div></div>
          <button className="pub-btn" type="submit" disabled={enCours}>{enCours ? "Connexion en cours…" : "Se connecter ↗"}</button>
          <p className="pro-login-help">Un problème d'accès ? Contactez votre administrateur pour faire vérifier votre compte.</p>
          <Link to="/" className="pub-text-link">← Retour au site public</Link>
        </form>
      </div>
    </section>
  );
}
