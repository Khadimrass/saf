import * as T from "three";
import { anneau, aplat, boule, cylindre, decoupe, dessin, ENCRE, forme, groupe, hasard, ligne, plein, poser, tour, V } from "./materiaux";

/* -------------------------------------- Le bol -------------------------------------- */

export const RAYON = 3.9;
const FOND = 1.02;
/** Hauteur de la nourriture à la distance r du centre. */
export const surface = (r: number, bombe = 0.55) => FOND + bombe * (1 - Math.min(1, (r / RAYON) ** 2));

export type Style = "senegal" | "maroc" | "ivoire" | "cameroun" | "nigeria" | "ethiopie" | "madagascar";
type Trait2D = CanvasRenderingContext2D;
const encre = (g: Trait2D) => {
  g.fill();
  g.stroke();
};
function polygone(g: Trait2D, pts: readonly (readonly [number, number])[], couleur: string) {
  g.fillStyle = couleur;
  g.beginPath();
  for (const [x, y] of pts) g.lineTo(x, y);
  g.closePath();
  encre(g);
}
function disque(g: Trait2D, x: number, y: number, r: number, couleur: string) {
  g.fillStyle = couleur;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  encre(g);
}
const losange = (x: number, y: number, l: number, h: number) => [[x - l, y], [x, y - h], [x + l, y], [x, y + h]] as const;

/** Un motif par pays, répété autour du bol. `x` est le centre du motif, `l` la largeur qu'il occupe, `y` le milieu de la bande. */
const FRISES: Record<Style, { bord: number; fond: string; n: number; motif: (g: Trait2D, x: number, y: number, l: number, i: number) => void }> = {
  // Les fleurs des bols émaillés
  senegal: {
    bord: 0x17594a,
    fond: "#fbfdfb",
    n: 10,
    motif(g, x, y, l, i) {
      const [petale, coeur] = i % 2 ? ["#e9a71e", "#a3154f"] : ["#a3154f", "#f5be3b"];
      for (const s of [-1, 1]) {
        g.beginPath();
        g.fillStyle = "#1f6b54";
        g.moveTo(x + s * 22, y);
        g.quadraticCurveTo(x + s * 48, y - 34, x + s * 80, y - 6);
        g.quadraticCurveTo(x + s * 50, y + 26, x + s * 22, y);
        encre(g);
      }
      for (let k = 0; k < 5; k++) {
        const t = k * 1.2566 - 1.57;
        g.beginPath();
        g.fillStyle = petale;
        g.ellipse(x + 22 * Math.cos(t), y + 24 * Math.sin(t), 19, 15, t, 0, 7);
        encre(g);
      }
      disque(g, x, y, 12, coeur);
      g.beginPath();
      g.fillStyle = "#1f6b54";
      g.arc(x + l / 2, y, 8, 0, 7);
      g.fill();
    },
  },
  // L'étoile à huit branches du zellige
  maroc: {
    bord: 0x1f4f8a,
    fond: "#f3f8fb",
    n: 14,
    motif(g, x, y, l, i) {
      const [a, b] = i % 2 ? ["#2f7a62", "#f3f8fb"] : ["#1f4f8a", "#f0b63a"];
      const r = 46;
      polygone(g, [[x - r * 0.72, y - r * 0.72], [x + r * 0.72, y - r * 0.72], [x + r * 0.72, y + r * 0.72], [x - r * 0.72, y + r * 0.72]], a);
      polygone(g, losange(x, y, r, r), a);
      polygone(g, losange(x, y, r * 0.5, r * 0.5), b);
      for (const s of [-1, 1]) polygone(g, losange(x + l / 2, y + s * 44, 15, 20), "#f0b63a");
    },
  },
  // Les triangles des toiles de Korhogo
  ivoire: {
    bord: 0x9a4a12,
    fond: "#fdf5e6",
    n: 16,
    motif(g, x, y, l, i) {
      const h = 58;
      polygone(g, [[x - l / 2, y + h], [x, y - h], [x + l / 2, y + h]], i % 2 ? "#e07a1f" : "#8a4a1e");
      polygone(g, [[x - l / 5, y + h - 12], [x, y - 2], [x + l / 5, y + h - 12]], "#fdf5e6");
      disque(g, x + l / 2, y - 34, 11, "#2f7a45");
    },
  },
  // Les losanges
  cameroun: {
    bord: 0x7a1f1f,
    fond: "#fff8ea",
    n: 14,
    motif(g, x, y, l, i) {
      polygone(g, losange(x, y, l * 0.5, 60), i % 2 ? "#1f6b45" : "#b3272d");
      polygone(g, losange(x, y, l * 0.28, 34), "#f0b63a");
      disque(g, x, y, 9, "#2a1018");
    },
  },
  // Les cercles de l'adire, le tissu teint à l'indigo
  nigeria: {
    bord: 0x1c2f63,
    fond: "#233a78",
    n: 14,
    motif(g, x, y, l) {
      for (const [r, c] of [[52, "#eef2fb"], [38, "#233a78"], [24, "#eef2fb"], [10, "#233a78"]] as const) disque(g, x, y, r, c);
      for (const s of [-1, 1]) disque(g, x + l / 2, y + s * 42, 9, "#eef2fb");
    },
  },
  // Les bandes tressées du mesob
  ethiopie: {
    bord: 0x8a5a24,
    fond: "#ecd19a",
    n: 24,
    motif(g, x, y, l, i) {
      const c = ["#b3272d", "#1f6b45", "#e9a71e", "#6a2a7a"][i % 4];
      polygone(g, [[x - l / 2, y - 55], [x, y - 18], [x + l / 2, y - 55], [x + l / 2, y - 22], [x, y + 15], [x - l / 2, y - 22]], c);
      polygone(g, [[x - l / 2, y + 22], [x, y + 58], [x + l / 2, y + 22], [x + l / 2, y + 42], [x, y + 76], [x - l / 2, y + 42]], ["#1f6b45", "#e9a71e", "#6a2a7a", "#b3272d"][i % 4]);
    },
  },
  // Les rayures du lamba, et la fleur de poinsettia
  madagascar: {
    bord: 0x8c2230,
    fond: "#fdf7ee",
    n: 12,
    motif(g, x, y, l) {
      for (const [d, c] of [[-0.42, "#1f6b54"], [-0.33, "#c4303c"], [0.33, "#c4303c"], [0.42, "#1f6b54"]] as const) polygone(g, [[x + l * d - 6, y - 80], [x + l * d + 6, y - 80], [x + l * d + 6, y + 80], [x + l * d - 6, y + 80]], c);
      for (let k = 0; k < 6; k++) {
        const t = k * 1.0472;
        g.save();
        g.translate(x, y);
        g.rotate(t);
        polygone(g, [[8, 0], [26, -13], [50, 0], [26, 13]], "#c4303c");
        g.restore();
      }
      disque(g, x, y, 11, "#f0b63a");
    },
  },
};

