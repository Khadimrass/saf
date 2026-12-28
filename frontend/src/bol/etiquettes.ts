import { etiquettesDe, recettes } from "./recettes";

/** Les ingrédients qui portent une étiquette dans la scène, plat par plat. Les autres se touchent directement. */
export const ETIQUETTES: Record<string, string[]> = {
  thieb: ["thiof", "gombo", "manioc", "riz_brise", "guedj", "netetou"],
  yassa: ["poulet", "oignon", "citron", "olives", "riz_brise", "moutarde"],
  mafe: ["boeuf", "carotte", "patate_douce", "chou", "pate_arachide", "riz_brise"],
  kandja: ["gombo", "riz_brise", "guedj", "netetou", "huile_palme", "kethiakh"],
  thiakry: ["semoule_mil", "lait_caille", "raisins_secs", "sucre", "muscade"],
  yapp: ["agneau", "riz_brise", "carotte", "oignon", "moutarde", "poivre"],
  domoda: ["boeuf", "carotte", "patate_douce", "farine", "riz_brise", "citron"],
  kaldu: ["thiof", "gombo", "citron", "riz_brise", "oseille_guinee"],
  ngalakh: ["semoule_mil", "bouye", "raisins_secs", "pate_arachide", "fleur_oranger", "sucre"],
  tajine: ["poulet", "olives", "oignon", "safran", "citron_confit", "smen"],
  couscous: ["couscous", "agneau", "carotte", "potiron", "chou", "smen", "ras_el_hanout"],
  harira: ["pois_chiches", "agneau", "coriandre", "citron", "celeri", "smen"],
  the: ["menthe", "the_vert", "sucre"],
  attieke: ["thon", "tomate", "concombre", "oignon", "attieke", "huile"],
  alloco: ["plantain", "oeuf", "tomate", "huile", "kaani"],
  kedjenou: ["poulet", "aubergine", "tomate", "gingembre", "attieke"],
  ndole: ["ndole", "crevettes", "boeuf", "plantain", "arachides"],
  poulet_dg: ["poulet", "plantain", "haricots_verts", "poivron", "tomate", "gingembre"],
  koki: ["niebe", "plantain", "kaani", "huile_palme"],
  jollof: ["riz_long", "poulet", "tomate", "poivron", "curry", "concentre_tomate"],
  egusi: ["egusi", "epinards", "boeuf", "huile_palme", "netetou", "igname"],
  suya: ["boeuf", "oignon", "tomate", "arachides", "piment_poudre", "gingembre_poudre"],
  doro: ["poulet", "oeuf", "berbere", "niter_kibbeh", "injera", "gingembre"],
  misir: ["lentilles_corail", "berbere", "niter_kibbeh", "injera", "ail"],
  atkilt: ["chou", "carotte", "pomme_de_terre", "injera", "curcuma"],
  bissap: ["menthe", "bissap", "gingembre", "sucre"],
};
for (const [plat, r] of recettes) ETIQUETTES[plat] = etiquettesDe(r);
