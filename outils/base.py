"""Écrit saf/data/ingredients.json et saf/data/plats.json à partir des tableaux ci-dessous.

C'est la partie du projet faite à la main : aucune base publique ne décrit le guedj, le yét ou le nététou.
Rôles : ce que l'ingrédient apporte au plat, de 1 (un peu) à 3 (c'est pour ça qu'on l'utilise).
Lancer : python outils/base.py
"""

import json
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "saf" / "data"

# identifiant | français | avec article | wolof | à demander en turc | espèce | rôles | disponibilité | où | nœud FlavorGraph | allergènes
INGREDIENTS = """
thiof|thiof|du mérou blanc|coof|beyaz lahos|Epinephelus aeneus|mer2 morceaux3 corse1|cherche|balikci|grouper|poisson
bar|bar|du bar||levrek|Dicentrarchus labrax|mer2 morceaux3 corse1|partout|balikci|sea_bass|poisson
daurade|daurade|de la daurade||çipura|Sparus aurata|mer2 morceaux3 corse1|partout|balikci|sea_bream|poisson
guedj|guedj|du guedj|gééj|||sel3 fermente3 mer3 corse2 morceaux1|absent||| poisson
yet|yét|du yét|yét||Cymbium|sel2 fermente3 mer3 corse3 morceaux2|absent||| mollusques
netetou|nététou|du nététou|nététu||Parkia biglobosa|fermente3 corse3 amer1|absent|||
kethiakh|kéthiakh|du kéthiakh|kéccax|||mer3 fume3 sel2 morceaux2|absent||| poisson
sauce_poisson|sauce de poisson|de la sauce de poisson||balık sosu||sel3 fermente3 mer3 corse2|cherche|market|fish_sauce|poisson
anchois|anchois au sel|des filets d’anchois||ançüez||sel3 fermente2 mer3 corse2 morceaux1|partout|market|anchovy_fillet|poisson
crevettes_sechees|crevettes séchées|des crevettes séchées|sipax|kurutulmuş karides||mer3 corse2 sel1 morceaux1|cherche|market|dried_shrimp|crustacés
maquereau_fume|maquereau fumé|du maquereau fumé||füme uskumru|Scomber scombrus|mer3 fume3 sel2 morceaux3 gras1|partout|market|smoked_mackerel|poisson
miso|miso|du miso||miso||fermente3 corse3 sel2 sucre1|cherche|market|miso|soja, gluten
sauce_soja|sauce soja|de la sauce soja||soya sosu||sel3 corse3 fermente2|partout|market|soy_sauce|soja, gluten
riz_brise|riz brisé|du riz brisé|ceeb|kırık pirinç|Oryza sativa|amidon3 collant2|partout|market|rice|
riz_jasmin|riz jasmin|du riz jasmin||yasemin pirinci|Oryza sativa|amidon3 collant1 parfum1|cherche|market|jasmine_rice|
riz_baldo|riz baldo|du riz baldo||baldo pirinç|Oryza sativa|amidon3 collant2|partout|market|arborio_rice|
gombo|gombo|des gombos|kànja|bamya|Abelmoschus esculentus|liant3 vegetal2|partout|manav|okra|
courgette|courgette|des courgettes||kabak|Cucurbita pepo|vegetal2 fondant2|partout|manav|zucchini|
manioc|manioc|du manioc|ñàmbi|manyok|Manihot esculenta|amidon3 fondant2|cherche|manav|cassava|
patate_douce|patate douce|des patates douces|pataas|tatlı patates|Ipomoea batatas|amidon2 fondant3 sucre2|partout|manav|sweet_potato|
pomme_de_terre|pomme de terre|des pommes de terre||patates|Solanum tuberosum|amidon3 fondant2|partout|manav|potato|
chou|chou|du chou|supome|lahana|Brassica oleracea|vegetal3 fondant1|partout|manav|green_cabbage|
aubergine|aubergine|des aubergines|batañse|patlıcan|Solanum melongena|vegetal2 fondant3|partout|manav|eggplant|
carotte|carotte|des carottes|karot|havuç|Daucus carota|vegetal2 sucre2 fondant1|partout|manav|carrot|
citron_vert|citron vert|des citrons verts|limoŋ|misket limonu|Citrus aurantiifolia|acide3 parfum1|cherche|manav|lime|
citron|citron|des citrons||limon|Citrus limon|acide3 parfum1|partout|manav|lemon|
kaani|kaani|du piment habanero|kaani|habanero biberi|Capsicum chinense|piquant3 parfum2|cherche|market|habanero_pepper|
piment_rouge|piment rouge|du piment rouge fort||acı kırmızı biber|Capsicum annuum|piquant3 parfum1|partout|manav|red_chili_pepper|
tamarin|tamarin|du tamarin|daqaar|demirhindi|Tamarindus indica|acide3 sucre1|partout|aktar|tamarind_paste|
concentre_tomate|concentré de tomate|du concentré de tomate|tamaate|domates salçası||couleur3 acide1 corse2|partout|market|tomato_paste|
oignon|oignon|des oignons|soble|soğan|Allium cepa|parfum2 sucre1 fondant1|partout|manav|onion|
ail|ail|de l’ail|laaj|sarımsak|Allium sativum|parfum3|partout|manav|garlic|
persil|persil|du persil|persi|maydanoz|Petroselinum crispum|parfum2 vegetal1|partout|manav|parsley|
laurier|laurier|des feuilles de laurier||defne yaprağı|Laurus nobilis|parfum2|partout|aktar|bay_leaf|
huile|huile|de l’huile de tournesol|diwlin|ayçiçek yağı||gras3|partout|market|sunflower_oil|
huile_palme|huile de palme rouge|de l’huile de palme rouge|diw tiir||Elaeis guineensis|gras3 couleur3 parfum1|absent||palm_oil|
paprika|paprika doux|du paprika doux||tatlı toz biber||couleur3 parfum1|partout|market|sweet_paprika|
beurre|beurre|du beurre||tereyağı||gras3 parfum1|partout|market|butter|lait
poulet|poulet|du poulet|ginaar|tavuk||viande3|partout|kasap|chicken|
boeuf|bœuf|du bœuf en morceaux|yàppu nag|kuşbaşı dana eti||viande3 corse1|partout|kasap|beef|
moutarde|moutarde|de la moutarde|mutard|hardal||piquant1 acide2 liant1|partout|market|mustard|moutarde
olives|olives vertes|des olives vertes||yeşil zeytin||sel2 amer1 gras1|partout|market|green_olive|
vinaigre|vinaigre|du vinaigre|wineegar|sirke||acide3|partout|market|white_vinegar|
pate_arachide|pâte d’arachide|de la pâte d’arachide sans sucre|tigadege|şekersiz fıstık ezmesi|Arachis hypogaea|gras3 corse2 liant3|partout|market|natural_style_peanut_butter|arachide
semoule_mil|thiakry (perles de mil)|des perles de mil|cakri||Cenchrus americanus|amidon3 perles3|absent||millet|
kuskus|kuskus turc|du kuskus||kuskus||amidon3 perles3|partout|market|couscous|gluten
boulgour_fin|boulgour fin|du boulgour fin||ince bulgur||amidon3 perles1|partout|market|bulgur|gluten
lait_caille|lait caillé|du lait caillé|soow|||acide2 fondant3 fermente1|absent||buttermilk|lait
yaourt|yaourt|du yaourt nature||yoğurt||acide2 fondant3 fermente1|partout|market|plain_yogurt|lait
kefir|kéfir|du kéfir||kefir||acide2 fermente2 fondant1|partout|market|kefir|lait
sucre|sucre|du sucre|suukar|toz şeker||sucre3|partout|market|sugar|
raisins_secs|raisins secs|des raisins secs|reseŋ|kuru üzüm|Vitis vinifera|sucre2 morceaux1|partout|aktar|raisin|
muscade|noix de muscade|de la muscade||muskat|Myristica fragrans|parfum3|partout|aktar|ground_nutmeg|
vanille|vanille|de la vanille||vanilya||parfum3|partout|market|vanilla_extract|
bissap|fleurs de bissap|des fleurs d’hibiscus séchées|bisaab|hibiskus|Hibiscus sabdariffa|acide3 couleur3 parfum1|partout|aktar|dried_hibiscus_flower|
menthe|menthe|de la menthe fraîche|naana|taze nane|Mentha spicata|parfum3|partout|manav|mint|
gingembre|gingembre|du gingembre frais|jinjeer|taze zencefil|Zingiber officinale|piquant1 parfum3|partout|manav|fresh_ginger|
"""