const bandes = new Map<Style, T.CanvasTexture>();
function frise(style: Style): T.CanvasTexture {
  const deja = bandes.get(style);
  if (deja) return deja;
  const { fond, n, motif } = FRISES[style];
  const t = dessin(2048, 160, (g, l, h) => {
    g.fillStyle = fond;
    g.fillRect(0, 0, l, h);
    g.lineWidth = 5;
    g.lineJoin = "round";
    g.strokeStyle = "#2a1018";
    for (let i = 0; i < n; i++) motif(g, ((i + 0.5) * l) / n, h / 2, l / n, i);
  });
  bandes.set(style, t);
  return t;
}

export function bol(style: Style = "senegal"): T.Group {
  const couleur = FRISES[style].bord;
  const dehors = forme(tour([[0, 0], [2.3, 0], [2.45, 0.12], [3.5, 0.62], [4.5, 1.18], [5.02, 1.58]], 72), 0xf3f7f3, 0.07);
  const aile = forme(tour([[4.98, 1.62], [3.72, 0.94]], 72), aplat(0xffffff, { map: frise(style), side: T.DoubleSide }), 0);
  const creux = forme(tour([[3.74, 0.95], [3.2, 0.7], [0, 0.6]]), aplat(0xdfe8e1, { side: T.DoubleSide }), 0);
  const bord = anneau(5, 0.12, couleur, 0.05);
  bord.position.y = 1.6;
  return groupe(dehors, aile, creux, bord, poser(forme(cylindre(2.36, 2.3, 0.14, 48), couleur), 0, 0.05, 0));
}

/** La sauce ou le riz, un peu bombé au milieu. */
export function contenu(couleur: number, bombe = 0.55, r = RAYON): T.Mesh {
  const p: [number, number][] = [];
  for (let i = 0; i <= 14; i++) {
    const q = r * (1 - i / 14);
    p.push([Math.max(q, 0.0001), surface(q, bombe)]);
  }
  return forme(tour(p, 64), aplat(couleur, { side: T.DoubleSide }), 0);
}

export function grains(couleurs: number[], n: number, longueur: number, { bombe = 0.55, r = RAYON - 0.1, rayon = 0.05, relief = 0.045 } = {}): T.InstancedMesh {
  const m = new T.InstancedMesh(new T.CapsuleGeometry(rayon, longueur, 2, 6), aplat(0xffffff), n);
  const o = new T.Object3D();
  const c = new T.Color();
  for (let i = 0; i < n; i++) {
    const q = r * Math.sqrt(hasard());
    const a = hasard(Math.PI * 2);
    o.position.set(q * Math.cos(a), surface(q, bombe) + hasard(-0.01, relief), q * Math.sin(a));
    o.rotation.set(Math.PI / 2 + hasard(-0.35, 0.35), hasard(Math.PI * 2), 0, "YXZ");
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
    m.setColorAt(i, c.set(couleurs[Math.floor(hasard(couleurs.length))]));
  }
  m.receiveShadow = true;
  return m;
}

/* ------------------------------------- Poissons ------------------------------------- */

const PROFIL = [[0, 0.03], [0.05, 0.3], [0.14, 0.56], [0.28, 0.8], [0.42, 0.86], [0.58, 0.76], [0.76, 0.48], [0.9, 0.24], [1, 0.2]];
function largeur(t: number): number {
  for (let i = 1; i < PROFIL.length; i++) {
    if (t > PROFIL[i][0]) continue;
    const [[a, x], [b, y]] = [PROFIL[i - 1], PROFIL[i]];
    const k = (t - a) / (b - a);
    return x + (y - x) * (k * k * (3 - 2 * k) * 0.5 + k * 0.5);
  }
  return PROFIL[PROFIL.length - 1][1];
}

type Robe = { dos: number; flanc: number; ventre: number; nageoire: number; farci?: boolean; epais?: number };
export const DORE: Robe = { dos: 0x8a5a2c, flanc: 0xb9793a, ventre: 0xe3b36e, nageoire: 0x7c4a22 };
export const CRU: Robe = { dos: 0x6f6a5c, flanc: 0xa59b84, ventre: 0xefe6cf, nageoire: 0x6f6a5c };
export const FUME: Robe = { dos: 0x3a2413, flanc: 0x7d4a1f, ventre: 0xc08a3e, nageoire: 0x3a2413 };
const SECHE: Robe = { dos: 0x9c6228, flanc: 0xd9a55c, ventre: 0xe9c384, nageoire: 0x9c6228, epais: 0.16 };
const BLEU: Robe = { dos: 0x2f4f63, flanc: 0x8fa9ad, ventre: 0xf0efe4, nageoire: 0x2f4f63 };
const ROSE: Robe = { dos: 0x8d8f94, flanc: 0xc9c4bf, ventre: 0xf5efe8, nageoire: 0x9a8f8f };

