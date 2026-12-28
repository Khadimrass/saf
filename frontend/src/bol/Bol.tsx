import { type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { Ligne } from "../lib/api";
import { nomIci } from "../lib/api";
import { t } from "../lib/langue";
import { ETIQUETTES } from "./etiquettes";
import type { Commandes, Mode } from "./scene";

type Props = { plat: string; nom: string; lignes: Ligne[]; mode: Mode; choisi: string | null; separe: boolean; surChoix: (id: string | null) => void; ref?: Ref<Pick<Commandes, "tourner" | "zoomer" | "recadrer">> };

/** Le bol à explorer. L'image fixe s'affiche tout de suite ; la 3D (chargée à part) prend sa place dès qu'elle est prête. */
export default function Bol({ plat, nom, lignes, mode, choisi, separe, surChoix, ref }: Props) {
  const scene = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const vue = useRef<Commandes | null>(null);
  const [prete, setPrete] = useState(false);
  const dernier = useRef({ plat, mode, choisi, separe, surChoix });
  useEffect(() => {
    dernier.current = { plat, mode, choisi, separe, surChoix };
  });

  useEffect(() => {
    let parti = false;
    import("./scene")
      .then(({ installer }) => {
        if (parti || !toile.current || !scene.current) return;
        const d = dernier.current;
        vue.current = installer({ toile: toile.current, scene: scene.current, plat: d.plat, mode: d.mode, choisi: d.choisi, surChoix: (id) => dernier.current.surChoix(id) });
        setPrete(vue.current !== null);
      })
      .catch(() => {}); // hors ligne avant le premier chargement : l'image fixe suffit
    return () => {
      parti = true;
      vue.current?.detruire();
      vue.current = null;
    };
  }, []);

  useEffect(() => void vue.current?.plat(plat), [plat]);
  useEffect(() => void vue.current?.mode(mode), [mode, plat]);
  useEffect(() => void vue.current?.choisir(choisi), [choisi, plat]);
  useEffect(() => void vue.current?.separer(separe), [separe, plat]);
  useImperativeHandle(ref, () => ({
    tourner: (s) => vue.current?.tourner(s),
    zoomer: (k) => vue.current?.zoomer(k),
    recadrer: () => vue.current?.recadrer(),
  }));

  const par = new Map(lignes.map((l) => [l.id, l]));
  return (
    <div ref={scene} className={`scene ${prete ? "est-prete" : ""}`}>
      <img key={plat} src={`/img/scene-${plat}.webp`} alt={prete ? "" : t(`${nom}, vu d'en haut`, `${nom}, seen from above`)} width={900} height={640} className="scene__image" />
      <canvas ref={toile} role="img" aria-label={t(`${nom} en 3D. Fais glisser pour tourner, touche un ingrédient pour ouvrir sa fiche.`, `${nom} in 3D. Drag to rotate, tap an ingredient to open its card.`)} />
      {(ETIQUETTES[plat] ?? []).map((id) => {
        const l = par.get(id);
        if (!l) return null;
        const texte = mode === "pays" ? l.pays : nomIci(l);
        return (
          <button key={`${plat}-${id}`} type="button" data-ancre={id} aria-pressed={choisi === id} onClick={() => surChoix(id)} className={`etiquette ${l.statut === "remplace" && mode === "ici" ? "est-remplace" : ""}`}>
            <span className="etiquette__point" />
            <span className="etiquette__nom" lang={mode === "ici" && l.ici ? "tr" : undefined}>
              <span key={texte} className="net">
                {texte}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
