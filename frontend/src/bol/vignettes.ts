import { DECORS, PRODUITS } from "./plats";
import { photographier } from "./scene";

/** Chargé par scripts/vignettes.py, jamais par le site. */
Object.assign(window, { vignettes: { produits: Object.keys(PRODUITS), plats: Object.keys(DECORS), photographier } });
