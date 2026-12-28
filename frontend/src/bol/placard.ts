import * as T from "three";
import { couche } from "./composer";
import { anneau, aplat, boule, cylindre, forme, groupe, hasard, ligne, poser, tour, V } from "./materiaux";
import * as m from "./monde";
import * as o from "./objets";

/** Les produits et les pièces de plat arrivés avec les 53 pays. */
type P3 = readonly [number, number, number];
const tube = (pts: readonly P3[], r: number, couleur: number, trait = 0.04, seg = 24) => forme(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, 10), couleur, trait);
const bouquet = (g: T.Object3D) => couche(g, -0.2, 0.25, 0);
/** Des taches rondes éparpillées sur un disque, toujours aux mêmes endroits. */
const spirale = (n: number, r: number, faire: (i: number) => T.Object3D, y: (q: number) => number) =>
  Array.from({ length: n }, (_, i) => {
    const q = r * Math.sqrt((i + 0.5) / n);
    return poser(faire(i), q * Math.cos(i * 2.4), y(q), q * Math.sin(i * 2.4), 0, i, 0);
  });

/* ------------------------------------------- Produits ------------------------------------------- */

const batons = () => {
  const un = () => groupe(poser(forme(cylindre(0.2, 0.2, 2.6, 16), 0x9a5628), 0, 0, 0, 0, 0, Math.PI / 2), ...[-1, 1].map((s) => poser(forme(cylindre(0.1, 0.1, 0.03, 12), 0x4f2a12, 0), s * 1.31, 0, 0, 0, 0, Math.PI / 2)), ligne([[-1.25, 0.2, 0.04], [0, 0.21, 0.02], [1.25, 0.2, 0.05]], 0.02, 0x5c3214));
  return groupe(un(), poser(un(), 0.1, 0, 0.45, 0, 0.12, 0), poser(un(), 0, 0.33, 0.2, 0, -0.3, 0));
};
const gousse = () => groupe(forme(boule(0.3, 1.5, 0.75, 0.75), 0x8fa85a, 0.035), ...[-0.1, 0.12].map((z) => ligne([[-0.38, 0.1, z], [0, 0.23, z], [0.38, 0.1, z]], 0.016, 0x5c7434)));
const clou = () => groupe(poser(forme(cylindre(0.06, 0.045, 0.55, 8), 0x4f2a18, 0.025), 0, 0, 0, 0, 0, Math.PI / 2), poser(forme(boule(0.13), 0x6b3a20, 0.025), 0.33, 0, 0));
const feve = (couleur: number) => () => groupe(forme(boule(0.34, 1.2, 0.42, 0.9), couleur, 0.032), poser(forme(boule(0.07, 1.8, 0.6, 0.6), 0x2a1810, 0), 0.32, 0.03, 0, 0, Math.PI / 2, 0));
const macaroni = (l = 0.7) => groupe(tube([[-l / 2, 0, 0.1], [0, 0, -0.06], [l / 2, 0, 0.1]], 0.16, 0xf0cf7a, 0.035, 12), ...[-1, 1].map((s) => poser(forme(boule(0.1), 0x9a7430, 0), (s * l) / 2, 0, 0.1)));
const saucisse = (couleur: number, coupe: number) => {
  const g = groupe(tube([[-0.7, 0, 1.2], [-1, 0, 0.2], [-0.6, 0, -0.8], [0.3, 0, -0.95], [0.95, 0, -0.3], [0.9, 0, 0.6]], 0.36, couleur, 0.05, 40), poser(forme(boule(0.36), couleur, 0.045), -0.7, 0, 1.2));
  g.add(poser(forme(cylindre(0.33, 0.33, 0.03, 20), coupe, 0.02), 0.89, 0, 0.62, Math.PI / 2 - 0.05, 0, 0), poser(m.rondelle(couleur, coupe, 0.36, 0.14, 5, 0xf0d8c0), 0.25, -0.26, 0.85), poser(m.rondelle(couleur, coupe, 0.36, 0.14, 5, 0xf0d8c0), 0.95, -0.26, 1.35, 0.1));
  return g;
};
const miche = (k = 1) => {
  const g = groupe(forme(boule(1, 1.75, 0.85, 1), 0xc98a3c, 0.055));
  for (const x of [-0.85, 0, 0.85]) g.add(ligne([[x - 0.25, 0.73 - Math.abs(x) * 0.12, -0.42], [x, 0.87 - Math.abs(x) * 0.13, 0], [x + 0.25, 0.73 - Math.abs(x) * 0.12, 0.42]], 0.06, 0xf3dcae));
  g.scale.setScalar(k);
  return groupe(g);
};
const hache = () => o.coupelle(poser(forme(tour([[1.05, 0.5], [0.75, 0.75], [0.001, 0.8]], 28), aplat(0x8f2f2a, { side: T.DoubleSide }), 0), 0, 0, 0), ...spirale(46, 0.95, (i) => tube([[-0.28, 0, 0], [0, 0.1, 0.1], [0.28, 0, -0.04]], 0.075, i % 3 ? 0xb8423a : 0xe39a90, 0.02, 8), (q) => 0.82 + 0.3 * (1 - q)));
const tigesSorgho = () => {
  const g = groupe();
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.2;
    g.add(tube([[x * 0.4, -1.3, 0], [x, 0, 0.1 * (i % 3)], [x * 1.9, 1.3, 0.05]], 0.09, i % 2 ? 0x8a3a3a : 0xa8604a, 0.03, 12));
  }
  g.add(poser(anneau(0.42, 0.07, 0xe9c97c, 0.03), 0, -0.45, 0));
  return g;
};
export const tilapia = (cuit = false) => {
  const f = o.poisson(cuit ? { ...o.DORE, epais: 0.42 } : { dos: 0x5d6a66, flanc: 0x9aa7a0, ventre: 0xe6e6da, nageoire: 0x4f5a58 });
  f.scale.set(0.86, 1, 1.28);
  return groupe(f);
};
const laitier = () => o.bouteille(0xfdfdf8, 0x2f5fa8, o.rond("#2f5fa8", 40));

