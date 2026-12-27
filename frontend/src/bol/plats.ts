import * as T from "three";
import { hasard, forme, groupe, poser, V } from "./materiaux";
import * as o from "./objets";

/** Un ingrédient posé dans le bol. `id` est celui de l'API : on le touche, sa fiche s'ouvre. */
export type Objet = { id: string; parties: T.Object3D[]; ancre: T.Vector3; leve: number };
/** Un produit du pays et ce qui le remplace ici, à la même place. `dansLeBol` : il ne se soulève pas. */
export type Echange = { id: string; pays: T.Object3D; ici: T.Object3D; place: T.Vector3; ancre: T.Vector3 };
export type Decor = {
  fixe: T.Object3D[];
  objets: Objet[];
  echanges: Echange[];
  /** Le point du monde au centre de l'image, et la demi-hauteur montrée */
  centre: T.Vector3;
  taille: number;
};

const ROUGE = [0xd4602c, 0xe07c40, 0xc24e20, 0xec9a5c];
const Q = Math.PI / 2;

/** Pose un objet sur la nourriture, à plat selon rx et rz, puis tourné de ry. */
function sur(x: number, z: number, haut: number, objet: T.Object3D, ry = 0, rx = 0, rz = 0, bombe = 0.55): T.Group {
  const g = groupe(objet);
  objet.rotation.set(rx, 0, rz);
  g.position.set(x, o.surface(Math.hypot(x, z), bombe) + haut, z);
  g.rotation.y = ry;
  return g;
}
const objet = (id: string, ancre: [number, number, number], leve: number, ...parties: T.Object3D[]): Objet => ({ id, ancre: V(...ancre), leve, parties });
const echange = (id: string, place: [number, number, number], pays: T.Object3D, ici: T.Object3D, haut = 0.95): Echange => ({ id, pays, ici, place: V(...place), ancre: V(place[0], place[1] + haut, place[2]) });
const auSol = (id: string, place: [number, number, number], quoi: T.Object3D, haut = 0.95): Objet => {
  quoi.position.set(...place);
  return objet(id, [place[0], place[1] + haut, place[2]], 0, quoi);
};
const guedjEtYet = () => groupe(poser(o.guedj(), 0, 0.2, 0, 0, 1.25, 0), poser(o.yet(), 0.9, 0.25, 1.1, 0, 0.4, 0));
const sauceEtNetetou = (a: [number, number, number], b: [number, number, number]) => [echange("guedj", a, guedjEtYet(), o.sauceDePoisson(), 0.75), echange("netetou", b, o.netetou(), o.miso())];

