import * as T from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Le trait et l'ombre de la bande dessinée : trois tons de lumière, et un contour à l'encre autour de chaque objet. */
export const ENCRE = 0x2a1018;

let graine = 7;
export const semer = (n: number) => void (graine = n);
/** Un hasard qui donne toujours le même bol. */
export function hasard(a = 1, b?: number): number {
  graine = (graine * 16807) % 2147483647;
  const r = graine / 2147483647;
  return b === undefined ? r * a : a + r * (b - a);
}

export const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z);

const tons = new T.DataTexture(new Uint8Array([95, 95, 95, 255, 185, 185, 185, 255, 255, 255, 255, 255]), 3, 1);
tons.minFilter = tons.magFilter = T.NearestFilter;
tons.needsUpdate = true;

export const aplat = (color: number, plus: T.MeshToonMaterialParameters = {}) => new T.MeshToonMaterial({ color, gradientMap: tons, ...plus });
export const plein = (color: number) => new T.MeshBasicMaterial({ color });

const contours = new Map<number, T.MeshBasicMaterial>();
/** Le contour est le même objet, un peu plus gros, vu de l'intérieur. */
function contour(trait: number): T.MeshBasicMaterial {
  const deja = contours.get(trait);
  if (deja) return deja;
  const m = new T.MeshBasicMaterial({ color: ENCRE, side: T.BackSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = position + normalize(normal) * ${trait.toFixed(3)};`);
  };
  m.customProgramCacheKey = () => `encre${trait}`;
  contours.set(trait, m);
  return m;
}

type Matiere = number | T.Material;

/** Un objet dessiné : sa forme, sa couleur, et l'épaisseur du trait (0 : sans contour). */
export function forme(geo: T.BufferGeometry, matiere: Matiere, trait = 0.05): T.Mesh {
  const m = new T.Mesh(geo, typeof matiere === "number" ? aplat(matiere) : matiere);
  m.castShadow = true;
  m.receiveShadow = true;
  if (trait) {
    let g = geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== "position") g.deleteAttribute(k);
    g = mergeVertices(g, 1e-3);
    g.computeVertexNormals();
    const o = new T.Mesh(g, contour(trait));
    o.raycast = () => {};
    m.add(o);
  }
  return m;
}

export function groupe(...enfants: T.Object3D[]): T.Group {
  const g = new T.Group();
  if (enfants.length) g.add(...enfants);
  return g;
}

export function poser<O extends T.Object3D>(o: O, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0): O {
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  return o;
}

type P2 = readonly [number, number];
type P3 = readonly [number, number, number];

export const tour = (pts: readonly P2[], seg = 48, debut = 0, angle = Math.PI * 2) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), seg, debut, angle);

export function ligne(pts: readonly P3[], r = 0.028, color = ENCRE): T.Mesh {
  return forme(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), 20, r, 6), plein(color), 0);
}

/** Un anneau posé à plat. */
export function anneau(r: number, epaisseur: number, matiere: Matiere = plein(ENCRE), trait = 0): T.Mesh {
  return forme(new T.TorusGeometry(r, epaisseur, 8, 56).rotateX(Math.PI / 2), matiere, trait);
}

export function dessin(l: number, h: number, tracer: (g: CanvasRenderingContext2D, l: number, h: number) => void): T.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = l;
  c.height = h;
  tracer(c.getContext("2d")!, l, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export const decoupe = (tracer: (s: T.Shape) => void, epaisseur: number, bord = 0.02) => {
  const s = new T.Shape();
  tracer(s);
  return new T.ExtrudeGeometry(s, { depth: epaisseur, bevelEnabled: true, bevelSize: bord, bevelThickness: bord, bevelSegments: 1, curveSegments: 14 });
};

export const boule = (r: number, sx = 1, sy = 1, sz = 1) => new T.SphereGeometry(r, 24, 16).scale(sx, sy, sz);
export const cylindre = (haut: number, bas: number, h: number, seg = 24) => new T.CylinderGeometry(haut, bas, h, seg);
