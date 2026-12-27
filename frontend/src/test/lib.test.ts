import { filtrer, type Option } from "../composants/Menu";
import { cadre, elastique as retenir, placer, rebond } from "../bol/scene";
import { DECORS, PRODUITS } from "../bol/plats";
import { ETIQUETTES } from "../bol/etiquettes";
import type { Plat } from "../lib/api";
import { articles, retirer } from "../lib/donnees";
import { elastique } from "../lib/glisser";
import { panier } from "../lib/panier";
import reponses from "./reponses.json";

const thieb = reponses.thieb as unknown as Plat;
const kandja = reponses.kandja as unknown as Plat;
const options: Option[] = reponses.ingredients.map((i) => ({ valeur: i.id, nom: i.nom, detail: i.turc ?? undefined, mots: i.wolof ?? "" }));

describe("chercher un ingrédient", () => {
  it.each([
    ["bamya", "gombo"],
    ["KANJA", "gombo"],
    ["kirik", "riz_brise"],
    ["gom", "gombo"],
  ])("%s mène à %s", (saisie, id) => expect(filtrer(options, saisie)[0]?.valeur).toBe(id));
  it("rend tout sans saisie, et rien pour un mot inconnu", () => {
    expect(filtrer(options, " ")).toHaveLength(options.length);
    expect(filtrer(options, "pizza")).toEqual([]);
  });
});

describe("la liste de courses", () => {
  it("ne répète aucun produit", () => {
    const ids = articles(thieb).map((a) => a.produit.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("dit ce que chaque remplaçant remplace", () => {
    expect(articles(thieb).find((a) => a.produit.id === "sauce_poisson")?.pour).toMatch(/guedj/);
    expect(articles(thieb).find((a) => a.produit.id === "gombo")?.pour).toBeNull();
  });
  it("achète les deux produits d'un duo", () => {
    const duo = kandja.ingredients.find((l) => (l.remplacant?.produits.length ?? 0) > 1)!;
    const ids = articles(kandja).map((a) => a.produit.id);
    for (const p of duo.remplacant!.produits) expect(ids).toContain(p.id);
  });
});

describe("sans réseau, quand le marché n'en a pas", () => {
  const ligne = (p: Plat, id: string) => p.ingredients.find((l) => l.id === id)!;
  it("propose la même chose que le serveur", () => {
    const serveur = ligne(reponses.thieb_sans_sauce as unknown as Plat, "guedj");
    const ici = ligne(retirer(thieb, ["sauce_poisson"]), "guedj");
    expect(ici.remplacant!.nom).toBe(serveur.remplacant!.nom);
    expect(ici.ecartes).toEqual(serveur.ecartes);
  });
  it("remplace aussi un produit d'ici, et le dit quand il n'y a plus rien", () => {
    expect(ligne(retirer(thieb, ["manioc"]), "manioc").remplacant!.nom).toBe("pomme de terre");
    expect(ligne(retirer(thieb, ["manioc", "pomme_de_terre"]), "manioc").statut).toBe("introuvable");
    expect(ligne(retirer(thieb, ["manioc"]), "chou")).toBe(ligne(thieb, "chou"));
  });
});

describe("le panier", () => {
  it("retient sur le téléphone ce qu'on a pris", () => {
    panier.prendre("thieb", ["gombo", "chou"], true);
    panier.prendre("thieb", ["chou"], false);
    panier.personnes(40);
    const garde = JSON.parse(localStorage.getItem("saf")!);
    expect(garde.pris.thieb).toEqual(["gombo"]);
    expect(garde.personnes).toBe(12);
  });
});

describe("les gestes", () => {
  it("résiste au-delà de la limite, sans jamais la dépasser de plus que le jeu", () => {
    expect(elastique(10)).toBeLessThan(10);
    expect(elastique(5000)).toBeLessThan(55);
    expect(retenir(0.5, 0, 1, 0.2)).toBe(0.5);
    expect(retenir(9, 0, 1, 0.2)).toBeLessThanOrEqual(1.2);
  });
  it("rebondit un peu trop loin, puis se pose", () => {
    expect(rebond(0)).toBe(0);
    expect(rebond(1)).toBe(1);
    expect(Math.max(...Array.from({ length: 50 }, (_, i) => rebond(i / 50)))).toBeGreaterThan(1);
  });
});

describe("le bol", () => {
  it("deux noms ne se couvrent jamais", () => {
    const poses = [cadre(200, 100, 90, "droite")];
    expect(placer(200, 300, 90, 800, poses)).toBe("droite");
    expect(placer(210, 120, 90, 800, poses)).toBe("gauche");
    expect(placer(60, 110, 200, 300, poses)).toBeNull();
  });
  it("chaque plat a son décor et des étiquettes qui existent dans la recette", () => {
    expect(Object.keys(DECORS).sort()).toEqual(reponses.plats.map((p) => p.id).sort());
    const lignes = new Set(thieb.ingredients.map((l) => l.id));
    for (const id of ETIQUETTES.thieb) expect(lignes).toContain(id);
  });
  it("chaque produit de la recette est dessiné", () => {
    for (const p of [thieb, kandja]) for (const a of articles(p)) expect(PRODUITS).toHaveProperty(a.produit.id);
  });
});
