import * as T from "three";
import { couche, type Decor, type Echange, type Objet, Q, taille } from "./composer";
import { boule, forme, groupe, hasard, poser, V } from "./materiaux";
import * as m from "./monde";
import * as o from "./objets";
import * as p from "./placard";
import type { Recette } from "./recettes";

type Produits = Record<string, () => T.Object3D>;

/* ---------------------------------------- Ce qui couvre le fond ---------------------------------------- */

const long = { rayon: 0.036 };
const COUVERTURES: Record<string, (bombe: number) => T.InstancedMesh> = {
  riz_rouge: (bombe) => o.grains([0xd9601f, 0xe8782e, 0xc24a17, 0xf0954a], 2300, 0.2, { ...long, bombe }),
  riz_brun: (bombe) => o.grains([0x8a4a3c, 0x9c5a48, 0x74382e, 0xb0705a], 2300, 0.2, { ...long, bombe }),
  riz_dore: (bombe) => o.grains([0xe6c06a, 0xd9ad52, 0xf0d48c], 2300, 0.2, { ...long, bombe }),
  riz_epice: (bombe) => o.grains([0xd98f45, 0xc87a34, 0xe8ac6a], 2300, 0.2, { ...long, bombe }),
  riz_safran: (bombe) => o.grains([0xf0b63a, 0xf7ecd2, 0xe89a24, 0xfaf3df], 2300, 0.2, { ...long, bombe }),
  riz_lentilles: (bombe) => o.grains([0xf3e0b8, 0xe0c48e, 0x6b4a24, 0xf7ecd2], 2100, 0.16, { rayon: 0.045, bombe }),
  couscous: (bombe) => o.grains([0xe9b95a, 0xdca544, 0xf2cb78, 0x5f9a3c], 2300, 0.005, { rayon: 0.055, relief: 0.06, bombe }),
  grains_mais: (bombe) => o.grains([0xf6e3a0, 0xecc85e, 0xfff3c9], 420, 0.03, { rayon: 0.13, relief: 0.05, bombe, r: 3.6 }),
};

/* ------------------------------------------ Les pièces du bol ------------------------------------------ */

/** `r` : la place que prend la pièce, `haut` : de combien elle dépasse, `rx`/`rz` : comment elle se couche. */
type Piece = { faire: (i: number) => T.Object3D; r: number; haut: number; rx?: number; rz?: number; ry?: number };
const petite = (faire: (i: number) => T.Object3D, r: number, haut: number): Piece => ({ faire, r, haut });
const pate = (couleur: number, k = 1): Piece => ({ faire: () => p.dome(couleur, k), r: 1.75 * k, haut: 0.05 });
const grain = (r: number, couleur: number, sx = 1): Piece => petite(() => forme(boule(r, sx, 0.85, 1), couleur, 0.028), r * 1.25, r * 0.6);
const feuille = (a: number, b: number): Piece => petite((i) => m.feuille(i % 2 ? a : b, 1.35), 0.5, 0.12);
const de = (couleur: number, k = 0.62) => () => forme(new T.BoxGeometry(k * 1.15, k * 0.8, k), couleur, 0.04);

