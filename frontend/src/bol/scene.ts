import * as T from "three";
import { dessin, ENCRE, groupe, plein, semer, V } from "./materiaux";
import { DECORS, type Decor, PRODUITS } from "./plats";

export type Mode = "pays" | "ici";
export type Commandes = {
  choisir: (id: string | null) => void;
  mode: (m: Mode) => void;
  plat: (id: string) => void;
  separer: (oui: boolean) => void;
  tourner: (sens: 1 | -1) => void;
  zoomer: (k: number) => void;
  recadrer: () => void;
  detruire: () => void;
};
type Options = { toile: HTMLCanvasElement; scene: HTMLElement; plat: string; mode: Mode; choisi: string | null; surChoix: (id: string | null) => void };

const HAUT = 0.88;
const COTE = 0.42;
const [BAS_MIN, BAS_MAX] = [0.35, 1.35];
const [ZOOM_MIN, ZOOM_MAX] = [0.7, 3];
const BOLS_GARDES = 6;

type Cadre = { x0: number; x1: number; y0: number; y1: number };
/** La place que prend un nom, à droite ou à gauche de son point. */
export function cadre(x: number, y: number, large: number, cote: "droite" | "gauche"): Cadre {
  const x0 = cote === "droite" ? x + 14 : x - 14 - large;
  return { x0, x1: x0 + large, y0: y - 17, y1: y + 17 };
}
/** De quel côté écrire un nom sans sortir de la scène ni couvrir un autre nom ; null s'il n'y a pas de place. */
export function placer(x: number, y: number, large: number, L: number, poses: Cadre[]): "droite" | "gauche" | null {
  for (const cote of ["droite", "gauche"] as const) {
    const c = cadre(x, y, large, cote);
    if (c.x0 >= 5 && c.x1 <= L - 5 && !poses.some((p) => c.x0 < p.x1 && c.x1 > p.x0 && c.y0 < p.y1 && c.y1 > p.y0)) return cote;
  }
  return null;
}

/** Passé la limite, le geste résiste comme un élastique, et la vue revient quand on lâche. */
export function elastique(v: number, min: number, max: number, jeu: number): number {
  if (v < min) return min - ((min - v) * jeu) / (min - v + jeu);
  if (v > max) return max + ((v - max) * jeu) / (v - max + jeu);
  return v;
}
/** Un petit rebond : l'objet dépasse sa taille avant de se poser. */
export const rebond = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2);
const borner = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function moteur(toile: HTMLCanvasElement, options: T.WebGLRendererParameters = {}): T.WebGLRenderer {
  const r = new T.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, ...options });
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFShadowMap;
  r.setClearColor(0, 0);
  return r;
}
function eclairer(s: T.Scene, finesse: number) {
  const soleil = new T.DirectionalLight(0xffffff, 2.35);
  soleil.position.set(-7, 14, 5);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(finesse, finesse);
  Object.assign(soleil.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 });
  soleil.shadow.bias = -0.0008;
  soleil.shadow.normalBias = 0.05;
  s.add(soleil, new T.AmbientLight(0xfff4ee, 1.05));
}
function viser(c: T.OrthographicCamera, cible: T.Vector3, cote: number, haut: number) {
  const d = 40;
  c.position.set(cible.x + d * Math.sin(cote) * Math.cos(haut), cible.y + d * Math.sin(haut), cible.z + d * Math.cos(cote) * Math.cos(haut));
  c.lookAt(cible);
}
function carrelage(): T.Object3D[] {
  const joints = dessin(1024, 1024, (g) => {
    g.strokeStyle = "rgba(23,89,74,.34)";
    g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i <= 16; i++) {
      g.moveTo(i * 64, 0);
      g.lineTo(i * 64, 1024);
      g.moveTo(0, i * 64);
      g.lineTo(1024, i * 64);
    }
    g.stroke();
    g.globalCompositeOperation = "destination-in";
    const fondu = g.createRadialGradient(512, 512, 200, 512, 512, 512);
    fondu.addColorStop(0, "#000");
    fondu.addColorStop(1, "transparent");
    g.fillStyle = fondu;
    g.fillRect(0, 0, 1024, 1024);
  });
  const sol = new T.Mesh(new T.PlaneGeometry(36, 36), Object.assign(plein(0xffffff), { map: joints, transparent: true, depthWrite: false }));
  const ombre = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: ENCRE, opacity: 0.17 }));
  ombre.receiveShadow = true;
  [sol, ombre].forEach((m, i) => {
    m.rotation.x = -Math.PI / 2;
    m.position.y = -0.03 + i * 0.01;
    m.renderOrder = i - 2;
  });
  return [sol, ombre];
}

