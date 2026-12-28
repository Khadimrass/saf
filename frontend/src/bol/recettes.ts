/**
 * Les bols des nouveaux plats, décrits en quelques mots. assembler.ts en fait des objets 3D.
 *
 * plat | pays | vaisselle | couleur du fond | bombé | ce qui couvre le fond | dans le bol | autour | remplacements
 * Dans le bol : ingrédient=pièce:nombre, du plus important au plus discret. La pièce s'appelle comme l'ingrédient si on ne la précise pas.
 * Une place choisie à la main s'écrit @x,z ; sinon les pièces se rangent toutes seules.
 * Remplacements : produit du pays>produit d'ici.
 */
export const RECETTES = `
amiwo | benin | bol | f3ead6 | 0.1 | | farine_mais=pate_rouge poulet:2 tomate:4 oignon:4 kaani | concentre_tomate gingembre ail |
to | burkina | bol | 6f8a34 | 0.05 | | farine_mil=pate_mil boeuf:3 gombo:5 tomate:2 kaani | | farine_mil>farine_mais netetou>miso
riz_gras | burkina | bol | c4521c | 0.55 | riz_long=riz_rouge | poulet:2 carotte:3 chou aubergine kaani oignon:3 | concentre_tomate tomate |
cachupa | capvert | bol | c98a3c | 0.2 | mais=grains_mais | poulet:2 manioc:2 patate_douce:2 haricots_rouges:16 chou=chou_cuit:5 | laurier | linguica>sucuk
domoda_gambien | gambie | bol | a8622a | 0.2 | | boeuf:4 potiron:3 kaani oignon:3 | pate_arachide riz_long citron |
waakye | ghana | bol | 7a3f34 | 0.5 | riz_long=riz_brun | oeuf:3 niebe:22 plantain:5 | tomate gingembre | feuilles_sorgho>bicarbonate
kelewele | ghana | bol | f3ead6 | 0.1 | | plantain=plantain_de:26 arachides:9 | gingembre piment_poudre clou_girofle |
feuilles_guinee | guinee | bol | 3f5f2a | 0.25 | | boeuf:4 maquereau_fume:2 kaani oignon:3 | riz_brise | feuilles_patate>epinards huile_palme>huile+paprika
mancarra | bissau | bol | b87434 | 0.2 | | poulet:3 gombo:4 tomate:3 kaani | pate_arachide riz_long citron_vert |
palava | liberia | bol | 4a5a24 | 0.2 | | poulet:2 maquereau_fume crevettes:3 oignon:3 kaani | corete riz_long | huile_palme>huile+paprika
fakoye | mali | bol | 2f3a1e | 0.15 | | agneau:5 tomate:2 oignon:3 kaani | corete riz_long | beurre_karite>huile netetou>miso
marou | mauritanie | bol | d9b05a | 0.5 | riz_long=riz_dore | agneau:4 carotte:3 pomme_de_terre:3 oignon:4 laurier | concentre_tomate poivre |
dambou | niger | bol | c9b45a | 0.7 | couscous | arachides:12 oignon:5 kaani | huile | moringa>chou_vert
plasas | sierraleone | bol | 3a5a2a | 0.25 | | boeuf:4 maquereau_fume:2 oignon:3 kaani | pate_arachide | feuilles_manioc>epinards huile_palme>huile+paprika
gboma | togo | bol | 5a7a34 | 0.2 | | farine_mais=pate_mais boeuf:3 crevettes:3 tomate:3 kaani | gingembre | gboma>epinards
chorba | algerie | bol | c4502a | 0.05 | | agneau:3 pois_chiches:12 frik=grains_frik:30 coriandre:12 celeri=celeri_coupe:4 | citron menthe | ras_el_hanout>cumin+gingembre_poudre
koshari | egypte | bol | 9a6a3a | 0.6 | riz_long=riz_lentilles | oignon=oignons_frits macaronis:9 pois_chiches:12 tomate=sauce:4 | lentilles vinaigre cumin |
molokhia | egypte | bol | 3f6a2a | 0.05 | | poulet:2 ail=gousse_ail:4 coriandre_moulue=points:14 | corete riz_long citron |
bazin | libye | bol | b8482a | 0.05 | | farine_orge=pate_orge agneau:4 oeuf:3 pomme_de_terre:3 | curcuma fenugrec concentre_tomate |
ful | soudan | bol | 8a5a30 | 0.2 | | oeuf:2 feves:16 tomate:3 oignon:4 | pain huile_sesame citron cumin |
lablabi | tunisie | bol | d9953f | 0.05 | | oeuf:2 pain=mouillettes:5 pois_chiches:24 | citron huile_olive cumin | harissa>pate_piment
chakchouka | tunisie | poele | c4401f | 0.05 | | oeuf=oeuf_miroir:4 poivron:7 oignon:5 tomate:3 | pain paprika | harissa>pate_piment
kanda | centrafrique | bol | c44a22 | 0.1 | | boeuf_hache=boulette:8 oignon:4 tomate:3 kaani | graines_courge riz_long ail |
moambe | congo | bol | c8622a | 0.2 | | poulet:3 epinards:9 tomate:2 kaani | | noix_palme>pate_arachide foufou>farine_mais
pondu | rdc | bol | 34522a | 0.3 | | maquereau_fume:3 aubergine poivron:4 oignon:3 | | feuilles_manioc>epinards huile_palme>huile+paprika foufou>farine_mais
liboke | rdc | planche | f6ecd6 | 0 | | tilapia=papillote | plantain gingembre tomate | tilapia>bar
nyembwe | gabon | bol | b8501f | 0.2 | | poulet:3 gombo:5 oignon:3 kaani | plantain riz_long | noix_palme>pate_arachide
pepesup | guineeequatoriale | bol | d9a04a | 0.05 | | tilapia oignon:3 tomate:3 kaani | plantain citron_vert gingembre | tilapia>bar
calulu | saotome | bol | c4702a | 0.15 | | maquereau_fume:2 crevettes:3 gombo:4 aubergine epinards:7 | riz_long tomate | huile_palme>huile+paprika
daraba | tchad | bol | b5803a | 0.2 | | patate_douce:3 gombo:6 aubergine epinards:7 tomate:2 | pate_arachide | farine_mil>farine_mais
ibiharage | burundi | bol | a8562a | 0.2 | | plantain:7 haricots_rouges:26 oignon:6 | tomate piment_poudre | huile_palme>huile+paprika
mataba | comores | bol | 5a7a4a | 0.2 | | thon=darne_frite:2 oignon:3 kaani | lait_coco riz_long | feuilles_manioc>epinards
skoudehkaris | djibouti | bol | c98236 | 0.55 | riz_long=riz_epice | agneau:5 tomate:3 oignon:5 | cardamome cannelle clou_girofle |
zigni | erythree | injera | 8c2414 | 0 | | boeuf:6 oignon:4 | | berbere>paprika+piment_poudre+fenugrec niter_kibbeh>beurre injera>lavas
sukuma | kenya | bol | 3f7a3c | 0.15 | | farine_mais=pate_mais chou_vert=lanieres_vertes:20 boeuf:3 tomate:3 | oignon ail |
githeri | kenya | bol | d99a4a | 0.25 | mais=grains_mais | haricots_rouges:26 pomme_de_terre:3 carotte=carotte_rondelle:5 coriandre:9 | curry tomate |
vindaye | maurice | bol | e0a81f | 0.15 | | thon=darne_frite:3 oignon:7 piment_rouge:2 ail=gousse_ail:4 | moutarde_graines vinaigre curcuma riz_long |
rolex | ouganda | planche | f6ecd6 | 0 | | oeuf=rolex@-0.6,-0.3 tomate:3 | chou poivron | chapati>lavas
matoke | ouganda | bol | c98a34 | 0.2 | | matoke=matoke_cuit:6 boeuf:3 tomate:3 coriandre:9 | curry gingembre | matoke>pomme_de_terre
isombe | rwanda | bol | 45632c | 0.25 | | aubergine poivron:5 oignon:4 | pate_arachide riz_long | feuilles_manioc>epinards huile_palme>huile+paprika
ladob | seychelles | bol | f7ecd2 | 0.05 | | plantain=plantain_long:4 patate_douce=patate_rondelle:4 | lait_coco vanille sucre muscade |
bariis | somalie | bol | e0a83f | 0.55 | riz_long=riz_safran | agneau:5 raisins_secs:12 oignon:4 | safran cannelle cardamome |
combo | soudansud | bol | 8a6a34 | 0.2 | | boeuf:4 epinards:12 tomate:3 | pate_arachide oignon | kisra>lavas
chipsi | tanzanie | planche | f6ecd6 | 0 | | oeuf=omelette_frites tomate:3 | pomme_de_terre chou piment_rouge |
vitumbua | tanzanie | bol | fbf6ea | 0.05 | | farine_riz=galette:7 | lait_coco sucre cardamome levure |
bobotie | afriquesud | four | 8a4a24 | 0 | | oeuf=croute laurier:4 raisins_secs:6 | boeuf_hache confiture_abricot curry riz_long |
bunny | afriquesud | planche | f6ecd6 | 0 | | pain=pain_creuse | agneau curry pomme_de_terre haricots_rouges |
muamba | angola | bol | cf6a24 | 0.2 | | poulet:3 potiron:3 gombo:4 tomate:2 kaani | farine_mais citron | huile_palme>huile+paprika
seswaa | botswana | bol | b58a5a | 0.1 | | farine_mais=pate_mais boeuf=effiloche:4 chou_vert=lanieres_vertes:10 | oignon poivre laurier |
umbidvo | eswatini | bol | 5f8a44 | 0.15 | | farine_mais=pate_mais arachides:12 tomate:4 oignon:4 | | feuilles_courge>epinards
moroho | lesotho | bol | 4a7a3c | 0.15 | | farine_mais=pate_blanche chou_vert=lanieres_vertes:16 epinards:7 oignon:3 | piment_poudre huile |
chambo | malawi | bol | f3ead6 | 0.1 | | tilapia=tilapia_frit@-0.2,0.9 farine_mais=petite_pate@0.9,-1.7 chou_vert=lanieres_vertes:9 tomate:3 oignon:3 | citron curry | tilapia>bar
matapa | mozambique | bol | 6a8548 | 0.2 | | crevettes:6 arachides:8 oignon:3 | lait_coco riz_long | feuilles_manioc>epinards
piripiri | mozambique | planche | f6ecd6 | 0 | | poulet=poulet_grille:3 pomme_de_terre=frite:9 piment_rouge:2 | citron ail paprika |
kapana | namibie | planche | f6ecd6 | 0 | | boeuf=lamelle:9 tomate:4 oignon:4 kaani | piment_poudre pain |
ifisashi | zambie | bol | 9aa04a | 0.2 | | farine_mais=pate_mais chou_vert=lanieres_vertes:18 tomate:4 | arachides oignon |
sadza | zimbabwe | bol | a04a22 | 0.1 | | farine_mais=pate_blanche boeuf:5 chou_vert=lanieres_vertes:9 tomate:2 | oignon ail |
`;
type Piece = { id: string; piece: string; n: number; ou: [number, number] | null };
export type Recette = { pays: string; vaisselle: string; fond: number; bombe: number; couvre: Piece | null; dans: Piece[]; autour: string[]; echanges: { pays: string; ici: string[] }[] };