const PIECES: Record<string, Piece> = {
  poulet: { faire: () => taille(o.poulet(), 1.05), r: 1.12, haut: 0.46 },
  poulet_grille: { faire: () => taille(o.poulet(), 1.15), r: 1.3, haut: 0.6 },
  boeuf: { faire: () => o.viande(), r: 0.72, haut: 0.12, rx: 0.1, rz: 0.1 },
  agneau: { faire: () => o.viande(0x8a4a24), r: 0.72, haut: 0.12, rx: 0.1, rz: 0.1 },
  boulette: petite(() => p.boulette(), 0.72, 0.36),
  lamelle: petite(() => p.lamelle(), 0.78, 0.2),
  effiloche: petite(() => p.effiloche(), 0.82, 0.06),
  tilapia: { faire: () => taille(p.tilapia(), 1.05), r: 1.9, haut: 0.14, ry: 0.35 },
  tilapia_frit: { faire: () => p.tilapia(true), r: 1.85, haut: 0.4, ry: 0.3 },
  maquereau_fume: { faire: () => taille(o.maquereau(), 0.72), r: 1, haut: 0.24 },
  darne_frite: { faire: () => m.darneFrite(), r: 1.05, haut: 0.12 },
  crevettes: petite(() => m.crevette(0xf09a78, 0.82), 0.78, 0.24),
  oeuf: petite(() => m.demiOeuf(), 0.72, 0.42),
  oeuf_miroir: petite(() => p.oeufMiroir(), 1.12, 0.1),
  tomate: petite(() => m.tomateRondelle(), 0.52, 0.12),
  sauce: petite(() => m.ragout(0xc4351a, 0.72, 0.22), 0.7, 0.08),
  oignon: petite((i) => o.rondelle([0xe8b354, 0xf6d68b, 0xc06a9a][i % 3], 0.36 + (i % 3) * 0.06), 0.45, 0.13),
  oignons_frits: petite(() => p.oignonsFrits(), 1.15, 0.12),
  carotte: { faire: () => o.carotte(0.92), r: 0.8, haut: 0.24, rz: Q },
  carotte_rondelle: petite(() => m.rondelle(0xe07a1f, 0xf5a04a, 0.34, 0.16), 0.38, 0.13),
  pomme_de_terre: petite(() => forme(boule(0.52, 1.2, 0.8, 0.95), 0xf0d28a, 0.045), 0.62, 0.24),
  patate_douce: { faire: () => o.patateDouce(1.1), r: 0.72, haut: 0.26, rz: Q },
  patate_rondelle: petite(() => m.rondelle(0xb5542f, 0xf0924a, 0.55, 0.26), 0.6, 0.12),
  manioc: { faire: () => o.manioc(1.1), r: 0.72, haut: 0.26, rz: Q },
  potiron: { faire: () => taille(m.potironTranche(), 0.9), r: 0.78, haut: 0.44, rx: -0.45 },
  chou: { faire: () => taille(o.chou(), 0.82), r: 1.05, haut: 0.62, rx: 0.75, ry: 0.55 },
  chou_cuit: petite((i) => m.laniere(i % 2 ? 0xcfe08e : 0xb5cc74, 1.5), 0.5, 0.12),
  lanieres_vertes: petite((i) => m.laniere([0x35694a, 0x2f7a3a, 0x4a8f4c][i % 3], 1.5), 0.4, 0.1),
  aubergine: { faire: () => taille(o.aubergine(), 0.72), r: 1, haut: 0.3, rx: -Q + 0.35, ry: -1.05 },
  gombo: { faire: () => o.gombo(), r: 0.55, haut: 0.12, rz: Q },
  poivron: petite((i) => m.laniere(i % 2 ? 0xe04a28 : 0x4f9a3c, 1.35), 0.55, 0.14),
  kaani: { faire: () => o.kaani(), r: 0.62, haut: 0.4, rx: 0.25 },
  piment_rouge: { faire: () => taille(o.pimentRouge(), 0.62), r: 0.7, haut: 0.2 },
  plantain: petite(() => m.plantainFrit(), 0.7, 0.14),
  plantain_de: petite((i) => de([0xdf9a32, 0xc9802a, 0xe8ae4c][i % 3])(), 0.48, 0.2),
  plantain_long: { faire: () => groupe(forme(new T.CapsuleGeometry(0.42, 1.9, 6, 16).rotateZ(Q).scale(1, 0.75, 1), 0xf0cf6a, 0.045), poser(forme(boule(0.3, 2.6, 0.1, 0.5), 0xdfb045, 0), 0, 0.26, 0)), r: 1.15, haut: 0.2 },
  matoke_cuit: { faire: () => forme(new T.CapsuleGeometry(0.4, 1, 6, 16).rotateZ(Q), 0xe9cf6a, 0.045), r: 0.85, haut: 0.26 },
  pois_chiches: grain(0.19, 0xe6bd72),
  haricots_rouges: grain(0.2, 0x9a3036, 1.35),
  niebe: grain(0.17, 0xe3b89a, 1.3),
  feves: petite(() => p.feve(0x8a5a34)(), 0.4, 0.14),
  arachides: petite(() => taille(m.arachide(), 0.62), 0.36, 0.14),
  raisins_secs: petite(() => taille(o.raisin(), 0.85), 0.3, 0.14),
  grains_frik: grain(0.1, 0x8f9a4a, 1.5),
  macaronis: petite(() => taille(p.macaroni(), 1.1), 0.5, 0.16),
  celeri_coupe: petite(() => m.laniere(0xa9cc74, 0.9), 0.4, 0.08),
  gousse_ail: petite(() => forme(boule(0.2, 1.4, 0.8, 0.9), 0xe9c98a, 0.03), 0.3, 0.12),
  points: petite(() => forme(boule(0.075, 1.3, 0.6, 1), 0xb99a5a, 0.012), 0.16, 0.05),
  coriandre: petite(() => taille(m.feuille(0x4e9a3c), 0.5), 0.26, 0.08),
  epinards: feuille(0x2f7a3a, 0x3f9148),
  laurier: { faire: () => taille(o.laurier(), 0.62), r: 0.7, haut: 0.12 },
  mouillettes: petite(() => forme(new T.BoxGeometry(0.95, 0.42, 0.8), 0xe3b878, 0.045), 0.68, 0.14),
  galette: petite(() => taille(m.mofo(), 1.18), 0.92, 0.1),
  frite: petite(() => p.frite(), 0.55, 0.2),
  papillote: {
    faire: () =>
      groupe(p.papillote(), poser(taille(p.tilapia(true), 0.98), -0.1, 0.72, 0, 0, 0.06, 0), ...[-1.3, -0.35, 0.6].map((x, i) => poser(m.tomateRondelle(), x, 1.22, i % 2 ? 0.15 : -0.12, 0.05)), ...[-0.8, 0.15, 1.05].map((x) => poser(o.rondelle(0xf6d68b, 0.36), x, 1.24, 0.1, 0.1))),
    r: 2.3,
    haut: 0,
    ry: 0.14,
  },
  rolex: { faire: () => groupe(poser(p.rouleGalette(), 0, 0.72, 0), poser(p.rouleGalette(), 0.25, 0.72, 1.75, 0, 0.1, 0)), r: 2.2, haut: 0, ry: -0.5 },
  pain_creuse: { faire: () => p.painCreuse(), r: 2.2, haut: 0, ry: 0.35 },
  croute: { faire: () => p.croute(), r: 0, haut: 0.05, ry: 0 },
  omelette_frites: {
    faire: () => groupe(forme(new T.CylinderGeometry(2.35, 2.3, 0.42, 48), 0xf3cb52, 0.055), ...Array.from({ length: 15 }, (_, i) => poser(p.frite(1.25), 1.75 * Math.sqrt((i + 0.5) / 15) * Math.cos(i * 2.4), 0.25, 1.75 * Math.sqrt((i + 0.5) / 15) * Math.sin(i * 2.4), 0, i * 1.3, 0)), ...Array.from({ length: 9 }, (_, i) => poser(forme(boule(0.3, 1.4, 0.08, 1), 0xd9982e, 0), 1.9 * Math.sqrt((i + 0.5) / 9) * Math.cos(i * 2.4 + 1), 0.22, 1.9 * Math.sqrt((i + 0.5) / 9) * Math.sin(i * 2.4 + 1)))),
    r: 2.4,
    haut: 0.22,
  },
  pate_mais: pate(0xf3dc92),
  petite_pate: pate(0xf3dc92, 0.78),
  pate_blanche: pate(0xfaf4e2),
  pate_rouge: pate(0xd9642a),
  pate_mil: pate(0xcfc09a),
  pate_orge: pate(0xc9a878),
};

