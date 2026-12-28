import { useQuery } from "@tanstack/react-query";
import { lireMethode } from "../lib/api";
import { Panne } from "./PagePlat";

const nombre = (n: number) => n.toLocaleString("fr-FR");
const pct = (n: number) => `${n.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
const METHODES: [string, string][] = [
  ["composes", "Mêmes composés aromatiques"],
  ["contexte", "Mêmes recettes"],
  ["frequence", "Remplaçant le plus fréquent"],
  ["saf", "Saf"],
];

export function Methode() {
  const { data, isError, refetch } = useQuery({ queryKey: ["methode"], queryFn: lireMethode });
  if (isError) return <Panne surEssai={() => refetch()} />;
  const m = data?.modele;
  const nouvelles = m?.mesures.saf_nouvelles;
  return (
    <div className="page-methode">
      <h1 className="masque">
        <span>Comment Saf choisit</span>
      </h1>
      <p className="grand-texte">Saf ne devine pas. Il pose trois questions, dans cet ordre.</p>

      <ol className="questions">
        <li>
          <h2>Le même produit se vend-il sous un autre nom ?</h2>
          <p>Les noms changent d’un pays à l’autre, pas le nom scientifique. Le thiof et le beyaz lahos sont tous les deux Epinephelus aeneus : il n’y a rien à remplacer.</p>
        </li>
        <li>
          <h2>Sinon, qu’est-ce qui joue le même rôle dans le plat ?</h2>
          <p>
            Chaque ingrédient est décrit par ce qu’il apporte : le sel, le goût fermenté, la mer, le liant... Saf cherche le produit vendu en Turquie qui en couvre le plus. S’il en faut deux, il propose un duo : l’huile de palme rouge devient de l’huile et du paprika doux, pour le gras et pour la
            couleur.
          </p>
        </li>
        <li>
          <h2>À rôle égal, que font les cuisiniers ?</h2>
          <p>Un modèle appris sur {m ? nombre(m.paires.apprendre) : "des milliers de"} remplacements racontés par des cuisiniers donne un coup de pouce. Il ne peut pas écarter un produit : il connaît mal les ingrédients africains, et ce serait injuste.</p>
        </li>
      </ol>

      {m && nouvelles && (
        <section>
          <h2>Ce que vaut le modèle</h2>
          <p>
            Sur {nombre(m.paires.mesurer)} remplacements mis de côté, on regarde si le vrai remplaçant arrive dans les 10 premiers, parmi 6 653 ingrédients.
          </p>
          <div className="mesures">
            {METHODES.map(([cle, nom]) => (
              <div key={cle} className={cle === "saf" ? "est-saf" : ""}>
                <span>{nom}</span>
                <i style={{ "--part": m.mesures[cle].top10 / 100 } as React.CSSProperties} />
                <strong>{pct(m.mesures[cle].top10)}</strong>
              </div>
            ))}
          </div>
          <p>
            <strong>Sa limite :</strong> quand la paire n’a jamais été vue, il ne la trouve que dans {pct(nouvelles.top10)} des cas (la règle du plus fréquent : {pct(m.mesures.frequence_nouvelles.top10)}). C’est pour cela que les rôles passent avant lui.
          </p>
        </section>
      )}

      <section>
        <h2>Ce qui vient de moi, ce qui vient d’ailleurs</h2>
        <p>Aucune base publique ne décrit le guedj, le ndolé ou l’injera. Les rôles, les recettes et les quantités sont donc écrits à la main, à partir de la cuisine de chaque pays. Goûte et corrige.</p>
        <ul>
          <li>
            Noms scientifiques et noms turcs : <a href="https://www.gbif.org">GBIF</a>
          </li>
          <li>
            Ingrédients, recettes et composés : <a href="https://github.com/lamypark/FlavorGraph">FlavorGraph</a> (licence Apache 2.0)
          </li>
          <li>
            Remplacements de cuisiniers : <a href="https://github.com/facebookresearch/gismo">Recipe1MSubs</a> (licence CC BY-NC 4.0, pas d’usage commercial)
          </li>
          {data?.publies.map((p) => (
            <li key={p.de}>
              {p.de} remplacé par {p.vers} :{" "}
              {p.sources.map((s, i) => (
                <span key={s.url}>
                  {i > 0 && ", "}
                  <a href={s.url}>{s.titre}</a>
                </span>
              ))}
            </li>
          ))}
        </ul>
        <p className="alerte-simple">Saf signale les allergènes qu’un remplaçant ajoute, mais il ne lit pas les étiquettes : vérifie toujours l’emballage.</p>
      </section>
    </div>
  );
}