export function poisson({ dos, flanc, ventre, nageoire, farci = false, epais = 0.52 }: Robe): T.Group {
  const L = 4.3;
  const N = 44;
  const Q = 28;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const c = new T.Color();
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= Q; j++) {
      const h = largeur(i / N);
      const a = (j / Q) * Math.PI * 2;
      const k = Math.cos(a);
      pos.push(-L / 2 + (L * i) / N, h * epais * Math.sin(a), -h * k);
      c.set(k > 0.55 ? dos : k < -0.32 ? ventre : flanc);
      col.push(c.r, c.g, c.b);
      if (i < N && j < Q) {
        const p = i * (Q + 1) + j;
        idx.push(p, p + 1, p + Q + 1, p + Q + 1, p + 1, p + Q + 2);
      }
    }
  }
  const corps = new T.BufferGeometry();
  corps.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  corps.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  corps.setIndex(idx);
  corps.computeVertexNormals();
  const f = groupe(forme(corps, aplat(0xffffff, { vertexColors: true, side: T.DoubleSide })));
  const plate = (tracer: (s: T.Shape) => void, x: number, z: number, couleur: number) => poser(forme(decoupe(tracer, 0.08), couleur, 0.045), x, -0.04, z, -Math.PI / 2);
  f.add(
    plate((s) => {
      s.moveTo(-0.15, 0.17);
      s.quadraticCurveTo(0.35, 0.25, 0.95, 0.95);
      s.quadraticCurveTo(0.72, 0.4, 0.74, 0);
      s.quadraticCurveTo(0.72, -0.4, 0.95, -0.95);
      s.quadraticCurveTo(0.35, -0.25, -0.15, -0.17);
    }, L / 2, 0, flanc),
    plate((s) => {
      s.moveTo(-1.1, 0);
      s.quadraticCurveTo(-0.7, 0.62, 0.1, 0.55);
      s.quadraticCurveTo(0.8, 0.5, 1.25, -0.2);
    }, -0.05, -0.62, nageoire),
    plate((s) => {
      s.moveTo(-0.3, 0.1);
      s.quadraticCurveTo(0.1, -0.5, 0.6, -0.42);
      s.quadraticCurveTo(0.6, 0, 0.65, 0.25);
    }, 0.25, 0.7, nageoire),
  );
  const dessus = (x: number, z: number) => {
    const h = largeur((x + L / 2) / L);
    return h * epais * Math.sqrt(Math.max(0, 1 - (z / h) ** 2));
  };
  const travers = (x: number, z0: number, z1: number, courbe: number, haut: number) =>
    [0, 0.25, 0.5, 0.75, 1].map((k) => {
      const z = z0 + (z1 - z0) * k;
      const X = x + courbe * Math.sin(k * Math.PI);
      return [X, dessus(X, z) + haut, z] as const;
    });
  f.add(ligne(travers(-1.38, -0.6, 0.6, 0.18, 0.012), 0.035), ligne([[-2.13, 0.05, 0.02], [-1.98, 0.2, 0.12], [-1.82, 0.27, 0.12]], 0.03));
  const oeil = dessus(-1.72, -0.17);
  f.add(
    poser(forme(boule(0.13, 1, 0.5, 1), 0xfbf3de, 0.03), -1.72, oeil + 0.02, -0.17),
    poser(forme(boule(0.065), plein(ENCRE), 0), -1.72, oeil + 0.075, -0.17),
    poser(forme(boule(0.26, 1, 0.25, 0.6), nageoire, 0.035), -0.98, dessus(-0.98, 0.1) + 0.03, 0.12, 0, -0.5, 0),
  );
  if (farci) {
    for (const x of [-0.62, 0.05, 0.7]) {
      const entaille = new T.CatmullRomCurve3(travers(x, -0.46, 0.42, 0.14, 0).map((p) => V(...p)));
      f.add(forme(new T.TubeGeometry(entaille, 16, 0.085, 8), 0x2e6b34, 0.035));
      for (let k = 0; k < 6; k++) {
        const p = entaille.getPoint(0.1 + k * 0.16);
        f.add(poser(forme(new T.SphereGeometry(0.04, 6, 5), k % 3 === 1 ? 0xd3201f : 0x8cc063, 0), p.x + hasard(-0.04, 0.04), p.y + 0.075, p.z));
      }
    }
  }
  for (const z of [-0.09, 0.09]) f.add(ligne([[2.3, 0.07, z], [2.72, 0.07, z * 5]], 0.022));
  return f;
}

export const bar = () => poisson(BLEU);
export const daurade = () => {
  const f = poisson(ROSE);
  f.scale.z = 1.3;
  return f;
};
export function maquereau(): T.Group {
  const f = poisson(FUME);
  f.scale.set(0.72, 0.72, 0.56);
  return groupe(f);
}
export function kethiakh(): T.Group {
  const g = groupe();
  for (const [x, z, r] of [[0, 0, 0.1], [0.25, 0.72, -0.15]]) {
    const f = poser(poisson({ ...FUME, flanc: 0x5c3517, ventre: 0x8f6028, epais: 0.26 }), x, 0, z, 0, r, 0);
    f.scale.set(0.5, 0.6, 0.48);
    g.add(f);
  }
  return g;
}
export function guedj(): T.Group {
  const f = poisson(SECHE);
  const os = 0xfbeccb;
  f.add(ligne([[-1.1, 0.17, 0], [0, 0.17, 0], [1.6, 0.1, 0]], 0.05, os));
  for (const x of [-0.8, -0.4, 0, 0.4, 0.8]) {
    for (const s of [-1, 1]) f.add(ligne([[x, 0.17, 0], [x - 0.12, 0.14, s * (0.42 - Math.abs(x) * 0.12)]], 0.032, os));
  }
  f.scale.setScalar(0.68);
  return groupe(f);
}
export function anchois(): T.Group {
  const g = groupe(forme(tour([[0.001, 0], [1.1, 0], [1.16, 0.06], [1.16, 0.42]], 40), 0xd9dfda), poser(forme(cylindre(1.1, 1.1, 0.05, 40), 0xd9a441, 0), 0, 0.3, 0), poser(anneau(1.16, 0.05, 0xf1f4f1, 0.03), 0, 0.42, 0));
  for (let i = -2; i <= 2; i++) {
    const l = 0.92 - Math.abs(i) * 0.14;
    g.add(poser(forme(boule(1, l, 0.09, 0.15), i % 2 ? 0x8a5a4a : 0xa56d58, 0.035), 0, 0.38, i * 0.33));
  }
  return g;
}
export function yet(): T.Group {
  const g = groupe();
  for (const [x, z, r, s] of [[-0.4, 0, 0.3, 1], [0.6, 0.35, 1.4, 0.85], [0.35, -0.6, 2.2, 0.75]]) {
    const m = poser(forme(new T.IcosahedronGeometry(0.62, 1).scale(1.3, 0.5, 0.9), 0x7a4a2a, 0.045), x, 0, z, 0, r, 0);
    m.scale.setScalar(s);
    g.add(m);
  }
  return g;
}
export function crevettes(): T.Group {
  const g = groupe();
  for (const [x, z, r] of [[-0.5, 0, 0], [0.55, 0.3, 1.2], [0.1, -0.65, 2.6]]) {
    const c = groupe();
    for (let i = 0; i < 7; i++) {
      const a = i * 0.42;
      c.add(poser(forme(boule(0.24 - i * 0.022), i % 2 ? 0xe88a5a : 0xd96f42, 0.035), 0.55 * Math.cos(a), 0, 0.55 * Math.sin(a)));
    }
    g.add(poser(c, x, 0, z, 0, r, 0));
  }
  return g;
}