type Pose = { o: T.Object3D; p: T.Vector3; leve: number; retard: number };
type Monte = Decor & { racine: T.Group; poses: Pose[]; places: { e: Decor["echanges"][number]; pays: T.Group; ici: T.Group }[]; ancres: Map<string, { p: T.Vector3; leve: number }> };

/** Installe un plat : chaque objet garde sa place, pour pouvoir le soulever et l'y reposer. */
function monter(id: string): Monte {
  semer(7);
  const d = DECORS[id]();
  const racine = groupe(...d.fixe);
  const poses: Pose[] = [];
  const ancres = new Map<string, { p: T.Vector3; leve: number }>();
  d.objets.forEach((x, i) => {
    ancres.set(x.id, { p: x.ancre, leve: x.leve });
    for (const [j, o] of x.parties.entries()) {
      o.userData.id = x.id;
      racine.add(o);
      if (!(o instanceof T.InstancedMesh)) poses.push({ o, p: o.position.clone(), leve: x.leve, retard: i * 0.07 + j * 0.03 });
    }
  });
  const places = d.echanges.map((e) => {
    const [pays, ici] = [groupe(e.pays), groupe(e.ici)];
    const g = groupe(pays, ici);
    g.position.copy(e.place);
    g.userData.id = e.id;
    racine.add(g);
    ancres.set(e.id, { p: e.ancre, leve: 0 });
    return { e, pays, ici };
  });
  return { ...d, racine, poses, places, ancres };
}