/** Des taches plus claires et plus sombres dans la sauce : sans elles, on dirait un disque de papier. */
function mijote(couleur: number, bombe: number, r = 3.6): T.InstancedMesh {
  const [clair, sombre] = [0.12, -0.24].map((k) => new T.Color(couleur).lerp(new T.Color(k > 0 ? 0xffffff : 0x000000), Math.abs(k)).getHex());
  return o.grains([clair, sombre, sombre], 150, 0.12, { rayon: 0.055, relief: -0.012, bombe, r });
}

/* ----------------------------------------------- La vaisselle ----------------------------------------------- */

/** Où l'on peut poser : la hauteur à (x, z), et la forme de la surface (une planche est plus large que profonde). */
type Vaisselle = { fixe: (r: Recette) => T.Object3D[]; haut: (q: number, bombe: number) => number; rayon: number; large: number; carre?: boolean };
/** Les fonds presque blancs : c'est l'assiette elle-même, pas une sauce. */
const CLAIRS = new Set([0xf3ead6, 0xfbf6ea]);
const VAISSELLE: Record<string, Vaisselle> = {
  bol: { fixe: (r) => [o.bol(r.pays), o.contenu(r.fond, r.bombe), ...(r.couvre || CLAIRS.has(r.fond) ? [] : [mijote(r.fond, r.bombe)])], haut: (q, bombe) => o.surface(q, bombe), rayon: 3.35, large: 1 },
  poele: { fixe: (r) => [p.poele(), poser(o.contenu(r.fond, r.bombe), 0, -0.1, 0)], haut: (q, bombe) => o.surface(q, bombe) - 0.1, rayon: 3.4, large: 1 },
  injera: { fixe: (r) => [m.plateauInjera(), poser(m.ragout(r.fond, 2.9, 0.4), 0, 1.17, 0)], haut: (q) => 1.2 + 0.35 * Math.max(0, 1 - q / 2.9) ** 0.6, rayon: 2.5, large: 1 },
  planche: { fixe: () => [m.planche()], haut: () => 0.27, rayon: 2.45, large: 1.42, carre: true },
  four: { fixe: () => [p.platAuFour()], haut: () => 1.25, rayon: 1.9, large: 1.5, carre: true },
};

