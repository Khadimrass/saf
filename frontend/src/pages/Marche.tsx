import { type PointerEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Action, Bascule } from "../composants/Boutons";
import { Icone } from "../composants/Icone";
import { image } from "../lib/api";
import { type Article, articles, DEPART, usePlat, usePrevoir, useRetire } from "../lib/donnees";
import { elastique } from "../lib/glisser";
import { t } from "../lib/langue";
import { panier, RIEN, usePanier } from "../lib/panier";
import { dire, peutDire } from "../lib/voix";
import { Panne } from "./PagePlat";

/** L'écran qu'on tend au vendeur : un produit à la fois, en grand, en turc. On passe au suivant en glissant. */
export function Marche() {
  const { plat: demande = DEPART } = useParams();
  const id = useRetire(demande) ? DEPART : demande;
  const [params, setParams] = useSearchParams();
  const { pris, sans } = usePanier();
  const { data: plat, isError, refetch, isPlaceholderData } = usePlat(id);
  const aller = useNavigate();
  const carte = useRef<HTMLDivElement>(null);
  const depart = useRef<number | null>(null);
  const suite = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [sens, setSens] = useState(1);
  const [avis, setAvis] = useState<{ texte: string; avant: [string[], string[]]; produit: string } | null>(null);
  const [cherche, setCherche] = useState<string | null>(null);
  useEffect(() => () => clearTimeout(suite.current), []);

  const liste = plat ? articles(plat) : [];
  const tenus = pris[id] ?? RIEN;
  const voulu = params.get("produit");
  const place = Math.max(0, voulu ? liste.findIndex((a) => a.produit.id === voulu) : liste.findIndex((a) => !tenus.includes(a.produit.id)));
  const a = liste[place];
  const absents = (x: Article) => {
    const l = plat!.ingredients.find((i) => i.id === x.ligne)!;
    return l.remplacant ? l.remplacant.produits.map((p) => p.id) : [x.produit.id];
  };
  usePrevoir(id, a ? [...(sans[id] ?? RIEN).filter((i) => !absents(a).includes(i)), ...absents(a)] : null);

  // Le vendeur n'en a pas : dès que le serveur a répondu, on montre ce qu'il propose à la place
  useEffect(() => {
    if (!cherche || !plat || isPlaceholderData) return;
    const l = plat.ingredients.find((x) => x.id === cherche);
    setCherche(null);
    const autre = l?.remplacant?.produits[0];
    setAvis((av) => av && { ...av, texte: autre ? t(`Demande plutôt ${l!.remplacant!.nom}.`, `Ask for ${l!.remplacant!.nom} instead.`) : t("Rien d’ici ne le remplace vraiment. Fais sans.", "Nothing here really replaces it. Do without.") });
    const apres = autre?.id ?? articles(plat).find((x) => !tenus.includes(x.produit.id))?.produit.id;
    if (apres) setParams({ produit: apres }, { replace: true });
  }, [cherche, plat, isPlaceholderData, tenus, setParams]);

  if (isError) return <Panne surEssai={() => refetch()} />;
  if (!a) return <div className="page-marche"><i className="os" style={{ height: 260 }} /><i className="os" style={{ height: 120 }} /></div>;

  const p = a.produit;
  const voir = (i: number) => {
    setSens(i > place ? 1 : -1);
    setParams({ produit: liste[i].produit.id }, { replace: true });
  };
  const trouve = () => {
    const tenu = tenus.includes(p.id);
    setAvis(null);
    panier.prendre(id, [p.id], !tenu);
    if (tenu) return;
    // On laisse le temps de voir le vert, puis on passe au produit suivant qui manque encore
    clearTimeout(suite.current);
    suite.current = setTimeout(() => {
      const reste = [...liste.slice(place + 1), ...liste.slice(0, place)].find((x) => !tenus.includes(x.produit.id));
      if (reste) voir(liste.indexOf(reste));
      else aller("/courses");
    }, 700);
  };
  const absent = () => {
    setAvis({ texte: t("Je cherche autre chose...", "Looking for something else..."), avant: [tenus, sans[id] ?? RIEN], produit: p.id });
    setCherche(a.ligne);
    panier.absent(id, absents(a), true);
  };

  function glisser(e: PointerEvent) {
    const c = carte.current;
    if (!c || (e.target as Element).closest("button, a")) return;
    if (e.type === "pointerdown") {
      depart.current = e.clientX;
      c.classList.remove("revient");
      return;
    }
    if (depart.current === null) return;
    const d = e.clientX - depart.current;
    const bout = d > 0 ? place === 0 : place === liste.length - 1;
    if (e.type === "pointermove") return c.style.setProperty("--glisse", `${bout ? Math.sign(d) * elastique(Math.abs(d)) : d}px`);
    depart.current = null;
    c.classList.add("revient");
    c.style.setProperty("--glisse", "0px");
    if (e.type === "pointerup" && !bout && Math.abs(d) > 89) voir(place + (d < 0 ? 1 : -1));
  }

  return (
    <div className="page-marche" onPointerDown={glisser} onPointerMove={glisser} onPointerUp={glisser} onPointerCancel={glisser} onPointerLeave={glisser}>
      <div className="marche__haut">
        <Link to="/courses" className="lien-retour">
          <Icone nom="retour" taille={20} />
          {t("Mes courses", "My shopping")}
        </Link>
        <span>
          {place + 1} {t("sur", "of")} {liste.length}
        </span>
      </div>

      <div ref={carte} className="marche__carte">
        <div key={p.id} className="arrive" style={{ "--sens": sens } as React.CSSProperties}>
          <div className="marche__image" data-grandit={p.id}>
            <img src={image(p.id)} alt={p.nom} width={320} height={260} draggable={false} />
          </div>
          <p lang="tr" className="marche__phrase">
            {p.phrase}
          </p>
          {p.demande && (
            <p lang="tr" className="marche__demande">
              {p.demande}
            </p>
          )}
          <p>
            {p.traduction} {a.pour && t(`C’est à la place de : ${a.pour}. `, `This is instead of: ${a.pour}. `)}
            {!p.demande && t(`Il t’en faut ${a.quantite}.`, `You need ${a.quantite}.`)}
          </p>
        </div>
      </div>

      <div className="marche__bas">
        {avis && (
          <p role="status" className="avis">
            <span>{avis.texte}</span>
            <button
              type="button"
              onClick={() => {
                setCherche(null);
                panier.remettre(id, ...avis.avant);
                setParams({ produit: avis.produit }, { replace: true });
                setAvis(null);
              }}
            >
              {t("Annuler", "Undo")}
            </button>
          </p>
        )}
        <div className="marche__outils">
          <button type="button" className="rond" aria-label={t("Produit précédent", "Previous product")} disabled={place === 0} onClick={() => voir(place - 1)}>
            <Icone nom="retour" />
          </button>
          {peutDire() && <Action key={p.id} texte={t("Écouter", "Listen")} enCours={t("Écoute", "Playing")} fait={t("Écouté", "Played")} icone="ecouter" faire={() => dire([p.phrase, p.demande].filter(Boolean).join(" "))} />}
          <button type="button" className="rond" aria-label={t("Produit suivant", "Next product")} disabled={place === liste.length - 1} onClick={() => voir(place + 1)}>
            <Icone nom="fleche" />
          </button>
        </div>
        <div className="marche__choix">
          <button type="button" className="bouton bouton-contour grand" onClick={absent} disabled={cherche !== null}>
            {t("Il n’y en a pas", "They have none")}
          </button>
          <Bascule key={p.id} oui={tenus.includes(p.id)} avant={t("Je l’ai trouvé", "I found it")} apres={t("Dans le panier", "In the basket")} className="grand" surChange={trouve} />
        </div>
      </div>
    </div>
  );
}
