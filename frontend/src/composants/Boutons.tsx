import { type ReactNode, useEffect, useRef, useState } from "react";
import { t } from "../lib/langue";
import { Icone, type NomIcone } from "./Icone";

/** La coche qui se dessine (voir .est-fait dans style.css). */
export function Coche({ taille = 20 }: { taille?: number }) {
  return (
    <svg aria-hidden="true" className="coche" width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round">
      <path pathLength={1} d="M5 12.5l4.5 4.5L19 7" />
    </svg>
  );
}

type Ton = "plein" | "contour" | "soleil";

/**
 * Un bouton qui reste allumé : « Mettre au panier » devient « Dans le panier », en vert.
 * Les deux textes occupent la même place, le bouton ne change donc pas de largeur. L'animation ne joue qu'au clic.
 */
export function Bascule({ oui, avant, apres, surChange, ton = "plein", className = "" }: { oui: boolean; avant: string; apres: string; surChange: (oui: boolean) => void; ton?: Ton; className?: string }) {
  const [clique, setClique] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={oui}
      onClick={() => {
        setClique(true);
        surChange(!oui);
      }}
      className={`bouton ${oui ? `est-fait ${clique ? "vient-de" : ""}` : `bouton-${ton}`} ${className}`}
    >
      <span className="textes">
        <span className={oui ? "cache" : ""} aria-hidden={oui}>
          {avant}
        </span>
        <span className={oui ? "" : "cache"} aria-hidden={!oui}>
          <Coche />
          {apres}
        </span>
      </span>
    </button>
  );
}

/** Un bouton qui agit, dit où il en est, confirme en vert, puis redevient lui-même. */
export function Action({ texte, enCours, fait, faire, ton = "contour", icone, className = "" }: { texte: string; enCours?: string; fait: string; faire: () => Promise<unknown> | void; ton?: Ton; icone?: NomIcone; className?: string }) {
  const [etat, setEtat] = useState<"repos" | "cours" | "fait" | "rate">("repos");
  const la = useRef(true);
  const fin = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    la.current = true;
    return () => {
      la.current = false;
      clearTimeout(fin.current);
    };
  }, []);
  async function agir() {
    if (etat === "cours") return;
    clearTimeout(fin.current);
    setEtat("cours");
    let suite: "fait" | "rate" = "fait";
    try {
      await faire();
    } catch {
      suite = "rate";
    }
    if (!la.current) return;
    setEtat(suite);
    fin.current = setTimeout(() => la.current && setEtat("repos"), suite === "fait" ? 1600 : 2600);
  }
  const quoi: [string, ReactNode][] = [
    ["repos", <>{icone && <Icone nom={icone} taille={20} />}{texte}</>],
    ["cours", enCours ?? texte],
    ["fait", <><Coche />{fait}</>],
    ["rate", t("Pas possible ici", "Not possible here")],
  ];
  return (
    <button type="button" onClick={agir} aria-live="polite" className={`bouton ${etat === "fait" ? "est-fait vient-de" : `bouton-${ton}`} ${className}`}>
      <span className="textes">
        {quoi.map(([e, contenu]) => (
          <span key={e} className={e === etat ? "" : "cache"} aria-hidden={e !== etat}>
            {contenu}
          </span>
        ))}
      </span>
    </button>
  );
}

/** Un choix parmi deux, d'un seul geste. La pastille glisse vers le choix. */
export function Duo<T extends string>({ nom, valeur, choix, surChange }: { nom: string; valeur: T; choix: readonly (readonly [T, string])[]; surChange: (v: T) => void }) {
  return (
    <fieldset className="duo" style={{ "--rang": choix.findIndex(([v]) => v === valeur), "--nombre": choix.length } as React.CSSProperties}>
      <legend className="hors-ecran">{nom}</legend>
      {choix.map(([v, texte]) => (
        <label key={v} className={v === valeur ? "est-choisi" : ""}>
          <input type="radio" name={nom} checked={v === valeur} onChange={() => surChange(v)} />
          {texte}
        </label>
      ))}
    </fieldset>
  );
}

/** Moins, nombre, plus. Le nombre passe du flou au net quand il change. */
export function Compteur({ valeur, min, max, unite, surChange }: { valeur: number; min: number; max: number; unite: (n: number) => string; surChange: (n: number) => void }) {
  return (
    <div className="compteur">
      <button type="button" aria-label={t("Une personne de moins", "One person fewer")} disabled={valeur <= min} onClick={() => surChange(valeur - 1)}>
        <Icone nom="moins" />
      </button>
      <span aria-live="polite">
        <span key={valeur} className="net">
          {unite(valeur)}
        </span>
      </span>
      <button type="button" aria-label={t("Une personne de plus", "One more person")} disabled={valeur >= max} onClick={() => surChange(valeur + 1)}>
        <Icone nom="plus" />
      </button>
    </div>
  );
}
