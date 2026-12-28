import * as T from "three";
import { anneau, aplat, boule, cylindre, decoupe, dessin, forme, groupe, hasard, ligne, poser, tour, V } from "./materiaux";
import * as o from "./objets";

/** Les ingrédients et la vaisselle des autres pays. Même trait, mêmes trois tons que le bol sénégalais. */
type P3 = readonly [number, number, number];
const tube = (pts: readonly P3[], r: number, couleur: number, trait = 0.04, seg = 24) => forme(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, 10), couleur, trait);

/* ------------------------------------- Fruits et légumes ------------------------------------- */

export const agneau = () => {
  const g = o.boeuf();
  g.traverse((m) => {
    if (m instanceof T.Mesh && m.material instanceof T.MeshToonMaterial && m.material.color.getHex() === 0xa83a33) m.material = aplat(0xc4625a);
  });
  return g;
};
export function plantain(couleur = 0xe3b52e, taches = 0x4a3318): T.Group {
  const un = (z: number, s: number) => {
    const g = groupe();
    const c = new T.CatmullRomCurve3([V(-1.35, 0, 0.42), V(-0.6, 0.02, -0.02), V(0.3, 0.02, -0.12), V(1.35, 0, 0.42)]);
    for (let i = 0; i <= 18; i++) {
      const p = c.getPoint(i / 18);
      g.add(poser(forme(boule(0.13 + 0.24 * Math.sin((Math.PI * (i + 1.2)) / 20.4) ** 0.5), couleur, i % 18 ? 0.035 : 0.03), p.x, p.y, p.z));
    }
    for (const [x, zz, l] of [[-0.5, 0.05, 0.3], [0.25, -0.02, 0.45], [0.8, 0.18, 0.2]]) g.add(poser(forme(boule(l, 1, 0.12, 0.35), taches, 0), x, 0.345, zz, 0, -0.2, 0));
    g.add(poser(forme(cylindre(0.09, 0.12, 0.4, 7), 0x6b5a22, 0.035), 1.5, 0, 0.55, 0, -0.6, Math.PI / 2));
    g.scale.setScalar(s);
    return poser(g, 0, 0, z);
  };
  return groupe(un(0, 1), poser(un(0, 0.94), 0.05, 0.05, -0.75));
}
/** Une rondelle coupée, à plat : une tranche de peau, une face, et ce qui se voit au milieu. */
export function rondelle(peau: number, chair: number, r = 0.5, h = 0.16, pepins = 0, graine = 0xf4e6a8): T.Group {
  const g = groupe(forme(cylindre(r, r, h, 26), peau, 0.04), poser(forme(cylindre(r * 0.86, r * 0.86, 0.02, 26), chair, 0), 0, h / 2 + 0.005, 0));
  for (let i = 0; i < pepins; i++) {
    const a = (i * 6.283) / pepins;
    g.add(poser(forme(boule(0.05, 1.5, 0.4, 0.8), graine, 0), r * 0.5 * Math.cos(a), h / 2 + 0.02, r * 0.5 * Math.sin(a), 0, -a, 0));
  }
  return g;
}
export const plantainFrit = () => {
  const g = rondelle(0x9a5418, 0xdf9a32, 0.52, 0.2);
  g.scale.x = 1.45;
  for (const [x, z] of [[-0.18, 0.1], [0.15, -0.12]]) g.add(poser(forme(boule(0.12, 1.3, 0.1, 0.7), 0xa8611c, 0), x, 0.115, z));
  return groupe(g);
};
export const tomateRondelle = () => rondelle(0xc7251d, 0xe2503c, 0.5, 0.13, 6);
export const concombreRondelle = () => rondelle(0x3d7a35, 0xd8ebb0, 0.42, 0.12, 6, 0xf3f7d8);
export function concombre(): T.Group {
  return groupe(poser(forme(new T.CapsuleGeometry(0.38, 2, 6, 18), 0x3d7a35), 0, 0, 0, 0, 0, Math.PI / 2), ...[0.6, 1.2, 1.9].map((a) => ligne([[-0.9, 0.385 * Math.sin(a), 0.385 * Math.cos(a)], [0.9, 0.385 * Math.sin(a), 0.385 * Math.cos(a)]], 0.022, 0x7fae5a)), poser(concombreRondelle(), 0.7, -0.25, 0.95), poser(concombreRondelle(), 0, -0.25, 1.15));
}
export function poivron(): T.Group {
  const g = o.kaani(0xc7251d);
  g.scale.set(1.25, 1.75, 1.25);
  return groupe(g);
}
export const laniere = (couleur: number, l = 1) => tube([[-0.5 * l, 0, 0.12], [0, 0.06, -0.06], [0.5 * l, 0, 0.12]], 0.085, couleur, 0.03, 10);
export function navet(): T.Group {
  const g = groupe(forme(tour([[0.001, -0.95], [0.04, -0.75], [0.2, -0.6], [0.62, -0.25], [0.74, 0.1]], 28), 0xf6f0ea), forme(tour([[0.74, 0.1], [0.66, 0.38], [0.36, 0.58], [0.001, 0.62]], 28), 0x9a3f86));
  for (const a of [0, 2.1, 4.2]) g.add(tube([[0, 0.55, 0], [0.16 * Math.cos(a), 0.95, 0.16 * Math.sin(a)], [0.42 * Math.cos(a), 1.25, 0.42 * Math.sin(a)]], 0.06, 0x5a9a42, 0.03, 8));
  return g;
}
export const navetQuartier = () => groupe(forme(new T.SphereGeometry(0.62, 18, 12, 0, Math.PI), aplat(0xf3ece2, { side: T.DoubleSide }), 0.04), poser(forme(new T.CircleGeometry(0.62, 24), aplat(0xfdf9f2, { side: T.DoubleSide }), 0.02), 0, 0, 0));
export function potiron(): T.Group {
  const g = groupe();
  for (let i = 0; i < 9; i++) {
    const a = (i * 6.283) / 9;
    g.add(poser(forme(boule(0.62, 0.72, 0.95, 0.72), i % 2 ? 0xe07a1f : 0xe98a2c, 0.045), 0.62 * Math.cos(a), 0, 0.62 * Math.sin(a)));
  }
  g.add(tube([[0, 0.5, 0], [0.04, 0.85, 0], [0.2, 1.08, 0.05]], 0.11, 0x6b7a2e, 0.035, 8));
  return g;
}
export function potironTranche(): T.Group {
  const s = decoupe((c) => {
    c.absarc(0, 0, 0.95, 0.25, Math.PI - 0.25, false);
    c.absarc(0, 0.12, 0.45, Math.PI - 0.3, 0.3, true);
  }, 0.34, 0.03);
  return groupe(poser(forme(s, 0xe98a2c, 0.045), 0, -0.3, -0.17));
}
export function celeri(): T.Group {
  const g = groupe();
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.24;
    g.add(tube([[x * 0.6, -1.2, 0.06 * i], [x, 0, 0.04 * i], [x * 1.7, 0.85, 0.03 * i]], 0.13, i % 2 ? 0xa9cc74 : 0xbdd98c, 0.035, 12));
    for (let k = 0; k < 3; k++) g.add(poser(forme(boule(0.22, 1, 0.9, 0.5), k % 2 ? 0x4e9a3c : 0x66ad4e, 0.03), x * 1.9 + 0.2 * Math.cos(k * 2.1), 1.02 + 0.18 * Math.sin(k * 2.1), 0.05 * i));
  }
  return g;
}
export const haricotVert = (l = 1.5) => tube([[-0.5 * l, 0, 0.1], [0, 0.03, -0.06], [0.5 * l, 0, 0.1]], 0.085, 0x4e9a3c, 0.03, 12);
export const haricotsVerts = () => groupe(...Array.from({ length: 9 }, (_, i) => poser(haricotVert(2.1), hasard(-0.12, 0.12), Math.floor(i / 5) * 0.17, (i % 5) * 0.24 - 0.5 + Math.floor(i / 5) * 0.1, 0, hasard(-0.18, 0.18), 0)));
export const igname = () => {
  const un = (s: number) => {
    const g = groupe(forme(tour([[0.001, -1.45], [0.34, -1.35], [0.5, -0.9], [0.46, 0], [0.55, 0.7], [0.5, 1.05]], 22), 0x6b4526), poser(forme(cylindre(0.46, 0.46, 0.03, 24), 0xfbf5e6, 0.02), 0, 1.07, 0));
    for (let i = 0; i < 9; i++) g.add(poser(ligne([[-0.1, 0, 0], [0.1, 0.02, 0]], 0.022, 0x3a2412), 0.5 * Math.cos(i * 1.9), -1 + i * 0.22, 0.5 * Math.sin(i * 1.9), 0, -i * 1.9 + 1.57, 0));
    g.scale.setScalar(s);
    return poser(g, 0, 0, 0, 0, 0, Math.PI / 2);
  };
  return groupe(un(0.95), poser(groupe(un(0.8)), 0.2, 0, 1, 0, 0.35, 0));
};

