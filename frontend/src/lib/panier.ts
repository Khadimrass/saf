import { useSyncExternalStore } from "react";

/** Ce que le téléphone retient, plat par plat : les produits pris, et ceux que le marché n'avait pas. */
type Memoire = { personnes: number; plat: string; pris: Record<string, string[]>; sans: Record<string, string[]> };
const CLE = "saf";
const VIDE: Memoire = { personnes: 4, plat: "thieb", pris: {}, sans: {} };

function relire(): Memoire {
  try {
    return { ...VIDE, ...(JSON.parse(localStorage.getItem(CLE) ?? "{}") as Partial<Memoire>) };
  } catch {
    return VIDE;
  }
}
let memoire = relire();
const abonnes = new Set<() => void>();

function changer(suite: Partial<Memoire>) {
  memoire = { ...memoire, ...suite };
  try {
    localStorage.setItem(CLE, JSON.stringify(memoire));
  } catch {
    // Navigation privée : le panier vit le temps de la visite
  }
  for (const f of abonnes) f();
}
if (typeof window !== "undefined") {
  // Deux onglets ouverts gardent le même panier
  window.addEventListener("storage", (e) => {
    if (e.key !== CLE) return;
    memoire = relire();
    for (const f of abonnes) f();
  });
}

export function usePanier() {
  const m = useSyncExternalStore(
    (f) => {
      abonnes.add(f);
      return () => abonnes.delete(f);
    },
    () => memoire,
  );
  return m;
}
const bascule = (liste: string[], ids: string[], oui: boolean) => [...liste.filter((x) => !ids.includes(x)), ...(oui ? ids : [])];

export const panier = {
  personnes: (n: number) => changer({ personnes: Math.min(12, Math.max(1, n)) }),
  plat: (plat: string) => changer({ plat }),
  prendre: (plat: string, ids: string[], oui: boolean) => changer({ pris: { ...memoire.pris, [plat]: bascule(memoire.pris[plat] ?? [], ids, oui) } }),
  /** Le vendeur n'en a pas : le serveur proposera autre chose. */
  absent: (plat: string, ids: string[], oui: boolean) => changer({ sans: { ...memoire.sans, [plat]: bascule(memoire.sans[plat] ?? [], ids, oui) } }),
  remettre: (plat: string, pris: string[], sans: string[]) => changer({ pris: { ...memoire.pris, [plat]: pris }, sans: { ...memoire.sans, [plat]: sans } }),
};
export const RIEN: string[] = [];