# Remplacements trouvés dans des recettes ou des fiches publiées. La quantité est donnée par personne.
PUBLIES = [
    {
        "de": "guedj",
        "vers": ["sauce_poisson"],
        "quantite": 0.625,
        "unite": "c. à soupe",
        "sources": [
            {"titre": "Explore Parts Unknown, Thiebou Jenn", "url": "https://explorepartsunknown.com/senegal/thiebou-jenn/"},
            {"titre": "Southern Foodways Alliance", "url": "https://www.southernfoodways.org/?p=39059"},
        ],
    },
    {
        "de": "yet",
        "vers": ["sauce_poisson"],
        "quantite": 0.625,
        "unite": "c. à soupe",
        "sources": [{"titre": "Explore Parts Unknown, Thiebou Jenn", "url": "https://explorepartsunknown.com/senegal/thiebou-jenn/"}],
    },
    {
        "de": "netetou",
        "vers": ["miso"],
        "sources": [{"titre": "Wikipedia, Sumbala : comparable au miso", "url": "https://en.wikipedia.org/wiki/Sumbala"}],
    },
    {
        "de": "riz_brise",
        "vers": ["riz_jasmin"],
        "quantite": 100,
        "unite": "g",
        "sources": [{"titre": "Explore Parts Unknown, Thiebou Jenn", "url": "https://explorepartsunknown.com/senegal/thiebou-jenn/"}],
    },
    {
        "de": "lait_caille",
        "vers": ["yaourt"],
        "quantite": 125,
        "unite": "g",
        "sources": [{"titre": "Afrik.com, Thiakry ou dégué", "url": "https://www.afrik.com/thiakry-ou-degue"}],
    },
]