export const PRODUITS_PLACARD: Record<string, () => T.Object3D> = {
  frik: () => o.perles([0x8f9a4a, 0x7a873a, 0xa9ab5e], 0.07, 330),
  macaronis: () => o.tas(13, () => macaroni(), 0.95, 0.3),
  corete: () => m.feuillesPilees(0x46542a),
  coriandre_moulue: () => o.poudre(0xb99a5a),
  cardamome: () => o.tas(12, gousse, 0.9, 0.32),
  cannelle: () => couche(batons(), 0, 0.35, 0),
  clou_girofle: () => o.tas(16, clou, 0.95, 0.18),
  farine_orge: () => o.poudre(0xe3d3a8),
  feves: () => o.tas(15, feve(0xa8743f), 0.95, 0.26),
  haricots_rouges: () => o.perles([0x8c2a2e, 0xa33a3c, 0x751f26], 0.13, 95),
  huile_sesame: () => o.bouteille(0xb8742a, 0xf0b63a, o.rond("#6b4a24", 34)),
  harissa: () => o.pot(0xa81f14, 0x2f7a45, o.rond("#c7251d")),
  pate_piment: () => o.pot(0x8f1a12, 0xf3f7f3, o.rond("#c7251d", 34)),
  pain: () => couche(miche(), 0, 0.35, 0),
  farine_mais: () => o.poudre(0xf5d978),
  farine_mil: () => o.poudre(0xc4b48a),
  foufou: () => o.poudre(0xfbf6ea),
  moringa: () => o.persil(0x6fa83c),
  gboma: () => bouquet(m.botte([0x3a7a3a, 0x569a4a], 1.3)),
  feuilles_patate: () => bouquet(m.botte([0x4a7f3a, 0x64994a], 0.95, 0x8a3a5a)),
  feuilles_courge: () => bouquet(m.botte([0x4f8f45, 0x6aa656], 0.8, 0x9ab86a)),
  feuilles_sorgho: () => couche(tigesSorgho(), -0.2, 0.25, 0),
  bicarbonate: () => o.pot(0xffffff, 0x2f5fa8, o.rond("#2f5fa8", 34)),
  chou_vert: () => bouquet(m.botte([0x24553a, 0x35694a], 1.7, 0xbcd0a0)),
  mais: () => o.perles([0xf6e3a0, 0xecc85e, 0xfff3c9], 0.13, 100),
  linguica: () => saucisse(0x9a3a1f, 0xd9785a),
  sucuk: () => saucisse(0x7a1f1a, 0xb04a3a),
  noix_palme: () => m.conserve(0xb3301a, "#fdf5e6", [[80, "#c8391a"], [58, "#e9822c"], [28, "#3a1a10"]]),
  tilapia: () => couche(tilapia(), 0, 0.35, 0),
  chapati: () => couche(m.lavas(0xe9c58c, [0xa8682c, 0xc48a48]), 0, 0.2, 0),
  kisra: () => couche(m.lavas(0xc9a78a, [0xa07c5c, 0xb8937a]), 0, 0.2, 0),
  matoke: () => couche(m.plantain(0x7fa83e, 0x56782a), 0, 0.2, 0),
  moutarde_graines: () => o.perles([0x6b4a24, 0x8a6230, 0x4f361c], 0.07, 330),
  boeuf_hache: hache,
  lait: laitier,
  confiture_abricot: () => o.pot(0xe98a2c, 0xf3f7f3, o.rond("#e98a2c")),
  beurre_karite: () => o.creme(0xefe6c4),
};

