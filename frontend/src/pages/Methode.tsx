import { useQuery } from "@tanstack/react-query";
import { lireMethode } from "../lib/api";
import { langue, t } from "../lib/langue";
import { Panne } from "./PagePlat";

const nombre = (n: number) => n.toLocaleString(t("fr-FR", "en-GB"));
const pct = (n: number) => `${n.toLocaleString(t("fr-FR", "en-GB"), { minimumFractionDigits: 1, maximumFractionDigits: 1 })}${t(" %", "%")}`;
const methodes = (): [string, string][] => [
  ["composes", t("Mêmes composés aromatiques", "Same aroma compounds")],
  ["contexte", t("Mêmes recettes", "Same recipes")],
  ["frequence", t("Remplaçant le plus fréquent", "Most frequent substitute")],
  ["saf", "Saf"],
];

export function Methode() {
  const { data, isError, refetch } = useQuery({ queryKey: ["methode", langue()], queryFn: lireMethode });
  if (isError) return <Panne surEssai={() => refetch()} />;
  const m = data?.modele;
  const nouvelles = m?.mesures.saf_nouvelles;
  return (
    <div className="page-methode">
      <h1 className="masque">
        <span>{t("Comment Saf choisit", "How Saf chooses")}</span>
      </h1>
      <p className="grand-texte">{t("Saf ne devine pas. Il pose trois questions, dans cet ordre.", "Saf does not guess. It asks three questions, in this order.")}</p>

      <ol className="questions">
        <li>
          <h2>{t("Le même produit se vend-il sous un autre nom ?", "Is the same product sold under another name?")}</h2>
          <p>{t("Les noms changent d’un pays à l’autre, pas le nom scientifique. Le thiof et le beyaz lahos sont tous les deux Epinephelus aeneus : il n’y a rien à remplacer.", "Names change from one country to the next, scientific names do not. Thiof and beyaz lahos are both Epinephelus aeneus: there is nothing to replace.")}</p>
        </li>
        <li>
          <h2>{t("Sinon, qu’est-ce qui joue le même rôle dans le plat ?", "If not, what plays the same part in the dish?")}</h2>
          <p>
            {t(
              "Chaque ingrédient est décrit par ce qu’il apporte : le sel, le goût fermenté, la mer, le liant... Saf cherche le produit vendu en Turquie qui en couvre le plus. S’il en faut deux, il propose un duo : l’huile de palme rouge devient de l’huile et du paprika doux, pour le gras et pour la couleur.",
              "Each ingredient is described by what it brings: salt, a fermented taste, the sea, thickening... Saf looks for the product sold in Turkey that covers the most. If two are needed, it suggests a pair: red palm oil becomes sunflower oil and sweet paprika, for the richness and the colour.",
            )}
          </p>
        </li>
        <li>
          <h2>{t("À rôle égal, que font les cuisiniers ?", "When two are equal, what do cooks use?")}</h2>
          <p>{t(`Un modèle appris sur ${m ? nombre(m.paires.apprendre) : "des milliers de"} remplacements racontés par des cuisiniers donne un coup de pouce. Il ne peut pas écarter un produit : il connaît mal les ingrédients africains, et ce serait injuste.`, `A model trained on ${m ? nombre(m.paires.apprendre) : "thousands of"} substitutions reported by cooks gives a nudge. It cannot rule a product out: it knows little about African ingredients, and that would be unfair.`)}</p>
        </li>
      </ol>

      {m && nouvelles && (
        <section>
          <h2>{t("Ce que vaut le modèle", "How good the model is")}</h2>
          <p>
            {t(`Sur ${nombre(m.paires.mesurer)} remplacements mis de côté, on regarde si le vrai remplaçant arrive dans les 10 premiers, parmi 6 653 ingrédients.`, `On ${nombre(m.paires.mesurer)} held-out substitutions, we check whether the real substitute ranks in the top 10, out of 6,653 ingredients.`)}
          </p>
          <div className="mesures">
            {methodes().map(([cle, nom]) => (
              <div key={cle} className={cle === "saf" ? "est-saf" : ""}>
                <span>{nom}</span>
                <i style={{ "--part": m.mesures[cle].top10 / 100 } as React.CSSProperties} />
                <strong>{pct(m.mesures[cle].top10)}</strong>
              </div>
            ))}
          </div>
          <p>
            <strong>{t("Sa limite :", "Its limit:")}</strong> {t(`quand la paire n’a jamais été vue, il ne la trouve que dans ${pct(nouvelles.top10)} des cas (la règle du plus fréquent : ${pct(m.mesures.frequence_nouvelles.top10)}). C’est pour cela que les rôles passent avant lui.`, `when it has never seen the pair, it only finds it ${pct(nouvelles.top10)} of the time (the most-frequent rule: ${pct(m.mesures.frequence_nouvelles.top10)}). That is why the roles come first.`)}
          </p>
        </section>
      )}

      <section>
        <h2>{t("Ce qui vient de moi, ce qui vient d’ailleurs", "What comes from me, what comes from elsewhere")}</h2>
        <p>{t("Aucune base publique ne décrit le guedj, le ndolé ou l’injera. Les rôles, les recettes et les quantités sont donc écrits à la main, à partir de la cuisine de chaque pays. Goûte et corrige.", "No public database describes guedj, ndolé or injera. The roles, recipes and amounts are therefore written by hand, from each country’s cooking. Taste and adjust.")}</p>
        <ul>
          <li>
            {t("Noms scientifiques et noms turcs :", "Scientific and Turkish names:")} <a href="https://www.gbif.org">GBIF</a>
          </li>
          <li>
            {t("Ingrédients, recettes et composés :", "Ingredients, recipes and compounds:")} <a href="https://github.com/lamypark/FlavorGraph">FlavorGraph</a> ({t("licence Apache 2.0", "Apache 2.0 licence")})
          </li>
          <li>
            {t("Remplacements de cuisiniers :", "Substitutions by cooks:")} <a href="https://github.com/facebookresearch/gismo">Recipe1MSubs</a> ({t("licence CC BY-NC 4.0, pas d’usage commercial", "CC BY-NC 4.0 licence, no commercial use")})
          </li>
          {data?.publies.map((p) => (
            <li key={p.de}>
              {t(`${p.de} remplacé par ${p.vers} :`, `${p.de} replaced by ${p.vers}:`)}{" "}
              {p.sources.map((s, i) => (
                <span key={s.url}>
                  {i > 0 && ", "}
                  <a href={s.url}>{s.titre}</a>
                </span>
              ))}
            </li>
          ))}
        </ul>
        <p>
          {t("Tout le code est public, règles et mesures comprises :", "All the code is public, rules and measurements included:")} <a href="https://github.com/Khadimrass/saf">GitHub</a>
        </p>
        <p className="alerte-simple">{t("Saf signale les allergènes qu’un remplaçant ajoute, mais il ne lit pas les étiquettes : vérifie toujours l’emballage.", "Saf points out allergens that a substitute adds, but it does not read labels: always check the packaging.")}</p>
      </section>
    </div>
  );
}