# ingrédient quantité unité (par personne) ; « a+b » : deux ingrédients qui jouent le même rôle et se remplacent ensemble
PLATS = [
    {
        "id": "thieb",
        "nom": "Thiéboudienne",
        "wolof": "Ceebu jën",
        "minutes": 120,
        "ingredients": """thiof 225 g; guedj+yet 15 g; netetou 5 g; riz_brise 100 g; gombo 25 g; manioc 75 g; chou 75 g; aubergine 75 g;
            carotte 75 g; citron_vert 0.25 pièce; kaani 0.25 pièce; concentre_tomate 40 g; tamarin 5 g; oignon 0.5 pièce; ail 1 gousse;
            persil 0.25 botte; huile 30 ml""",
        "etapes": [
            ("Pile le persil, l’ail et un peu de piment. Entaille le poisson, farcis-le, puis fais-le dorer.", ["thiof", "persil", "ail"]),
            ("Dans la même huile, fais revenir l’oignon et le concentré de tomate jusqu’à ce qu’il fonce.", ["oignon", "concentre_tomate"]),
            ("Mouille largement. Ajoute {guedj}, les légumes les plus durs d’abord, puis le poisson.", ["guedj", "manioc", "carotte"]),
            ("Retire les légumes et le poisson cuits. Délaye {netetou} et le tamarin dans le bouillon.", ["netetou", "tamarin"]),
            ("Cuis le riz dans ce bouillon, couvert, à feu doux. Laisse accrocher le fond : c’est le xooñ.", ["riz_brise"]),
        ],
    },
    {
        "id": "yassa",
        "nom": "Yassa au poulet",
        "wolof": "Yaasa ginaar",
        "minutes": 90,
        "ingredients": """poulet 250 g; oignon 1.5 pièce; citron 0.75 pièce; moutarde 1 c. à soupe; ail 1 gousse; kaani 0.25 pièce;
            olives 20 g; laurier 0.5 feuille; vinaigre 0.5 c. à soupe; huile 20 ml; riz_brise 90 g""",
        "etapes": [
            (
                "Fais mariner le poulet avec le citron, la moutarde, l’ail et les oignons émincés, deux heures au frais.",
                ["citron", "moutarde", "oignon"],
            ),
            ("Sors le poulet de la marinade et fais-le bien griller, au four ou à la poêle.", ["poulet"]),
            ("Fais fondre les oignons de la marinade à feu doux, sans les brûler, une bonne demi-heure.", ["oignon"]),
            ("Remets le poulet, le reste de marinade, le laurier et le piment entier. Laisse mijoter à couvert.", ["laurier", "kaani"]),
            ("Ajoute les olives à la fin et sers avec le riz.", ["olives", "riz_brise"]),
        ],
    },
    {
        "id": "mafe",
        "nom": "Mafé",
        "wolof": "Maafe",
        "minutes": 100,
        "ingredients": """boeuf 175 g; pate_arachide 45 g; concentre_tomate 25 g; carotte 75 g; patate_douce 75 g; chou 50 g; oignon 0.5 pièce;
            ail 1 gousse; kaani 0.25 pièce; laurier 0.5 feuille; huile 15 ml; riz_brise 90 g""",
        "etapes": [
            ("Fais dorer la viande dans l’huile, puis ajoute l’oignon et l’ail.", ["boeuf", "oignon"]),
            ("Ajoute le concentré de tomate et laisse-le foncer quelques minutes.", ["concentre_tomate"]),
            ("Délaye la pâte d’arachide dans un bol d’eau chaude, puis verse-la dans la marmite.", ["pate_arachide"]),
            (
                "Ajoute les légumes et le piment entier. Laisse mijoter jusqu’à ce que l’huile remonte.",
                ["carotte", "patate_douce", "kaani"],
            ),
            ("Sers avec le riz.", ["riz_brise"]),
        ],
    },
    {
        "id": "kandja",
        "nom": "Soupou kandja",
        "wolof": "Suppu kànja",
        "minutes": 80,
        "ingredients": """gombo 125 g; huile_palme 30 ml; kethiakh 40 g; netetou 5 g; guedj+yet 15 g; boeuf 100 g; oignon 0.5 pièce;
            kaani 0.25 pièce; riz_brise 90 g""",
        "etapes": [
            ("Cuis la viande dans de l’eau avec l’oignon jusqu’à ce qu’elle soit tendre.", ["boeuf", "oignon"]),
            ("Coupe les gombos très fin ou pile-les : c’est ce qui lie la sauce.", ["gombo"]),
            ("Ajoute les gombos, {guedj} et {netetou}. Remue souvent.", ["guedj", "netetou"]),
            ("Ajoute {kethiakh} émietté et le piment entier.", ["kethiakh", "kaani"]),
            ("Verse {huile_palme} en fin de cuisson et sers avec du riz blanc.", ["huile_palme", "riz_brise"]),
        ],
    },
    {
        "id": "thiakry",
        "nom": "Thiakry",
        "wolof": "Cakri",
        "minutes": 40,
        "ingredients": "semoule_mil 60 g; lait_caille 125 g; sucre 20 g; raisins_secs 15 g; muscade 0.25 pincée; vanille 0.25 sachet",
        "etapes": [
            ("Cuis {semoule_mil}, égoutte et laisse refroidir complètement.", ["semoule_mil"]),
            ("Fouette {lait_caille} avec le sucre, la vanille et la muscade.", ["lait_caille", "sucre", "muscade"]),
            ("Mélange les deux, ajoute les raisins et laisse au frais au moins une heure.", ["raisins_secs"]),
        ],
    },
    {
        "id": "bissap",
        "nom": "Jus de bissap",
        "wolof": "Ndoxu bisaab",
        "minutes": 30,
        "ingredients": "bissap 12 g; sucre 35 g; menthe 0.1 botte; gingembre 5 g",
        "sauf": {"gingembre": ["ail"]},  # même piquant, mais pas dans une boisson sucrée
        "etapes": [
            ("Rince les fleurs, puis fais-les bouillir dix minutes dans 300 ml d’eau par personne.", ["bissap"]),
            ("Coupe le feu, ajoute la menthe et le gingembre, et laisse infuser vingt minutes.", ["menthe", "gingembre"]),
            ("Filtre, sucre pendant que c’est chaud et sers très froid.", ["sucre"]),
        ],
    },
]


