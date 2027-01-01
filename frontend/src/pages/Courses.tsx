import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bascule, Coche } from "../composants/Boutons";
import { Icone } from "../composants/Icone";
import { Menu } from "../composants/Menu";
import { image } from "../lib/api";
import { type Article, articles, DEPART, usePays, usePlat, usePlats, useRetire } from "../lib/donnees";
import { t } from "../lib/langue";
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
          <span>{t("Mes courses", "My shopping")}</span>
        </h1>
        <Menu titre={t("Quel plat ?", "Which dish?")} vu={plat?.nom} recherche={t("Tajine, Nigeria...", "Tagine, Nigeria...")} valeur={id} options={plats.map((p) => ({ valeur: p.id, nom: p.nom, detail: pays.find((x) => x.id === p.pays)?.nom, mots: p.local ?? "", image: `/img/plat-${p.id}.webp` }))} surChoix={panier.plat} className="bouton bouton-contour">
          <img src={`/img/plat-${id}.webp`} alt="" width={55} height={41} />
          <span key={id} className="net">
            {plat?.nom ?? t("Ton plat", "Your dish")}
          </span>
          <Icone nom="bas" taille={20} />
        </Menu>
        <p className="avancee" aria-live="polite">
          <strong>
            <span key={faits} className="saute">
              {faits}
            </span>{" "}
            {t(`sur ${liste.length} dans le panier`, `of ${liste.length} in the basket`)}
          </strong>
          <span className="doux">
            {t(`Pour ${personnes} personne${personnes > 1 ? "s" : ""}`, `For ${personnes} ${personnes > 1 ? "people" : "person"}`)}
          </span>
        </p>
        <div className="jauge" role="progressbar" aria-label={t("Courses faites", "Shopping done")} aria-valuenow={faits} aria-valuemin={0} aria-valuemax={liste.length}>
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
                  <button type="button" className="article__nom" onClick={(e) => montrer(a, e.currentTarget.querySelector("img"))}>
                    <img src={image(a.produit.id)} alt="" width={76} height={62} loading="lazy" />
                    <span>
                      <strong lang="tr">{a.produit.turc}</strong>
                      <small>
                        {a.pour ? t(`${a.produit.nom}, à la place de ${a.pour}`, `${a.produit.nom}, instead of ${a.pour}`) : a.produit.nom}
                        {a.produit.rare && t(", pas partout", ", not everywhere")}
                      </small>
                    </span>
                    <span className="article__quantite">{a.quantite}</span>
                    <span className="hors-ecran">{t("Montrer au vendeur", "Show the seller")}</span>
                  </button>
                  <label className="case">
                    <input type="checkbox" checked={tenu} onChange={() => panier.prendre(id, [a.produit.id], !tenu)} aria-label={t(`${a.produit.nom} dans le panier`, `${a.produit.nom} in the basket`)} />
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
              {t("Montrer au vendeur", "Show the seller")}
            </button>
          ) : (
            <Bascule oui className="grand" avant="" apres={t("Tout est là, à la cuisine", "All here, off to the kitchen")} surChange={() => aller(`/plat/${id}`)} />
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
              {t("Tout décocher", "Untick everything")}
            </button>
          ) : (
            vide?.plat === id && (
              <button type="button" className="bouton bouton-contour" onClick={() => panier.prendre(id, vide.ids, true)}>
                {t("Tout remettre", "Put it all back")}
              </button>
            )
          )}
        </footer>
      )}
    </div>
  );
}
