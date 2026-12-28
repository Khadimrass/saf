import * as T from "three";
import { groupe, V } from "./materiaux";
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

export const Q = Math.PI / 2;

/** Pose un objet sur la nourriture, à plat selon rx et rz, puis tourné de ry. */
export function sur(x: number, z: number, haut: number, objet: T.Object3D, ry = 0, rx = 0, rz = 0, bombe = 0.55): T.Group {
  const g = groupe(objet);
  objet.rotation.set(rx, 0, rz);
  g.position.set(x, o.surface(Math.hypot(x, z), bombe) + haut, z);
  g.rotation.y = ry;
  return g;
}
export const objet = (id: string, ancre: [number, number, number], leve: number, ...parties: T.Object3D[]): Objet => ({ id, ancre: V(...ancre), leve, parties });
export const echange = (id: string, place: [number, number, number], pays: T.Object3D, ici: T.Object3D, haut = 0.95): Echange => ({ id, pays, ici, place: V(...place), ancre: V(place[0], place[1] + haut, place[2]) });
export const auSol = (id: string, place: [number, number, number], quoi: T.Object3D, haut = 0.95): Objet => {
  quoi.position.set(...place);
  return objet(id, [place[0], place[1] + haut, place[2]], 0, quoi);
};

/** Le même objet posé à plusieurs endroits du bol. Chaque place : x, z, et l'angle si on veut le choisir. */
export const semis = (places: readonly (readonly [number, number, number?])[], faire: (i: number) => T.Object3D, haut: number, { rx = 0, rz = 0, bombe = 0.55 } = {}) =>
  places.map(([x, z, ry], i) => sur(x, z, haut, faire(i), ry ?? i * 1.9, rx, rz, bombe));
export function taille<O extends T.Object3D>(quoi: O, k: number): T.Group {
  quoi.scale.multiplyScalar(k);
  return groupe(quoi);
}
/** Un objet seul, tourné comme on veut, pour les vignettes. */
export function couche(quoi: T.Object3D, rx: number, ry: number, rz: number): T.Group {
  const g = sur(0, 0, 0, quoi, ry, rx, rz);
  g.position.set(0, 0, 0);
  return g;
}