def lire_ingredients() -> dict[str, dict]:
    out = {}
    for ligne in INGREDIENTS.strip().splitlines():
        c = [x.strip() or None for x in ligne.split("|")]
        roles = {m.rstrip("0123456789"): int(m[-1]) for m in c[6].split()}
        out[c[0]] = {
            "id": c[0],
            "nom": c[1],
            "article": c[2],
            "wolof": c[3],
            "turc": c[4],
            "espece": c[5],
            "roles": roles,
            "dispo": c[7],
            "lieu": c[8],
            "noeud": c[9],
            "allergenes": [a.strip() for a in (c[10] or "").split(",") if a.strip()],
        }
    return out


def lire_plats() -> list[dict]:
    plats = []
    for p in PLATS:
        lignes = []
        for morceau in p["ingredients"].split(";"):
            ids, quantite, unite = morceau.split(maxsplit=2)
            lignes.append({"ids": ids.split("+"), "quantite": float(quantite), "unite": unite.strip()})
            if jamais := p.get("sauf", {}).get(lignes[-1]["ids"][0]):
                lignes[-1]["sauf"] = jamais
        etapes = [{"texte": t, "ingredients": i} for t, i in p["etapes"]]
        plats.append({k: v for k, v in p.items() if k != "sauf"} | {"ingredients": lignes, "etapes": etapes})
    return plats


def main() -> None:
    for nom, contenu in (("ingredients", lire_ingredients()), ("plats", lire_plats()), ("publies", PUBLIES)):
        (DATA / f"{nom}.json").write_text(json.dumps(contenu, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
