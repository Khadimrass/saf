import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bascule, Coche } from "../composants/Boutons";
import { Icone } from "../composants/Icone";
import { Menu } from "../composants/Menu";
import { image } from "../lib/api";
import { type Article, articles, DEPART, usePays, usePlat, usePlats, useRetire } from "../lib/donnees";
import { grandir } from "../lib/morph";
import { panier, RIEN, usePanier } from "../lib/panier";
import { Panne } from "./PagePlat";

/** L'ordre d'un marché turc : le frais d'abord, le supermarché et l'herboriste ensuite. */
const ORDRE = ["balikci", "kasap", "manav", "market", "aktar"];

export function Courses() {
  const { plat: voulu, pris, personnes } = usePanier();
  const id = useRetire(voulu) ? DEPART : voulu;
  const { data: plat, isError, refetch } = usePlat(id);
  const { data: plats = [] } = usePlats();
  const { data: pays = [] } = usePays();
  const aller = useNavigate();
  const tenus = pris[id] ?? RIEN;
  const [vide, setVide] = useState<{ plat: string; ids: string[] } | null>(null);
  if (isError) return <Panne surEssai={() => refetch()} />;

  const liste = plat ? articles(plat) : [];
  const faits = liste.filter((a) => tenus.includes(a.produit.id)).length;
  const rayons = ORDRE.map((l) => liste.filter((a) => a.produit.lieu.id === l)).filter((r) => r.length > 0);
  const restant = liste.find((a) => !tenus.includes(a.produit.id));
  const montrer = (a: Article, de: HTMLElement | null) => grandir(de, () => aller(`/marche/${id}?produit=${a.produit.id}`), "[data-grandit]");

  return (
    <div className="page-courses">
      <header>
        <h1 className="masque">
          <span>Mes courses</span>
        </h1>
        <Menu titre="Quel plat ?" recherche="Tajine, Nigeria..." valeur={id} options={plats.map((p) => ({ valeur: p.id, nom: p.nom, detail: pays.find((x) => x.id === p.pays)?.nom, mots: p.local ?? "", image: `/img/plat-${p.id}.webp` }))} surChoix={panier.plat} className="bouton bouton-contour">
          <img src={`/img/plat-${id}.webp`} alt="" width={55} height={41} />
          <span key={id} className="net">
            {plat?.nom ?? "Ton plat"}
          </span>
          <Icone nom="bas" taille={20} />
        </Menu>
        <p className="avancee" aria-live="polite">
          <strong>
            <span key={faits} className="saute">
              {faits}
            </span>{" "}
            sur {liste.length} dans le panier
          </strong>
          <span className="doux">
            Pour {personnes} personne{personnes > 1 ? "s" : ""}
          </span>
        </p>
        <div className="jauge" role="progressbar" aria-label="Courses faites" aria-valuenow={faits} aria-valuemin={0} aria-valuemax={liste.length}>
          <i style={{ transform: `scaleX(${liste.length ? faits / liste.length : 0})` }} />
        </div>
      </header>

      <div className="rayons">
        {!plat && [0, 1].map((i) => <i key={i} className="os" style={{ height: 210 }} />)}
        {rayons.map((r) => (
          <section key={r[0].produit.lieu.id} className="carte">
            <h2>
              <span lang="tr">{r[0].produit.lieu.turc}</span>
              <small>{r[0].produit.lieu.nom}</small>
            </h2>
            {r.map((a) => {
              const tenu = tenus.includes(a.produit.id);
              return (
                <div key={a.produit.id} className={`article ${tenu ? "est-tenu" : ""}`}>
                  <button type="button" className="article__nom" onClick={(e) => montrer(a, e.currentTarget.querySelector("img"))} aria-label={`Montrer ${a.produit.turc} au vendeur`}>
                    <img src={image(a.produit.id)} alt="" width={76} height={62} loading="lazy" />
                    <span>
                      <strong lang="tr">{a.produit.turc}</strong>
                      <small>
                        {a.pour ? `${a.produit.nom}, à la place de ${a.pour}` : a.produit.nom}
                        {a.produit.rare && ", pas partout"}
                      </small>
                    </span>
                    <span className="article__quantite">{a.quantite}</span>
                  </button>
                  <label className="case">
                    <input type="checkbox" checked={tenu} onChange={() => panier.prendre(id, [a.produit.id], !tenu)} aria-label={`${a.produit.nom} dans le panier`} />
                    <span>{tenu && <Coche taille={24} />}</span>
                  </label>
                </div>
              );
            })}
          </section>
        ))}
      </div>

      {plat && (
        <footer>
          {restant ? (
            <button type="button" className="bouton bouton-soleil grand" onClick={() => montrer(restant, null)}>
              Montrer au vendeur
            </button>
          ) : (
            <Bascule oui className="grand" avant="" apres="Tout est là, à la cuisine" surChange={() => aller(`/plat/${id}`)} />
          )}
          {/* Vider se rattrape : le même bouton remet tout */}
          {faits > 0 ? (
            <button
              type="button"
              className="bouton bouton-contour"
              onClick={() => {
                setVide({ plat: id, ids: tenus });
                panier.prendre(id, tenus, false);
              }}
            >
              Tout décocher
            </button>
          ) : (
            vide?.plat === id && (
              <button type="button" className="bouton bouton-contour" onClick={() => panier.prendre(id, vide.ids, true)}>
                Tout remettre
              </button>
            )
          )}
        </footer>
      )}
    </div>
  );
}