/* ------------------------------------- Légumes -------------------------------------- */

export function carotte(taille = 1): T.Group {
  const g = groupe(forme(tour([[0.001, -1.15], [0.05, -1.1], [0.16, -0.5], [0.26, 0.2], [0.33, 0.8], [0.3, 1], [0.12, 1.07], [0.001, 1.07]], 20), 0xf08a24, 0.045));
  for (const [y, r, a] of [[0.55, 0.305, 0.3], [0.15, 0.255, 1.2], [-0.3, 0.19, 0.5], [0.75, 0.33, 2]]) {
    g.add(poser(forme(new T.TorusGeometry(r, 0.018, 5, 14, 1.5), plein(0xa84f0c), 0), 0, y, 0, Math.PI / 2, 0, a));
  }
  g.add(poser(forme(cylindre(0.07, 0.1, 0.16, 8), 0x4e8a3a, 0.035), 0, 1.12, 0));
  g.scale.setScalar(taille);
  return groupe(g);
}

let coupeChou: T.CanvasTexture | undefined;
export function chou(): T.Group {
  const r = 1.2;
  const a = 1.25;
  coupeChou ??= dessin(512, 512, (g, l) => {
    g.fillStyle = "#e9f1c9";
    g.fillRect(0, 0, l, l);
    g.lineCap = "round";
    g.lineWidth = 15;
    for (let k = 0; k < 8; k++) {
      g.strokeStyle = k % 2 ? "#8fae55" : "#c7dc92";
      g.beginPath();
      for (let t = -1.5; t <= 1.5; t += 0.08) {
        const q = (245 - k * 27) * (1 + 0.03 * Math.sin(t * 9 + k));
        g.lineTo(256 + q * Math.cos(t), 256 + q * Math.sin(t));
      }
      g.stroke();
    }
    g.fillStyle = "#fbfcec";
    g.strokeStyle = "#8fae55";
    g.lineWidth = 8;
    g.beginPath();
    for (const [x, y] of [[256, 480], [340, 430], [300, 250], [256, 180]]) g.lineTo(x, y);
    g.fill();
    g.stroke();
  });
  const face = (ry: number) => poser(forme(new T.CircleGeometry(r, 32, -Math.PI / 2, Math.PI), aplat(0xffffff, { map: coupeChou, side: T.DoubleSide }), 0), 0, 0, 0, 0, ry, 0);
  const arc = (ry: number, k = 1, epais = 0.045, couleur = ENCRE) => {
    const p: [number, number, number][] = [];
    for (let i = 0; i <= 14; i++) {
      const t = (-Math.PI / 2 + (i * Math.PI) / 14) * k;
      p.push([(r + 0.01) * Math.cos(t), (r + 0.01) * Math.sin(t), 0]);
    }
    return poser(ligne(p, epais, couleur), 0, 0, 0, 0, ry, 0);
  };
  const quartier = groupe(
    forme(new T.SphereGeometry(r, 24, 24, 0, a), aplat(0xa9c768, { side: T.DoubleSide }), 0),
    face(Math.PI),
    face(Math.PI - a),
    arc(Math.PI),
    arc(Math.PI - a),
    ligne([[0, -r, 0], [0, 0, 0], [0, r, 0]], 0.04),
    ...[0.3, 0.62, 0.94].map((q) => arc(Math.PI - q, 0.82, 0.026, 0x6f9038)),
  );
  quartier.rotation.y = Math.PI - a / 2;
  return groupe(poser(groupe(quartier), 0, 0, 0, 0, 0, -Math.PI / 2));
}

export function aubergine(): T.Group {
  const P: [number, number][] = [[0.001, -1.25], [0.32, -1.18], [0.55, -0.85], [0.6, -0.4], [0.48, 0.2], [0.36, 0.75], [0.27, 1.1], [0.001, 1.16]];
  const chair = decoupe((s) => {
    const bord = [...P.map(([x, y]) => new T.Vector2(x * 0.93, y * 0.96)), ...P.slice(1, -1).reverse().map(([x, y]) => new T.Vector2(-x * 0.93, y * 0.96)), new T.Vector2(0, P[0][1] * 0.96)];
    s.setFromPoints(new T.SplineCurve(bord).getPoints(70));
  }, 0.03, 0.01);
  const g = groupe(forme(tour(P, 24, Math.PI / 2, Math.PI), aplat(0x4a2359, { side: T.DoubleSide })), forme(chair, 0xf0dca6, 0));
  for (const [x, y] of [[0, -0.9], [0.25, -0.75], [-0.25, -0.7], [0.1, -0.5], [-0.3, -0.35], [0.32, -0.3], [-0.05, -0.15], [0.2, 0.05], [-0.2, 0.1], [0, 0.4], [0.12, 0.65]]) {
    g.add(poser(forme(new T.SphereGeometry(0.045, 6, 5).scale(0.7, 1.2, 0.5), 0xa9783a, 0), x, y, 0.05));
  }
  g.add(poser(forme(new T.ConeGeometry(0.36, 0.34, 6), 0x4f7a34, 0.04), 0, 1.14, -0.1), poser(forme(cylindre(0.07, 0.09, 0.35, 8), 0x4f7a34, 0.035), 0, 1.4, -0.1));
  return g;
}

