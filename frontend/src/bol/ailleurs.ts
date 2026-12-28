import type * as T from "three";
import { auSol, couche, type Decor, echange, objet, Q, semis, sur, taille } from "./composer";
import { forme, groupe, hasard, poser, V, boule } from "./materiaux";
import * as m from "./monde";
import * as o from "./objets";

/** Les plats ajoutés après les six premiers, pays par pays. Mêmes règles que dans plats.ts. */
const COUSCOUS = [0xe9b95a, 0xdca544, 0xf2cb78];
const JOLLOF = [0xd9601f, 0xe8782e, 0xc24a17, 0xf0954a];
const BASMATI = { rayon: 0.036 };
type Place = [number, number, number];
// Où poser ce qui accompagne le bol, sans le toucher
const A: Place = [-6.2, 0, 3];
const B: Place = [2.4, 0, 6.5];
const C: Place = [-2.2, 0, 6.6];
const D: Place = [-5, 0, 5.6];
const VUE = { centre: V(-0.75, 0.6, 1.25), taille: 6.5 };
const VUE_LARGE = { centre: V(-0.75, 0.6, 1.5), taille: 6.9 };
/** Pose au sol un objet modélisé autour de son centre. */
const leve = (quoi: T.Object3D, h: number) => groupe(poser(quoi, 0, h, 0));

const cuisse = (k = 1.2) => taille(o.poulet(), k);
const poulet = (x: number, z: number, ry: number, k = 1.2, haut = 0.62, bombe = 0.55) => sur(x, z, haut, cuisse(k), ry, 0, 0, bombe);
const cubes = (places: readonly (readonly [number, number])[], bombe: number, couleur?: number) => places.map(([x, z], i) => sur(x, z, 0.04, o.viande(couleur), i * 0.8, 0.1, 0.1, bombe));
const oignons = (places: readonly (readonly [number, number])[], bombe = 0.55) => places.map(([x, z], i) => sur(x, z, 0.1, o.rondelle(i % 2 ? 0xe8b354 : 0xf6d68b, 0.36 + (i % 3) * 0.07), 0, hasard(-0.35, 0.35), 0, bombe));
const herbes = (couleur: number, n: number, bombe: number, r = 3.3) =>
  Array.from({ length: n }, (_, i) => {
    const q = r * Math.sqrt((i + 0.5) / n);
    return sur(q * Math.cos(i * 2.4), q * Math.sin(i * 2.4), 0.05, taille(m.feuille(couleur), 0.42), i, hasard(-0.4, 0.4), hasard(-0.3, 0.3), bombe);
  });
const beurreIci = () => leve(taille(o.beurre(), 0.72), 0.28);
const paprikaEtHuile = () => groupe(o.huile(), poser(taille(o.poudre(0xc7371d), 0.62), 1.75, 0, 0.5));
const palme = (place: Place) => echange("huile_palme", place, o.huileDePalme(), paprikaEtHuile());
const petitTas = (couleur: number) => taille(o.poudre(couleur), 0.66);
const BERBERE = 0xa8301a;
const berbere = (place: Place) => echange("berbere", place, o.poudre(BERBERE), groupe(petitTas(0xc7371d), poser(petitTas(0xb3201a), 1.5, 0, 0.6), poser(taille(m.fenugrec(), 0.66), 0.2, 0, 1.6)), 0.85);
const kibbeh = (place: Place) => echange("niter_kibbeh", place, m.niterKibbeh(), beurreIci(), 0.6);
const injera = (place: Place) => echange("injera", place, leve(taille(m.rouleauInjera(), 0.85), 0.36), leve(taille(m.lavas(), 0.95), 0.06), 0.5);
const smen = (place: Place) => echange("smen", place, m.smen(), beurreIci(), 0.6);
const grains = (id: string, pays: T.Object3D, ici: T.Object3D, ancre: Place) => ({ id, pays, ici, place: V(0, 0, 0), ancre: V(...ancre) });
const attiekeEtCouscous = (ancre: Place, bombe = 0.55) =>
  grains("attieke", o.grains([0xf6ecce, 0xeadcb0, 0xfdf6e2], 1500, 0.01, { rayon: 0.075, relief: 0.08, bombe }), o.grains(COUSCOUS, 1900, 0.005, { rayon: 0.06, relief: 0.07, bombe }), ancre);
const rizACote = (place: Place) => auSol("riz_long", place, o.riz(0.2));

