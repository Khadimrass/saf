import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useAvance, usePays, usePlats } from "../lib/donnees";
import { Drapeau } from "./Drapeau";
import { Icone } from "./Icone";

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
        <button type="button" className="defile__bouton est-avant" aria-label={`${nom} : reculer`} onClick={() => pousser(-1)}>
          <Icone nom="retour" taille={20} />
        </button>
      )}
      {reste.apres && (
        <button type="button" className="defile__bouton est-apres" aria-label={`${nom} : avancer`} onClick={() => pousser(1)}>
          <Icone nom="fleche" taille={20} />
        </button>
      )}
    </div>
  );
}

/** Les pays, puis les plats du pays choisi. Toucher un pays ouvre tout de suite son premier plat. */
export function MenuPlats({ actuel, surChoix }: { actuel: string; surChoix: (id: string) => void }) {
  const { data: pays } = usePays();
  const { data: plats } = usePlats();
  const ici = plats?.find((p) => p.id === actuel)?.pays ?? pays?.[0]?.id ?? "";
  const rang = pays?.findIndex((p) => p.id === ici) ?? 0;
  const [sens, setSens] = useState(1);
  useAvance(plats ? ici : "");

  if (!pays || !plats)
    return (
      <section aria-label="Chargement des plats" className="menu-plats">
        <div className="plats">
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} className="os" />
          ))}
        </div>
      </section>
    );
  return (
    <section aria-label="Les plats par pays" className="menu-plats">
      <Defile choisi={ici} className="pays" nom="Pays">
        {pays.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === ici}
            onClick={() => {
              if (p.id === ici) return;
              setSens(i > rang ? 1 : -1);
              surChoix(plats.find((x) => x.pays === p.id)!.id);
            }}
          >
            <Drapeau pays={p.id} />
            {p.nom}
          </button>
        ))}
      </Defile>
      <div key={ici} className="arrive" style={{ "--sens": sens } as React.CSSProperties}>
        <Defile choisi={actuel} className="plats" nom={`Plats, ${pays[rang]?.nom ?? ""}`}>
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