export function racine(l: number, peau: number, coupe: number, coeur: number, r = 0.38): T.Group {
  const g = groupe(forme(cylindre(r - 0.02, r + 0.02, l, 16), peau, 0.045));
  g.add(poser(forme(cylindre(r * 0.78, r * 0.78, 0.02, 20), coupe, 0), 0, l / 2 + 0.005, 0), poser(forme(cylindre(0.05, 0.05, 0.04, 8), coeur, 0), 0, l / 2, 0));
  g.add(ligne([[0.1, -l * 0.3, r], [0.12, l * 0.1, r - 0.01]], 0.02, coeur), ligne([[-0.2, -l * 0.1, r - 0.04], [-0.18, l * 0.32, r - 0.06]], 0.02, coeur));
  return g;
}
export const manioc = (l = 1.3) => racine(l, 0xf7efdc, 0xe4d3ac, 0xb79c66);
export const patateDouce = (l = 1.2) => racine(l, 0xb5542f, 0xf0924a, 0xcf6f2c, 0.44);

export function pommeDeTerre(): T.Group {
  const g = groupe();
  for (const [x, z, s] of [[-0.5, 0, 1], [0.7, 0.35, 0.8]]) {
    const p = groupe(forme(boule(0.75, 1.25, 0.85, 0.95), 0xd9b26a, 0.045));
    for (const [a, b] of [[0.3, 0.4], [-0.4, 0.1], [0.1, -0.5]]) p.add(poser(forme(boule(0.06, 1.4, 0.5, 1), 0x9c7433, 0), a, 0.58, b));
    p.scale.setScalar(s);
    g.add(poser(p, x, 0, z));
  }
  return g;
}

export function gombo(): T.Group {
  const m = aplat(0x5a9a42);
  m.defines = { ...m.defines, FLAT_SHADED: "" };
  return groupe(
    forme(tour([[0.001, -0.85], [0.05, -0.7], [0.14, -0.2], [0.2, 0.3], [0.18, 0.5], [0.001, 0.52]], 6).toNonIndexed(), m, 0.04),
    poser(forme(cylindre(0.1, 0.2, 0.14, 8), 0x3c7230, 0.035), 0, 0.58, 0),
    poser(forme(cylindre(0.05, 0.05, 0.2, 6), 0x3c7230, 0.03), 0, 0.72, 0),
  );
}

function agrume(peau: number, pulpe: string): T.Group {
  const zeste = `#${peau.toString(16).padStart(6, "0")}`;
  const face = dessin(256, 256, (g) => {
    g.fillStyle = zeste;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#f7f7dc";
    g.beginPath();
    g.arc(128, 128, 112, 0, 7);
    g.fill();
    g.fillStyle = pulpe;
    for (let i = 0; i < 8; i++) {
      g.save();
      g.translate(128, 128);
      g.rotate((i * Math.PI) / 4);
      g.beginPath();
      g.moveTo(0, -12);
      g.lineTo(-33, -84);
      g.quadraticCurveTo(0, -106, 33, -84);
      g.fill();
      g.restore();
    }
  });
  return groupe(
    forme(new T.SphereGeometry(0.55, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), peau, 0.045),
    poser(forme(new T.CircleGeometry(0.55, 32), aplat(0xffffff, { map: face }), 0), 0, 0.005, 0, -Math.PI / 2),
    anneau(0.55, 0.03),
  );
}
export const citronVert = () => agrume(0x6fa32e, "#bcd85e");
export const citron = () => agrume(0xefc22b, "#f7dc62");

export function kaani(couleur = 0xd3201f): T.Group {
  const geo = new T.SphereGeometry(0.48, 32, 20);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const k = 1 + 0.13 * Math.cos(4 * Math.atan2(z, x)) * (1 - Math.abs(y));
    p.setXYZ(i, x * k, y * 0.92 - (y < -0.3 ? 0.08 : 0), z * k);
  }
  geo.computeVertexNormals();
  return groupe(forme(geo, couleur, 0.045), poser(forme(cylindre(0.2, 0.26, 0.07, 6), 0x3f7a2e, 0.03), 0, 0.42, 0), poser(forme(cylindre(0.045, 0.07, 0.4, 6), 0x3f7a2e, 0.03), 0.05, 0.62, 0, 0, 0, -0.25));
}
export function pimentRouge(): T.Group {
  const courbe = new T.CatmullRomCurve3([V(-1.1, 0, 0), V(-0.4, 0, 0.18), V(0.4, 0, 0.1), V(1.1, 0, -0.35)]);
  const g = groupe();
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
    const q = courbe.getPoint(t);
    g.add(poser(forme(boule(0.06 + 0.26 * Math.sin(Math.PI * Math.min(1, (1 - t) * 0.9 + 0.08)) ** 0.7), 0xc91d1a, 0.04), q.x, q.y, q.z));
  }
  g.add(poser(forme(cylindre(0.05, 0.08, 0.45, 6), 0x3f7a2e, 0.03), -1.35, 0.02, -0.02, 0, 0, Math.PI / 2));
  return g;
}

