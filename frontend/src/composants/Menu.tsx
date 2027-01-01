import { Fragment, type KeyboardEvent, type ReactNode, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { t } from "../lib/langue";
import { useTirer } from "../lib/glisser";
import { media } from "../lib/useMedia";
import { Coche } from "./Boutons";
import { Icone } from "./Icone";

export type Option = { valeur: string; nom: string; detail?: string; langue?: string; image?: string; mots?: string; groupe?: string };
/** `vu` : le texte affiché sur le bouton, quand il diffère du titre. Le nom lu à voix haute contient les deux. */
type Props = { titre: string; vu?: string; valeur?: string; options: Option[]; surChoix: (valeur: string) => void; children: ReactNode; recherche?: string; className?: string; versLeHaut?: boolean };

export const simple = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/ı/g, "i").toLowerCase();
const DEPART = 140;

/** Ce qui correspond à la saisie : ce qui commence par elle d'abord. Les accents et les lettres turques ne comptent pas. */
export function filtrer(options: Option[], saisie: string): Option[] {
  const q = simple(saisie.trim());
  if (!q) return options;
  const place = (o: Option) => (simple(o.nom).startsWith(q) ? 0 : simple(o.detail ?? "").startsWith(q) ? 1 : simple(`${o.nom} ${o.detail ?? ""} ${o.mots ?? ""}`).includes(q) ? 2 : 9);
  return options
    .map((o) => ({ o, p: place(o) }))
    .filter((x) => x.p < 9)
    .sort((a, b) => a.p - b.p)
    .map((x) => x.o);
}

/**
 * Une liste déroulante dessinée par le site. Le reste de la page s'efface derrière.
 * Sur téléphone, elle monte du bas de l'écran, près du pouce, et se ferme en la tirant. Clavier : flèches, Entrée, Échap.
 */
