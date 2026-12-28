import { keepPreviousData, queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { aAcheter, lireIngredients, lirePays, lirePlat, lirePlats, type Plat, type Produit } from "./api";
import { langue, t } from "./langue";
import { RIEN, usePanier } from "./panier";

export const usePays = () => useQuery({ queryKey: ["pays", langue()], queryFn: lirePays, placeholderData: keepPreviousData });
export const usePlats = () => useQuery({ queryKey: ["plats", langue()], queryFn: lirePlats, placeholderData: keepPreviousData });
export const useIngredients = () => useQuery({ queryKey: ["ingredients", langue()], queryFn: lireIngredients, placeholderData: keepPreviousData });

/**
 * Sans réseau au fond du magasin, on peut quand même dire « il n'y en a pas » :
 * les choix suivants de chaque ingrédient sont déjà dans le plat affiché.
 */
export function retirer(p: Plat, manque: string[]): Plat {
  const absent = (x: { id: string }) => manque.includes(x.id);
  return {
    ...p,
    ingredients: p.ingredients.map((l) => {
      if (!aAcheter(l).some(absent)) return l;
      const [premier, ...reste] = l.autres.filter((c) => !c.produits.some(absent));
      const base = { ...l, ici: null, preuve: null, ecartes: manque.filter((m) => [...aAcheter(l), ...l.autres.flatMap((c) => c.produits)].some((x) => x.id === m)) };
      return premier
        ? { ...base, statut: "remplace" as const, remplacant: premier, quantite: premier.quantite, autres: reste }
        : { ...base, statut: "introuvable" as const, remplacant: undefined, autres: [] };
    }),
  };
}

const demander = (id: string, personnes: number, manque: string[]) =>
  queryOptions({
    queryKey: ["plat", id, personnes, manque, langue()],
    queryFn: async () => {
      try {
        return await lirePlat(id, personnes, manque);
      } catch (e) {
        if (!manque.length) throw e;
        return retirer(await lirePlat(id, personnes, []), manque);
      }
    },
  });

/** Demande d'avance ce que Saf proposerait si le marché n'avait pas ce produit : le bouton répond alors tout de suite. */
export function usePrevoir(id: string, manque: string[] | null) {
  const { personnes } = usePanier();
  const client = useQueryClient();
  const cle = manque?.join();
  const l = langue();
  useEffect(() => {
    if (cle) void client.prefetchQuery(demander(id, personnes, cle.split(",")));
  }, [client, id, personnes, cle, l]);
}

/** Le premier plat, celui sur lequel le site s'ouvre. */
export const DEPART = "thieb";
/** Un vieux lien ou un vieux panier peut nommer un plat retiré depuis. On ne le dit qu'une fois la liste arrivée. */
export function useRetire(id: string): boolean {
  const { data: plats } = usePlats();
  return !!plats && !plats.some((p) => p.id === id);
}

/**
 * Charge d'avance les plats qu'on peut toucher ensuite : ceux du pays affiché, et le premier des autres pays de sa région.
 * Le changement est immédiat, et ces plats restent lisibles sans réseau.
 */
export function useAvance(pays: string) {
  const { data: plats } = usePlats();
  const { data: tous } = usePays();
  const { personnes, sans } = usePanier();
  const client = useQueryClient();
  const l = langue();
  useEffect(() => {
    if (!plats || !tous || !pays) return;
    const region = tous.find((p) => p.id === pays)?.region;
    const voisins = new Set(tous.filter((p) => p.region === region).map((p) => p.id));
    const voulus = plats.filter((p, i) => p.pays === pays || (voisins.has(p.pays) && plats[i - 1]?.pays !== p.pays));
    const minuteur = setTimeout(() => {
      for (const p of voulus) void client.prefetchQuery(demander(p.id, personnes, sans[p.id] ?? RIEN));
    }, 400); // après le plat demandé, qui passe d'abord
    return () => clearTimeout(minuteur);
  }, [client, plats, tous, pays, personnes, sans, l]);
}

/** Le plat pour le nombre de personnes choisi, sans les produits que le marché n'avait pas. */
export function usePlat(id: string) {
  const { personnes, sans } = usePanier();
  const manque = sans[id] ?? RIEN;
  return useQuery({
    ...demander(id, personnes, manque),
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
      const quantite = l.remplacant ? (l.remplacant.produits.length > 1 ? (i === 0 ? l.remplacant.quantite.split(",")[0] : t("un peu", "a little")) : /^(peu|little)/.test(l.quantite) ? t("un peu", "a little") : l.quantite) : l.quantite;
      vus.set(produit.id, { produit, quantite, pour: l.remplacant ? l.pays : null, ligne: l.id });
    }
  }
  return [...vus.values()];
}