export function installer({ toile, scene, plat, mode, choisi, surChoix }: Options): Commandes | null {
  let r: T.WebGLRenderer;
  try {
    r = moteur(toile);
  } catch {
    return null; // pas de 3D sur cet appareil : l'image fixe reste en place
  }
  const calme = matchMedia("(prefers-reduced-motion: reduce)");
  const s = new T.Scene();
  eclairer(s, scene.clientWidth < 560 ? 1024 : 2048);
  s.add(...carrelage());
  const montes = new Map<string, Monte>();
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 120);
  const cible = { cote: COTE, haut: HAUT, zoom: 1, ouvert: 0, ici: mode === "ici" ? 1 : 0, centre: V(0, 0, 0) };
  const vue = { ...cible, centre: V(0, 0, 0) };
  const CLES = ["cote", "haut", "zoom", "ouvert", "ici"] as const;
  let [L, H, image, avant, chute, touche] = [1, 1, 0, 0, 0, 0];
  let fini = false;
  let actuel: Monte;
  let aime = choisi;
  let elan = 0;
  const v = V(0, 0, 0);

  function caler() {
    for (const k of CLES) vue[k] = cible[k];
    vue.centre.copy(cible.centre);
    chute = touche = 1e3;
    elan = 0;
  }
  function reveiller() {
    if (image || fini) return;
    avant = 0;
    image = requestAnimationFrame(dessiner);
  }
  function cadrer(id: string | null) {
    const a = id ? actuel.ancres.get(id) : null;
    if (a) cible.centre.copy(a.p).lerp(actuel.centre, 0.35);
    else cible.centre.copy(actuel.centre);
    cible.zoom = a ? 1.45 : 1;
  }

  function dessiner(t: number) {
    image = 0;
    if (fini) return;
    // Le temps se compte d'une image à l'autre, jamais depuis la fin du dessin : sur un appareil lent, il n'avancerait plus
    const dt = avant ? borner((t - avant) / 1000, 0, 0.1) : 1 / 60;
    avant = t;
    chute += dt;
    touche += dt;
    if (Math.abs(elan) > 0.02 && !doigt) {
      cible.cote += elan * dt;
      elan *= Math.exp(-4 * dt);
    } else if (!doigt) elan = 0;
    if (calme.matches) caler();
    const pas = 1 - Math.exp(-9.5 * dt);
    let bouge = elan !== 0;
    for (const k of CLES) {
      vue[k] += (cible[k] - vue[k]) * pas;
      if (Math.abs(cible[k] - vue[k]) > 0.0008) bouge = true;
      else vue[k] = cible[k];
    }
    vue.centre.lerp(cible.centre, pas);
    if (vue.centre.distanceTo(cible.centre) > 0.004) bouge = true;
    else vue.centre.copy(cible.centre);

    // Les ingrédients tombent dans le bol à l'ouverture d'un plat, et celui qu'on touche sursaute
    for (const { o, p, leve, retard } of actuel.poses) {
      const k = rebond((chute - retard) / 0.42);
      const saut = o.userData.id === aime && touche < 0.36 ? Math.sin((touche / 0.36) * Math.PI) : 0;
      const loin = 1 + (leve ? 0.16 * vue.ouvert : 0);
      o.position.set(p.x * loin, p.y + leve * vue.ouvert + (1 - k) * 5 + saut * 0.28, p.z * loin);
      o.scale.setScalar(k > 0.02 ? 1 + saut * 0.07 : 0.001);
      if (chute < retard + 0.42) bouge = true;
    }
    if (touche < 0.36) bouge = true;
    for (const { e, pays, ici } of actuel.places) {
      const dansLeBol = e.pays instanceof T.InstancedMesh;
      const saut = e.id === aime && touche < 0.36 ? Math.sin((touche / 0.36) * Math.PI) * 0.08 : 0;
      const [a, b] = [rebond(1 - vue.ici * 2), rebond(vue.ici * 2 - 1)];
      pays.visible = vue.ici < 0.5;
      ici.visible = !pays.visible;
      if (dansLeBol) continue;
      pays.scale.setScalar(Math.max(0.001, a + saut));
      ici.scale.setScalar(Math.max(0.001, b + saut));
    }

    const demi = Math.max(actuel.taille, ((actuel.taille + 1.2) * H) / L) / vue.zoom;
    Object.assign(cam, { top: demi, bottom: -demi, left: (-demi * L) / H, right: (demi * L) / H });
    viser(cam, vue.centre, vue.cote, vue.haut);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    r.render(s, cam);
    etiqueter();
    if (bouge) image = requestAnimationFrame(dessiner);
  }

  /**
   * Les étiquettes sont de vrais boutons HTML, posés sur le point de l'objet qu'ils nomment.
   * Deux noms ne se couvrent jamais : le moins important passe de l'autre côté du point, ou s'efface et ne garde que lui.
   */
  function etiqueter() {
    const petit = L < 560;
    const rang = (b: HTMLElement) => (b.dataset.ancre === aime ? 0 : b.classList.contains("est-remplace") ? 1 : 2);
    const poses: Cadre[] = [];
    for (const b of [...scene.querySelectorAll<HTMLElement>("[data-ancre]")].sort((m, n) => rang(m) - rang(n))) {
      const a = actuel.ancres.get(b.dataset.ancre!);
      if (!a) {
        b.style.visibility = "hidden";
        continue;
      }
      v.copy(a.p);
      if (a.leve) v.set(v.x * (1 + 0.16 * vue.ouvert), v.y + a.leve * vue.ouvert, v.z * (1 + 0.16 * vue.ouvert));
      v.project(cam);
      const x = ((v.x + 1) / 2) * L;
      const y = ((1 - v.y) / 2) * H;
      const dedans = x >= 5 && x <= L - 5 && y >= 5 && y <= H - 5;
      const nom = b.querySelector<HTMLElement>(".etiquette__nom")!.offsetWidth;
      const cote = petit && rang(b) > (aime === null ? 1 : 0) ? null : placer(x, y, nom, L, poses);
      if (cote && dedans) poses.push(cadre(x, y, nom, cote));
      b.classList.toggle("est-discret", !cote);
      b.classList.toggle("est-retourne", cote === "gauche");
      b.style.transform = `translate(${(cote === "gauche" ? x - nom - 14 : x - 22).toFixed(1)}px, ${(y - 22).toFixed(1)}px)`;
      b.style.visibility = dedans ? "visible" : "hidden";
    }
  }

  function montrer(id: string) {
    if (!montes.has(id)) {
      // Avec 83 plats, on ne garde que les derniers bols vus : le reste rend sa mémoire
      for (const [k, m] of montes) {
        if (montes.size < BOLS_GARDES) break;
        if (m === actuel) continue;
        montes.delete(k);
        s.remove(m.racine);
        m.racine.traverse((x) => {
          if (x instanceof T.Mesh) (x.geometry as T.BufferGeometry).dispose();
          if (x instanceof T.InstancedMesh) x.dispose();
        });
      }
      const m = monter(id);
      montes.set(id, m);
      s.add(m.racine);
    }
    for (const [k, m] of montes) m.racine.visible = k === id;
    actuel = montes.get(id)!;
    chute = 0;
    cible.ouvert = 0;
    cadrer(aime);
    vue.centre.copy(cible.centre);
    reveiller();
  }

  const mesure = new ResizeObserver(() => {
    [L, H] = [scene.clientWidth, scene.clientHeight];
    if (!L || !H) return;
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    r.setSize(L, H, false);
    reveiller();
  });

  type Geste = { x: number; y: number; cote: number; haut: number; chemin: number; dernier: number; quand: number };
  let doigt: Geste | null = null;
  const doigts = new Map<number, { x: number; y: number }>();
  let ecart = 0;
  let zoomDepart = 1;
  const distance = () => {
    const [a, b] = [...doigts.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const viseur = new T.Raycaster();
  const ecoute = new AbortController();
  const sur = <K extends keyof HTMLElementEventMap>(type: K, f: (e: HTMLElementEventMap[K]) => void) => toile.addEventListener(type, f, { signal: ecoute.signal });

  sur("pointerdown", (e) => {
    doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    toile.setPointerCapture(e.pointerId);
    if (doigts.size === 2) {
      ecart = distance();
      zoomDepart = cible.zoom;
    }
    elan = 0;
    doigt = { x: e.clientX, y: e.clientY, cote: cible.cote, haut: cible.haut, chemin: 0, dernier: e.clientX, quand: performance.now() };
  });
  sur("pointermove", (e) => {
    if (!doigts.has(e.pointerId) || !doigt) return;
    doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (doigts.size === 2) {
      cible.zoom = elastique((zoomDepart * distance()) / ecart, ZOOM_MIN, ZOOM_MAX, 0.4);
      doigt.chemin = 99;
      return reveiller();
    }
    const [dx, dy] = [e.clientX - doigt.x, e.clientY - doigt.y];
    doigt.chemin = Math.max(doigt.chemin, Math.hypot(dx, dy));
    cible.cote = doigt.cote - dx * 0.008;
    cible.haut = elastique(doigt.haut + dy * 0.005, BAS_MIN, BAS_MAX, 0.16);
    const t = performance.now();
    if (t - doigt.quand > 12) {
      elan = borner(((-(e.clientX - doigt.dernier) * 0.008) / (t - doigt.quand)) * 1000, -6, 6);
      doigt.dernier = e.clientX;
      doigt.quand = t;
    }
    reveiller();
  });
  sur("pointerup", (e) => {
    if (doigt && doigt.chemin < 6 && doigts.size === 1) {
      const b = toile.getBoundingClientRect();
      viseur.setFromCamera(new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), cam);
      let o: T.Object3D | null = viseur.intersectObject(actuel.racine, true).find((x) => x.object.visible && x.object.parent?.visible)?.object ?? null;
      while (o && !o.userData.id) o = o.parent;
      surChoix(o ? (o.userData.id as string) : null);
    }
    lacher(e);
  });
  function lacher(e: PointerEvent) {
    doigts.delete(e.pointerId);
    if (doigt && performance.now() - doigt.quand > 80) elan = 0;
    doigt = null;
    cible.haut = borner(cible.haut, BAS_MIN, BAS_MAX);
    cible.zoom = borner(cible.zoom, ZOOM_MIN, ZOOM_MAX);
    reveiller();
  }
  sur("pointercancel", lacher);
  toile.addEventListener("webglcontextlost", (e) => e.preventDefault(), { signal: ecoute.signal });

  montrer(plat);
  caler();
  chute = 0;
  mesure.observe(scene);
  return {
    choisir(id) {
      if (id && id !== aime) touche = 0;
      aime = id;
      cadrer(id);
      reveiller();
    },
    mode(m) {
      cible.ici = m === "ici" ? 1 : 0;
      reveiller();
    },
    plat: montrer,
    separer(oui) {
      cible.ouvert = oui ? 1 : 0;
      reveiller();
    },
    tourner(sens) {
      elan = 0;
      cible.cote += (sens * Math.PI) / 6;
      reveiller();
    },
    zoomer(k) {
      cible.zoom = borner(cible.zoom * k, ZOOM_MIN, ZOOM_MAX);
      reveiller();
    },
    recadrer() {
      elan = 0;
      Object.assign(cible, { cote: COTE, haut: HAUT, ouvert: 0 });
      cadrer(null);
      reveiller();
    },
    detruire() {
      fini = true;
      cancelAnimationFrame(image);
      mesure.disconnect();
      ecoute.abort();
      r.dispose();
      r.forceContextLoss();
    },
  };
}

