import { Link } from "react-router-dom";
export default function PageHero({ titre, sous }: { titre: string; sous: string }) {
  return (
    <section className="pub-banner">
      <div className="pub-banner-in">
        <nav className="pub-breadcrumb" aria-label="Fil d’Ariane"><Link to="/">Accueil</Link><span aria-hidden> / </span><span aria-current="page">{titre}</span></nav>
        <h1>{titre}</h1>
        <p>{sous}</p>
      </div>
    </section>
  );
}
