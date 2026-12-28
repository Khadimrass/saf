/** Le bord peint de chaque bol. Six pays ont un motif à eux, les autres un motif simple aux couleurs de leur drapeau. */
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
type Frise = { bord: number; fond: string; n: number; motif: (g: Trait2D, x: number, y: number, l: number, i: number) => void };
export const FRISES: Record<string, Frise> = {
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
};

type C = readonly string[];
const etoile = (x: number, y: number, r: number, n = 5, creux = 0.42) =>
  Array.from({ length: n * 2 }, (_, k) => {
    const t = (k * Math.PI) / n - Math.PI / 2;
    const q = k % 2 ? r * creux : r;
    return [x + q * Math.cos(t), y + q * Math.sin(t)] as const;
  });
/** Des formes simples. `c` : trois ou quatre couleurs, prises l'une après l'autre. */
const MOTIFS: Record<string, { n: number; motif: (c: C) => Frise["motif"] }> = {
  dents: {
    n: 18,
    motif: (c) => (g, x, y, l, i) => {
      polygone(g, [[x - l / 2, y + 62], [x, y + 4], [x + l / 2, y + 62]], c[i % c.length]);
      polygone(g, [[x - l / 2, y - 62], [x, y - 4], [x + l / 2, y - 62]], c[(i + 1) % c.length]);
    },
  },
  losanges: {
    n: 16,
    motif: (c) => (g, x, y, l, i) => {
      polygone(g, losange(x, y, l * 0.46, 56), c[i % c.length]);
      polygone(g, losange(x, y, l * 0.22, 26), c[(i + 1) % c.length]);
    },
  },
  chevrons: {
    n: 20,
    motif: (c) => (g, x, y, l, i) => {
      for (const [k, d] of [-46, -6, 34].entries()) polygone(g, [[x - l / 2, y + d + 20], [x, y + d - 14], [x + l / 2, y + d + 20], [x + l / 2, y + d + 42], [x, y + d + 8], [x - l / 2, y + d + 42]], c[(k + (i % 2)) % c.length]);
    },
  },
  cercles: {
    n: 16,
    motif: (c) => (g, x, y, l, i) => {
      for (const [k, r] of [46, 30, 14].entries()) disque(g, x, y, r, c[(i + k) % c.length]);
      for (const s of [-1, 1]) disque(g, x + l / 2, y + s * 44, 8, c[(i + 1) % c.length]);
    },
  },
  etoiles: {
    n: 14,
    motif: (c) => (g, x, y, l, i) => {
      polygone(g, etoile(x, y + 2, 50), c[i % c.length]);
      for (const s of [-1, 1]) polygone(g, losange(x + l / 2, y + s * 34, 12, 18), c[(i + 1) % c.length]);
    },
  },
  damier: {
    n: 24,
    motif: (c) => (g, x, y, l, i) => {
      for (let k = 0; k < 3; k++) {
        const h = y - 60 + k * 40;
        if ((i + k) % 2) polygone(g, [[x - l / 2, h], [x + l / 2, h], [x + l / 2, h + 40], [x - l / 2, h + 40]], c[k % c.length]);
        else disque(g, x, h + 20, 7, c[(k + 1) % c.length]);
      }
    },
  },
  vagues: {
    n: 14,
    motif: (c) => (g, x, y, l, i) => {
      for (const [k, d] of [-34, 6, 46].entries()) {
        g.fillStyle = c[k % c.length];
        g.beginPath();
        g.moveTo(x - l / 2, y + d);
        g.bezierCurveTo(x - l / 4, y + d - 34, x + l / 4, y + d + 34, x + l / 2, y + d);
        g.lineTo(x + l / 2, y + d + 18);
        g.bezierCurveTo(x + l / 4, y + d + 52, x - l / 4, y + d - 16, x - l / 2, y + d + 18);
        g.closePath();
        encre(g);
      }
      if (i % 2) disque(g, x, y - 56, 8, c[1]);
    },
  },
  feuilles: {
    n: 14,
    motif: (c) => (g, x, y, l, i) => {
      for (const s of [-1, 1]) {
        g.fillStyle = c[(i + (s > 0 ? 1 : 0)) % c.length];
        g.beginPath();
        g.moveTo(x, y + s * 4);
        g.quadraticCurveTo(x + 46, y + s * 14, x + 34, y + s * 62);
        g.quadraticCurveTo(x - 20, y + s * 52, x, y + s * 4);
        encre(g);
      }
      disque(g, x - l / 2, y, 12, c[(i + 2) % c.length]);
    },
  },
  soleils: {
    n: 13,
    motif: (c) => (g, x, y, l, i) => {
      polygone(g, etoile(x, y, 56, 12, 0.62), c[i % c.length]);
      disque(g, x, y, 22, c[(i + 1) % c.length]);
      disque(g, x + l / 2, y, 10, c[(i + 2) % c.length]);
    },
  },
  barres: {
    n: 22,
    motif: (c) => (g, x, y, l, i) => {
      polygone(g, [[x - l * 0.32, y - 62], [x + l * 0.32, y - 62], [x + l * 0.32, y + 62], [x - l * 0.32, y + 62]], c[i % c.length]);
      if (i % 2) polygone(g, losange(x, y, l * 0.24, 30), c[(i + 1) % c.length]);
    },
  },
};

