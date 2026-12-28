import { useRef, useState } from "react";
import { Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Bol from "../bol/Bol";
import type { Commandes, Mode } from "../bol/scene";
import { Action, Compteur, Duo } from "../composants/Boutons";
import { Fiche } from "../composants/Fiche";
import { Icone } from "../composants/Icone";
import { Menu, type Option } from "../composants/Menu";
import { MenuPlats } from "../composants/MenuPlats";
import { aAcheter, image, type Ligne, nomIci, type Plat } from "../lib/api";
import { DEPART, useIngredients, usePays, usePlat, usePlats, useRetire } from "../lib/donnees";
import { useTirer } from "../lib/glisser";
import { grandir } from "../lib/morph";
import { panier, RIEN, usePanier } from "../lib/panier";
import { TELEPHONE, useMedia } from "../lib/useMedia";
import { dire, peutDire } from "../lib/voix";

const MODES = [
  ["pays", "Au pays"],
  ["ici", "Ici, en Turquie"],
] as const;

export function Accueil() {
  const { plat } = usePanier();
  return <Navigate to={`/plat/${plat}`} replace />;
}

export function PagePlat() {
  const { id = DEPART } = useParams();
  const [params, setParams] = useSearchParams();
  const choisi = params.get("i");
  const { data: plat, isError, refetch } = usePlat(id);
  const retire = useRetire(id);
  // Le nom et la description sont déjà dans la liste : ils s'affichent sans attendre la recette
  const { data: plats } = usePlats();
  const court = plats?.find((p) => p.id === id);
  const { personnes } = usePanier();
  const petit = useMedia(TELEPHONE);
  const [mode, setMode] = useState<Mode>("ici");
  const [separe, setSepare] = useState(false);
  const [onglet, setOnglet] = useState<"change" | "etapes">("change");
  const vue = useRef<Pick<Commandes, "tourner" | "zoomer" | "recadrer">>(null);
  const cadre = useRef<HTMLElement>(null);
  const aller = useNavigate();
  const ligne = plat?.ingredients.find((l) => l.ids.includes(choisi ?? ""));

  const choisir = (i: string | null) => {
    setParams(i ? { i } : {}, { replace: true, preventScrollReset: true });
    // La fiche monte du bas : on amène le bol juste au-dessus d'elle
    if (i && petit) scrollTo({ top: cadre.current?.offsetTop ?? 0, behavior: "smooth" });
  };
  const ouvrir = (i: string, de?: HTMLElement | null) => grandir(de?.querySelector("img") ?? null, () => choisir(i), `[data-grandit="${i}"]`);
  const changer = (p: string, i?: string) => {
    panier.plat(p);
    setSepare(false);
    setOnglet("change");
    aller(`/plat/${p}${i ? `?i=${i}` : ""}`);
  };

  if (retire) return <Navigate to={`/plat/${DEPART}`} replace />;
  if (isError) return <Panne surEssai={() => refetch()} />;
  const contenu = ligne ? <Fiche key={ligne.id} plat={id} pays={plat!.pays} ligne={ligne} surRetour={() => choisir(null)} /> : null;

  return (
    <div className="page-plat">
      <header className="entete">
        <div>
          <h1 key={id} className="masque">
            <span>{plat?.nom ?? court?.nom ?? <i className="os" style={{ width: 280, height: 48 }} />}</span>
          </h1>
          <p key={`${id}-quoi`} className="net">{plat?.description ?? court?.description ?? <i className="os" style={{ width: 340, height: 20 }} />}</p>
          <p className="doux">{plat?.resume ?? <i className="os" style={{ width: 340, height: 20 }} />}</p>
        </div>
        <div className="entete__outils">
          <Recherche surChoix={(p, i) => (p === id ? choisir(i ?? null) : changer(p, i))} plat={id} />
          <Compteur valeur={personnes} min={1} max={12} unite={(n) => `${n} personne${n > 1 ? "s" : ""}`} surChange={panier.personnes} />
        </div>
      </header>

      <section ref={cadre} aria-label="Le bol en 3D" className="page-plat__scene">
        <Bol ref={vue} plat={id} nom={plat?.nom ?? court?.nom ?? ""} lignes={plat?.ingredients ?? []} mode={mode} choisi={ligne?.id ?? null} separe={separe} surChoix={(i) => choisir(i)} />
        <div className="commandes">
          <Duo nom="Version du plat" valeur={mode} choix={MODES} surChange={setMode} />
          <div role="group" aria-label="Vue" className="barre">
            <button type="button" className="bureau" aria-label="Tourner à gauche" onClick={() => vue.current?.tourner(1)}>
              <Icone nom="gauche" />
            </button>
            <button type="button" className="bureau" aria-label="Tourner à droite" onClick={() => vue.current?.tourner(-1)}>
              <Icone nom="droite" />
            </button>
            <button type="button" className="bureau" aria-label="Éloigner" onClick={() => vue.current?.zoomer(0.8)}>
              <Icone nom="moins" />
            </button>
            <button type="button" className="bureau" aria-label="Rapprocher" onClick={() => vue.current?.zoomer(1.25)}>
              <Icone nom="plus" />
            </button>
            <button type="button" aria-pressed={separe} onClick={() => setSepare(!separe)}>
              Séparer
            </button>
            <button
              type="button"
              aria-label="Recadrer"
              onClick={() => {
                setSepare(false);
                choisir(null);
                vue.current?.recadrer();
              }}
            >
              <Icone nom="viseur" />
            </button>
          </div>
        </div>
      </section>

      <aside className="page-plat__cote">
        <section aria-label="Détails" className="carte panneau">
          {!petit && contenu ? (
            contenu
          ) : (
            <>
              <div role="tablist" aria-label="Contenu" className="onglets">
                {(
                  [
                    ["change", "Ce qui change"],
                    ["etapes", "Préparation"],
                  ] as const
                ).map(([o, texte]) => (
                  <button key={o} type="button" role="tab" id={`onglet-${o}`} aria-controls="contenu" aria-selected={onglet === o} onClick={() => setOnglet(o)}>
                    {texte}
                  </button>
                ))}
              </div>
              <div id="contenu" role="tabpanel" aria-labelledby={`onglet-${onglet}`} key={`${id}-${onglet}`}>
                {!plat ? <Silhouettes /> : onglet === "change" ? <Changements plat={plat} surChoix={ouvrir} /> : <Etapes plat={plat} mode={mode} surChoix={choisir} />}
              </div>
            </>
          )}
        </section>
        {plat && !petit && <AuMarche ligne={ligne ?? plat.ingredients.find((l) => l.statut !== "introuvable")!} />}
      </aside>

      <MenuPlats actuel={id} surChoix={changer} />
      {petit && contenu && (
        <Feuille cle={ligne!.id} surFermer={() => choisir(null)}>
          {contenu}
        </Feuille>
      )}
    </div>
  );
}

function Changements({ plat, surChoix }: { plat: Plat; surChoix: (i: string, de: HTMLElement) => void }) {
  const { pris } = usePanier();
  const tenus = pris[plat.id] ?? RIEN;
  const tenu = (l: Ligne) => aAcheter(l).length > 0 && aAcheter(l).every((p) => tenus.includes(p.id));
  const remplaces = plat.ingredients.filter((l) => l.statut === "remplace" || l.statut === "introuvable");
  const autres = plat.ingredients.filter((l) => l.ici);
  return (
    <>
      {remplaces.map((l) => (
        <button key={l.id} type="button" className="change" onClick={(e) => surChoix(l.id, e.currentTarget)}>
          <img src={image(l.remplacant?.produits[0].id ?? l.id)} alt="" width={76} height={62} />
          <span>
            <s>{l.pays}</s>
            <strong>{nomIci(l)}</strong>
            {l.remplacant?.nouveaux_allergenes.length ? <em>Contient : {l.remplacant.nouveaux_allergenes.join(", ")}</em> : null}
          </span>
          {tenu(l) && <span className="fait" role="img" aria-label="Dans le panier">✓</span>}
        </button>
      ))}
      <h2 className="sous-titre">Même produit, autre nom</h2>
      <div className="noms">
        {autres.map((l) => (
          <button key={l.id} type="button" onClick={(e) => surChoix(l.id, e.currentTarget)}>
            <img src={image(l.id)} alt="" width={55} height={45} loading="lazy" />
            <span>
              <small>{l.pays}</small>
              <strong lang="tr">{l.ici!.turc}</strong>
            </span>
            {tenu(l) && <span className="fait" role="img" aria-label="Dans le panier">✓</span>}
          </button>
        ))}
      </div>
    </>
  );
}

function Etapes({ plat, mode, surChoix }: { plat: Plat; mode: Mode; surChoix: (i: string) => void }) {
  return (
    <>
      <p className="doux">
        Compte {plat.minutes >= 60 ? `${Math.floor(plat.minutes / 60)} h${plat.minutes % 60 ? ` ${plat.minutes % 60}` : ""}` : `${plat.minutes} minutes`}.{plat.local && plat.langue && ` En ${plat.langue} : ${plat.local}.`}
      </p>
      <ol className="etapes">
        {plat.etapes.map((e) => (
          <li key={e.pays}>
            <p>{e[mode]}</p>
            <div>
              {e.ingredients.map((i) => {
                const l = plat.ingredients.find((x) => x.ids.includes(i))!;
                return (
                  <button key={i} type="button" onClick={() => surChoix(l.id)} aria-label={`Voir ${l.pays}`} title={l.pays}>
                    <img src={image(mode === "ici" && l.remplacant ? l.remplacant.produits[0].id : l.id)} alt="" width={55} height={45} loading="lazy" />
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

function AuMarche({ ligne }: { ligne: Ligne }) {
  const p = aAcheter(ligne)[0];
  if (!p) return null;
  return (
    <section aria-label="À dire au marché" className="carte marche-court">
      <h2>À dire au marché</h2>
      <p lang="tr" className="phrase">
        <span key={p.id} className="net">
          {p.phrase}
        </span>
      </p>
      <p>{p.traduction}</p>
      <div>
        <Action key={`c${p.id}`} texte="Copier" fait="Copié" icone="copier" faire={() => navigator.clipboard.writeText([p.phrase, p.demande].filter(Boolean).join(" "))} />
        {peutDire() && <Action key={`e${p.id}`} texte="Écouter" enCours="Écoute" fait="Écouté" icone="ecouter" faire={() => dire(p.phrase)} />}
      </div>
    </section>
  );
}

/** Une seule recherche pour tout : un pays montre ses plats, un ingrédient ouvre sa fiche. */
function Recherche({ surChoix, plat }: { surChoix: (plat: string, ingredient?: string) => void; plat: string }) {
  const { data: ingredients = [] } = useIngredients();
  const { data: plats = [] } = usePlats();
  const { data: pays = [] } = usePays();
  const paysDe = (id: string) => plats.find((p) => p.id === id)?.pays;
  const options: Option[] = [
    ...plats.map((p) => ({ valeur: `plat:${p.id}`, nom: p.nom, detail: pays.find((x) => x.id === p.pays)?.nom, mots: p.local ?? "", image: `/img/plat-${p.id}.webp` })),
    ...ingredients.map((i) => ({ valeur: i.id, nom: i.nom, detail: i.turc ?? undefined, langue: "tr", mots: i.wolof ?? "", image: image(i.id) })),
  ];
  return (
    <Menu
      titre="Chercher un plat ou un ingrédient"
      recherche="Tajine, Nigeria, gombo..."
      options={options}
      surChoix={(v) => {
        if (v.startsWith("plat:")) return surChoix(v.slice(5));
        const dans = ingredients.find((i) => i.id === v)!.plats;
        surChoix(dans.includes(plat) ? plat : (dans.find((p) => paysDe(p) === paysDe(plat)) ?? dans[0]), v);
      }}
      className="bouton bouton-contour recherche"
    >
      <Icone nom="chercher" />
      <span>Chercher</span>
    </Menu>
  );
}

/** Sur téléphone, la fiche monte du bas. Le bol reste visible au-dessus, et on la ferme en la tirant. */
function Feuille({ children, surFermer, cle }: { children: React.ReactNode; surFermer: () => void; cle: string }) {
  const feuille = useRef<HTMLDivElement>(null);
  const tirer = useTirer(feuille, surFermer);
  return (
    <div ref={feuille} role="dialog" aria-label="Fiche de l'ingrédient" className="feuille" key={cle} onKeyDown={(e) => e.key === "Escape" && surFermer()}>
      <div className="poignee" {...tirer} />
      <div className="feuille__contenu">{children}</div>
    </div>
  );
}

const Silhouettes = () => (
  <div aria-label="Chargement" role="status" className="silhouettes">
    {[0, 1, 2].map((i) => (
      <div key={i}>
        <i className="os" style={{ width: 76, height: 55 }} />
        <span>
          <i className="os" style={{ width: "38%", height: 13 }} />
          <i className="os" style={{ width: "72%", height: 21 }} />
        </span>
      </div>
    ))}
  </div>
);

export function Panne({ surEssai }: { surEssai: () => Promise<unknown> }) {
  return (
    <div className="panne">
      <h1>Le plat n’arrive pas</h1>
      <p>Le serveur se réveille parfois lentement, ou ta connexion est coupée. Réessaie dans quelques secondes.</p>
      <Action
        texte="Réessayer"
        enCours="J’essaie"
        fait="Le voilà"
        ton="plein"
        faire={async () => {
          await surEssai();
        }}
      />
    </div>
  );
}