export const AILLEURS: Record<string, () => Decor> = {
  /* -------------------------------- Sénégal -------------------------------- */
  yapp: () => ({
    fixe: [o.bol(), o.contenu(0xa8642c)],
    objets: [
      objet("riz_brise", [-0.4, 1.35, 3], 0, o.grains([0xc98238, 0xb87028, 0xdc9c54, 0xe8b678], 1900, 0.1)),
      objet("agneau", [-0.3, 2.2, 0.1], 1.9, ...cubes([[-0.9, -0.5], [0.4, -0.2], [-0.3, 0.8], [0.9, 0.9], [0, -1.4]], 0.55, 0x7a3a1c)),
      objet("carotte", [-2, 1.8, 1.7], 1.5, sur(-1.9, 1.7, 0.26, o.carotte(), 0.35, 0, Q), sur(2.3, -1.2, 0.26, o.carotte(0.9), 1.2, 0, Q)),
      objet("oignon", [2.2, 1.5, 1.4], 1.4, ...oignons([[2.2, 1.4], [1.7, 2.2], [2.8, 0.4], [-2.4, -1.3], [-1.7, -2]])),
      objet("kaani", [-2.9, 1.9, 0.1], 1.4, sur(-2.9, 0.1, 0.42, o.kaani(), 0.4, 0.25)),
      objet("laurier", [1.2, 1.6, -2.5], 1.2, sur(1.2, -2.5, 0.14, taille(o.laurier(), 0.7), 0.6)),
      auSol("moutarde", A, o.moutarde(), 0.8),
      auSol("poivre", B, m.poivre()),
    ],
    echanges: [],
    ...VUE,
  }),
  domoda: () => ({
    fixe: [o.bol(), o.contenu(0xb85a22, 0.2)],
    objets: [
      objet("boeuf", [-0.2, 1.8, 0], 1.7, ...cubes([[-0.7, -0.6], [0.5, 0.2], [-0.5, 0.9], [1.3, -1]], 0.2)),
      objet("carotte", [-2.1, 1.4, 1.2], 1.4, sur(-2, 1.3, 0.12, o.carotte(), 0.5, 0, Q, 0.2), sur(0.4, -2.3, 0.12, o.carotte(0.85), 1.6, 0, Q, 0.2)),
      objet("patate_douce", [1.9, 1.6, 1.5], 1.4, sur(1.8, 1.5, 0.16, o.patateDouce(), 0.6, 0, Q, 0.2), sur(-1.9, -1.4, 0.14, o.patateDouce(0.9), 1.2, 0, Q, 0.2)),
      objet("kaani", [2.8, 1.8, -0.3], 1.4, sur(2.8, -0.3, 0.3, o.kaani(), 0.4, 0.25, 0, 0.2)),
      auSol("farine", A, o.poudre(0xfaf4e6)),
      auSol("riz_brise", B, o.riz(0.08)),
      auSol("citron", C, leve(couche(o.citron(), 0.45, 0.4, 0), 0.5), 0.6),
    ],
    echanges: [],
    ...VUE_LARGE,
  }),
  kaldu: () => ({
    fixe: [o.bol(), o.contenu(0xe2c67a, 0.05)],
    objets: [
      objet("thiof", [-0.9, 1.7, 0.2], 2.4, sur(-0.1, 0.1, 0.12, o.poisson(o.CRU), 0.3, 0, 0, 0.05)),
      objet("gombo", [1.6, 1.3, 2.1], 1.2, ...semis([[1.6, 2.1, 0.4], [2.5, 1.3, 1], [-1.8, 2, 2]], () => o.gombo(), 0.06, { rz: Q, bombe: 0.05 })),
      objet("oignon", [-2.4, 1.2, 1.2], 1.2, ...oignons([[-2.6, 0.9], [-2.2, -1.6], [0.6, -2.4], [2.6, -1], [0.3, 2.6]], 0.05)),
      objet("citron", [1.4, 1.5, -2], 1.3, sur(1.4, -2, 0.36, o.citron(), 0, 0.35, 0, 0.05), sur(-0.8, -2.5, 0.34, o.citron(), 0.8, 0.4, 0, 0.05)),
      objet("kaani", [3, 1.6, 0.3], 1.3, sur(3, 0.3, 0.2, o.kaani(), 0.4, 0.3, 0, 0.05)),
      auSol("riz_brise", B, o.riz(0.08)),
    ],
    echanges: [echange("oseille_guinee", A, leve(couche(m.oseilleDeGuinee(), -Q + 0.15, 0.3, 0), 0.2), leve(couche(m.oseille(), -Q + 0.15, 0.3, 0), 0.2), 0.5)],
    ...VUE,
  }),
  ngalakh: () => {
    const gris = o.grains([0xb99a5e, 0xa8894c, 0xcdb27a], 620, 0.015, { bombe: 0.2, r: 3.3, rayon: 0.08, relief: 0.08 });
    const clairs = o.grains(COUSCOUS, 700, 0.01, { bombe: 0.2, r: 3.3, rayon: 0.07, relief: 0.08 });
    return {
      fixe: [o.bol(), o.contenu(0xc99a62, 0.2)],
      objets: [
        objet("raisins_secs", [0.9, 1.4, 0.8], 1.6, ...semis([[-1, 0.7], [0.8, 0.9], [0.9, -1], [-0.8, -1.2], [2.1, 0.2], [-2.1, -0.3], [0, 2.3]], () => o.raisin(), 0.12, { bombe: 0.2 })),
        auSol("pate_arachide", D, o.pateArachide(), 0.8),
        auSol("fleur_oranger", C, m.fleurOranger(), 0.95),
        auSol("sucre", [4.8, 0, 5], o.poudre(0xffffff)),
      ],
      echanges: [grains("semoule_mil", gris, clairs, [-1.6, 1.35, 1.7]), echange("bouye", [1.4, 0, 6.8], o.poudre(0xf3e3c3), leve(taille(o.tamarin(), 0.95), 0.25), 0.7)],
      centre: V(-0.4, 0.6, 1.7),
      taille: 7,
    };
  },

  /* --------------------------------- Maroc --------------------------------- */
  tajine: () => ({
    fixe: [m.platTajine(), o.contenu(0xcf8a24, 0.35, 3.9), poser(taille(m.couvercleTajine(), 0.92), 6, 0, -3.4)],
    objets: [
      objet("poulet", [-0.6, 2.6, 0.2], 2.2, poulet(-0.9, -0.5, 0.5, 1.15, 0.6, 0.35), poulet(0.9, 0.9, -2.5, 1.05, 0.55, 0.35)),
      objet("olives", [-1.7, 1.6, 2], 1.4, ...semis([[-1.7, 2], [-2.4, 1.2], [0.1, 2.7], [2.5, -0.5], [1.7, -1.9], [-0.5, -2.6], [-2.6, -0.8], [2.4, 1.9]], () => o.olive(), 0.18, { bombe: 0.35 })),
      objet("oignon", [2.7, 1.3, 0.8], 1.3, ...oignons([[2.8, 0.7], [0.6, -2.2], [-2.9, 0.3], [-1.2, 2.9]], 0.35)),
      objet("coriandre", [0.3, 1.9, -1.4], 1.2, ...herbes(0x4e9a3c, 14, 0.35)),
      auSol("safran", C, m.safran(), 0.8),
    ],
    echanges: [echange("citron_confit", A, m.citronConfit(), leve(groupe(couche(o.citron(), 0.45, 0.4, 0), poser(couche(o.citron(), 0.3, 0.2, 0), 1.1, 0, -0.6)), 0.5), 0.7), smen(B)],
    centre: V(0.4, 1, 0.9),
    taille: 7.2,
  }),
  couscous: () => ({
    fixe: [o.bol("maroc"), o.contenu(0xe3ae4c, 1)],
    objets: [
      objet("couscous", [-1.9, 1.55, 2.6], 0, o.grains(COUSCOUS, 2300, 0.005, { bombe: 1, rayon: 0.055, relief: 0.06 })),
      objet("agneau", [0, 2.7, 0], 1.7, ...cubes([[-0.45, -0.3], [0.5, 0.1], [-0.1, 0.65]], 1, 0x8a4a24)),
      objet("carotte", [-1.5, 2.1, 1.3], 1.5, sur(-1.35, 1.45, 0.2, o.carotte(), 0.75, 0, Q - 0.25, 1), sur(1.2, -1.75, 0.2, o.carotte(0.9), 0.9, 0, Q + 0.2, 1)),
      objet("courgette", [1.6, 2, 1.6], 1.5, sur(1.5, 1.5, 0.22, taille(o.courgette(), 0.75), -0.75, 0, -0.25, 1)),
      objet("potiron", [-2.1, 2.1, -0.7], 1.5, sur(-2.1, -0.5, 0.5, m.potironTranche(), 1.3, -0.3, 0, 1), sur(0.1, 2.5, 0.42, taille(m.potironTranche(), 0.9), 0, -0.4, 0, 1)),
      objet("chou", [2, 2.2, -0.6], 1.6, sur(2.1, -0.4, 0.55, taille(o.chou(), 0.75), -1.2, 0.75, 0, 1)),
      objet("navet", [-0.8, 2.1, -2], 1.4, sur(-0.9, -2, 0.35, m.navetQuartier(), 0.4, -0.7, 0, 1), sur(-1.9, -1.6, 0.3, taille(m.navetQuartier(), 0.85), 1, -0.6, 0, 1)),
      objet("pois_chiches", [0.7, 2, 2.3], 1.3, ...semis([[0.9, 2.2], [1.1, 2.6], [-0.7, 2.1], [2.6, 0.9], [-2.7, 0.7], [2.5, -1.4], [0.3, -2.4], [-0.3, 3]], () => forme(boule(0.15), 0xe6bd72, 0.028), 0.1, { bombe: 1 })),
    ],
    echanges: [smen(A), echange("ras_el_hanout", B, o.poudre(0x9a5a24), groupe(petitTas(0xa8823e), poser(petitTas(0xd9b26a), 1.6, 0, 0.5)), 0.8)],
    ...VUE,
  }),
  harira: () => ({
    fixe: [o.bol("maroc"), o.contenu(0xc4562a, 0.05)],
    objets: [
      objet("pois_chiches", [-1.4, 1.2, 1.5], 1.2, ...semis([[-1.4, 1.5], [0.6, 1.9], [1.8, 0.6], [-0.4, -0.7], [-2.5, 0], [1.2, -1.7], [-1.4, -2], [2.6, -0.9], [0.2, 0.7]], () => forme(boule(0.2), 0xe6bd72, 0.03), 0.04, { bombe: 0.05 })),
      objet("lentilles", [0.9, 1.15, 0.6], 0, o.grains([0x7d7a3c, 0x92893f, 0x5f6230], 170, 0.002, { bombe: 0.05, rayon: 0.085, relief: 0.05, r: 3.5 })),
      objet("agneau", [0.5, 1.4, -1], 1.3, ...cubes([[0.6, -0.9], [-0.9, 0.5], [1.9, 1.7]], 0.05, 0x8a4a24).map((x) => (x.scale.setScalar(0.7), x))),
      objet("vermicelles", [2.4, 1.15, 0.2], 0.9, ...semis([[2.3, 0.3], [-0.7, 2.6], [-2.2, -1.3], [0.2, -2.7], [1.4, 2.5]], () => taille(m.laniere(0xf0cf82, 1.6), 0.7), 0.08, { bombe: 0.05 })),
      objet("coriandre", [-0.6, 1.2, -1.8], 1.1, ...herbes(0x4e9a3c, 16, 0.05)),
      auSol("citron", B, leve(groupe(couche(o.citron(), 0.45, 0.4, 0), poser(couche(o.citron(), 0.3, 0.2, 0), 1.1, 0, -0.6)), 0.5), 0.6),
      auSol("celeri", C, leve(couche(m.celeri(), -Q + 0.12, 0.5, 0), 0.2), 0.4),
    ],
    echanges: [smen(A)],
    ...VUE,
  }),
  the: () => {
    const verre = poser(m.verreAThe(), 0.9, 0, 1.4);
    const feuilles = [0, 1, 2, 3].map((i) => poser(m.feuille(0x3f8a3f, 1.2), 0.9 + 0.5 * Math.cos(i * 1.6), 3.3 + i * 0.12, 1.4 + 0.5 * Math.sin(i * 1.6), 0.5, i * 1.6, 0.6));
    return {
      fixe: [poser(taille(m.theiere(), 1.3), -1.7, 0, -1.7, 0, 3.5, 0), verre],
      objets: [objet("menthe", [0.9, 3.7, 1.4], 1.1, ...feuilles), auSol("the_vert", [-3, 0, 3], m.theVert()), auSol("sucre", [3.9, 0, 2.4], o.poudre(0xffffff))],
      echanges: [],
      centre: V(-0.4, 1.6, 0.4),
      taille: 5,
    };
  },

  /* ----------------------------- Côte d'Ivoire ----------------------------- */
  attieke: () => ({
    fixe: [o.bol("ivoire"), o.contenu(0xeed9a2)],
    objets: [
      objet("thon", [-0.9, 2.1, -0.2], 2.2, sur(-0.9, -0.6, 0.12, taille(m.darneFrite(), 1.25), 0.4), sur(0.8, 0.4, 0.3, taille(m.darneFrite(), 1.15), -0.5, 0.1)),
      objet("tomate", [1.9, 1.7, 1.9], 1.4, ...semis([[1.9, 1.9], [2.7, 1], [1, 2.6]], () => m.tomateRondelle(), 0.14)),
      objet("concombre", [-2.4, 1.7, 1.6], 1.4, ...semis([[-2.4, 1.5], [-1.6, 2.3], [-2.9, 0.5]], () => m.concombreRondelle(), 0.14)),
      objet("oignon", [2.1, 1.7, -1.5], 1.4, ...oignons([[2.1, -1.5], [2.9, -0.5], [0.9, -2.5], [-0.2, 2.7]])),
      objet("kaani", [-1.9, 2, -2.1], 1.4, sur(-1.9, -2.1, 0.42, o.kaani(), 0.4, 0.25)),
      auSol("huile", A, o.huile()),
      auSol("citron", B, leve(couche(o.citron(), 0.45, 0.4, 0), 0.5), 0.6),
    ],
    echanges: [attiekeEtCouscous([0, 1.35, 3.2])],
    ...VUE,
  }),
  alloco: () => ({
    fixe: [o.bol("ivoire"), o.contenu(0xf3ead6, 0.1)],
    objets: [
      objet("plantain", [-0.6, 1.9, 0.7], 1.7, ...Array.from({ length: 23 }, (_, i) => {
        const r = i < 12 ? 2.5 : i < 19 ? 1.35 : 0.5;
        const a = i * (i < 12 ? 0.5236 : 0.9);
        return sur(r * Math.cos(a) - 0.3, r * Math.sin(a), i < 12 ? 0.16 : 0.44, m.plantainFrit(), i * 1.3, hasard(-0.22, 0.22), hasard(-0.18, 0.18), 0.1);
      })),
      objet("oeuf", [1.3, 2.2, -0.5], 1.6, sur(1.1, -0.4, 0.85, m.demiOeuf(), 0.4, 0.2, 0, 0.1), sur(0.2, -1.2, 0.85, m.demiOeuf(), 1.6, 0.2, 0, 0.1)),
      auSol("tomate", A, o.coupelle(poser(m.ragout(0xc93a1c, 1.08, 0.3), 0, 0.5, 0), poser(taille(m.tomateRondelle(), 0.6), 0.3, 0.8, 0.1, 0.2), poser(taille(o.rondelle(0xf6d68b, 0.36), 0.8), -0.35, 0.8, 0.2, 0.2))),
      auSol("huile", B, o.huile()),
      auSol("kaani", C, leve(o.kaani(), 0.45), 0.7),
    ],
    echanges: [],
    ...VUE,
  }),
  kedjenou: () => ({
    fixe: [o.bol("ivoire"), o.contenu(0xb5502a, 0.2)],
    objets: [
      objet("poulet", [-0.5, 2.1, 0.1], 2, poulet(-1, -0.7, 0.4, 1.15, 0.42, 0.2), poulet(1, 0.9, -2.7, 1.1, 0.4, 0.2)),
      objet("aubergine", [-1.9, 1.8, 1.9], 1.5, sur(-1.7, 1.9, 0.3, taille(o.aubergine(), 0.72), 1.9, -Q + 0.35, 0, 0.2), sur(2.2, -1.5, 0.3, taille(o.aubergine(), 0.65), 0.2, -Q + 0.35, 0, 0.2)),
      objet("tomate", [2.6, 1.4, 0.4], 1.3, ...semis([[2.7, 0.3], [0.4, -2.4], [0.1, 2.8]], () => m.tomateRondelle(), 0.1, { bombe: 0.2 })),
      objet("oignon", [-2.8, 1.3, -0.4], 1.3, ...oignons([[-2.8, -0.4], [-1.6, -2.3], [2, 2.2]], 0.2)),
      objet("kaani", [1.2, 1.8, -2.2], 1.4, sur(1.5, -2.5, 0.3, o.kaani(), 0.4, 0.25, 0, 0.2)),
      auSol("gingembre", C, leve(o.gingembre(), 0.32), 0.4),
    ],
    echanges: [echange("attieke", A, taille(m.attieke(), 1.15), taille(m.couscous(), 1.15), 1)],
    ...VUE,
  }),

  /* -------------------------------- Cameroun -------------------------------- */
  ndole: () => {
    const melange = (couleurs: [number, number]) => groupe(...Array.from({ length: 34 }, (_, i) => {
      const r = 3.4 * Math.sqrt((i + 0.5) / 34);
      return sur(r * Math.cos(i * 2.4), r * Math.sin(i * 2.4), 0.05, m.feuille(couleurs[i % 2], 1.2), i * 1.7, hasard(-0.25, 0.25), 0, 0.3);
    }));
    return {
      fixe: [o.bol("cameroun"), o.contenu(0x6f7a3c, 0.3)],
      objets: [
        objet("crevettes", [-0.9, 1.8, 0.2], 1.7, ...semis([[-1, -0.3, 0.3], [0.6, -0.8, 1.6], [0.4, 0.9, 3], [-1.1, 1.4, 4.4]], () => m.crevette(0xf09a78, 0.9), 0.28, { bombe: 0.3 })),
        objet("boeuf", [1.9, 1.6, 0.5], 1.5, ...cubes([[2, 0.4], [-2.4, -0.7], [1, -2.1]], 0.3).map((x) => (x.scale.setScalar(0.85), x))),
        objet("oignon", [2, 1.5, 2], 1.3, ...oignons([[1.9, 2], [-0.5, 2.8], [-1.2, -2.3]], 0.3)),
        auSol("plantain", B, leve(m.plantain(), 0.36), 0.6),
        auSol("arachides", C, o.coupelle(poser(taille(m.arachides(), 0.72), 0, 0.55, 0))),
      ],
      echanges: [grains("ndole", melange([0x24502c, 0x33603a]), melange([0x2f7a3a, 0x4a9a4c]), [-2.3, 1.5, 1.6])],
      ...VUE_LARGE,
    };
  },
  poulet_dg: () => ({
    fixe: [o.bol("cameroun"), o.contenu(0xc8742c, 0.25)],
    objets: [
      objet("poulet", [-0.4, 2.2, 0.1], 2, poulet(-0.8, -0.8, 0.5, 1.15, 0.45, 0.25), poulet(0.9, 0.9, -2.6, 1.1, 0.42, 0.25)),
      objet("plantain", [-2.2, 1.6, 1.6], 1.5, ...semis([[-2.3, 1.5], [-1.4, 2.2], [2.6, -0.9], [1.9, -1.9], [0.4, -2.5], [-2.9, 0.4], [0.4, 2.8]], () => m.plantainFrit(), 0.14, { bombe: 0.25 })),
      objet("haricots_verts", [2.3, 1.5, 1.6], 1.4, ...semis([[2.2, 1.7, 0.4], [2.7, 0.8, 1.1], [1.5, 2.3, 0.1], [-2, -1.6, 0.8], [-2.6, -0.8, 1.5]], () => m.haricotVert(), 0.14, { bombe: 0.25 })),
      objet("poivron", [0, 1.6, -1.7], 1.4, ...semis([[0.2, -1.6, 0.5], [-1.1, -2.6, 1.2], [2.6, 0.1, 2], [-0.6, 1.9, 0.3]], (i) => m.laniere(i % 2 ? 0xe04a28 : 0xc7251d, 1.3), 0.2, { bombe: 0.25 })),
      objet("carotte", [-1.6, 1.6, 0.6], 1.4, ...semis([[-1.7, 0.6], [1.5, -0.6], [1.6, 1.9], [-0.2, -2], [-1.9, -2.2]], () => m.rondelle(0xe07a1f, 0xf5a04a, 0.32, 0.16), 0.16, { bombe: 0.25 })),
      auSol("tomate", A, leve(o.tomate(), 0.65), 0.9),
      auSol("gingembre", B, leve(o.gingembre(), 0.32), 0.4),
    ],
    echanges: [],
    ...VUE,
  }),
  koki: () => ({
    fixe: [o.bol("cameroun"), o.contenu(0xeee6d2, 0.05)],
    objets: [
      objet("niebe", [-0.7, 2.6, 0.6], 1.6, sur(-0.4, 0.5, 0.05, taille(m.koki(), 1.15), 0.35, 0, 0, 0.05), sur(0.5, -1.7, 0.05, taille(m.koki(), 0.95), -0.2, 0, 0, 0.05)),
      objet("kaani", [2.7, 1.7, 1], 1.4, sur(2.7, 1.1, 0.3, o.kaani(), 0.4, 0.25, 0, 0.05)),
      auSol("plantain", B, leve(m.plantain(), 0.36), 0.6),
    ],
    echanges: [palme(A)],
    ...VUE,
  }),

  /* -------------------------------- Nigeria -------------------------------- */
  jollof: () => ({
    fixe: [o.bol("nigeria"), o.contenu(0xc4521c)],
    objets: [
      objet("riz_long", [-0.6, 1.35, 3], 0, o.grains(JOLLOF, 2300, 0.2, BASMATI)),
      objet("poulet", [-0.8, 2.6, 0], 2.4, poulet(-0.6, -0.1, 0.45, 1.3, 0.68)),
      objet("tomate", [2, 1.7, 1.5], 1.4, ...semis([[2, 1.5], [2.7, 0.4], [1.1, 2.4]], () => m.tomateRondelle(), 0.14)),
      objet("poivron", [1.5, 1.8, -1.8], 1.4, ...semis([[1.5, -1.8, 0.4], [2.5, -1, 1.2], [0.3, -2.6, 0.1]], (i) => m.laniere(i % 2 ? 0xe04a28 : 0xc7251d, 1.4), 0.16)),
      objet("oignon", [-2.4, 1.7, 1.4], 1.4, ...oignons([[-2.4, 1.4], [-1.5, 2.3], [-2.8, -0.9]])),
      objet("kaani", [-1.6, 2, -2.3], 1.4, sur(-1.7, -2.3, 0.42, o.kaani(), 0.4, 0.25)),
      auSol("curry", A, o.poudre(0xd9a02a)),
      auSol("concentre_tomate", B, leve(o.concentre(), 0.86), 1),
    ],
    echanges: [],
    ...VUE,
  }),
  egusi: () => {
    const pate = (couleurs: [number, number]) => groupe(...Array.from({ length: 26 }, (_, i) => {
      const r = 3.3 * Math.sqrt((i + 0.5) / 26);
      return sur(r * Math.cos(i * 2.4 + 0.6), r * Math.sin(i * 2.4 + 0.6), 0.06, forme(boule(0.34, 1.2, 0.6, 1), couleurs[i % 2], 0.03), i, 0, 0, 0.2);
    }));
    return {
      fixe: [o.bol("nigeria"), o.contenu(0xd08a24, 0.2)],
      objets: [
        objet("boeuf", [-0.3, 1.8, 0.2], 1.7, ...cubes([[-0.8, -0.5], [0.6, 0.4], [-1.9, 1.3], [1.9, -1.2]], 0.2)),
        objet("epinards", [1.7, 1.5, 1.8], 1.3, ...semis([[1.8, 1.7], [-0.3, 2.3], [-2.6, -0.4], [0.4, -1.9], [2.8, 0.3], [-1.3, -2.2], [0.9, -0.7], [-0.6, 1.1]], (i) => m.feuille(i % 2 ? 0x2f7a3a : 0x3f9148, 1.3), 0.26, { bombe: 0.2 })),
        objet("kaani", [2.2, 1.8, -0.2], 1.4, sur(3, -0.6, 0.3, o.kaani(), 0.4, 0.25, 0, 0.2)),
      ],
      echanges: [
        grains("egusi", pate([0xf3dc9a, 0xe9c97c]), pate([0xc9cf86, 0xb4bf6e]), [-2.4, 1.5, 1.9]),
        palme([2.9, 0, 6.6]),
        echange("netetou", C, o.netetou(), o.miso()),
        echange("igname", A, leve(taille(m.igname(), 0.85), 0.4), leve(taille(o.pommeDeTerre(), 0.95), 0.55), 0.8),
      ],
      centre: V(-0.75, 0.6, 1.6),
      taille: 7,
    };
  },
  suya: () => ({
    fixe: [m.planche()],
    objets: [
      objet("boeuf", [-1.4, 1, 0.1], 1.4, ...[-1.5, -0.35, 0.8].map((z, i) => poser(m.brochette(), -0.5 + i * 0.15, 0.46, z, 0, 0.08 - i * 0.05, 0))),
      objet("oignon", [3.2, 0.5, 0.8], 1, ...[[3, 0.4], [3.5, 1.2], [2.8, 1.7]].map(([x, z], i) => poser(o.rondelle(0xb0508a, 0.42 + i * 0.04), x, 0.36, z, hasard(-0.2, 0.2)))),
      objet("tomate", [2.9, 0.6, -1.3], 1, ...[[2.9, -1.5], [3.4, -0.7], [2.2, -2]].map(([x, z]) => poser(m.tomateRondelle(), x, 0.36, z, hasard(-0.1, 0.1)))),
      auSol("arachides", [-4.6, 0, 4.9], o.coupelle(poser(taille(m.arachides(), 0.72), 0, 0.55, 0))),
      auSol("piment_poudre", [-1.4, 0, 5.4], o.poudre(0xb3201a)),
      auSol("gingembre_poudre", [1.8, 0, 5.4], o.poudre(0xe0bf7a)),
    ],
    echanges: [],
    centre: V(-0.2, 0.2, 1.3),
    taille: 5.9,
  }),

  /* -------------------------------- Éthiopie -------------------------------- */
  doro: () => ({
    fixe: [m.plateauInjera()],
    objets: [
      objet("poulet", [-0.5, 2.5, 0.2], 2, poser(m.ragout(0x8c2a14, 2.9, 0.3), 0, 1.17, 0), poser(cuisse(1.1), -0.6, 1.85, -0.5, 0, 0.5, 0), poser(cuisse(1), 0.8, 1.8, 0.9, 0, -2.6, 0)),
      objet("oeuf", [1.5, 2, -0.8], 1.6, poser(m.oeufDur(), 1.6, 1.75, -0.9, Q, 0.4), poser(m.oeufDur(), -1.6, 1.75, 1.3, Q, 1.7)),
      objet("oignon", [-0.2, 1.6, 2.1], 1.2, ...[[-0.2, 2.1], [2.1, 0.5], [-2, -0.7], [0.4, -2.2]].map(([x, z], i) => poser(o.rondelle(0xc98a3c, 0.34 + (i % 2) * 0.06), x, 1.5, z, hasard(-0.2, 0.2)))),
      auSol("gingembre", [4.9, 0, 4.9], leve(o.gingembre(), 0.32), 0.4),
    ],
    echanges: [berbere(A), kibbeh([1.3, 0, 6.7]), injera([-2.6, 0, 6.5])],
    ...VUE_LARGE,
  }),
  misir: () => ({
    fixe: [m.plateauInjera()],
    objets: [
      objet("lentilles_corail", [-0.3, 1.9, 0.6], 1.4, groupe(poser(m.ragout(0xc4501e, 2.7, 0.5), 0, 1.17, 0), ...Array.from({ length: 80 }, (_, i) => {
        const r = 2.5 * Math.sqrt((i + 0.5) / 80);
        return poser(forme(boule(0.1, 1.2, 0.5, 1), i % 3 ? 0xe8763a : 0xf09a56, 0.014), r * Math.cos(i * 2.4), 1.23 + 0.5 * Math.min(1, (2.7 - r) / 1.15) ** 0.62, r * Math.sin(i * 2.4), hasard(0.4), hasard(3), 0);
      }))),
      objet("oignon", [1.2, 1.7, -1.1], 1.2, ...[[1.2, -1.1], [-1.3, -0.9], [0.2, 1.6]].map(([x, z]) => poser(o.rondelle(0xe8b354, 0.36), x, 1.68, z, hasard(-0.2, 0.2)))),
      auSol("ail", [4.9, 0, 4.9], leve(o.ail(), 0.4), 0.7),
    ],
    echanges: [berbere(A), kibbeh([1.3, 0, 6.7]), injera([-2.6, 0, 6.5])],
    ...VUE_LARGE,
  }),
  atkilt: () => ({
    fixe: [m.plateauInjera(), poser(m.ragout(0xe3c25a, 2.8, 0.4), 0, 1.17, 0)],
    objets: [
      objet("chou", [-1.2, 1.9, 0.9], 1.4, ...Array.from({ length: 20 }, (_, i) => {
        const r = 2.4 * Math.sqrt((i + 0.5) / 20);
        return poser(m.laniere(i % 2 ? 0xcfe08e : 0xe3ecb0, 1.5), r * Math.cos(i * 2.4), 1.62 + 0.25 * (1 - r / 2.4), r * Math.sin(i * 2.4), 0, i * 1.4, 0);
      })),
      objet("carotte", [1.4, 2, 1], 1.4, ...[[1.4, 1, 0.3], [-0.8, -1.2, 1.2], [0.2, 1.9, 2.2], [-1.9, 0.2, 0.7], [1.6, -1.1, 1.8]].map(([x, z, r]) => poser(taille(o.carotte(), 0.62), x, 1.82, z, 0, r, Q))),
      objet("pomme_de_terre", [0.3, 2.1, -0.3], 1.4, ...[[0.3, -0.2, 0.4], [-1, 0.9, 1.1], [0.9, -1.8, 0.2], [2, 0, 1.6]].map(([x, z, r]) => poser(forme(boule(0.42, 1.25, 0.8, 0.95), 0xf0d28a, 0.04), x, 1.9, z, 0, r, 0))),
      auSol("curcuma", A, o.poudre(0xe0a01a)),
      auSol("ail", B, leve(o.ail(), 0.4), 0.7),
    ],
    echanges: [injera([-2.4, 0, 6.5])],
    ...VUE_LARGE,
  }),

  /* ------------------------------- Madagascar ------------------------------- */
  romazava: () => ({
    fixe: [o.bol("madagascar"), o.contenu(0xb8a24e, 0.05)],
    objets: [
      objet("boeuf", [0.1, 1.7, -0.1], 1.7, ...cubes([[-0.8, -0.6], [0.6, 0.1], [-0.4, 1], [1.6, -1.2], [-1.9, 0.6]], 0.05)),
      objet("epinards", [1.8, 1.3, 1.6], 1.2, ...semis([[1.8, 1.6], [0.6, 2.4], [-2.5, -0.8], [2.8, 0.2], [-1, -2.3], [0.7, -1.6]], (i) => m.feuille(i % 2 ? 0x2f7a3a : 0x3f9148, 1.4), 0.12, { bombe: 0.05 })),
      objet("tomate", [-1.7, 1.3, 2], 1.2, ...semis([[-1.7, 2], [2.4, -1], [-1.9, -1.7]], () => m.tomateRondelle(), 0.06, { bombe: 0.05 })),
      rizACote(B),
      auSol("gingembre", C, leve(o.gingembre(), 0.32), 0.4),
    ],
    echanges: [echange("bredes_mafane", A, leve(couche(m.bredesMafane(), -Q + 0.15, 0.3, 0), 0.2), leve(couche(m.cresson(), -Q + 0.15, 0.3, 0), 0.2), 0.5)],
    ...VUE,
  }),
  ravitoto: () => ({
    fixe: [o.bol("madagascar"), o.contenu(0x3f5a2c, 0.35)],
    objets: [
      objet("boeuf", [-0.2, 2, 0.1], 1.7, ...cubes([[-0.8, -0.5], [0.6, 0.2], [-0.3, 1], [1.7, -1.1]], 0.35)),
      objet("oignon", [2.1, 1.5, 1.5], 1.3, ...oignons([[2.1, 1.5], [-2.3, 1.2], [-1.4, -2], [0.4, 2.7]], 0.35)),
      rizACote(B),
      auSol("lait_coco", C, leve(taille(m.laitDeCoco(), 0.95), 0.92), 0.9),
    ],
    echanges: [echange("feuilles_manioc", A, m.feuillesPilees(0x2c4a26), leve(couche(m.epinards(), -Q + 0.15, 0.3, 0), 0.2), 0.6)],
    ...VUE,
  }),
  mofo: () => ({
    fixe: [o.bol("madagascar"), o.contenu(0xfbf6ea, 0.05)],
    objets: [
      objet("farine_riz", [-0.5, 2.3, 0.5], 1.6, ...Array.from({ length: 11 }, (_, i) => {
        const [r, a, h] = i < 7 ? [2.3, i * 0.8976, 0.1] : i < 10 ? [1, i * 2.094, 0.12] : [0, 0, 0.62];
        return sur(r * Math.cos(a), r * Math.sin(a), h, taille(m.mofo(), 1.18), i, hasard(-0.08, 0.08), hasard(-0.08, 0.08), 0.05);
      })),
      auSol("lait_coco", A, leve(m.laitDeCoco(), 0.96), 0.9),
      auSol("sucre", B, o.poudre(0xffffff)),
      auSol("levure", C, leve(taille(m.sachet(), 0.75), 0.12), 0.4),
      auSol("vanille", D, leve(o.vanille(), 0.1), 0.2),
    ],
    echanges: [],
    ...VUE_LARGE,
  }),
};