export function oignon(): T.Group {
  const g = groupe(forme(tour([[0.001, -0.62], [0.3, -0.6], [0.72, -0.3], [0.8, 0.02], [0.62, 0.36], [0.2, 0.62], [0.1, 0.95], [0.001, 1]], 28), 0xc98a3c));
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const c = (r: number, y: number) => [r * Math.cos(a), y, r * Math.sin(a)] as const;
    g.add(ligne([c(0.4, -0.55), c(0.81, 0), c(0.63, 0.38), c(0.21, 0.64)], 0.018, 0x8a5418));
  }
  return g;
}
export function tomate(): T.Group {
  const g = groupe(forme(boule(0.75, 1.1, 0.88, 1.1), 0xd23321));
  for (let i = 0; i < 5; i++) g.add(poser(forme(boule(0.24, 1.4, 0.2, 0.45), 0x3f7a2e, 0.03), 0.24 * Math.cos(i * 1.257), 0.66, 0.24 * Math.sin(i * 1.257), 0, -i * 1.257, 0));
  return g;
}
export function ail(): T.Group {
  const g = groupe();
  for (let i = 0; i < 6; i++) g.add(poser(forme(boule(0.42, 0.8, 1.1, 0.8), 0xf6efe6, 0.04), 0.36 * Math.cos(i * 1.047), 0, 0.36 * Math.sin(i * 1.047)));
  g.add(poser(forme(cylindre(0.07, 0.2, 0.8, 10), 0xeadfd0, 0.035), 0, 0.6, 0));
  return g;
}
export function persil(couleur = 0x3f8a3f): T.Group {
  const g = groupe();
  for (let i = 0; i < 9; i++) {
    const a = -1 + i * 0.25;
    const [x, y] = [Math.sin(a) * 1.05, Math.cos(a) * 1.05];
    g.add(ligne([[0, -0.9, 0], [x * 0.35, y * 0.2, 0.05 * i], [x, y, 0.04 * i]], 0.035, 0x5a9a42));
    for (let k = 0; k < 3; k++) g.add(poser(forme(boule(0.24, 1, 0.8, 0.5), k % 2 ? couleur : 0x57a052, 0.035), x + 0.22 * Math.cos(k * 2.1), y + 0.2 * Math.sin(k * 2.1), 0.04 * i));
  }
  g.add(poser(anneau(0.17, 0.06, 0xf5be3b, 0.03), 0, -0.5, 0));
  return g;
}
export function feuilles(couleur: number, n: number, long: number): T.Group {
  const g = groupe();
  for (let i = 0; i < n; i++) {
    const f = groupe(forme(boule(0.6, long, 0.1, 0.55), couleur, 0.04), ligne([[-0.55 * long, 0.07, 0], [0.55 * long, 0.07, 0]], 0.02, 0xdcecc8));
    g.add(poser(f, 0.55 * Math.cos((i * 6.283) / n), i * 0.07, 0.55 * Math.sin((i * 6.283) / n), 0, (-i * 6.283) / n, 0.18));
  }
  return g;
}
export const laurier = () => feuilles(0x6f8a4a, 3, 1.5);
export const menthe = () => feuilles(0x3f9a55, 6, 1);
export function courgette(): T.Group {
  const g = groupe(poser(forme(new T.CapsuleGeometry(0.34, 1.9, 6, 18), 0x4e8a3a), 0, 0, 0, 0, 0, Math.PI / 2), poser(forme(cylindre(0.12, 0.2, 0.3, 6), 0x9bbf6a, 0.035), 1.4, 0, 0, 0, 0, Math.PI / 2));
  for (const a of [0.5, 1.2, 1.9]) g.add(ligne([[-1, 0.345 * Math.sin(a), 0.345 * Math.cos(a)], [1.05, 0.345 * Math.sin(a), 0.345 * Math.cos(a)]], 0.025, 0x9bbf6a));
  return g;
}
export function gingembre(): T.Group {
  const g = groupe(poser(forme(new T.CapsuleGeometry(0.32, 1.2, 6, 14), 0xd8b072, 0.045), 0, 0, 0, 0, 0, Math.PI / 2 - 0.15));
  for (const [x, z, r, s] of [[-0.45, 0.42, 0.7, 1], [0.35, -0.42, -0.6, 0.9], [0.55, 0.4, 1, 0.75]]) {
    const b = poser(forme(new T.CapsuleGeometry(0.24, 0.45, 5, 12), 0xd8b072, 0.045), x, 0, z, Math.PI / 2, 0, r);
    b.scale.setScalar(s);
    g.add(b);
  }
  g.add(poser(forme(cylindre(0.2, 0.2, 0.03, 16), 0xf3dc8c, 0.02), -1, 0.14, 0, 0, 0, Math.PI / 2));
  return g;
}

/* --------------------------------- Viande et fruits --------------------------------- */

export function poulet(): T.Group {
  const g = groupe(
    forme(boule(0.95, 1.15, 0.62, 0.85), 0xc77a2f),
    poser(forme(cylindre(0.2, 0.42, 1.3, 14), 0xc77a2f), 1.35, -0.02, 0, 0, 0, -Math.PI / 2),
    poser(forme(boule(0.22), 0xfbf3de, 0.04), 2.05, 0, 0.13),
    poser(forme(boule(0.22), 0xfbf3de, 0.04), 2.05, 0, -0.13),
  );
  for (const x of [-0.5, -0.05, 0.4]) g.add(ligne([[x, 0.55, -0.4], [x + 0.12, 0.62, 0], [x, 0.53, 0.42]], 0.04, 0x7c3f18));
  return g;
}
export const viande = (couleur = 0x6b3316) => forme(new T.BoxGeometry(1, 0.75, 0.85), couleur);
export function boeuf(): T.Group {
  const g = groupe();
  for (const [x, y, z, r] of [[-0.6, 0, 0.2, 0.3], [0.6, 0, 0.35, -0.4], [0.05, 0, -0.75, 0.8], [0, 0.76, 0, 0.1]]) {
    g.add(poser(viande(0xa83a33), x, y, z, 0, r, 0), poser(forme(new T.BoxGeometry(0.7, 0.02, 0.1), 0xf0cfc4, 0), x, y + 0.39, z, 0, r + 0.5, 0));
  }
  return g;
}
export const rondelle = (couleur: number, r = 0.5) => anneau(r, 0.07, couleur, 0.03);
export const olive = () => groupe(forme(boule(0.24, 1.1, 0.95, 0.95), 0x5e7a2c, 0.035), poser(forme(boule(0.06), 0xc7251d, 0), 0.24, 0.06, 0));
export function tas(n: number, faire: (i: number) => T.Object3D, etale = 0.75, h = 0.3): T.Group {
  const g = groupe();
  for (let i = 0; i < n; i++) {
    const couche = Math.floor(i / 5);
    const a = i * 2.4;
    const r = etale * Math.sqrt(((i % 5) + 0.6) / 5) * (1 - couche * 0.3);
    g.add(poser(faire(i), r * Math.cos(a), couche * h, r * Math.sin(a), hasard(0.6), hasard(3), 0));
  }
  return g;
}
export const olives = () => tas(9, olive);
export const raisin = () => forme(boule(0.26, 1.3, 0.8, 0.9), 0x5c1f2e, 0.035);
export const raisins = () => tas(11, raisin);
export function fleurBissap(): T.Group {
  const g = groupe(forme(boule(0.2), 0x5a0a2c, 0.03));
  for (let i = 0; i < 5; i++) g.add(poser(forme(new T.ConeGeometry(0.2, 0.75, 5).scale(1, 1, 0.5), i % 2 ? 0x8e1246 : 0xa3154f, 0.035), 0.3 * Math.cos(i * 1.257), 0.1, 0.3 * Math.sin(i * 1.257), 0, -i * 1.257, -1.15));
  return g;
}
export const fleursBissap = () => tas(8, fleurBissap, 0.95, 0.35);
export function tamarin(): T.Group {
  const gousse = (taille: number) => {
    const c = new T.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => V(-1.2 + i * 0.3, 0, 0.45 * Math.sin(i * 0.39))));
    const g = groupe();
    for (let i = 0; i < 6; i++) {
      const q = c.getPoint(0.08 + i * 0.168);
      g.add(poser(forme(boule(0.29, 1.15, 0.8, 0.9), 0x8a5a33, 0.04), q.x, q.y, q.z));
    }
    g.scale.setScalar(taille);
    return g;
  };
  return groupe(gousse(1), poser(gousse(0.85), 0.1, 0.1, -0.75, 0, 0.5, 0));
}
export function muscade(): T.Group {
  const noix = () => {
    const g = groupe(forme(boule(0.5, 1.25, 1, 1), 0x8a5a33, 0.045));
    for (const z of [-0.25, 0, 0.25]) g.add(ligne([[-0.45, 0.32, z], [0, 0.5, z * 0.8], [0.45, 0.32, z]], 0.022, 0x5c3a1c));
    return g;
  };
  return groupe(poser(noix(), -0.5, 0, 0, 0, 0.4, 0), poser(noix(), 0.55, 0, 0.35, 0, -0.5, 0));
}
export function vanille(): T.Group {
  return groupe(...[0, 1, 2].map((i) => poser(forme(new T.TubeGeometry(new T.CatmullRomCurve3([V(-1.4, 0, 0), V(-0.4, 0.05, 0.12), V(0.6, 0, -0.05), V(1.4, 0.05, 0.25)]), 24, 0.075, 7), 0x3a2016, 0.03), 0, i * 0.06, i * 0.3 - 0.3, 0, i * 0.14 - 0.1, 0)));
}