type APlacer = { r: number; ou: [number, number] | null };
/**
 * Trouve une place à chaque pièce sans qu'elles se chevauchent : on essaie les points d'une spirale, du centre vers le bord,
 * et on garde le premier où la pièce tient. Les grandes d'abord. Les petites partent d'un peu plus loin, pour ne pas toutes finir au milieu.
 */
function ranger(pieces: APlacer[], { rayon, large, carre }: Vaisselle): [number, number][] {
  const poses: { x: number; z: number; r: number }[] = [];
  const places: [number, number][] = [];
  const ordre = pieces.map((_, k) => k).sort((a, b) => Number(!pieces[a].ou) - Number(!pieces[b].ou) || pieces[b].r - pieces[a].r || a - b);
  for (const k of ordre) {
    const { r, ou } = pieces[k];
    const depart = r >= 0.8 ? 0 : carre ? (k * 97) % 260 : r < 0.6 ? (k * 37) % 150 : 0;
    const bord = Math.max(0, rayon - r * 0.7);
    let place = ou;
    for (const serre of [1, 0.8, 0.62, 0.45, 0]) {
      for (let j = 0; j < 260 && !place; j++) {
        const i = (j + depart) % 260;
        const a = i * 2.39996 + 0.9;
        const q = Math.sqrt(i / 260) * bord;
        const [x, z] = [q * Math.cos(a) * large * (carre ? 1.1 : 1), q * Math.sin(a)];
        if (poses.every((b) => Math.hypot(b.x - x, b.z - z) >= (b.r + r) * serre)) place = [x, z];
      }
    }
    places[k] = place!;
    poses.push({ x: place![0], z: place![1], r });
  }
  return places;
}

/* --------------------------------------------- Autour du bol --------------------------------------------- */

const PLACES: [number, number, number][] = [[-6.15, 0, 3], [2.3, 0, 6.5], [-2.2, 0, 6.6], [5.6, 0, 4.4]];
/** Les bottes tiennent debout sur les vignettes ; sur la table, elles se couchent. */
const BOTTES = new Set(["epinards", "ndole", "gboma", "feuilles_patate", "feuilles_courge", "feuilles_sorgho", "chou_vert", "moringa", "coriandre", "celeri", "persil"]);