const bouquet = (g: T.Object3D) => couche(g, -0.2, 0.25, 0);
export const PRODUITS_AILLEURS: Record<string, () => T.Object3D> = {
  agneau: m.agneau,
  palamut: () => couche(m.palamut(), 0, 0.35, 0),
  thon: () => couche(m.thon(), 0, 0.2, 0),
  crevettes: m.crevettes,
  oeuf: m.oeufs,
  tomate: () => groupe(o.tomate(), poser(taille(o.tomate(), 0.85), 1.35, -0.1, -0.5)),
  poivron: () => couche(m.poivron(), 0.2, 0, 0),
  navet: () => groupe(m.navet(), poser(taille(m.navet(), 0.85), 1.25, -0.1, -0.6, 0, 0.6, -0.15)),
  potiron: m.potiron,
  celeri: () => bouquet(m.celeri()),
  haricots_verts: () => couche(m.haricotsVerts(), 0, 0.4, 0),
  concombre: () => couche(m.concombre(), 0, 0.35, 0),
  epinards: () => bouquet(m.epinards()),
  cresson: () => bouquet(m.cresson()),
  oseille: () => bouquet(m.oseille()),
  oseille_guinee: () => bouquet(m.oseilleDeGuinee()),
  ndole: () => bouquet(m.ndole()),
  feuilles_manioc: () => m.feuillesPilees(0x2c4a26),
  bredes_mafane: () => bouquet(m.bredesMafane()),
  plantain: () => couche(m.plantain(), 0, 0.2, 0),
  igname: () => couche(m.igname(), 0, 0.35, 0),
  niebe: m.niebe,
  pois_chiches: m.poisChiches,
  lentilles: m.lentilles,
  lentilles_corail: m.lentillesCorail,
  couscous: m.couscous,
  attieke: m.attieke,
  vermicelles: m.vermicelles,
  riz_long: () => o.riz(0.24),
  farine: () => o.poudre(0xfaf4e6),
  farine_riz: () => o.poudre(0xffffff),
  levure: () => couche(m.sachet(), 0, 0.3, 0),
  injera: () => couche(m.rouleauInjera(), 0, 0.4, 0),
  lavas: () => couche(m.lavas(), 0, 0.2, 0),
  arachides: m.arachides,
  egusi: m.egusi,
  graines_courge: m.grainesDeCourge,
  lait_coco: m.laitDeCoco,
  huile_olive: m.huileOlive,
  smen: m.smen,
  niter_kibbeh: m.niterKibbeh,
  citron_confit: m.citronConfit,
  bouye: () => o.poudre(0xf3e3c3),
  fleur_oranger: m.fleurOranger,
  coriandre: () => o.persil(0x5aa845),
  the_vert: m.theVert,
  poivre: m.poivre,
  safran: m.safran,
  curcuma: () => o.poudre(0xe0a01a),
  cumin: () => o.poudre(0xa8823e),
  gingembre_poudre: () => o.poudre(0xe0bf7a),
  ras_el_hanout: () => o.poudre(0x9a5a24),
  curry: () => o.poudre(0xd9a02a),
  thym: () => o.perles([0x7d8a5a, 0x68754a, 0x939f6e], 0.05, 420),
  piment_poudre: () => o.poudre(0xb3201a),
  fenugrec: m.fenugrec,
  berbere: () => o.poudre(BERBERE),
};