/* ------------------------------------------- Feuilles ------------------------------------------- */

export const botte = (couleurs: [number, number], long: number, tige = 0x5a9a42) => {
  const g = groupe();
  for (let i = 0; i < 11; i++) {
    const a = -1.1 + (i % 6) * 0.44 + (i > 5 ? 0.22 : 0);
    const r = i > 5 ? 0.7 : 1.05;
    const [x, y, z] = [Math.sin(a) * r, Math.cos(a) * r, (i % 3) * 0.12 + (i > 5 ? 0.2 : 0)];
    g.add(ligne([[0, -0.95, 0], [x * 0.4, y * 0.1, z], [x, y, z]], 0.04, tige), poser(forme(boule(0.4, 0.62, long, 0.18), couleurs[i % 2], 0.035), x * 1.15, y * 1.15, z, 0, 0, -a));
  }
  g.add(poser(anneau(0.19, 0.07, 0xf5be3b, 0.03), 0, -0.55, 0));
  return g;
};
export const epinards = () => botte([0x2f7a3a, 0x3f9148], 1.15);
export const ndole = () => botte([0x24502c, 0x2f6236], 1.35, 0x44703a);
export const oseille = () => botte([0x5a9f3c, 0x74b34e], 1.5);
export const oseilleDeGuinee = () => botte([0x3f7f3a, 0x4d9244], 1.1, 0xa3154f);
export const cresson = () => o.persil(0x2f8a4a);
export const feuille = (couleur: number, long = 1) => groupe(forme(boule(0.42, long, 0.12, 0.62), couleur, 0.03), ligne([[-0.36 * long, 0.055, 0], [0.36 * long, 0.055, 0]], 0.016, 0xbfd9a0));
export const feuillesPilees = (couleur: number) => o.coupelle(o.monticule(couleur), ...Array.from({ length: 16 }, (_, i) => poser(forme(boule(0.13, 1.4, 0.4, 0.8), i % 2 ? 0x4a7d3e : 0x24502c, 0.022), 0.62 * Math.cos(i * 2.4) * Math.sqrt(((i % 8) + 1) / 8), 1.13 - ((i % 8) / 8) * 0.24, 0.62 * Math.sin(i * 2.4) * Math.sqrt(((i % 8) + 1) / 8), hasard(0.5), hasard(3), 0)));