/** Pose un produit sur la table : couché s'il le faut, à la bonne taille, et le dessous au sol. */
function auSol(id: string, produits: Produits): { quoi: T.Group; haut: number } {
  const brut = produits[id]();
  const g = groupe(BOTTES.has(id) ? couche(groupe(brut), -Q + 0.35, 0.25, 0) : brut);
  g.updateMatrixWorld(true);
  const boite = new T.Box3().setFromObject(g);
  const t = boite.getSize(V(0, 0, 0));
  const c = boite.getCenter(V(0, 0, 0));
  const k = Math.min(1.1, 3 / Math.max(t.x, t.z), 3 / t.y);
  g.children[0].position.set(g.children[0].position.x - c.x, g.children[0].position.y - boite.min.y, g.children[0].position.z - c.z);
  g.scale.setScalar(k);
  return { quoi: groupe(g), haut: t.y * k * 0.72 };
}
/** Un produit, ou deux ou trois quand il en faut plusieurs pour remplacer. */
function ensemble(ids: string[], produits: Produits): { quoi: T.Group; haut: number } {
  if (ids.length === 1) return auSol(ids[0], produits);
  const k = ids.length === 2 ? 0.74 : 0.6;
  const ou = ids.length === 2 ? [[-0.85, -0.2], [0.95, 0.45]] : [[-0.85, -0.35], [0.8, -0.1], [-0.1, 1.05]];
  const poses = ids.map((id) => auSol(id, produits));
  return { quoi: groupe(...poses.map((x, i) => poser(taille(x.quoi, k), ou[i][0], 0, ou[i][1]))), haut: poses[0].haut * k };
}

/** Fabrique le bol d'un plat à partir de sa ligne dans recettes.ts. */
export function assembler(r: Recette, produits: Produits): Decor {
  const v = VAISSELLE[r.vaisselle];
  const objets: Objet[] = [];
  if (r.couvre) {
    const g = COUVERTURES[r.couvre.piece](r.bombe);
    objets.push({ id: r.couvre.id, parties: [g], ancre: V(-0.4, o.surface(3, r.bombe) + 0.1, 3), leve: 0 });
  }
  const pieces = r.dans.flatMap((d) => Array.from({ length: d.n }, (_, i) => ({ d, i, p: PIECES[d.piece] })));
  const places = ranger(pieces.map((x) => ({ r: x.p.r, ou: x.d.ou })), v);
  for (const d of r.dans) {
    let ancre: T.Vector3 | null = null;
    const parties = pieces.flatMap((x, k) => {
      if (x.d !== d) return [];
      const [px, pz] = places[k];
      const quoi = x.p.faire(x.i);
      const penche = x.p.r < 0.6 ? 0.22 : 0.06;
      quoi.rotation.set((x.p.rx ?? 0) + hasard(-penche, penche), 0, (x.p.rz ?? 0) + hasard(-penche, penche));
      const g = groupe(quoi);
      g.position.set(px, v.haut(Math.hypot(px, pz), r.bombe) + x.p.haut, pz);
      g.rotation.y = x.p.ry ?? k * 1.9;
      ancre ??= V(px, g.position.y + Math.min(1.1, x.p.r * 0.7), pz);
      return [g];
    });
    const leve = Math.min(2, 1.1 + PIECES[d.piece].r * 0.5);
    objets.push({ id: d.id, parties, ancre: ancre!, leve });
  }
  const libres = [...PLACES];
  const echanges: Echange[] = r.echanges.map((e) => {
    const [x, y, z] = libres.shift()!;
    const [a, b] = [auSol(e.pays, produits), ensemble(e.ici, produits)];
    return { id: e.pays, pays: a.quoi, ici: b.quoi, place: V(x, y, z), ancre: V(x, y + Math.max(0.4, (a.haut + b.haut) / 2), z) };
  });
  for (const id of r.autour) {
    const [x, y, z] = libres.shift()!;
    const { quoi, haut } = auSol(id, produits);
    quoi.position.set(x, y, z);
    objets.push({ id, parties: [quoi], ancre: V(x, y + haut, z), leve: 0 });
  }
  const serre = libres.length > 0;
  return { fixe: v.fixe(r), objets, echanges, centre: serre ? V(-0.75, 0.6, 1.4) : V(0, 0.6, 1.4), taille: serre ? 6.7 : 7 };
}
