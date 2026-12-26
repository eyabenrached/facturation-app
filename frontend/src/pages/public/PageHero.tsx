export default function PageHero({ titre, sous, image }: { titre: string; sous: string; image?: string }) {
  return (
    <section className="pub-banner" style={image ? { backgroundImage: `linear-gradient(180deg, rgba(7,20,43,.58), rgba(7,20,43,.78)), url(${image})` } : undefined}>
      <div className="pub-banner-in">
        <span className="pub-eyebrow">EURAFR TOURS</span>
        <h1>{titre}</h1>
        <p>{sous}</p>
      </div>
    </section>
  );
}