/* ---------------------------------------- Pièces des plats ---------------------------------------- */

/** La boule de pâte de maïs, de mil ou de manioc : lissée à la cuillère, avec le creux du pouce. */
export const dome = (couleur: number, k = 1): T.Group => {
  const g = groupe(forme(tour([[1.62, -0.1], [1.7, 0.2], [1.5, 0.72], [0.95, 1.1], [0.4, 1.18], [0.001, 1.12]], 44), aplat(couleur, { side: T.DoubleSide }), 0.055));
  for (const [a, y, r] of [[0.4, 0.55, 1.57], [2.2, 0.8, 1.38], [4, 0.42, 1.62]]) {
    g.add(ligne([0, 0.18, 0.36].map((d) => [r * Math.cos(a + d), y + d * 0.2, r * Math.sin(a + d)] as const), 0.022, 0xb8a27a));
  }
  g.scale.setScalar(k);
  return groupe(g);
};
export const boulette = () => {
  const g = groupe(forme(boule(0.62, 1, 0.9, 1), 0x8a4a24, 0.045));
  for (let i = 0; i < 9; i++) g.add(poser(forme(boule(0.075, 1.4, 0.6, 1), i % 2 ? 0x9fb06a : 0xc98a52, 0), 0.5 * Math.cos(i * 2.4) * Math.sqrt(i / 9), 0.56 - (i / 9) * 0.22, 0.5 * Math.sin(i * 2.4) * Math.sqrt(i / 9)));
  return g;
};
export const frite = (l = 1.5) => forme(new T.BoxGeometry(l, 0.24, 0.24), 0xf0c04a, 0.035);
export const lamelle = () => {
  const g = groupe(tube([[-0.8, 0, 0.1], [-0.2, 0.12, -0.1], [0.4, 0.02, 0.08], [0.85, 0.08, -0.05]], 0.2, 0x6b3018, 0.04, 16));
  g.scale.z = 1.7;
  for (const x of [-0.45, 0, 0.45]) g.add(ligne([[x - 0.08, 0.26, -0.12], [x + 0.08, 0.27, 0.12]], 0.035, 0x2f1408));
  return groupe(g);
};
export const effiloche = () => groupe(...Array.from({ length: 13 }, (_, i) => poser(tube([[-0.5, 0, 0], [0, 0.08, 0.1], [0.5, 0, -0.05]], 0.085, i % 3 ? 0x7d4526 : 0x9c6238, 0.026, 8), 0.42 * Math.cos(i * 2.4) * Math.sqrt(i / 13), 0.06 + (1 - i / 13) * 0.3, 0.42 * Math.sin(i * 2.4) * Math.sqrt(i / 13), 0, i * 1.1, hasard(-0.2, 0.2))));
/** L'omelette roulée dans sa galette. */
export const rouleGalette = () => {
  const g = groupe(poser(forme(cylindre(0.72, 0.72, 4.2, 32), 0xdcae66), 0, 0, 0, 0, 0, Math.PI / 2));
  for (let i = 0; i < 16; i++) g.add(poser(forme(boule(0.13 + (i % 3) * 0.05, 1.3, 0.14, 0.8), i % 2 ? 0xa8682c : 0xc48a48, 0), -1.8 + i * 0.24, 0.71 * Math.cos(-0.7 + ((i * 0.9) % 1.6)), 0.71 * Math.sin(-0.7 + ((i * 0.9) % 1.6)), -0.7 + ((i * 0.9) % 1.6)));
  const bout = groupe(forme(cylindre(0.64, 0.64, 0.05, 30), 0xf5d25a, 0), poser(forme(cylindre(0.36, 0.36, 0.06, 26), 0xdcae66, 0.02), 0, 0.01, 0), poser(forme(cylindre(0.29, 0.29, 0.07, 26), 0xf7dc74, 0), 0, 0.01, 0));
  for (const [x, z, c] of [[0.48, 0.05, 0xc7251d], [-0.3, 0.38, 0x7fae4a], [-0.35, -0.35, 0xc7251d], [0.1, -0.5, 0x7fae4a], [0.05, 0.05, 0xb0508a]] as const) bout.add(poser(forme(boule(0.1, 1.2, 0.5, 0.9), c, 0), x, 0.05, z));
  g.add(poser(bout, 2.12, 0, 0, 0, 0, -Math.PI / 2));
  return g;
};
/** Le demi-pain creusé, avec son curry jusqu'au bord et la mie reposée à côté. */
export const painCreuse = () => {
  const croute = 0xc98a3c;
  const g = groupe(poser(forme(new T.BoxGeometry(3.6, 2, 3), croute, 0.06), 0, 1, 0), poser(forme(new T.BoxGeometry(3.3, 0.06, 2.7), 0xfbefd2, 0.02), 0, 2.02, 0), poser(forme(tour([[1.18, 0], [1.05, 0.22], [0.6, 0.42], [0.001, 0.48]], 36), aplat(0xb5651f, { side: T.DoubleSide }), 0.04), 0, 2.04, 0));
  g.add(poser(forme(new T.BoxGeometry(1.5, 0.6, 1.3), 0xfbefd2, 0.04), 1.9, 2.5, -1, 0.25, 0.5, -0.35));
  return g;
};
/** La papillote de feuille de bananier, nouée et entrouverte. */
export const papillote = () => {
  const vert = 0x4f7f3a;
  const g = groupe(forme(new T.BoxGeometry(5, 0.35, 2.9), vert, 0.055));
  for (const s of [-1, 1]) g.add(poser(forme(new T.BoxGeometry(4.9, 0.1, 1.3), s > 0 ? 0x5d9145 : vert, 0.045), 0, 0.42, s * 1.55, s * -0.62));
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) g.add(poser(ligne([[0, 0, -0.55], [0, 0.01, 0.55]], 0.018, 0x86b062), -2.1 + i * 0.52, 0.48, s * 1.55, s * -0.62));
  return groupe(poser(g, 0, 0.18, 0));
};
/** La crème d'œufs dorée au four, avec ses feuilles de laurier. */
export const croute = () => {
  const g = groupe(forme(new T.BoxGeometry(7, 0.5, 4.6), 0xe9b84a, 0.05));
  for (let i = 0; i < 26; i++) g.add(poser(forme(boule(0.22 + (i % 4) * 0.09, 1.4, 0.06, 0.9), i % 2 ? 0xc98428 : 0xd99a38, 0), hasard(-3.1, 3.1), 0.25, hasard(-1.9, 1.9), 0, i, 0));
  return g;
};
export const platAuFour = () => {
  const [L, l] = [8.2, 5.8];
  const fond = poser(forme(new T.BoxGeometry(L, 0.3, l), 0xf3f7f3, 0.06), 0, 0.15, 0);
  const cotes = [[0, l / 2, L, 0.3], [0, -l / 2, L, 0.3], [L / 2, 0, 0.3, l], [-L / 2, 0, 0.3, l]].map(([x, z, a, b]) => poser(forme(new T.BoxGeometry(a + 0.3, 1.3, b), 0x2f6f9a, 0.06), x, 0.75, z));
  return groupe(fond, ...cotes, ...[-1, 1].map((s) => poser(forme(new T.TorusGeometry(0.6, 0.14, 8, 20, Math.PI), 0x2f6f9a, 0.05), (s * L) / 2 + s * 0.1, 1.2, 0, Math.PI / 2, 0, s * -Math.PI / 2)));
};
export const poele = () =>
  groupe(
    forme(tour([[0, 0], [3.7, 0], [4.35, 1.25]], 60), 0x33363a, 0.07),
    forme(tour([[4.32, 1.27], [3.7, 0.5], [0, 0.5]], 60), aplat(0x4a4e54, { side: T.DoubleSide }), 0),
    poser(anneau(4.35, 0.1, 0x5c6168, 0.04), 0, 1.26, 0),
    poser(forme(new T.CapsuleGeometry(0.34, 3.4, 6, 14), 0x8a4a24, 0.05), -5.15, 1.45, -3.15, 0, -0.55, Math.PI / 2 - 0.08),
  );
export const oeufMiroir = () => groupe(forme(tour([[0.95, 0], [0.8, 0.1], [0.001, 0.14]], 30).scale(1.12, 1, 0.92), aplat(0xfffdf6, { side: T.DoubleSide }), 0.03), poser(forme(boule(0.4, 1, 0.55, 1), 0xf0a326, 0.03), 0.05, 0.14, 0));
/** Les oignons frits du sommet du koshari. */
export const oignonsFrits = () => groupe(...Array.from({ length: 26 }, (_, i) => poser(anneau(0.3 + (i % 4) * 0.08, 0.05, i % 3 ? 0x8a4a1c : 0xb5702c, 0.02), 0.95 * Math.cos(i * 2.4) * Math.sqrt(i / 26), 0.1 + 0.55 * (1 - i / 26), 0.95 * Math.sin(i * 2.4) * Math.sqrt(i / 26), hasard(-0.7, 0.7), i, hasard(-0.7, 0.7))));
export { feve, macaroni, miche };
