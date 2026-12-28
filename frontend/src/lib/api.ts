import { langue, t } from "./langue";

export type Lieu = { id: string; turc: string; nom: string };
export type Produit = {
  id: string;
  nom: string;
  wolof: string | null;
  turc: string;
  phrase: string;
  traduction: string;
  /** « 900 gram istiyorum. », quand la quantité se dit au comptoir */
  demande: string | null;
  rare: boolean;
  lieu: Lieu;
  allergenes: string[];
};
export type Choix = {
  produits: Produit[];
  nom: string;
  explication: string;
  nouveaux_allergenes: string[];
  /** Combien de cuisiniers ont raconté avoir fait ce remplacement */
  deja_vu: number;
  sources: { titre: string; url: string }[];
  quantite: string;
};
export type Ligne = {
  id: string;
  ids: string[];
  pays: string;
  wolof: string | null;
  statut: "pareil" | "autre_nom" | "remplace" | "introuvable";
  quantite: string;
  quantite_pays: string;
  ici: Produit | null;
  remplacant?: Choix;
  preuve: string | null;
  autres: Choix[];
  /** Les produits que tu as dits absents du marché, pour cette ligne */
  ecartes: string[];
};
export type Etape = { ici: string; pays: string; ingredients: string[] };
export type Region = "ouest" | "nord" | "centre" | "est" | "australe";
export type Pays = { id: string; nom: string; drapeau: string; region: Region };
export type Plat = { id: string; nom: string; pays: string; local: string | null; langue: string | null; description: string; minutes: number; personnes: number; resume: string; ingredients: Ligne[]; etapes: Etape[] };
export type PlatCourt = { id: string; nom: string; pays: string; local: string | null; description: string; minutes: number; a_remplacer: number };
export type IngredientCourt = { id: string; nom: string; wolof: string | null; turc: string | null; plats: string[] };
type Mesure = { mrr: number; top1: number; top3: number; top10: number; paires: number };
export type Methode = {
  bonus: { modele: number; publie: number; rang_connu: number };
  modele: { date: string; paires: { apprendre: number; regler: number; mesurer: number }; mesures: Record<string, Mesure>; poids: Record<string, number> } | null;
  especes: { nom: string; trouve: boolean; gbif?: number; noms: Record<string, string[]> }[];
  publies: { de: string; vers: string; sources: { titre: string; url: string }[] }[];
};

async function lire<T>(chemin: string): Promise<T> {
  const r = await fetch(langue() === "en" ? `${chemin}${chemin.includes("?") ? "&" : "?"}langue=en` : chemin);
  if (!r.ok) throw new Error(String(r.status));
  return r.json() as Promise<T>;
}

export const lirePays = () => lire<Pays[]>("/api/pays");
export const lirePlats = () => lire<PlatCourt[]>("/api/plats");
export const lireIngredients = () => lire<IngredientCourt[]>("/api/ingredients");
export const lireMethode = () => lire<Methode>("/api/methode");
export const lirePlat = (id: string, personnes: number, sans: string[]) => lire<Plat>(`/api/plats/${encodeURIComponent(id)}?personnes=${personnes}${sans.map((s) => `&sans=${encodeURIComponent(s)}`).join("")}`);

/** Ce qu'il faut acheter pour une ligne : le produit lui-même, son remplaçant, ou les deux du duo. */
export const aAcheter = (l: Ligne): Produit[] => (l.ici ? [l.ici] : (l.remplacant?.produits ?? []));
/** Le nom affiché : ce qu'on dit ici, en turc si c'est le même produit, en français si c'est un remplaçant. */
export const nomIci = (l: Ligne): string => l.ici?.turc ?? l.remplacant?.nom ?? t("introuvable", "not available");
export const image = (id: string) => `/img/${id}.webp`;