/* ------------------------------------- Mer, œufs, brochettes ------------------------------------- */

export function darne(couleur = 0xb8402f): T.Group {
  const s = decoupe((c) => {
    c.moveTo(-0.95, 0);
    c.quadraticCurveTo(-0.9, 0.72, 0, 0.68);
    c.quadraticCurveTo(1, 0.62, 1.15, 0.05);
    c.quadraticCurveTo(0.9, -0.62, 0, -0.66);
    c.quadraticCurveTo(-0.85, -0.66, -0.95, 0);
  }, 0.34, 0.04);
  const g = groupe(poser(forme(s, couleur, 0.045), 0, 0, 0, -Math.PI / 2));
  for (const k of [0.35, 0.62]) g.add(ligne([[-0.8 * k, 0.4, 0.45 * k], [0, 0.4, 0.62 * k], [0.95 * k, 0.4, 0.3 * k]], 0.022, 0xf0b9a8), ligne([[-0.8 * k, 0.4, -0.45 * k], [0, 0.4, -0.62 * k], [0.95 * k, 0.4, -0.3 * k]], 0.022, 0xf0b9a8));
  return g;
}
export const thon = () => groupe(darne(), poser(darne(), 0.35, 0.36, -0.55, 0, 0.35, 0));
/** Doré à la poêle, avec les marques de la friture. */
export const darneFrite = () => {
  const g = darne(0xb9762c);
  g.add(...[-0.45, 0, 0.45].map((x) => ligne([[x - 0.2, 0.4, -0.45], [x, 0.41, 0], [x + 0.2, 0.4, 0.45]], 0.045, 0x7c4a1a)));
  return g;
};
export function palamut(): T.Group {
  const f = o.poisson({ dos: 0x2b4a66, flanc: 0xa8b8bf, ventre: 0xf3f1ea, nageoire: 0x2b4a66 });
  f.scale.z = 0.86;
  for (const z of [-0.45, -0.3, -0.15]) f.add(ligne([[-1, 0.42 + z * 0.3, z], [0.3, 0.48 + z * 0.2, z - 0.03], [1.3, 0.32, z * 0.6]], 0.03, 0x1c3348));
  return groupe(f);
}
export function crevette(couleur = 0xf09a78, k = 1): T.Group {
  const g = groupe();
  for (let i = 0; i < 8; i++) {
    const a = i * 0.4;
    g.add(poser(forme(boule(0.27 - i * 0.02), i % 2 ? couleur : 0xe67f5c, 0.035), 0.58 * Math.cos(a), 0, 0.58 * Math.sin(a)));
  }
  g.add(poser(forme(new T.ConeGeometry(0.2, 0.4, 5).scale(1, 1, 0.4), 0xe05f3c, 0.03), 0.62 * Math.cos(3.3), 0, 0.62 * Math.sin(3.3), 0, 0, 1.2));
  for (const s of [-1, 1]) g.add(ligne([[0.6, 0.12, -0.15], [0.85, 0.25, -0.6 + s * 0.1], [0.5 + s * 0.3, 0.2, -1.05]], 0.018, 0xb8472a));
  g.scale.setScalar(k);
  return groupe(g);
}
export const crevettes = () => groupe(crevette(), poser(crevette(0xf09a78, 0.9), 1.15, 0, 0.5, 0, 1.9, 0), poser(crevette(0xf09a78, 0.85), 0.2, 0, -1.25, 0, 2.7, 0));
const oeuf = (couleur: number) => forme(tour([[0.001, -0.62], [0.36, -0.52], [0.54, -0.18], [0.5, 0.2], [0.32, 0.58], [0.001, 0.78]], 28), couleur);
export const oeufs = () => groupe(poser(oeuf(0xe9c39a), -0.6, 0, 0, 0, 0, 0.25), poser(oeuf(0xf3d9b8), 0.6, -0.02, 0.25, 0.2, 0, -0.3), poser(oeuf(0xdcae80), 0.05, 0, -0.75, -0.3, 0, 0.1));
export const oeufDur = (couleur = 0xfdf9ee) => poser(groupe(oeuf(couleur)), 0, 0, 0, Math.PI / 2);
export const demiOeuf = () => groupe(forme(new T.SphereGeometry(0.5, 24, 12, 0, 6.29, Math.PI / 2, Math.PI / 2).scale(1.25, 0.8, 1), 0xfdf9ee, 0.04), poser(forme(cylindre(0.49, 0.49, 0.02, 28).scale(1.25, 1, 1), 0xfffdf6, 0), 0, 0.01, 0), poser(forme(boule(0.25, 1.1, 0.35, 1), 0xf0a92a, 0.02), 0.06, 0.03, 0));
export function brochette(): T.Group {
  const g = groupe(poser(forme(cylindre(0.045, 0.045, 5.4, 8), 0xe0b878, 0.03), 0, 0, 0, 0, 0, Math.PI / 2));
  for (let i = 0; i < 6; i++) {
    const m = poser(forme(new T.BoxGeometry(0.62, 0.34, 0.95), i % 2 ? 0x8a4a1f : 0x75391a, 0.045), -1.55 + i * 0.66, 0, 0, hasard(-0.12, 0.12), hasard(-0.15, 0.15), hasard(-0.08, 0.08));
    for (let k = 0; k < 7; k++) m.add(poser(forme(new T.SphereGeometry(0.045, 6, 5), k % 3 ? 0xe0a850 : 0xc7371d, 0), hasard(-0.25, 0.25), 0.18, hasard(-0.4, 0.4)));
    g.add(m);
  }
  return g;
}

