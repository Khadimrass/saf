import { flushSync } from "react-dom";

let marque: HTMLElement | null = null;
/** Un seul élément à la fois porte le nom suivi par l'animation. */
function marquer(el: HTMLElement | null) {
  if (marque) marque.style.viewTransitionName = "";
  marque = el;
  if (el) el.style.viewTransitionName = "grandir";
}
async function attendre(selecteur: string): Promise<HTMLElement | null> {
  for (let i = 0; i < 12; i++) {
    const el = document.querySelector<HTMLElement>(selecteur);
    if (el) return el;
    await new Promise((suite) => setTimeout(suite, 20));
  }
  return null;
}

/**
 * Fait grandir `de` jusqu'à l'élément `vers` de l'écran suivant : on voit que c'est le même objet.
 * Si le navigateur ne sait pas le faire, ou si les animations sont réduites, l'écran change simplement.
 */
export function grandir(de: HTMLElement | null, changer: () => void, vers: string): void {
  if (!de || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return changer();
  marquer(de);
  const t = document.startViewTransition(async () => {
    marquer(null);
    flushSync(changer);
    marquer(await attendre(vers));
  });
  t.ready.catch(() => {});
  t.finished.catch(() => {}).then(() => marquer(null));
}
