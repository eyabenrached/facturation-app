import { useEffect, useState } from "react";
import { api, telechargerFichier } from "../api";

type Case = { navettes: number; locations: number };
type Planning = {
  jours: string[];
  chauffeurs: { id: number; nom: string; prenom: string; jours: Record<string, Case> }[];
};

// Date locale au format AAAA-MM-JJ (toISOString décalerait d'un jour à cause du fuseau).
function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const nb = (c?: Case) => (c ? c.navettes + c.locations : 0);
const centre = { textAlign: "center" as const, padding: "0.5rem 0.35rem" };
const badge = (fond: string) => ({ background: fond, borderRadius: 4, padding: "0 4px", fontSize: "0.7rem", margin: "0 1px" });

export default function PlanningChauffeurs() {
  const [du, setDu] = useState(() => iso(new Date()));
  const [au, setAu] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 6);
    return iso(d);
  });
  const [data, setData] = useState<Planning | null>(null);
  const [erreur, setErreur] = useState("");

  async function afficher() {
    setErreur("");
    setData(null);
    if (!du || !au) return setErreur("Choisissez les deux dates.");
    try {
      setData(await api.get<Planning>(`/chauffeurs/planning?du=${du}&au=${au}`));
    } catch (e) {
      setErreur((e as Error).message);
    }
  }

  async function exporterPdf() {
    setErreur("");
    if (!du || !au) return setErreur("Choisissez les deux dates.");
    try {
      await telechargerFichier(`/chauffeurs/planning/pdf?du=${du}&au=${au}`, `planning-chauffeurs-${du}-${au}.pdf`);
    } catch (e) {
      setErreur((e as Error).message);
    }
  }

  useEffect(() => {
    afficher();
  }, []);

  const total = (jour: string) => data!.chauffeurs.reduce((s, c) => s + nb(c.jours[jour]), 0);

  return (
    <div>
      <div className="toolbar">
        <label>Du <input type="date" value={du} onChange={(e) => setDu(e.target.value)} /></label>
        <label>Au <input type="date" value={au} onChange={(e) => setAu(e.target.value)} /></label>
        <button className="btn" onClick={afficher}>Afficher</button>
        <button className="btn secondary" onClick={exporterPdf}>Télécharger PDF</button>
        <span style={{ marginLeft: "auto", fontSize: "0.85rem" }}>
          <b style={badge("var(--info-soft)")}>N</b> Navette &nbsp; <b style={badge("var(--gold-soft)")}>L</b> Location
        </span>
      </div>

      {erreur && <p className="error-msg">{erreur}</p>}
      {!data && !erreur && <p>Chargement…</p>}
      {data && data.chauffeurs.length === 0 && <p>Aucun chauffeur n’a de mouvement sur cette période.</p>}

      {data && data.chauffeurs.length > 0 && (
        <div className="data-table-wrap" style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Prénom</th>
                {data.jours.map((j) => (
                  <th key={j} style={centre}>{j.slice(8)}/{j.slice(5, 7)}</th>
                ))}
                <th style={centre}>Total</th>
              </tr>
            </thead>
            <tbody>
              {data.chauffeurs.map((c) => (
                <tr key={c.id}>
                  <td>{c.nom}</td>
                  <td>{c.prenom}</td>
                  {data.jours.map((j) => {
                    const x = c.jours[j];
                    return (
                      <td key={j} style={centre}>
                        <b>{nb(x) || "—"}</b>
                        <div style={{ whiteSpace: "nowrap" }}>
                          {!!x?.navettes && <span style={badge("var(--info-soft)")}>{x.navettes}N</span>}
                          {!!x?.locations && <span style={badge("var(--gold-soft)")}>{x.locations}L</span>}
                        </div>
                      </td>
                    );
                  })}
                  <td style={centre}><b>{data.jours.reduce((s, j) => s + nb(c.jours[j]), 0)}</b></td>
                </tr>
              ))}
              <tr>
                <td colSpan={2}><b>Total par jour</b></td>
                {data.jours.map((j) => (
                  <td key={j} style={centre}><b>{total(j)}</b></td>
                ))}
                <td style={centre}><b>{data.jours.reduce((s, j) => s + total(j), 0)}</b></td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
