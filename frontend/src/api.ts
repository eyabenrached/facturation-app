const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

let onNonAutorise: (() => void) | null = null;

/** Permet à AuthContext de brancher une réaction (déconnexion) sur les 401. */
export function definirReactionNonAutorise(fn: () => void) {
  onNonAutorise = fn;
}

function getToken(): string | null {
  return localStorage.getItem("token");
}

/** Erreur HTTP de l'API ; `code` vaut "doublon" pour un 409 de détection de doublon. */
export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { ...headers, ...(options.headers as Record<string, string> | undefined) },
  });

  if (res.status === 401) {
    onNonAutorise?.();
  }

  if (!res.ok) {
    let detail = res.statusText;
    let code: string | undefined;
    try {
      const data = await res.json();
      if (data.detail && typeof data.detail === "object" && !Array.isArray(data.detail)) {
        detail = data.detail.message || detail;
        code = data.detail.code;
      } else {
        detail = data.detail || detail;
      }
    } catch {
      /* ignore */
    }
    throw new ApiError(detail, res.status, code);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: "GET" }),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: "POST", body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: "PUT", body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: "PATCH", body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};

export function pdfUrl(factureId: number) {
  // Le PDF est ouvert via un lien <a>, sans passer par fetch : on doit
  // donc transmettre le token en paramètre d'URL pour cette seule route.
  const token = getToken();
  return `${API_URL}/factures/${factureId}/pdf?access_token=${encodeURIComponent(token || "")}`;
}

export function pdfUrlLocation(factureId: number) {
  const token = getToken();
  return `${API_URL}/factures-location/${factureId}/pdf?access_token=${encodeURIComponent(token || "")}`;
}

export function pdfUrlDossierHotel(dossierId: number) {
  const token = getToken();
  return `${API_URL}/dossiers-hotels/${dossierId}/pdf?access_token=${encodeURIComponent(token || "")}`;
}

/** Télécharge un fichier protégé : le jeton passe dans l'en-tête, pas dans l'URL. */
export async function telechargerFichier(path: string, nom: string) {
  const res = await fetch(`${API_URL}${path}`, { headers: { Authorization: `Bearer ${getToken()}` } });
  if (res.status === 401) onNonAutorise?.();
  if (!res.ok) throw new Error("Le téléchargement a échoué.");
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(await res.blob());
  lien.download = nom;
  lien.click();
  setTimeout(() => URL.revokeObjectURL(lien.href), 1000);
}

/** URL du WebSocket de la messagerie interne, avec le jeton d'accès en paramètre
 * (une connexion WebSocket ne peut pas transmettre d'en-tête Authorization). */
export function messagerieWsUrl() {
  const token = getToken();
  const base = API_URL.replace(/^http/, "ws");
  return `${base}/messagerie/ws?token=${encodeURIComponent(token || "")}`;
}