export const DECORS: Record<string, () => Decor> = {
  thieb: () => ({
    fixe: [o.bol(), o.contenu(0xb8431c)],
    objets: [
      objet("riz_brise", [-0.05, o.surface(3.05) + 0.1, 3.05], 0, o.grains(ROUGE, 1900, 0.1)),
      objet("thiof", [-0.95, 2.1, 0.35], 3.1, sur(-0.15, 0.25, 0.38, o.poisson({ ...o.DORE, farci: true }), 0.3)),
      objet("chou", [-1.6, 2.5, -1.4], 1.7, sur(-1.6, -1.75, 0.8, o.chou(), 0.55, 0.75)),
      objet("aubergine", [1.9, 2.1, -2], 1.7, sur(1.75, -2.05, 0.62, o.aubergine(), -1.05, -Q + 0.38)),
      objet("citron_vert", [0.2, 1.75, -2.8], 1.4, sur(0.25, -2.75, 0.42, o.citronVert(), 0, 0.42), sur(-0.75, -3.05, 0.4, o.citronVert(), 0.6, 0.5)),
      objet("carotte", [-2, 1.85, 1.9], 1.5, sur(-1.55, 2.05, 0.28, o.carotte(), 0.35, 0, Q), sur(-2.15, 1.45, 0.3, o.carotte(0.88), 0.05, 0, Q)),
      objet("manioc", [1.9, 1.95, 2], 1.5, sur(1.55, 2.25, 0.36, o.manioc(), 0.55, 0, Q), sur(2.35, 1.55, 0.36, o.manioc(1), 0.95, 0, Q)),
      objet("gombo", [3.1, 1.7, -0.2], 1.3, sur(3.05, 0.35, 0.22, o.gombo(), 1.5, 0, Q), sur(2.95, -0.2, 0.22, o.gombo(), 1.1, 0, Q), sur(3.2, -0.75, 0.24, o.gombo(), 1.9, 0, Q)),
      objet("kaani", [-3.05, 2, 0.1], 1.4, sur(-3.05, 0.1, 0.42, o.kaani(), 0.4, 0.25)),
    ],
    echanges: sauceEtNetetou([-6.2, 0, 3.3], [2.4, 0, 6.5]),
    centre: V(-0.75, 0.6, 1.25),
    taille: 6.5,
  }),
  yassa: () => {
    const cuisse = groupe(o.poulet());
    cuisse.scale.setScalar(1.35);
    return {
      fixe: [o.bol(), o.contenu(0xefe4cb)],
      objets: [
        objet("riz_brise", [-1.6, 1.4, 2.7], 0, o.grains(o.BLANC, 1900, 0.1)),
        objet("poulet", [-0.9, 2.6, 0.2], 2.4, sur(-0.7, 0.1, 0.7, cuisse, 0.45)),
        objet("oignon", [2, 1.7, 1.4], 1.5, ...[[1.8, 1.4], [2.3, 0.4], [1.3, 2.3], [-0.3, 2.8], [0.5, 2.5], [2.6, -0.9], [2.9, 1]].map(([x, z], i) => sur(x, z, 0.12, o.rondelle(i % 2 ? 0xe8b354 : 0xf6d68b, 0.42 + (i % 3) * 0.08), 0, hasard(-0.4, 0.4)))),
        objet("citron", [-2.3, 1.9, -1.6], 1.5, sur(-2.3, -1.6, 0.42, o.citron(), 0, 0.4), sur(-3, -0.7, 0.4, o.citron(), 0, 0.45)),
        objet("olives", [1.1, 1.7, -2.4], 1.4, ...[[0.9, -2.2], [1.5, -2.5], [0.1, -2.7], [2.1, -1.9]].map(([x, z], i) => sur(x, z, 0.18, o.olive(), i))),
        objet("kaani", [-2.9, 1.9, 1.1], 1.4, sur(-2.9, 1.1, 0.42, o.kaani(), 0.4, 0.25)),
        auSol("moutarde", [-6.1, 0, 2.7], o.moutarde(), 0.8),
      ],
      echanges: [],
      centre: V(-0.75, 0.6, 0.5),
      taille: 6.1,
    };
  },
  mafe: () => ({
    fixe: [o.bol(), o.contenu(0x9a4d1f, 0.2)],
    objets: [
      objet("boeuf", [-0.2, 1.9, 0.2], 1.7, ...[[-0.6, -0.6], [0.5, 0.3], [-0.4, 0.9], [-1.9, -1.4]].map(([x, z], i) => sur(x, z, 0.02, o.viande(), i * 0.7, 0.1, 0.1, 0.2))),
      objet("carotte", [-2, 1.5, 1.3], 1.4, sur(-1.7, 1.6, 0.12, o.carotte(), 0.4, 0, Q, 0.2), sur(1.9, -1.7, 0.12, o.carotte(0.9), 1.3, 0, Q, 0.2)),
      objet("patate_douce", [1.8, 1.6, 1.6], 1.4, sur(1.7, 1.6, 0.16, o.patateDouce(), 0.6, 0, Q, 0.2), sur(2.6, 0.4, 0.14, o.patateDouce(0.9), 1.4, 0, Q, 0.2)),
      objet("chou", [0.1, 2.1, -2.1], 1.6, sur(0.1, -2.3, 0.62, o.chou(), 0.2, 0.75, 0, 0.2)),
      objet("kaani", [-2.9, 1.8, -0.1], 1.4, sur(-2.9, -0.1, 0.3, o.kaani(), 0.4, 0.25, 0, 0.2)),
      auSol("pate_arachide", [-6.1, 0, 2.7], o.pateArachide(), 0.8),
      auSol("riz_brise", [2.4, 0, 6.5], o.riz(0.08)),
    ],
    echanges: [],
    centre: V(-0.75, 0.6, 1.25),
    taille: 6.5,
  }),
  kandja: () => ({
    fixe: [o.bol(), o.contenu(0x5d7d2a, 0.15)],
    objets: [
      objet("gombo", [-1.5, 1.4, 1.4], 1.3, ...[[-1.4, 1.2, 0.3], [-0.4, 1.9, 1.2], [1.6, 1.3, 2], [2.3, -0.3, 0.6], [-2.4, -0.4, 1.8], [0.5, -2.2, 0.2], [-1.3, -1.9, 1]].map(([x, z, r]) => sur(x, z, -0.02, o.gombo(), r, 0, Q, 0.15))),
      objet("riz_brise", [0.2, 2.3, -0.1], 1.6, sur(0.2, -0.2, -0.15, forme(new T.SphereGeometry(1.35, 28, 16, 0, Math.PI * 2, 0, Q), 0xfffaee), 0, 0, 0, 0.15)),
      objet("boeuf", [2.1, 1.5, 0.9], 1.4, sur(2.4, 0.9, 0, o.viande(), 0.6, 0.1, 0, 0.15), sur(-2.3, 1.1, 0, o.viande(), 1.4, 0.1, 0, 0.15)),
      objet("kaani", [1.9, 1.7, -1.9], 1.4, sur(1.9, -1.9, 0.12, o.kaani(), 0, 0.3, 0, 0.15)),
    ],
    echanges: [
      ...sauceEtNetetou([-6.4, 0, 1.6], [-2.2, 0, 6.6]),
      echange("huile_palme", [2.9, 0, 6.6], o.huileDePalme(), groupe(o.huile(), poser(petite(o.poudre(0xc7371d)), 1.75, 0, 0.5)), 0.95),
      echange("kethiakh", [-5.1, 0, 5], poser(o.kethiakh(), 0, 0.25, 0, 0, 0.5, 0), poser(o.maquereau(), 0, 0.25, 0, 0, 0.5, 0), 0.4),
    ],
    centre: V(-0.75, 0.6, 1.6),
    taille: 7,
  }),
  thiakry: () => {
    const gris = o.grains([0xb99a5e, 0xa8894c, 0xcdb27a], 900, 0.015, { bombe: 0.25, r: 3.4, rayon: 0.075, relief: 0.1 });
    const clairs = o.grains([0xf0dfae, 0xe6cf92, 0xf7ebc8], 620, 0.01, { bombe: 0.25, r: 3.4, rayon: 0.105, relief: 0.1 });
    return {
      fixe: [o.bol(), o.contenu(0xfdf9ef, 0.25)],
      objets: [
        objet("raisins_secs", [0.8, 1.5, 0.9], 1.6, ...[[-0.9, 0.6], [0.7, 1.1], [0.9, -0.9], [-0.7, -1.1], [2, 0.3], [-2, -0.4], [0, 2.2]].map(([x, z]) => sur(x, z, 0.12, o.raisin(), hasard(3), 0, 0, 0.25))),
        auSol("sucre", [2.4, 0, 6.2], o.poudre(0xffffff)),
        auSol("muscade", [-1.7, 0.42, 6.7], o.muscade(), 0.5),
      ],
      echanges: [
        { id: "semoule_mil", pays: gris, ici: clairs, place: V(0, 0, 0), ancre: V(-1.8, 1.4, 1.6) },
        echange("lait_caille", [-6, 0, 2.6], o.calebasse(), o.creme(), 0.9),
      ],
      centre: V(-0.75, 0.6, 1.25),
      taille: 6.5,
    };
  },
  bissap: () => {
    const verre = o.verreDeBissap();
    verre.position.set(0.6, 0, -0.6);
    const feuilles = [0, 1, 2].map((i) => poser(forme(new T.SphereGeometry(0.55, 14, 8).scale(1.2, 0.18, 0.6), 0x3f8a3f, 0.04), 0.8 + 0.4 * Math.cos(i * 2.1), 4.95 + i * 0.1, -0.2 + 0.4 * Math.sin(i * 2.1), 0.2, i * 2.1, 0.3));
    return {
      fixe: [verre],
      objets: [objet("menthe", [0.9, 5.2, 0], 1.2, ...feuilles), auSol("bissap", [-3.6, 0.3, 1.7], o.fleursBissap(), 0.7), auSol("gingembre", [0.2, 0.32, 4.1], o.gingembre(), 0.4), auSol("sucre", [3.7, 0, 2.5], o.poudre(0xffffff))],
      echanges: [],
      centre: V(0, 2.1, 0.8),
      taille: 4.7,
    };
  },
};

