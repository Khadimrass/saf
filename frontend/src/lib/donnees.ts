import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { aAcheter, lireIngredients, lirePlat, lirePlats, type Plat, type Produit } from "./api";
import { RIEN, usePanier } from "./panier";

export const usePlats = () => useQuery({ queryKey: ["plats"], queryFn: lirePlats });
export const useIngredients = () => useQuery({ queryKey: ["ingredients"], queryFn: lireIngredients });

/** Le plat pour le nombre de personnes choisi, sans les produits que le marché n'avait pas. */
export function usePlat(id: string) {
  const { personnes, sans } = usePanier();
  const manque = sans[id] ?? RIEN;
  return useQuery({
    queryKey: ["plat", id, personnes, manque],
    queryFn: () => lirePlat(id, personnes, manque),
    // En changeant le nombre de personnes, l'ancien plat reste affiché ; en changeant de plat, non
    placeholderData: (avant, requete) => (requete?.queryKey[1] === id ? keepPreviousData(avant) : undefined),
  });
}

export type Article = { produit: Produit; quantite: string; pour: string | null; ligne: string };
/** La liste de courses : un article par produit, même s'il sert deux fois dans le plat. */
export function articles(p: Plat): Article[] {
  const vus = new Map<string, Article>();
  for (const l of p.ingredients) {
    for (const [i, produit] of aAcheter(l).entries()) {
      if (vus.has(produit.id)) continue;
      const quantite = l.remplacant ? (l.remplacant.produits.length > 1 ? (i === 0 ? l.remplacant.quantite.split(",")[0] : "un peu") : l.quantite.startsWith("peu") ? "un peu" : l.quantite) : l.quantite;
      vus.set(produit.id, { produit, quantite, pour: l.remplacant ? l.pays : null, ligne: l.id });
    }
  }
  return [...vus.values()];
}