const piece = (mot: string): Piece => {
  const [avant, n = "1"] = mot.split(":");
  const [quoi, ou] = avant.split("@");
  const [id, nom = id] = quoi.split("=");
  const [x, z] = (ou ?? "").split(",").map(Number);
  return { id, piece: nom, n: Number(n), ou: ou ? [x, z] : null };
};
const mots = (s: string) => s.split(" ").filter(Boolean);
export const recettes = new Map<string, Recette>(
  RECETTES.trim()
    .split("\n")
    .map((l) => {
      const [plat, pays, vaisselle, fond, bombe, couvre, dans, autour, echanges] = l.split("|").map((c) => c.trim());
      return [plat, { pays, vaisselle, fond: parseInt(fond, 16), bombe: Number(bombe), couvre: couvre ? piece(couvre) : null, dans: mots(dans).map(piece), autour: mots(autour), echanges: mots(echanges).map((e) => ({ pays: e.split(">")[0], ici: e.split(">")[1].split("+") })) }];
    }),
);
/** Six noms au plus : ce qui change d'abord, puis le plus important du bol, puis ce qui est posé autour. */
export const etiquettesDe = (r: Recette): string[] => [...new Set([...r.echanges.map((e) => e.pays), ...(r.couvre ? [r.couvre.id] : []), ...r.dans.slice(0, 3).map((d) => d.id), ...r.autour])].slice(0, 6);