/* ------------------------------------ Graines, poudres et pots ------------------------------------ */

export function arachide(): T.Group {
  const g = groupe(poser(forme(boule(0.3, 1, 0.9, 0.9), 0xd9a55c, 0.035), -0.24, 0, 0), poser(forme(boule(0.33, 1, 0.9, 0.9), 0xd9a55c, 0.035), 0.26, 0, 0));
  for (const x of [-0.42, -0.18, 0.12, 0.38]) g.add(ligne([[x, 0.2, -0.14], [x + 0.02, 0.29, 0], [x, 0.2, 0.14]], 0.018, 0x9a6a2a));
  return g;
}
export const arachides = () => o.tas(11, arachide, 0.95, 0.38);
const graine = (couleur: number, bord: number) => () => groupe(forme(boule(0.3, 1.25, 0.28, 0.72), couleur, 0.03), ligne([[-0.28, 0.05, 0.12], [0, 0.07, 0.17], [0.28, 0.05, 0.12]], 0.014, bord));
export const egusi = () => o.tas(15, graine(0xf6ecd2, 0xc9b27e), 0.95, 0.2);
export const grainesDeCourge = () => o.tas(15, graine(0x6f9448, 0x44632a), 0.95, 0.2);
export const niebe = () => o.coupelle(o.monticule(0xefe0bf), ...Array.from({ length: 34 }, (_, i) => {
  const r = 0.95 * Math.sqrt((i + 0.5) / 34);
  const a = i * 2.4;
  return poser(groupe(forme(boule(0.14, 1.3, 0.8, 0.9), 0xf6ead0, 0.022), poser(forme(boule(0.055), 0x2a1018, 0), 0, 0.03, 0.115)), r * Math.cos(a), 0.55 + 0.62 * (1 - (r / 1.1) ** 1.6), r * Math.sin(a), hasard(-0.6, 0.6), hasard(6), 0);
}));
export const poisChiches = () => o.perles([0xe6bd72, 0xdba95a, 0xf0cc88], 0.13, 95);
export const lentilles = () => o.perles([0x7d7a3c, 0x92893f, 0x5f6230], 0.075, 300);
export const lentillesCorail = () => o.perles([0xe8763a, 0xf08a4a, 0xd9632a], 0.07, 330);
export const theVert = () => o.perles([0x4a5a34, 0x38482a, 0x5f7040], 0.085, 240);
export const poivre = () => o.perles([0x3a2a20, 0x4d3a2c, 0x241812], 0.08, 260);
export const fenugrec = () => o.perles([0xc9963a, 0xb8832c, 0xdbab52], 0.055, 420);
export const attieke = () => o.perles([0xf3e7c4, 0xe9d8a8, 0xfaf1d8], 0.065, 380);
export const couscous = () => o.perles([0xe9b95a, 0xdca544, 0xf2cb78], 0.048, 560);
export const safran = () => o.coupelle(o.semis([0xc7371d, 0xa82414, 0xe0602a], 170, new T.CapsuleGeometry(0.022, 0.3, 2, 5)), poser(forme(cylindre(1.02, 0.7, 0.2, 32), 0xb83018, 0), 0, 0.44, 0));
export function vermicelles(): T.Group {
  const g = groupe();
  for (let i = 0; i < 26; i++) {
    const r = 0.35 + (i % 9) * 0.09;
    const a = i * 0.7;
    g.add(ligne(Array.from({ length: 7 }, (_, k) => [r * Math.cos(a + k * 0.55), 0.1 + Math.floor(i / 9) * 0.17 + 0.05 * Math.sin(k + i), r * Math.sin(a + k * 0.55)] as const), 0.032, i % 2 ? 0xf0cf82 : 0xe3b85c));
  }
  return groupe(poser(forme(cylindre(1.05, 1, 0.28, 32), 0xdcae52, 0.045), 0, 0.02, 0), g);
}
const ronds = (couleur: string, r = 44) => o.rond(couleur, r);
export const citronConfit = () => o.pot(0xe6b72c, 0x1f4f8a, ronds("#e6b72c"));
export const smen = () => o.pot(0xefd27a, 0x9a4a12, ronds("#efd27a"));
export const niterKibbeh = () => o.pot(0xe0a53a, 0x1f6b45, ronds("#c7371d", 30));
export const fleurOranger = () => o.bouteille(0xf7efe0, 0x2f7a62, (g, x) => {
  g.fillStyle = "#e98a2c";
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.ellipse(x + 26 * Math.cos(i * 1.257), 128 + 26 * Math.sin(i * 1.257), 24, 14, i * 1.257, 0, 7);
    g.fill();
  }
});
export const huileOlive = () => o.bouteille(0x8a9a2e, 0x2a1018, ronds("#5e7a2c", 38));
/** Une boîte de conserve : trois ronds suffisent à dire ce qu'il y a dedans. */
export function conserve(metal: number, fond: string, ronds3: readonly (readonly [number, string])[]): T.Group {
  const noix = dessin(512, 256, (g) => {
    g.fillStyle = fond;
    g.fillRect(0, 0, 512, 256);
    o.imprimer(g, (_, x) => {
      for (const [r, c] of ronds3) {
        g.fillStyle = c;
        g.beginPath();
        g.arc(x, 128, r, 0, 7);
        g.fill();
      }
    }, 0.41);
  });
  return groupe(forme(cylindre(0.95, 0.95, 1.9, 36), metal), poser(forme(new T.CylinderGeometry(0.97, 0.97, 1.25, 40, 1, true), aplat(0xffffff, { map: noix }), 0), 0, 0, 0, 0, o.FACE, 0), ...[-0.62, 0.62].map((y) => poser(anneau(0.97, 0.022), 0, y, 0)), poser(forme(cylindre(1, 1, 0.12, 36), 0xd9dfda, 0.04), 0, 0.98, 0));
}
export const laitDeCoco = () => conserve(0x2f7a62, "#fbfdfb", [[80, "#6b4526"], [62, "#fffdf6"], [34, "#dfe8e1"]]);
export function sachet(): T.Group {
  const face = dessin(256, 320, (g) => {
    g.fillStyle = "#f0b63a";
    g.fillRect(0, 0, 256, 320);
    g.fillStyle = "#c7251d";
    g.fillRect(0, 0, 256, 60);
    g.fillRect(0, 262, 256, 58);
    g.fillStyle = "#fffdf6";
    for (const [x, y, r] of [[92, 160, 34], [150, 130, 26], [160, 190, 38], [108, 214, 20]]) {
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    }
  });
  const un = () => groupe(forme(new T.BoxGeometry(1.5, 0.22, 1.9), 0xf0b63a, 0.045), poser(forme(new T.PlaneGeometry(1.46, 1.86), aplat(0xffffff, { map: face }), 0), 0, 0.115, 0, -Math.PI / 2));
  return groupe(un(), poser(un(), 0.45, 0.24, -0.35, 0, 0.4, 0));
}