/* --------------------------- Bouteilles, pots et petits bols --------------------------- */

type Motif = (g: CanvasRenderingContext2D, x: number) => void;
/** L'étiquette fait le tour du pot : le motif est dessiné serré, pour être rond une fois enroulé. */
export function imprimer(g: CanvasRenderingContext2D, motif: Motif, serre: number) {
  for (const x of [128, 384]) {
    g.save();
    g.translate(x * (1 - serre), 0);
    g.scale(serre, 1);
    motif(g, x);
    g.restore();
  }
}
/** Tourne le motif des étiquettes vers la caméra. */
export const FACE = -1.12;
export function bouteille(liquide: number, bouchon: number, motif: (g: CanvasRenderingContext2D, x: number) => void): T.Group {
  const etiquette = dessin(512, 256, (g) => {
    g.fillStyle = "#fbfdfb";
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#17594a";
    g.fillRect(0, 0, 512, 26);
    g.fillRect(0, 230, 512, 26);
    imprimer(g, motif, 0.45);
  });
  const g = groupe(
    forme(tour([[0.001, 0], [0.62, 0], [0.68, 0.08], [0.68, 1.75], [0.55, 2.15], [0.27, 2.5], [0.24, 2.95], [0.001, 2.95]], 32), liquide),
    poser(forme(new T.CylinderGeometry(0.7, 0.7, 1, 40, 1, true), aplat(0xffffff, { map: etiquette }), 0), 0, 0.95, 0, 0, FACE, 0),
    poser(forme(cylindre(0.32, 0.32, 0.42, 20), bouchon, 0.045), 0, 3.05, 0),
  );
  for (const y of [0.45, 1.45]) g.add(poser(anneau(0.7, 0.022), 0, y, 0));
  return g;
}
export const rond = (couleur: string, r = 44) => (g: CanvasRenderingContext2D, x: number) => {
  g.fillStyle = couleur;
  g.beginPath();
  g.arc(x, 128, r, 0, 7);
  g.fill();
};
const petitPoisson = (g: CanvasRenderingContext2D, x: number) => {
  g.fillStyle = "#7b1240";
  g.beginPath();
  g.ellipse(x - 8, 128, 62, 34, 0, 0, 7);
  g.fill();
  g.beginPath();
  g.moveTo(x + 44, 128);
  g.lineTo(x + 92, 92);
  g.lineTo(x + 92, 164);
  g.fill();
  g.fillStyle = "#fbfdfb";
  g.beginPath();
  g.arc(x - 44, 120, 7, 0, 7);
  g.fill();
};
const tournesol = (g: CanvasRenderingContext2D, x: number) => {
  g.fillStyle = "#f5be3b";
  for (let i = 0; i < 12; i++) {
    g.beginPath();
    g.ellipse(x + 42 * Math.cos(i * 0.5236), 128 + 42 * Math.sin(i * 0.5236), 24, 11, i * 0.5236, 0, 7);
    g.fill();
  }
  rond("#6b3316", 28)(g, x);
};
export const sauceDePoisson = () => bouteille(0xb4561d, 0xf5be3b, petitPoisson);
export const sauceSoja = () => bouteille(0x33180f, 0xc7251d, rond("#8a5a33"));
export const huile = () => bouteille(0xeebb33, 0xf3f7f3, tournesol);
export const huileDePalme = () => bouteille(0xc8391a, 0x2a1018, rond("#d4602c"));
export const vinaigre = () => bouteille(0xe9e3c4, 0x17594a, rond("#a9c768"));

export function pot(couleur: number, couvercle: number, motif: (g: CanvasRenderingContext2D, x: number) => void): T.Group {
  const etiquette = dessin(512, 200, (g) => {
    g.fillStyle = "#fbfdfb";
    g.fillRect(0, 0, 512, 200);
    g.translate(0, -28);
    imprimer(g, motif, 0.45);
  });
  return groupe(
    forme(tour([[0.001, 0], [0.92, 0], [1, 0.1], [1, 1.45], [0.85, 1.65], [0.001, 1.65]], 36), couleur),
    poser(forme(new T.CylinderGeometry(1.02, 1.02, 0.85, 40, 1, true), aplat(0xffffff, { map: etiquette }), 0), 0, 0.78, 0, 0, FACE, 0),
    poser(anneau(1.02, 0.022), 0, 0.355, 0),
    poser(anneau(1.02, 0.022), 0, 1.205, 0),
    poser(forme(cylindre(0.98, 0.98, 0.34, 36), couvercle, 0.045), 0, 1.8, 0),
  );
}
const cacahuete = (g: CanvasRenderingContext2D, x: number) => {
  g.fillStyle = "#c98a3c";
  for (const d of [-26, 26]) {
    g.beginPath();
    g.ellipse(x + d, 128, 36, 29, 0, 0, 7);
    g.fill();
  }
};
export const pateArachide = () => pot(0xb9773a, 0xa3154f, cacahuete);
export const moutarde = () => pot(0xd9a72a, 0x17594a, rond("#d9a72a"));
export function concentre(): T.Group {
  return groupe(
    forme(cylindre(0.95, 0.95, 1.7, 36), 0xc7251d),
    forme(cylindre(0.97, 0.97, 0.75, 36), 0xfbfdfb, 0),
    ...[-0.375, 0.375].map((y) => poser(anneau(0.97, 0.022), 0, y, 0)),
    poser(forme(boule(0.3), 0xc7251d, 0.03), 0.5, 0, 0.78),
    poser(forme(cylindre(1, 1, 0.12, 36), 0xd9dfda, 0.04), 0, 0.88, 0),
  );
}

