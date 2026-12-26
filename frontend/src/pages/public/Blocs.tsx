import { Link } from "react-router-dom";
import { etapes, questions } from "./contenu";

export function Etapes() {
  return (
    <section className="pub-section pub-section-alt">
      <header className="pub-head">
        <span className="pub-eyebrow pub-eyebrow-dark">Votre prochain voyage</span>
        <h2>De votre idée à votre départ</h2>
        <p>Une démarche simple pour construire une prestation adaptée à vos attentes.</p>
        <div className="pub-rule" />
      </header>
      <ol className="pub-steps">
        {etapes.map((item, n) => (
          <li key={item.titre}>
            <span className="pub-step-num" aria-hidden="true">0{n + 1}</span>
            <h3>{item.titre}</h3>
            <p>{item.texte}</p>
          </li>
        ))}
      </ol>
      <div className="pub-center"><Link to="/contact" className="pub-btn">Parlons de votre projet</Link></div>
    </section>
  );
}

export function Questions() {
  return (
    <section className="pub-section pub-faq">
      <header className="pub-head">
        <h2>Questions fréquentes</h2>
        <p>Les informations utiles pour préparer votre demande auprès d'EURAFR TOURS.</p>
        <div className="pub-rule" />
      </header>
      <div className="pub-faq-list">
        {questions.map(({ q, r }) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{r}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function AppelAction({ titre = "Un projet de voyage ou de transport ?", texte = "Parlez-nous de vos dates, des destinations qui vous intéressent et de vos besoins. Construisons ensemble la prochaine étape de votre séjour." }: { titre?: string; texte?: string }) {
  return (
    <section className="pub-cta">
      <div className="pub-cta-in">
        <h2>{titre}</h2>
        <p>{texte}</p>
        <Link to="/contact" className="pub-btn">Demander un devis</Link>
      </div>
    </section>
  );
}
