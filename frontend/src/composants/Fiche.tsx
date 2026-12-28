import { Link, useNavigate } from "react-router-dom";
import { aAcheter, type Choix, image, type Ligne } from "../lib/api";
import { panier, RIEN, usePanier } from "../lib/panier";
import { Bascule } from "./Boutons";
import { Icone } from "./Icone";

/** Ce qu'un ingrédient devient ici : quoi demander, combien, où, et pourquoi. */
export function Fiche({ plat, pays, ligne: l, surRetour }: { plat: string; pays: string; ligne: Ligne; surRetour: () => void }) {
  const { pris } = usePanier();
  const aller = useNavigate();
  const produits = aAcheter(l);
  const ids = produits.map((p) => p.id);
  const tenu = ids.length > 0 && ids.every((i) => (pris[plat] ?? RIEN).includes(i));
  const r = l.remplacant;

  /** Prendre le deuxième choix, c'est dire que ceux d'avant manquent. */
  const plutot = (c: Choix) => {
    const avant = l.autres.slice(0, l.autres.indexOf(c)).flatMap((x) => x.produits.map((p) => p.id));
    panier.absent(plat, [...ids, ...avant].filter((i) => !c.produits.some((p) => p.id === i)), true);
  };

  return (
    <div className="fiche">
      <button type="button" className="lien-retour" onClick={surRetour}>
        <Icone nom="retour" taille={20} />
        Retour au plat
      </button>
      <div className={`fiche__image ${r ? "est-remplace" : ""}`}>
        {r && (
          <>
            <img src={image(l.id)} alt={l.pays} width={320} height={260} />
            <Icone nom="fleche" taille={34} />
          </>
        )}
        <span className="fiche__ici" data-grandit={l.id}>
          {(r ? r.produits : [{ id: l.id, nom: l.pays }]).map((p) => (
            <img key={p.id} src={image(p.id)} alt={p.nom} width={320} height={260} />
          ))}
        </span>
      </div>

      {l.statut === "introuvable" ? (
        <>
          <h2>{l.pays}</h2>
          <p>Ce produit manque et rien de vendu ici ne joue vraiment son rôle. Fais le plat sans lui plutôt qu’avec un mauvais remplaçant.</p>
        </>
      ) : (
        <>
          <div>
            <p className="doux">{r ? `À la place de : ${l.pays}` : `Au pays : ${l.pays}${pays === "senegal" && l.wolof && l.wolof !== l.pays ? `, en wolof ${l.wolof}` : ""}`}</p>
            <h2 lang={r ? undefined : "tr"}>{r ? r.nom : l.ici!.turc}</h2>
          </div>
          <p>{r ? r.explication : l.preuve ? "Rien ne change : c’est le même produit sous un autre nom." : "Rien ne change, demande-le simplement par son nom turc."}</p>
          {r && r.nouveaux_allergenes.length > 0 && (
            <p className="alerte">
              <Icone nom="allergene" />
              <span>
                <strong>Allergène en plus :</strong> {r.nouveaux_allergenes.join(", ")}. Le plat d’origine n’en a pas à cet endroit, préviens ceux qui mangent.
              </span>
            </p>
          )}
          <dl>
            <dt>À demander</dt>
            <dd lang="tr">{produits.map((p) => p.turc).join(", ")}</dd>
            <dt>Quantité</dt>
            <dd>{l.quantite}</dd>
            <dt>Où</dt>
            <dd>
              {[...new Set(produits.map((p) => `${p.lieu.turc} (${p.lieu.nom})`))].join(", ")}
              {produits.some((p) => p.rare) && ", pas partout"}
            </dd>
            {(l.preuve || r) && (
              <>
                <dt>Pourquoi</dt>
                <dd>
                  {l.preuve ??
                    (r!.sources.length > 0 ? (
                      r!.sources.map((s, i) => (
                        <span key={s.url}>
                          {i > 0 && ", "}
                          <a href={s.url} target="_blank" rel="noreferrer">
                            {s.titre}
                          </a>
                        </span>
                      ))
                    ) : (
                      <>
                        {r!.deja_vu > 1 && `Remplacement raconté ${r!.deja_vu} fois par des cuisiniers. `}
                        <Link to="/methode">Comment Saf choisit</Link>
                      </>
                    ))}
                </dd>
              </>
            )}
          </dl>
          <div className="fiche__actions">
            <Bascule oui={tenu} avant="Mettre au panier" apres="Dans le panier" surChange={(oui) => panier.prendre(plat, ids, oui)} />
            <button type="button" className="bouton bouton-contour" onClick={() => aller(`/marche/${plat}?produit=${ids[0]}`)}>
              Montrer au vendeur
            </button>
          </div>
        </>
      )}

      {l.autres.length > 0 && (
        <section>
          <h3>Si le marché n’en a pas</h3>
          {l.autres.map((c) => (
            <button key={c.nom} type="button" className="autre" onClick={() => plutot(c)}>
              <img src={image(c.produits[0].id)} alt="" width={76} height={62} loading="lazy" />
              <span>
                <strong>{c.nom}</strong>
                {c.explication}
                {c.nouveaux_allergenes.length > 0 && ` Allergène en plus : ${c.nouveaux_allergenes.join(", ")}.`}
              </span>
            </button>
          ))}
        </section>
      )}
      {l.ecartes.length > 0 && (
        <button type="button" className="bouton bouton-contour" onClick={() => panier.absent(plat, l.ecartes, false)}>
          Revenir au premier choix
        </button>
      )}
    </div>
  );
}