/** Un petit bol émaillé, avec quelque chose dedans. */
export function coupelle(...dedans: T.Object3D[]): T.Group {
  return groupe(
    forme(tour([[0.001, 0], [0.62, 0], [0.7, 0.08], [1.25, 0.62]], 40), 0xf3f7f3),
    forme(tour([[1.22, 0.64], [0.6, 0.16], [0.001, 0.14]], 40), aplat(0xe6eee8, { side: T.DoubleSide }), 0),
    poser(anneau(1.23, 0.07, 0x17594a, 0.04), 0, 0.64, 0),
    ...dedans,
  );
}
export const monticule = (couleur: number) => forme(tour([[1.1, 0.5], [0.8, 0.85], [0.4, 1.08], [0.001, 1.15]], 32), aplat(couleur, { side: T.DoubleSide }), 0.03);
export function semis(couleurs: number[], n: number, geo: T.BufferGeometry): T.InstancedMesh {
  const m = new T.InstancedMesh(geo, aplat(0xffffff), n);
  const o = new T.Object3D();
  const c = new T.Color();
  for (let i = 0; i < n; i++) {
    const q = 1.02 * Math.sqrt(hasard());
    const a = hasard(6.28);
    o.position.set(q * Math.cos(a), 0.52 + 0.64 * (1 - (q / 1.1) ** 1.6), q * Math.sin(a));
    o.rotation.set(1.57, hasard(6.28), 0, "YXZ");
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
    m.setColorAt(i, c.set(couleurs[i % couleurs.length]));
  }
  return m;
}
export const BLANC = [0xfffdf6, 0xf3ead6, 0xfff9ea];
export const riz = (long: number) => coupelle(monticule(0xefe4cb), semis(BLANC, long > 0.1 ? 260 : 420, new T.CapsuleGeometry(0.035, long, 2, 6)));
export const poudre = (couleur: number) => coupelle(monticule(couleur));
export const perles = (couleurs: number[], r = 0.075, n = 260) => coupelle(monticule(couleurs[0]), semis(couleurs, n, new T.SphereGeometry(r, 8, 6)));
export const creme = (couleur = 0xfffdf6) => coupelle(poser(forme(tour([[1.1, 0.55], [0.7, 0.62], [0.001, 0.6]], 32), aplat(couleur, { side: T.DoubleSide }), 0.02), 0, 0, 0), ligne([[-0.6, 0.63, 0], [-0.2, 0.66, 0.35], [0.35, 0.66, 0.1], [0.15, 0.66, -0.35], [-0.2, 0.66, -0.15]], 0.045, 0xe3dcc8));
export function miso(): T.Group {
  const p = Array.from({ length: 46 }, (_, i) => {
    const r = 0.95 - i * 0.02;
    return [r * Math.cos(i * 0.34), 0.62 + (0.95 - r) * 0.52, r * Math.sin(i * 0.34)] as const;
  });
  return coupelle(forme(tour([[1.08, 0.5], [0.85, 0.68], [0.5, 0.86], [0.2, 1], [0.001, 1.08]], 32), aplat(0xc98237, { side: T.DoubleSide }), 0.03), ligne(p, 0.035, 0x8a4f18));
}
export function netetou(): T.Group {
  return coupelle(...[[-0.35, 0.55, 0.1, 0.42], [0.4, 0.52, 0.2, 0.4], [0.02, 0.5, -0.45, 0.4], [0.05, 0.95, 0, 0.38]].map(([x, y, z, s]) => poser(forme(new T.IcosahedronGeometry(s, 1), 0x4b2c1c, 0.04), x, y, z, hasard(3), hasard(3), 0)));
}
export const beurre = () => groupe(forme(new T.BoxGeometry(2, 0.75, 1), 0xf7df8a), poser(forme(new T.BoxGeometry(0.28, 0.75, 1), 0xfbeaa8), 1.35, -0.06, 0.1, 0, 0.25, -0.2));
export function calebasse(): T.Group {
  return groupe(
    forme(tour([[0.001, 0], [0.7, 0.05], [1.2, 0.45], [1.32, 0.95]], 40), aplat(0xc98a3c, { side: T.DoubleSide })),
    poser(forme(cylindre(1.24, 1.2, 0.06, 40), 0xfffdf6, 0), 0, 0.8, 0),
    poser(anneau(1.31, 0.06, 0xa0682a, 0.03), 0, 0.95, 0),
  );
}
export function verreDeBissap(): T.Group {
  const verre = forme(tour([[0.001, 0], [1.5, 0], [1.55, 0.1], [1.95, 5.2]], 40), aplat(0xdfeeea, { transparent: true, opacity: 0.4, side: T.DoubleSide, depthWrite: false }), 0.07);
  verre.castShadow = false;
  return groupe(
    forme(tour([[0.001, 0.2], [1.42, 0.2], [1.74, 4.2], [0.001, 4.2]], 40), 0x8e1246),
    ...[[-0.6, 4.2, 0.3, 0.4], [0.6, 4.3, -0.4, 1.1]].map(([x, y, z, r]) => poser(forme(new T.BoxGeometry(0.95, 0.95, 0.95), 0xf2d9e3, 0.045), x, y, z, 0.4, r, 0.3)),
    verre,
    poser(anneau(1.95, 0.05), 0, 5.2, 0),
  );
}