export function Menu({ titre, vu, valeur, options, surChoix, children, recherche, className = "", versLeHaut = false }: Props) {
  const id = useId();
  const bouton = useRef<HTMLButtonElement>(null);
  const champ = useRef<HTMLInputElement>(null);
  const liste = useRef<HTMLUListElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const minuteur = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [etat, setEtat] = useState<"ferme" | "ouvert" | "part">("ferme");
  const [saisie, setSaisie] = useState("");
  const [actif, setActif] = useState(0);
  const [pris, setPris] = useState<number | null>(null);
  const lignes = useMemo(() => filtrer(options, saisie), [options, saisie]);
  const tirer = useTirer(menu, () => fermer());

  useEffect(() => () => clearTimeout(minuteur.current), []);

  function ouvrir() {
    clearTimeout(minuteur.current);
    setSaisie("");
    setPris(null);
    setActif(Math.max(0, options.findIndex((o) => o.valeur === valeur)));
    setEtat("ouvert");
  }
  function fermer(apres = 0) {
    clearTimeout(minuteur.current);
    bouton.current?.focus({ preventScroll: true });
    minuteur.current = setTimeout(() => {
      setEtat("part");
      minuteur.current = setTimeout(() => setEtat("ferme"), DEPART);
    }, apres);
  }
  function prendre(i: number) {
    const o = lignes[i];
    if (!o || pris !== null) return;
    setPris(i);
    fermer(180); // le temps de voir ce qu'on a choisi
    surChoix(o.valeur);
  }

  // Sur écran tactile, le clavier ne sort pas tout seul : il cacherait la liste
  useLayoutEffect(() => {
    if (etat !== "ouvert") return;
    (recherche && !media("(pointer: coarse)") ? champ.current : liste.current)?.focus({ preventScroll: true });
    const l = liste.current;
    const a = l?.querySelector<HTMLElement>('[data-actif="true"]');
    if (l && a) l.scrollTop = a.offsetTop - (l.clientHeight - a.clientHeight) / 2;
  }, [etat, recherche]);

  // Quand le clavier du téléphone sort, le menu se pose juste au-dessus
  useEffect(() => {
    const v = window.visualViewport;
    if (etat !== "ouvert" || !v) return;
    const caler = () => {
      menu.current?.style.setProperty("--clavier", `${Math.max(0, innerHeight - v.height - v.offsetTop)}px`);
      menu.current?.style.setProperty("--place", `${v.height}px`);
    };
    caler();
    v.addEventListener("resize", caler);
    return () => v.removeEventListener("resize", caler);
  }, [etat]);

  function aller(vers: number) {
    setActif(Math.min(lignes.length - 1, Math.max(0, vers)));
    requestAnimationFrame(() => liste.current?.querySelector('[data-actif="true"]')?.scrollIntoView?.({ block: "nearest" }));
  }
  function touche(e: KeyboardEvent) {
    const ecrit = e.target === champ.current;
    if (e.key === "ArrowDown") aller(actif + 1);
    else if (e.key === "ArrowUp") aller(actif - 1);
    else if (e.key === "Enter" || (e.key === " " && !ecrit)) prendre(actif);
    else if (e.key === "Escape" || e.key === "Tab") fermer();
    else return;
    e.preventDefault();
  }

  const montre = etat !== "ferme";
  return (
    <span className={`choix ${montre ? "est-ouvert" : ""} ${versLeHaut ? "vers-le-haut" : ""}`}>
      <button ref={bouton} type="button" aria-haspopup="listbox" aria-expanded={etat === "ouvert"} aria-label={vu ? `${titre} ${vu}` : titre} onClick={() => (etat === "ouvert" ? fermer() : ouvrir())} className={className}>
        {children}
      </button>
      {montre && (
        <>
          <span aria-hidden="true" className={`voile ${etat === "part" ? "part" : ""}`} onClick={() => fermer()} />
          <div ref={menu} onKeyDown={touche} className={`menu ${recherche ? "est-long" : ""} ${etat === "part" ? "part" : ""}`}>
            <div className="poignee" {...tirer}>
              <strong>{titre}</strong>
              <button type="button" aria-label={t("Fermer", "Close")} onClick={() => fermer()} className="rond">
                <Icone nom="fermer" />
              </button>
            </div>
            {recherche && (
              <div className="menu__champ">
                <Icone nom="chercher" taille={20} />
                <input
                  ref={champ}
                  role="combobox"
                  aria-label={recherche}
                  aria-expanded="true"
                  aria-controls={`${id}-liste`}
                  aria-activedescendant={lignes[actif] ? `${id}-${actif}` : undefined}
                  autoComplete="off"
                  placeholder={recherche}
                  value={saisie}
                  onChange={(e) => {
                    setSaisie(e.target.value);
                    setActif(0);
                    liste.current?.scrollTo?.(0, 0);
                  }}
                />
              </div>
            )}
            <ul ref={liste} id={`${id}-liste`} role="listbox" aria-label={titre} tabIndex={-1}>
              {lignes.length === 0 && <li className="menu__vide">{t(`Rien ne correspond à « ${saisie} ». Essaie un pays, un plat ou un ingrédient, en français ou en turc.`, `Nothing matches "${saisie}". Try a country, a dish or an ingredient, in English or Turkish.`)}</li>}
              {lignes.map((o, i) => (
                <Fragment key={o.valeur}>
                  {/* Les titres de groupe s'effacent pendant la recherche : l'ordre n'est plus le leur */}
                  {o.groupe && !saisie && o.groupe !== lignes[i - 1]?.groupe && (
                    <li role="presentation" className="menu__groupe">
                      {o.groupe}
                    </li>
                  )}
                  <li id={`${id}-${i}`} role="option" aria-selected={pris === null ? o.valeur === valeur : pris === i} data-actif={i === actif} onMouseMove={() => i !== actif && setActif(i)} onClick={() => prendre(i)} className={pris === i ? "est-pris" : ""}>
                    {o.image && <img src={o.image} alt="" width={55} height={45} loading="lazy" />}
                    <span className="menu__nom">
                      {o.nom}
                      {o.detail && <small lang={o.langue}>{o.detail}</small>}
                    </span>
                    {(pris === null ? o.valeur === valeur : pris === i) && <Coche />}
                  </li>
                </Fragment>
              ))}
            </ul>
          </div>
        </>
      )}
    </span>
  );
}