/** Photographie un produit, un plat ou la scène entière (voir scripts/vignettes.py). */
export function photographier(genre: "produit" | "plat" | "scene", nom: string, l: number, h: number): string {
  semer(11);
  const toile = document.createElement("canvas");
  const r = moteur(toile, { preserveDrawingBuffer: true });
  r.setPixelRatio(1);
  r.setSize(l, h, false);
  const s = new T.Scene();
  eclairer(s, 2048);
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  if (genre === "scene") {
    const m = monter(nom);
    for (const p of m.places) p.pays.visible = false;
    s.add(m.racine, ...carrelage());
    const demi = m.taille;
    Object.assign(cam, { top: demi, bottom: -demi, left: (-demi * l) / h, right: (demi * l) / h });
    viser(cam, m.centre, COTE, HAUT);
  } else {
    let o: T.Object3D;
    if (genre === "plat") {
      const d = DECORS[nom]();
      const dansLeBol = d.objets.flatMap((x) => (x.leve || x.parties[0] instanceof T.InstancedMesh ? x.parties : []));
      o = groupe(...d.fixe, ...dansLeBol, ...d.echanges.filter((e) => e.place.lengthSq() === 0).map((e) => e.ici));
    } else o = PRODUITS[nom]();
    s.add(o);
    o.updateMatrixWorld(true);
    const milieu = new T.Box3().setFromObject(o).getCenter(V(0, 0, 0));
    viser(cam, milieu, 0.5, 0.72);
    cam.updateMatrixWorld();
    const v = V(0, 0, 0);
    const boite = new T.Box2();
    o.traverse((m) => {
      if (!(m instanceof T.Mesh) || m instanceof T.InstancedMesh) return;
      const p = m.geometry.attributes.position as T.BufferAttribute;
      for (let i = 0; i < p.count; i += 2) {
        v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
        boite.expandByPoint(new T.Vector2(v.x, v.y));
      }
    });
    const c = boite.getCenter(new T.Vector2());
    const t = boite.getSize(new T.Vector2());
    const demi = Math.max(t.y / 2, ((t.x / 2) * h) / l) * 1.06;
    Object.assign(cam, { top: c.y + demi, bottom: c.y - demi, left: c.x - (demi * l) / h, right: c.x + (demi * l) / h });
  }
  cam.updateProjectionMatrix();
  r.render(s, cam);
  const url = toile.toDataURL("image/png");
  r.dispose();
  r.forceContextLoss();
  return url;
}
