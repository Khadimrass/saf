import { type ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Region } from "../lib/api";
import { langue, t } from "../lib/langue";
import { useAvance, usePays, usePlats } from "../lib/donnees";
import { Drapeau, drapeau } from "./Drapeau";
import { Icone } from "./Icone";
import { Menu } from "./Menu";

/**
 * Une rangée qui défile : au doigt sur téléphone, avec deux boutons à la souris.
 * Elle amène d'elle-même l'élément choisi au milieu, sans faire bouger la page.
 */
function Defile({ choisi, className, nom, children }: { choisi: string; className: string; nom: string; children: ReactNode }) {
  const boite = useRef<HTMLDivElement>(null);
  const [reste, setReste] = useState({ avant: false, apres: false });
  const premier = useRef(true);

  useEffect(() => {
    const b = boite.current;
    if (!b) return;
    const voir = () => {
      const [avant, apres] = [b.scrollLeft > 5, b.scrollLeft < b.scrollWidth - b.clientWidth - 5];
      setReste((r) => (r.avant === avant && r.apres === apres ? r : { avant, apres }));
    };
    voir();
    b.addEventListener("scroll", voir, { passive: true });
    const o = typeof ResizeObserver === "function" ? new ResizeObserver(voir) : null;
    o?.observe(b);
    return () => {
      b.removeEventListener("scroll", voir);
      o?.disconnect();
    };
  });

  // La pastille se glisse sous l'élément choisi, quelle que soit sa largeur
  useLayoutEffect(() => {
    const b = boite.current;
    if (!b) return;
    const caler = (doux: boolean) => {
      const a = b.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (!a) return;
      b.style.setProperty("--x", `${a.offsetLeft}px`);
      b.style.setProperty("--l", `${a.offsetWidth}px`);
      b.scrollTo?.({ left: a.offsetLeft - (b.clientWidth - a.offsetWidth) / 2, behavior: doux ? "smooth" : "instant" });
    };
    caler(!premier.current);
    premier.current = false;
    let la = true;
    document.fonts?.ready.then(() => la && caler(false));
    return () => {
      la = false;
    };
  }, [choisi]);

  const pousser = (sens: number) => boite.current?.scrollBy({ left: sens * boite.current.clientWidth * 0.62, behavior: "smooth" });
  return (
    <div className="defile">
      <div ref={boite} role="group" aria-label={nom} className={className}>
        {children}
      </div>
      {reste.avant && (
        <button type="button" className="defile__bouton est-avant" aria-label={t(`${nom} : reculer`, `${nom}: back`)} onClick={() => pousser(-1)}>
          <Icone nom="retour" taille={20} />
        </button>
      )}
      {reste.apres && (
        <button type="button" className="defile__bouton est-apres" aria-label={t(`${nom} : avancer`, `${nom}: forward`)} onClick={() => pousser(1)}>
          <Icone nom="fleche" taille={20} />
        </button>
      )}
    </div>
  );
}

const nomRegion = (r: Region) => ({ ouest: t("Afrique de l’Ouest", "West Africa"), nord: t("Afrique du Nord", "North Africa"), centre: t("Afrique centrale", "Central Africa"), est: t("Afrique de l’Est", "East Africa"), australe: t("Afrique australe", "Southern Africa") })[r];

/**
 * Les pays d'une région, puis les plats du pays choisi. Toucher un pays ouvre tout de suite son premier plat.
 * Une rangée de 53 pays serait trop longue à parcourir : les autres régions sont dans le menu, où l'on peut aussi écrire un nom.
 */
export function MenuPlats({ actuel, surChoix }: { actuel: string; surChoix: (id: string) => void }) {
  const { data: pays } = usePays();
  const { data: plats } = usePlats();
  const ici = plats?.find((p) => p.id === actuel)?.pays ?? pays?.[0]?.id ?? "";
  const rang = pays?.findIndex((p) => p.id === ici) ?? 0;
  const [sens, setSens] = useState(1);
  const l = langue();
  useAvance(plats ? ici : "");
  const options = useMemo(
    () =>
      (pays ?? []).map((p) => {
        const siens = (plats ?? []).filter((x) => x.pays === p.id);
        return {
          valeur: p.id,
          nom: p.nom,
          detail: siens.length > 2 ? t(`${siens[0].nom} et ${siens.length - 1} autres plats`, `${siens[0].nom} and ${siens.length - 1} other dishes`) : siens.map((x) => x.nom).join(", "),
          mots: siens.map((x) => `${x.nom} ${x.local ?? ""}`).join(" "),
          groupe: nomRegion(p.region),
          image: drapeau(p.drapeau),
        };
      }),
    [pays, plats, l],
  );

  if (!pays || !plats)
    return (
      <section aria-label={t("Chargement des plats", "Loading dishes")} className="menu-plats">
        <div className="plats">
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} className="os" />
          ))}
        </div>
      </section>
    );
  const region = pays[rang]?.region;
  const choisir = (id: string) => {
    if (id === ici) return;
    setSens(pays.findIndex((p) => p.id === id) > rang ? 1 : -1);
    surChoix(plats.find((x) => x.pays === id)!.id);
  };
  return (
    <section aria-label={t("Les plats par pays", "Dishes by country")} className="menu-plats">
      <div className="menu-plats__pays">
        <Menu titre={t("Quel pays ?", "Which country?")} vu={`${pays.length} ${t("pays", "countries")}`} recherche={t("Ghana, tajine...", "Ghana, tagine...")} valeur={ici} options={options} surChoix={choisir} versLeHaut className="bouton bouton-soleil">
          <Icone nom="monde" taille={20} />
          {pays.length} {t("pays", "countries")}
        </Menu>
        <Defile key={region} choisi={ici} className="pays" nom={region ? nomRegion(region) : t("Pays", "Countries")}>
          {pays
            .filter((p) => p.region === region)
            .map((p) => (
              <button key={p.id} type="button" aria-pressed={p.id === ici} onClick={() => choisir(p.id)}>
                <Drapeau code={p.drapeau} />
                {p.nom}
              </button>
            ))}
        </Defile>
      </div>
      <div key={ici} className="arrive" style={{ "--sens": sens } as React.CSSProperties}>
        <Defile choisi={actuel} className="plats" nom={`${t("Plats", "Dishes")}, ${pays[rang]?.nom ?? ""}`}>
          {plats
            .filter((p) => p.pays === ici)
            .map((p) => (
              <button key={p.id} type="button" aria-pressed={p.id === actuel} onClick={() => surChoix(p.id)}>
                <img src={`/img/plat-${p.id}.webp`} alt="" width={92} height={69} />
                <span>{p.nom}</span>
              </button>
            ))}
        </Defile>
      </div>
    </section>
  );
}