/* ------------------------------------------- Galettes ------------------------------------------- */

let bulles: T.CanvasTexture | undefined;
/** La surface de l'injera : des centaines de petits yeux. */
const surfaceInjera = () => (bulles ??= dessin(1024, 1024, (g, l) => {
  g.fillStyle = "#c9a987";
  g.fillRect(0, 0, l, l);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = i % 3 ? "#a9855f" : "#dcc3a4";
    g.beginPath();
    g.arc(hasard(l), hasard(l), hasard(2, 6), 0, 7);
    g.fill();
  }
}));
export function rouleauInjera(): T.Group {
  const un = () => {
    const g = groupe(poser(forme(cylindre(0.42, 0.42, 2.5, 26), aplat(0xffffff, { map: surfaceInjera() }), 0.045), 0, 0, 0, 0, 0, Math.PI / 2));
    for (const s of [-1, 1]) {
      const spire = Array.from({ length: 26 }, (_, i) => [s * 1.262, (0.38 - i * 0.013) * Math.cos(i * 0.55), (0.38 - i * 0.013) * Math.sin(i * 0.55)] as const);
      g.add(ligne(spire, 0.022, 0x7c5a38));
    }
    return g;
  };
  return groupe(un(), poser(un(), 0.1, 0, 0.9, 0, 0.12, 0), poser(un(), 0.05, 0.72, 0.42, 0, -0.08, 0));
}
export function lavas(couleur = 0xf0dcb4, taches: [number, number] = [0xb9823e, 0xcf9f58]): T.Group {
  const un = (r: number) => {
    const g = groupe(forme(cylindre(1.5, 1.5, 0.09, 40).scale(1.15, 1, 0.8), couleur, 0.04));
    for (let i = 0; i < 15; i++) {
      const q = 1.25 * Math.sqrt((i + 0.5) / 15);
      g.add(poser(forme(boule(0.12 + (i % 3) * 0.05, 1.3, 0.12, 0.8), taches[i % 2], 0), q * 1.1 * Math.cos(i * 2.4), 0.05, q * 0.75 * Math.sin(i * 2.4), 0, i, 0));
    }
    return poser(g, 0, 0, 0, 0, r, 0);
  };
  return groupe(un(0.1), poser(groupe(un(0.5)), 0.08, 0.12, 0.05), poser(groupe(un(-0.2)), -0.05, 0.24, -0.04));
}
export function mofo(): T.Group {
  return groupe(forme(tour([[0.001, -0.1], [0.5, -0.08], [0.72, 0.1], [0.62, 0.36], [0.34, 0.5], [0.001, 0.54]], 28), 0xf0d9a4), forme(tour([[0.62, 0.362], [0.34, 0.505], [0.001, 0.548]], 28), 0xc98a3c, 0));
}
export function koki(): T.Group {
  const s = 0.11;
  const g = groupe(poser(forme(new T.BoxGeometry(2.2, 1, 1.35), 0xe39a2e), 0, 0.6, 0));
  for (let i = 0; i < 16; i++) g.add(poser(forme(boule(0.05), i % 3 ? 0xf3bd5c : 0xc7371d, 0), hasard(-1, 1), 1.11, hasard(-0.6, 0.6)));
  g.add(poser(forme(new T.BoxGeometry(3.6, s, 1.75), 0x3f8f42, 0.045), 0, 0.05, 0));
  for (const x of [-1.5, -0.9, 0.9, 1.5]) g.add(ligne([[x, 0.12, -0.85], [x, 0.13, 0.85]], 0.02, 0x2a6b34));
  g.add(poser(forme(new T.BoxGeometry(0.12, 0.95, 1.7), 0x4ea04e, 0.04), -1.65, 0.45, 0, 0, 0, 0.5), poser(forme(new T.BoxGeometry(0.12, 0.95, 1.7), 0x4ea04e, 0.04), 1.65, 0.45, 0, 0, 0, -0.5));
  return g;
}