function petite(g: T.Group): T.Group {
  g.scale.setScalar(0.62);
  return groupe(g);
}

/** Chaque produit seul, pour les vignettes des listes. */
const couche = (objet: T.Object3D, rx: number, ry: number, rz: number) => sansPlace(sur(0, 0, 0, objet, ry, rx, rz));
const sansPlace = (g: T.Group) => (g.position.set(0, 0, 0), g);
const paire = (faire: () => T.Object3D, ecart = 0.65) => groupe(couche(faire(), 0, 0.5, Q), poser(couche(faire(), 0, 0.9, Q), 0.1, 0.05, -ecart));


export const PRODUITS: Record<string, () => T.Object3D> = {
  thiof: () => couche(o.poisson(o.CRU), 0, 0.35, 0),
  bar: () => couche(o.bar(), 0, 0.35, 0),
  daurade: () => couche(o.daurade(), 0, 0.35, 0),
  guedj: () => couche(o.guedj(), 0, 0.35, 0),
  yet: o.yet,
  netetou: o.netetou,
  kethiakh: () => couche(o.kethiakh(), 0, 0.35, 0),
  sauce_poisson: o.sauceDePoisson,
  anchois: o.anchois,
  crevettes_sechees: o.crevettes,
  maquereau_fume: () => couche(o.maquereau(), 0, 0.35, 0),
  miso: o.miso,
  sauce_soja: o.sauceSoja,
  riz_brise: () => o.riz(0.05),
  riz_jasmin: () => o.riz(0.2),
  riz_baldo: () => o.riz(0.12),
  gombo: () => groupe(couche(o.gombo(), 0, 0.5, Q), poser(couche(o.gombo(), 0, 0.9, Q), 0.1, 0.1, -0.5), poser(couche(o.gombo(), 0, 0.2, Q), 0, 0, 0.5)),
  courgette: () => paire(() => couche(o.courgette(), 0, -1.2, 0), 0.8),
  manioc: () => groupe(couche(o.manioc(), 0, 0.4, Q), poser(couche(o.manioc(1), 0, 0.9, Q), 0.2, 0.1, -0.9)),
  patate_douce: () => groupe(couche(o.patateDouce(), 0, 0.4, Q), poser(couche(o.patateDouce(0.9), 0, 0.9, Q), 0.2, 0.1, -1)),
  pomme_de_terre: o.pommeDeTerre,
  chou: () => couche(o.chou(), 0.75, 0.45, 0),
  aubergine: () => couche(o.aubergine(), -Q + 0.2, -0.75, 0),
  carotte: () => groupe(couche(o.carotte(), 0, 0.5, Q), poser(couche(o.carotte(0.9), 0, 0.9, Q), 0.1, 0.05, -0.65)),
  citron_vert: () => groupe(couche(o.citronVert(), 0.45, 0.4, 0), poser(couche(o.citronVert(), 0.3, 0.2, 0), 1, 0, -0.5)),
  citron: () => groupe(couche(o.citron(), 0.45, 0.4, 0), poser(couche(o.citron(), 0.3, 0.2, 0), 1, 0, -0.5)),
  kaani: () => couche(o.kaani(), 0.2, 0, 0),
  piment_rouge: () => couche(o.pimentRouge(), 0, 0.4, 0),
  tamarin: o.tamarin,
  concentre_tomate: o.concentre,
  oignon: () => groupe(o.oignon(), poser(o.oignon(), 1.3, -0.1, -0.7, 0, 0.5, 0.2)),
  ail: o.ail,
  persil: o.persil,
  laurier: o.laurier,
  huile: o.huile,
  huile_palme: o.huileDePalme,
  paprika: () => o.poudre(0xc7371d),
  beurre: () => couche(o.beurre(), 0, 0.3, 0),
  poulet: () => couche(o.poulet(), 0, 0.4, 0),
  boeuf: o.boeuf,
  moutarde: o.moutarde,
  olives: o.olives,
  vinaigre: o.vinaigre,
  pate_arachide: o.pateArachide,
  semoule_mil: () => o.perles([0xb99a5e, 0xa8894c, 0xcdb27a], 0.06, 380),
  kuskus: () => o.perles([0xf0dfae, 0xe6cf92, 0xf7ebc8], 0.085, 240),
  boulgour_fin: () => o.perles([0xc98a3c, 0xb8792f, 0xdba65c], 0.04, 520),
  lait_caille: o.calebasse,
  yaourt: () => o.creme(),
  kefir: () => o.bouteille(0xf7f4ea, 0x3f8a9a, () => {}),
  sucre: () => o.poudre(0xffffff),
  raisins_secs: o.raisins,
  muscade: o.muscade,
  vanille: o.vanille,
  bissap: o.fleursBissap,
  menthe: o.menthe,
  gingembre: o.gingembre,
};

