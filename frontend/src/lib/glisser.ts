import { type PointerEvent, type RefObject, useRef } from "react";

/** Au-delà de la limite, ce qu'on tire résiste comme un élastique. */
export const elastique = (d: number, jeu = 55) => (d * jeu) / (d + jeu);
const SEUIL = 89;

/**
 * Une feuille qui se tire par son haut : vers le bas elle suit le doigt et se ferme, vers le haut elle résiste.
 * La position passe par la variable CSS --tire.
 */
export function useTirer(feuille: RefObject<HTMLElement | null>, fermer: () => void) {
  const depart = useRef<number | null>(null);
  function geste(e: PointerEvent) {
    const f = feuille.current;
    if (!f || (e.target as Element).closest("button, a, input")) return;
    if (e.type === "pointerdown") {
      depart.current = e.clientY;
      f.classList.remove("revient");
      (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
      return;
    }
    if (depart.current === null) return;
    const d = e.clientY - depart.current;
    if (e.type === "pointermove") return f.style.setProperty("--tire", `${d > 0 ? d : -elastique(-d)}px`);
    depart.current = null;
    if (e.type === "pointerup" && d > SEUIL) return fermer();
    f.classList.add("revient");
    f.style.setProperty("--tire", "0px");
  }
  return { onPointerDown: geste, onPointerMove: geste, onPointerUp: geste, onPointerCancel: geste };
}