/** Le motif, le fond, puis les couleurs du drapeau. */
const AUTRES = `
benin losanges fdf8ea 1f7a4a f5c93b c9282d
burkina etoiles fdf8ea c9282d 1f7a4a f5c93b
capvert vagues f3f8fd 1f3f8a c9282d f5c93b
gambie barres fbfdfb c9282d 24458a 2f7a45
ghana dents fff8e6 c9282d f5c93b 1f6b45 2a1018
guinee chevrons fffaf0 c9282d f5c93b 1f8a55
bissau feuilles fdf8ea c9282d f5c93b 1f8a55
liberia etoiles f7f9fd 24458a c9282d
mali cercles fffaf0 1f8a45 f5d23b c9282d
mauritanie soleils fdf7e6 1f6b45 f5c93b c9282d
niger soleils fffaf2 e9772a 1f8a45
sierraleone vagues f7fbfd 2a9a4a f3f8fb 2468b0
togo damier fffaf0 1f6b52 f5d23b c9282d
algerie etoiles fbfdfb 1f6b45 c9282d
egypte barres fdf8ea c9282d 2a1018 e0b040
libye cercles fdf8f2 c9282d 2a1018 1f8a45
soudan dents fbfaf5 c9282d 1f6b45 2a1018
tunisie soleils fff7f4 d9282d f3d9cc
centrafrique etoiles f7f9fd 24458a f5c93b 2f8a45 c9282d
congo dents fffaf0 1f8a45 f5d23b d9282d
rdc losanges eef7fd 2a8fd0 f5d23b c9282d
gabon vagues fffdf2 2a9a5a f5d23b 2f68b8
guineeequatoriale feuilles f7fbf7 2f8a45 c9282d 2468b0
saotome feuilles fffaf0 1f9a45 f5d23b c9282d
tchad barres fffaf2 1f3a7a f5c93b c9282d
burundi etoiles f7fbf5 c9282d 2f9a45
comores vagues fffdf2 f5d23b c9282d 2f5fb0 2f8a45
djibouti etoiles f3fafd 6ab0e0 2fa05a c9282d
erythree feuilles f7fbf5 2f9a45 3f8fd0 c9282d f5c93b
kenya losanges fbf8f2 c9282d 1f6b3a 2a1018
maurice chevrons fbfaf5 d9282d 24458a f5c93b 2f9a55
ouganda cercles fffaf0 2a1018 f5d23b d9282d
rwanda soleils f0f9fd 2a9fd8 f5d23b 1f7a45
seychelles barres fbfdfb 1f4f9a f5d23b d9282d 2f8a4a
somalie etoiles f0f8fd 4a9fdc 2f6fb0
soudansud chevrons fbfaf5 2a1018 d9282d 1f8a45 2f68b8
tanzanie losanges fffaf0 2fa04a f5d23b 2a9fd8 2a1018
afriquesud damier fbfdfb 1f7a4a f5b52b d93a28 24388a
angola chevrons fff8ea d9282d 2a1018 f5c93b
botswana barres f0f8fd 6fb4dc 2a1018
eswatini damier f7f9fd 3a5fb0 f5d23b b01f30
lesotho dents f7fafd 1f3a8a 1f9a4a 2a1018
malawi soleils fff8f2 d9282d 1f7a3a 2a1018
mozambique dents fffaf0 1f8a6a f5d23b d9282d 2a1018
namibie soleils f7f9fd 24388a f5c93b d9282d 1f9a4a
zambie feuilles f7fbf5 2f9a3a d9282d e98a2c 2a1018
zimbabwe chevrons fffaf0 2f9a3a f5d23b d9282d 2a1018`;
for (const l of AUTRES.trim().split("\n")) {
  const [pays, forme, fond, ...c] = l.split(" ");
  const { n, motif } = MOTIFS[forme];
  // Un nombre de motifs multiple du nombre de couleurs : la ronde se referme sans accroc
  FRISES[pays] = { bord: parseInt(c[0], 16), fond: `#${fond}`, n: Math.round(n / (c.length * 2)) * c.length * 2, motif: motif(c.map((x) => `#${x}`)) };
}