/* ------------------------------------------- Vaisselle ------------------------------------------- */

/** Le plat en terre du tajine. La nourriture se pose comme dans un bol. */
export function platTajine(): T.Group {
  return groupe(
    forme(tour([[0, 0], [3.1, 0], [3.3, 0.14], [4.35, 0.75], [4.75, 1.3], [4.75, 1.5]], 72), 0xb5522a, 0.07),
    forme(tour([[4.6, 1.5], [4.2, 1.05], [3.4, 0.72], [0, 0.6]]), aplat(0xc9683a, { side: T.DoubleSide }), 0),
    poser(anneau(4.68, 0.12, 0xb5522a, 0.05), 0, 1.5, 0),
    ...Array.from({ length: 22 }, (_, i) => poser(forme(new T.ConeGeometry(0.2, 0.34, 4), i % 2 ? 0xf0b63a : 0x1f4f8a, 0.025), 4.42 * Math.cos(i * 0.2856), 0.98, 4.42 * Math.sin(i * 0.2856), 0, -i * 0.2856, -0.95)),
  );
}
/** Son couvercle pointu. */
export function couvercleTajine(): T.Group {
  const g = groupe(
    forme(tour([[2.1, 0], [2.12, 0.2], [1.5, 0.85], [0.95, 1.8], [0.55, 2.8], [0.42, 3.2]], 56), aplat(0xb5522a, { side: T.DoubleSide }), 0.06),
    poser(forme(tour([[0.001, -0.35], [0.42, -0.3], [0.55, 0], [0.42, 0.3], [0.001, 0.38]], 28), 0xb5522a, 0.05), 0, 3.42, 0),
  );
  for (const [y, r, c] of [[0.5, 1.84, 0xf0b63a], [1.35, 1.2, 0x1f4f8a], [2.2, 0.77, 0xf0b63a]] as const) g.add(poser(anneau(r, 0.055, c, 0.025), 0, y, 0));
  return g;
}
/** Un petit verre à thé marocain, doré sur le bord. */
export function verreAThe(): T.Group {
  const verre = forme(tour([[0.001, 0], [1.05, 0], [1.1, 0.1], [1.2, 1.6], [1.5, 3.6]], 40), aplat(0xe3f0ea, { transparent: true, opacity: 0.38, side: T.DoubleSide, depthWrite: false }), 0.06);
  verre.castShadow = false;
  const g = groupe(forme(tour([[0.001, 0.15], [0.98, 0.15], [1.1, 1.6], [1.32, 2.95], [0.001, 2.95]], 40), 0xc9952e), poser(forme(cylindre(1.32, 1.32, 0.04, 40), 0xe0b04a, 0), 0, 2.95, 0), verre, poser(anneau(1.5, 0.07, 0xf0b63a, 0.03), 0, 3.6, 0));
  for (let i = 0; i < 8; i++) {
    const a = (i * 6.283) / 8;
    g.add(poser(forme(new T.OctahedronGeometry(0.2).scale(0.8, 1.3, 0.3), i % 2 ? 0x1f4f8a : 0xf0b63a, 0.02), 1.34 * Math.cos(a), 2.3, 1.34 * Math.sin(a), 0, Math.PI / 2 - a, 0));
  }
  for (let i = 0; i < 12; i++) g.add(poser(forme(boule(0.13 + (i % 3) * 0.03), 0xfbf3de, 0.015), 0.95 * Math.sqrt((i + 1) / 12) * Math.cos(i * 2.4), 3.02, 0.95 * Math.sqrt((i + 1) / 12) * Math.sin(i * 2.4)));
  return g;
}
export function theiere(): T.Group {
  const metal = 0xd3dbd6;
  const anse = tube([[-0.95, 0.85, 0], [-1.75, 1.35, 0], [-1.7, 2.35, 0], [-0.62, 2.45, 0]], 0.11, metal, 0.04);
  return groupe(
    forme(tour([[0.001, 0], [0.75, 0], [0.8, 0.12], [1.25, 0.75], [1.2, 1.5], [0.72, 2.25], [0.66, 2.5]], 40), metal),
    forme(tour([[0.7, 2.5], [0.55, 2.8], [0.2, 3.15], [0.12, 3.35], [0.001, 3.5]], 32), metal),
    poser(anneau(1.24, 0.045, 0xf0b63a, 0.02), 0, 1.1, 0),
    poser(anneau(0.7, 0.06, 0xf0b63a, 0.02), 0, 2.5, 0),
    tube([[1.05, 0.7, 0], [1.75, 1.15, 0], [1.95, 2, 0], [2.4, 2.45, 0]], 0.14, metal, 0.04),
    anse,
  );
}
/** L'injera étalée dans son panier tressé : elle sert d'assiette. */
export function plateauInjera(): T.Group {
  const g = o.bol("ethiopie");
  const galette = forme(cylindre(3.95, 3.95, 0.12, 64), aplat(0xffffff, { map: surfaceInjera() }), 0.05);
  return groupe(g, poser(galette, 0, 1.12, 0));
}
/** Un petit tas de sauce, posé sur la galette ou dans le plat. */
export const ragout = (couleur: number, r: number, h = 0.35) => forme(tour([[r, 0], [r * 0.92, h * 0.45], [r * 0.6, h * 0.85], [0.001, h]], 44), aplat(couleur, { side: T.DoubleSide }), 0.04);
/** Du papier et une planche, comme au bord de la route. */
export function planche(): T.Group {
  return groupe(forme(new T.BoxGeometry(9.4, 0.4, 6.4), 0xa8703a, 0.07), ...[-2.1, -0.6, 1, 2.3].map((z) => ligne([[-4.6, 0.205, z], [0, 0.21, z + 0.12], [4.6, 0.205, z - 0.05]], 0.025, 0x7c4a1e)), poser(forme(new T.BoxGeometry(7.6, 0.05, 5), 0xf6ecd6, 0.03), 0, 0.23, 0, 0, 0.05, 0));
}
