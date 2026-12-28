"""Écrit ingredients.json, plats.json, pays.json et publies.json (dans saf/data) à partir des tableaux ci-dessous.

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
pate_arachide|pâte d’arachide|de la pâte d’arachide sans sucre|tigadege|şekersiz fıstık ezmesi|Arachis hypogaea|gras3 corse2 liant3 noisette2|partout|market|natural_style_peanut_butter|arachide
semoule_mil|thiakry (perles de mil)|des perles de mil|cakri||Cenchrus americanus|amidon3 perles3|absent||millet|
kuskus|kuskus turc|du kuskus||kuskus||amidon3 perles3|partout|market|couscous|gluten, œuf, lait
boulgour_fin|boulgour fin|du boulgour fin||ince bulgur||amidon3 perles1|partout|market|bulgur|gluten
lait_caille|lait caillé|du lait caillé|soow|||acide2 fondant3 fermente1|absent||buttermilk|lait
yaourt|yaourt|du yaourt nature||yoğurt||acide2 fondant3 fermente1|partout|market|plain_yogurt|lait
kefir|kéfir|du kéfir||kefir||acide2 fermente2 fondant1|partout|market|kefir|lait
sucre|sucre|du sucre|suukar|toz şeker||sucre3|partout|market|sugar|
raisins_secs|raisins secs|des raisins secs|reseŋ|kuru üzüm|Vitis vinifera|sucre2 morceaux1|partout|aktar|raisin|
muscade|noix de muscade|de la muscade||muskat|Myristica fragrans|parfum3|partout|aktar|ground_nutmeg|
vanille|vanille|de la vanille||vanilya||parfum3|partout|market|vanilla_extract|
bissap|fleurs de bissap|des fleurs d’hibiscus séchées|bisaab|hibiskus|Hibiscus sabdariffa|acide3 couleur3 infusion2 parfum1|partout|aktar|dried_hibiscus_flower|
menthe|menthe|de la menthe fraîche|naana|taze nane|Mentha spicata|parfum3|partout|manav|mint|
gingembre|gingembre|du gingembre frais|jinjeer|taze zencefil|Zingiber officinale|gingembre3 parfum1 chaud1|partout|manav|fresh_ginger|
agneau|agneau|de l’agneau en morceaux||kuşbaşı kuzu eti||viande3 gras1|partout|kasap|lamb|
palamut|bonite|de la bonite||palamut|Sarda sarda|mer2 morceaux3 gras1|partout|balikci||poisson
thon|thon frais|du thon frais||taze ton balığı|Thunnus albacares|mer2 morceaux3 gras1|cherche|balikci|fresh_tuna|poisson
crevettes|crevettes fraîches|des crevettes fraîches||karides||crustace3 mer1|partout|balikci|shrimp|crustacés
oeuf|œufs|des œufs|nen|yumurta||oeuf3|partout|market|egg|œuf
tomate|tomate|des tomates|tamaate|domates|Solanum lycopersicum|tomate3 acide1|partout|manav|tomato|
poivron|poivron rouge|des poivrons rouges||kapya biber|Capsicum annuum|croquant2 parfum2 sucre1|partout|manav|red_bell_pepper|
navet|navet|des navets||şalgam|Brassica rapa|vegetal3 fondant1|partout|manav|turnip|
potiron|courge|de la courge||bal kabağı|Cucurbita moschata|vegetal2 sucre2 fondant3|partout|manav|pumpkin|
celeri|céleri branche|du céleri branche||sap kereviz|Apium graveolens|parfum2 vegetal1|partout|manav|celery|
haricots_verts|haricots verts|des haricots verts||taze fasulye|Phaseolus vulgaris|vegetal3 croquant1|partout|manav|green_bean|
concombre|concombre|du concombre||salatalık|Cucumis sativus|frais3 croquant2|partout|manav|cucumber|
epinards|épinards|des épinards||ıspanak|Spinacia oleracea|feuille3 fondant2|partout|manav|fresh_spinach|
cresson|cresson|du cresson||su teresi|Nasturtium officinale|feuille3 piquant1|cherche|manav|watercress|
oseille|oseille|de l’oseille||kuzukulağı|Rumex acetosa|feuille3 acide2|cherche|manav|sorrel|
oseille_guinee|feuilles de bissap|des feuilles de bissap|||Hibiscus sabdariffa|feuille3 acide2|absent|||
ndole|feuilles de ndolé|des feuilles de ndolé|||Vernonia amygdalina|feuille3 amer2 fondant1|absent|||
feuilles_manioc|feuilles de manioc pilées|des feuilles de manioc pilées|||Manihot esculenta|feuille3 fondant2 corse1|absent|||
bredes_mafane|brèdes mafane|des brèdes mafane|||Acmella oleracea|feuille3 picote2|absent|||
plantain|banane plantain|des bananes plantains mûres||plantain|Musa paradisiaca|amidon2 sucre2 fondant2|cherche|manav|plantain|
igname|igname|de l’igname|||Dioscorea|amidon3 fondant2 collant1|absent||yam|
niebe|niébé|du niébé|ñebbe|börülce|Vigna unguiculata|legumineuse3 liant2 amidon1|partout|market|black_eyed_pea|
pois_chiches|pois chiches|des pois chiches||nohut|Cicer arietinum|legumineuse3 morceaux1|partout|market|chickpea|
lentilles|lentilles vertes|des lentilles vertes||yeşil mercimek|Lens culinaris|legumineuse3 amidon1|partout|market|green_lentil|
lentilles_corail|lentilles corail|des lentilles corail||kırmızı mercimek|Lens culinaris|legumineuse3 liant2 fondant2|partout|market|dried_red_lentil|
couscous|couscous fin|du couscous fin||couscous||amidon3 perles3|cherche|market|couscous|gluten
attieke|attiéké|de l’attiéké|||Manihot esculenta|amidon3 perles3 acide1|absent|||
vermicelles|vermicelles|des vermicelles||tel şehriye||pates3 amidon1|partout|market|vermicelli|gluten
riz_long|riz long basmati|du riz long||basmati pirinç|Oryza sativa|amidon3 parfum1|partout|market|basmati_rice|
farine|farine de blé|de la farine de blé||un||farineux3 liant1|partout|market|flour|gluten
farine_riz|farine de riz|de la farine de riz||pirinç unu|Oryza sativa|farineux3 amidon1|partout|market|rice_flour|
levure|levure de boulanger|de la levure de boulanger||instant maya||levee3|partout|market|dry_yeast|
injera|injera|de l’injera|||Eragrostis tef|galette3 acide1|absent|||
lavas|lavaş|du lavaş||lavaş||galette3|partout|market|lavash_bread|gluten
arachides|arachides crues|des arachides crues|gerte|çiğ yer fıstığı|Arachis hypogaea|gras2 liant2 noisette3|partout|aktar|raw_peanut|arachide
egusi|graines d’égousi|des graines d’égousi moulues|||Melothria sphaerocarpa|liant3 gras2 noisette3|absent|||
graines_courge|graines de courge|des graines de courge moulues||çiğ kabak çekirdeği içi|Cucurbita pepo|liant2 gras2 noisette3|partout|aktar|pumpkin_seed|
lait_coco|lait de coco|du lait de coco||hindistan cevizi sütü|Cocos nucifera|coco3 gras2 sucre1|cherche|market|coconut_milk|
huile_olive|huile d’olive|de l’huile d’olive||zeytinyağı|Olea europaea|gras3 parfum1|partout|market|olive_oil|
smen|smen (beurre rance)|du smen||||gras3 parfum1 fermente1|absent|||lait
niter_kibbeh|niter kibbeh (beurre épicé)|du niter kibbeh||||gras3 parfum2|absent|||lait
citron_confit|citron confit au sel|du citron confit au sel||||acide3 parfum2 sel1|absent||preserved_lemon|
bouye|bouye (pain de singe)|de la poudre de bouye|buuy||Adansonia digitata|acide3 liant1 sucre1|absent|||
fleur_oranger|eau de fleur d’oranger|de l’eau de fleur d’oranger||portakal çiçeği suyu|Citrus aurantium|parfum3|cherche|aktar|orange_flower_water|
coriandre|coriandre fraîche|de la coriandre fraîche||taze kişniş|Coriandrum sativum|parfum3|cherche|manav|cilantro|
the_vert|thé vert|du thé vert||yeşil çay|Camellia sinensis|infusion3 amer2|partout|market|green_tea_leaf|
poivre|poivre noir|du poivre noir|poobar|karabiber|Piper nigrum|poivre3 piquant1|partout|aktar|black_pepper|
safran|safran|du safran||safran|Crocus sativus|parfum3 couleur1|partout|aktar|saffron|
curcuma|curcuma|du curcuma||zerdeçal|Curcuma longa|couleur2 parfum2|partout|aktar|ground_turmeric|
cumin|cumin|du cumin||kimyon|Cuminum cyminum|parfum3 chaud1|partout|aktar|ground_cumin|
gingembre_poudre|gingembre moulu|du gingembre moulu||toz zencefil|Zingiber officinale|gingembre3 chaud2 parfum1|partout|aktar|ground_ginger|
ras_el_hanout|ras el hanout|du ras el hanout||||parfum3 chaud3 gingembre1|absent||ras_el_hanout_spice_mix|
curry|curry|du curry||köri||parfum2 chaud2 couleur1|partout|market|curry_powder|
thym|thym|du thym||kekik|Thymus vulgaris|parfum2|partout|aktar|thyme|
piment_poudre|piment en poudre|du piment en poudre||acı toz biber||piquant3 couleur2|partout|aktar|cayenne_pepper|
fenugrec|fenugrec|du fenugrec||çemen otu tohumu|Trigonella foenum-graecum|parfum2 chaud2 amer1|cherche|aktar|fenugreek_seed|
berbere|berbéré|du berbéré||||piquant3 chaud2 couleur2 parfum2|absent||berbere|
"""

# Les pays, dans l'ordre où ils s'affichent. La langue sert à dire le nom du plat ; en Côte d'Ivoire, au Cameroun
# et au Nigeria, le nom courant est déjà celui qu'on emploie en français ou en anglais.
PAYS = [
    {"id": "senegal", "nom": "Sénégal", "langue": "wolof"},
    {"id": "maroc", "nom": "Maroc", "langue": "darija"},
    {"id": "ivoire", "nom": "Côte d’Ivoire", "langue": None},
    {"id": "cameroun", "nom": "Cameroun", "langue": None},
    {"id": "nigeria", "nom": "Nigeria", "langue": None},
    {"id": "ethiopie", "nom": "Éthiopie", "langue": "amharique"},
    {"id": "madagascar", "nom": "Madagascar", "langue": "malgache"},
]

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
    {
        "de": "bouye",
        "vers": ["tamarin"],
        "sources": [
            {
                "titre": "AfrifoodNetwork, Ngalakh : l’acidité, sans le parfum",
                "url": "https://afrifoodnetwork.com/recipes/dessert-recipes/ngalakh/",
            }
        ],
    },
    {
        "de": "citron_confit",
        "vers": ["citron"],
        "sources": [
            {
                "titre": "Food Network : le zeste d’un citron frais",
                "url": "https://www.foodnetwork.com/fnk/recipes/crab-cakes-on-toast-with-aleppo-lemon-mayo-7972222",
            }
        ],
    },
    {
        "de": "ras_el_hanout",
        "vers": ["cumin", "gingembre_poudre"],
        "sources": [{"titre": "PepperScale, mélange maison", "url": "https://pepperscale.com/ras-el-hanout-substitute/"}],
    },
    {
        "de": "ndole",
        "vers": ["epinards"],
        "sources": [
            {"titre": "Congo Cookbook, Ndolé", "url": "https://www.congocookbook.com/soup-and-stew-recipes/ndole-bitterleaf-soup/"},
            {"titre": "Precious Core", "url": "https://www.preciouscore.com/2016/02/how-to-make-lovely-ndole.html"},
        ],
    },
    {
        "de": "egusi",
        "vers": ["graines_courge"],
        "sources": [
            {"titre": "Congo Cookbook, Egusi", "url": "https://www.congocookbook.com/soup-and-stew-recipes/egusi-soup/"},
            {"titre": "Eat with Afia", "url": "https://eatwithafia.com/vegetarian-egusi-soup/"},
        ],
    },
    {
        "de": "berbere",
        "vers": ["paprika", "piment_poudre", "fenugrec"],
        "sources": [{"titre": "Congo Cookbook, Berbéré", "url": "https://www.congocookbook.com/sauce-recipes/berbere/"}],
    },
    {
        "de": "niter_kibbeh",
        "vers": ["beurre"],
        "sources": [{"titre": "GypsyPlate, Doro wat", "url": "https://gypsyplate.com/doro-wat/"}],
    },
    {
        "de": "bredes_mafane",
        "vers": ["cresson"],
        "sources": [{"titre": "Paperblog, Romazava gasy : épinards et cresson", "url": "https://www.paperblog.fr/8347777/romazava-gasy/"}],
    },
    {
        "de": "feuilles_manioc",
        "vers": ["epinards"],
        "sources": [{"titre": "Afrik.com, Isombe : à défaut, des épinards", "url": "https://www.afrik.com/isombe"}],
    },
]

# ingrédient quantité unité (par personne) ; « a+b » : deux ingrédients qui jouent le même rôle et se remplacent ensemble
PLATS = [
    {
        "id": "thieb",
        "nom": "Thiéboudienne",
        "pays": "senegal",
        "local": "Ceebu jën",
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
        "pays": "senegal",
        "local": "Yaasa ginaar",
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
        "pays": "senegal",
        "local": "Maafe",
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
        "pays": "senegal",
        "local": "Suppu kànja",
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
        "pays": "senegal",
        "local": "Cakri",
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
        "pays": "senegal",
        "local": "Ndoxu bisaab",
        "minutes": 30,
        "ingredients": "bissap 12 g; sucre 35 g; menthe 0.1 botte; gingembre 5 g",
        "sauf": {"gingembre": ["ail"]},  # même piquant, mais pas dans une boisson sucrée
        "etapes": [
            ("Rince les fleurs, puis fais-les bouillir dix minutes dans 300 ml d’eau par personne.", ["bissap"]),
            ("Coupe le feu, ajoute la menthe et le gingembre, et laisse infuser vingt minutes.", ["menthe", "gingembre"]),
            ("Filtre, sucre pendant que c’est chaud et sers très froid.", ["sucre"]),
        ],
    },
    {
        "id": "yapp",
        "nom": "Thiébou yapp",
        "pays": "senegal",
        "local": "Ceebu yàpp",
        "minutes": 110,
        "ingredients": """agneau 175 g; riz_brise 100 g; oignon 0.75 pièce; ail 1 gousse; moutarde 0.5 c. à soupe; carotte 60 g; laurier 0.5 feuille;
            poivre 0.5 pincée; kaani 0.25 pièce; vinaigre 0.5 c. à soupe; huile 25 ml""",
        "etapes": [
            (
                "Frotte la viande avec la moitié de l’ail, le poivre et la moutarde, puis fais-la bien dorer dans l’huile.",
                ["agneau", "moutarde", "poivre"],
            ),
            ("Ajoute les oignons et le reste d’ail. Laisse-les brunir : c’est eux qui colorent le riz.", ["oignon", "ail"]),
            (
                "Mouille à hauteur, ajoute le laurier, la carotte et le piment entier. Laisse mijoter une heure.",
                ["laurier", "carotte", "kaani"],
            ),
            (
                "Retire la viande et la carotte, ajoute le vinaigre, puis cuis le riz dans ce bouillon, couvert, à feu doux.",
                ["riz_brise", "vinaigre"],
            ),
        ],
    },
    {
        "id": "domoda",
        "nom": "Domoda",
        "pays": "senegal",
        "local": "Domodaa",
        "minutes": 95,
        "ingredients": """boeuf 175 g; farine 10 g; concentre_tomate 30 g; carotte 75 g; patate_douce 75 g; oignon 0.5 pièce; ail 1 gousse;
            citron 0.25 pièce; kaani 0.25 pièce; laurier 0.5 feuille; huile 15 ml; riz_brise 90 g""",
        "etapes": [
            (
                "Fais dorer la viande dans l’huile, puis ajoute l’oignon, l’ail et le concentré de tomate.",
                ["boeuf", "oignon", "concentre_tomate"],
            ),
            ("Mouille largement, ajoute le laurier et les légumes, et laisse cuire à couvert.", ["laurier", "carotte", "patate_douce"]),
            ("Délaye la farine dans un bol d’eau froide, verse-la en remuant : la sauce devient lisse et épaisse.", ["farine"]),
            ("Ajoute le piment entier, puis le jus de citron en fin de cuisson. Sers avec le riz.", ["kaani", "citron", "riz_brise"]),
        ],
    },
    {
        "id": "kaldu",
        "nom": "Kaldou",
        "pays": "senegal",
        "local": "Kaldu",
        "minutes": 45,
        "ingredients": """thiof 225 g; oseille_guinee 40 g; oignon 0.5 pièce; citron 0.75 pièce; gombo 25 g; kaani 0.25 pièce; huile 10 ml;
            riz_brise 90 g""",
        "etapes": [
            ("Fais revenir l’oignon dans l’huile, pose le poisson dessus sans le frire, puis couvre d’eau salée.", ["thiof", "oignon"]),
            ("Laisse frémir un quart d’heure avec les gombos et le piment entier. Le bouillon doit rester clair.", ["gombo", "kaani"]),
            ("Fais cuire {oseille_guinee} à part, puis écrase-les en purée : c’est le bëgëj.", ["oseille_guinee"]),
            ("Ajoute le jus de citron hors du feu. Sers avec le riz blanc et la purée acide.", ["citron", "riz_brise"]),
        ],
    },
    {
        "id": "ngalakh",
        "nom": "Ngalakh",
        "pays": "senegal",
        "local": "Ngalax",
        "minutes": 60,
        "ingredients": """semoule_mil 50 g; pate_arachide 25 g; bouye 25 g; sucre 35 g; raisins_secs 8 g; muscade 0.25 pincée;
            vanille 0.5 sachet; fleur_oranger 0.5 c. à soupe""",
        "etapes": [
            ("Cuis {semoule_mil} à la vapeur ou à l’eau, égrène et laisse refroidir.", ["semoule_mil"]),
            ("Délaye {bouye} dans de l’eau tiède, filtre, puis ajoute la pâte d’arachide en fouettant.", ["bouye", "pate_arachide"]),
            ("Sucre, puis parfume avec la vanille, la muscade et la fleur d’oranger.", ["sucre", "vanille", "muscade", "fleur_oranger"]),
            ("Mélange avec les grains, ajoute les raisins et sers frais.", ["raisins_secs"]),
        ],
    },
    {
        "id": "tajine",
        "nom": "Tajine de poulet",
        "pays": "maroc",
        "local": "Djaj mqalli",
        "minutes": 90,
        "ingredients": """poulet 250 g; citron_confit 0.25 pièce; olives 25 g; oignon 0.75 pièce; ail 1 gousse; gingembre_poudre 0.5 pincée;
            curcuma 0.5 pincée; safran 0.25 pincée; coriandre 0.15 botte; persil 0.15 botte; smen 5 g; huile_olive 15 ml""",
        "etapes": [
            (
                "Mélange l’ail, le gingembre, le curcuma, le safran, l’huile et les herbes hachées. Frotte le poulet avec.",
                ["ail", "gingembre_poudre", "curcuma", "safran"],
            ),
            ("Mets {smen} et les oignons au fond du plat, le poulet dessus, et fais dorer doucement.", ["smen", "oignon", "poulet"]),
            ("Ajoute un verre d’eau, couvre et laisse mijoter une heure à feu très doux.", ["poulet"]),
            ("Ajoute {citron_confit} et les olives, puis laisse réduire la sauce sans couvercle.", ["citron_confit", "olives"]),
        ],
    },
    {
        "id": "couscous",
        "nom": "Couscous aux sept légumes",
        "pays": "maroc",
        "local": "Seksu",
        "minutes": 120,
        "ingredients": """couscous 90 g; agneau 150 g; carotte 60 g; navet 50 g; courgette 60 g; chou 50 g; potiron 70 g; aubergine 40 g;
            tomate 0.5 pièce; pois_chiches 25 g; oignon 0.5 pièce; ras_el_hanout 0.5 pincée; curcuma 0.5 pincée; smen 8 g; coriandre 0.1 botte;
            huile_olive 10 ml""",
        "etapes": [
            (
                "Fais tremper les pois chiches la veille. Fais revenir la viande avec l’oignon, la tomate, le curcuma et {ras_el_hanout}.",
                ["pois_chiches", "agneau", "ras_el_hanout"],
            ),
            (
                "Couvre d’eau, ajoute les pois chiches et la coriandre en bouquet, et laisse cuire trois quarts d’heure.",
                ["pois_chiches", "coriandre"],
            ),
            (
                "Ajoute les légumes durs, carotte, navet et chou, puis les tendres : courgette, aubergine et courge.",
                ["carotte", "navet", "chou", "courgette", "potiron"],
            ),
            (
                "Mouille la semoule, passe-la à la vapeur au-dessus du bouillon, égrène-la avec {smen} et recommence une fois.",
                ["couscous", "smen"],
            ),
            ("Dresse la semoule en dôme, la viande au milieu, les légumes autour, et arrose de bouillon.", ["couscous", "agneau"]),
        ],
    },
    {
        "id": "harira",
        "nom": "Harira",
        "pays": "maroc",
        "local": "Hrira",
        "minutes": 90,
        "ingredients": """agneau 50 g; lentilles 25 g; pois_chiches 25 g; tomate 1 pièce; concentre_tomate 12 g; oignon 0.25 pièce; celeri 15 g;
            coriandre 0.15 botte; persil 0.15 botte; farine 10 g; vermicelles 8 g; gingembre_poudre 0.5 pincée; curcuma 0.5 pincée;
            poivre 0.5 pincée; citron 0.25 pièce; smen 5 g""",
        "etapes": [
            (
                "Fais tremper les pois chiches la veille. Fais revenir la viande avec {smen}, l’oignon, le céleri et les épices.",
                ["agneau", "smen", "celeri"],
            ),
            (
                "Ajoute les tomates mixées, les pois chiches et les lentilles, couvre d’eau et laisse cuire une heure.",
                ["tomate", "pois_chiches", "lentilles"],
            ),
            (
                "Délaye la farine et le concentré de tomate dans de l’eau froide, puis verse en filet sans cesser de remuer.",
                ["farine", "concentre_tomate"],
            ),
            (
                "Ajoute les vermicelles, la coriandre et le persil. Cinq minutes suffisent. Sers avec du citron.",
                ["vermicelles", "coriandre", "citron"],
            ),
        ],
    },
    {
        "id": "the",
        "nom": "Thé à la menthe",
        "pays": "maroc",
        "local": "Atay b naanaa",
        "minutes": 15,
        "ingredients": "the_vert 3 g; menthe 0.25 botte; sucre 18 g",
        "etapes": [
            ("Rince le thé avec un peu d’eau bouillante, agite et jette cette eau : elle emporte l’amertume.", ["the_vert"]),
            ("Couvre d’eau bouillante et laisse infuser trois minutes.", ["the_vert"]),
            ("Ajoute la menthe et le sucre, remets à frémir, puis verse de haut pour faire la mousse.", ["menthe", "sucre"]),
        ],
    },
    {
        "id": "attieke",
        "nom": "Attiéké poisson",
        "pays": "ivoire",
        "local": None,
        "minutes": 35,
        "ingredients": """attieke 150 g; thon 180 g; farine 10 g; oignon 0.5 pièce; tomate 0.5 pièce; concombre 50 g; kaani 0.25 pièce; citron 0.25 pièce;
            huile 40 ml""",
        "etapes": [
            ("Sale le poisson, passe-le dans la farine et fais-le frire jusqu’à ce qu’il soit bien doré.", ["thon", "farine", "huile"]),
            ("Réchauffe {attieke} à la vapeur, puis égrène à la fourchette avec un peu d’huile de friture.", ["attieke", "huile"]),
            (
                "Coupe l’oignon, la tomate, le concombre et le piment en petits dés, avec un peu de citron.",
                ["oignon", "tomate", "concombre", "kaani", "citron"],
            ),
            ("Sers le poisson sur les grains, la salade par-dessus.", ["attieke", "thon"]),
        ],
    },
    {
        "id": "alloco",
        "nom": "Alloco",
        "pays": "ivoire",
        "local": None,
        "minutes": 30,
        "ingredients": "plantain 300 g; oeuf 1 pièce; oignon 0.5 pièce; tomate 0.75 pièce; ail 0.5 gousse; kaani 0.25 pièce; huile 60 ml",
        "etapes": [
            ("Choisis des bananes bien mûres, à la peau tachée de noir. Coupe-les en rondelles épaisses et sale-les.", ["plantain"]),
            ("Fais-les frire dans l’huile chaude jusqu’à ce qu’elles soient brunes et fondantes, puis égoutte.", ["plantain", "huile"]),
            ("Fais revenir l’oignon, l’ail, la tomate et le piment jusqu’à ce que la sauce épaississe.", ["oignon", "tomate", "kaani"]),
            ("Sers avec des œufs durs et la sauce à côté.", ["oeuf"]),
        ],
    },
    {
        "id": "kedjenou",
        "nom": "Kedjenou de poulet",
        "pays": "ivoire",
        "local": None,
        "minutes": 80,
        "ingredients": """poulet 300 g; aubergine 75 g; tomate 1 pièce; oignon 0.75 pièce; ail 1 gousse; gingembre 5 g; thym 0.5 pincée; laurier 0.5 feuille;
            kaani 0.25 pièce; attieke 120 g""",
        "etapes": [
            (
                "Mets tout dans la cocotte : le poulet, les légumes en morceaux, l’ail, le gingembre, les herbes et le piment.",
                ["poulet", "aubergine", "tomate", "gingembre"],
            ),
            ("Ferme bien, sans ajouter d’eau ni d’huile : la viande cuit dans le jus des légumes.", ["tomate", "oignon"]),
            ("Laisse une heure à feu doux et secoue la cocotte sans l’ouvrir. C’est ce geste qui donne son nom au plat.", ["poulet"]),
            ("Sers avec {attieke}.", ["attieke"]),
        ],
    },
    {
        "id": "ndole",
        "nom": "Ndolé",
        "pays": "cameroun",
        "local": None,
        "minutes": 100,
        "ingredients": """ndole 120 g; arachides 60 g; boeuf 120 g; crevettes 60 g; crevettes_sechees 5 g; oignon 0.75 pièce; ail 1.5 gousse; gingembre 5 g;
            huile 35 ml; plantain 200 g""",
        "etapes": [
            ("Cuis la viande dans de l’eau salée avec la moitié de l’oignon.", ["boeuf", "oignon"]),
            (
                "Fais bouillir les arachides dix minutes, puis mixe-les avec l’ail, le gingembre et le reste d’oignon.",
                ["arachides", "ail", "gingembre"],
            ),
            ("Lave et blanchis {ndole}, puis presse pour enlever l’eau.", ["ndole"]),
            (
                "Verse la pâte d’arachide dans le bouillon, ajoute les crevettes séchées, puis les feuilles. Remue dix minutes.",
                ["arachides", "crevettes_sechees", "ndole"],
            ),
            (
                "Fais sauter les crevettes fraîches dans l’huile, verse-les dessus et sers avec le plantain.",
                ["crevettes", "huile", "plantain"],
            ),
        ],
    },
    {
        "id": "poulet_dg",
        "nom": "Poulet DG",
        "pays": "cameroun",
        "local": None,
        "minutes": 75,
        "ingredients": """poulet 250 g; plantain 200 g; carotte 60 g; haricots_verts 50 g; poivron 0.5 pièce; tomate 0.75 pièce; oignon 0.5 pièce;
            ail 1 gousse; gingembre 5 g; poivre 0.5 pincée; huile 40 ml""",
        "etapes": [
            ("Fais dorer le poulet avec l’ail, le gingembre et le poivre.", ["poulet", "ail", "gingembre", "poivre"]),
            ("Coupe le plantain en rondelles et fais-le frire à part.", ["plantain", "huile"]),
            ("Fais fondre l’oignon et la tomate, remets le poulet avec un verre d’eau et laisse mijoter.", ["oignon", "tomate", "poulet"]),
            (
                "Ajoute la carotte, les haricots verts et le poivron : ils doivent rester un peu croquants.",
                ["carotte", "haricots_verts", "poivron"],
            ),
            ("Mélange doucement avec le plantain frit et sers aussitôt.", ["plantain"]),
        ],
    },
    {
        "id": "koki",
        "nom": "Koki",
        "pays": "cameroun",
        "local": None,
        "minutes": 100,
        "ingredients": "niebe 125 g; huile_palme 60 ml; kaani 0.25 pièce; plantain 200 g",
        "etapes": [
            ("Fais tremper le niébé une nuit, frotte-le pour enlever les peaux, puis mixe-le avec un peu d’eau.", ["niebe"]),
            ("Bats la pâte plusieurs minutes pour y faire entrer de l’air : c’est ce qui rend le koki léger.", ["niebe"]),
            ("Incorpore {huile_palme} tiède, le piment haché et du sel.", ["huile_palme", "kaani"]),
            ("Enferme la pâte dans des feuilles de bananier, ou du papier cuisson, et cuis une heure à la vapeur.", ["niebe"]),
            ("Sers avec du plantain bouilli.", ["plantain"]),
        ],
    },
    {
        "id": "jollof",
        "nom": "Jollof rice",
        "pays": "nigeria",
        "local": None,
        "minutes": 70,
        "ingredients": """riz_long 90 g; tomate 1 pièce; poivron 0.5 pièce; concentre_tomate 20 g; oignon 0.5 pièce; kaani 0.25 pièce; ail 1 gousse;
            gingembre 3 g; curry 0.5 pincée; thym 0.5 pincée; laurier 0.5 feuille; huile 25 ml; poulet 150 g""",
        "etapes": [
            ("Mixe les tomates, le poivron, le piment, l’ail et le gingembre.", ["tomate", "poivron", "kaani"]),
            (
                "Fais frire l’oignon et le concentré de tomate dans l’huile, puis ajoute la purée et laisse réduire.",
                ["oignon", "concentre_tomate", "huile"],
            ),
            (
                "Ajoute le curry, le thym et le laurier, puis le riz rincé et juste assez de bouillon.",
                ["curry", "thym", "laurier", "riz_long"],
            ),
            ("Couvre bien et cuis à feu très doux. Laisse accrocher un peu le fond pour le goût fumé.", ["riz_long"]),
            ("Sers avec le poulet grillé.", ["poulet"]),
        ],
    },
    {
        "id": "egusi",
        "nom": "Soupe d’égousi",
        "pays": "nigeria",
        "local": "Egusi soup",
        "minutes": 80,
        "ingredients": """egusi 60 g; huile_palme 40 ml; boeuf 150 g; epinards 100 g; crevettes_sechees 8 g; netetou 4 g; oignon 0.5 pièce;
            kaani 0.25 pièce; igname 200 g""",
        "etapes": [
            ("Cuis la viande dans de l’eau salée et garde le bouillon.", ["boeuf"]),
            (
                "Fais chauffer {huile_palme}, puis fais-y revenir l’oignon et le piment mixés avec {netetou}.",
                ["huile_palme", "oignon", "kaani", "netetou"],
            ),
            ("Mélange {egusi} avec un peu d’eau, dépose la pâte par cuillerées et laisse prendre sans remuer.", ["egusi"]),
            ("Ajoute le bouillon, la viande et les crevettes séchées. Laisse mijoter vingt minutes.", ["boeuf", "crevettes_sechees"]),
            ("Ajoute les épinards à la fin. Sers avec {igname}, bouillis puis pilés.", ["epinards", "igname"]),
        ],
    },
    {
        "id": "suya",
        "nom": "Suya",
        "pays": "nigeria",
        "local": None,
        "minutes": 40,
        "ingredients": """boeuf 200 g; arachides 35 g; gingembre_poudre 0.5 pincée; paprika 0.5 pincée; piment_poudre 0.5 pincée; oignon 0.5 pièce;
            tomate 0.5 pièce; huile 10 ml""",
        "etapes": [
            (
                "Fais griller les arachides à sec, puis pile-les avec le gingembre, le paprika et le piment : c’est le yaji.",
                ["arachides", "gingembre_poudre", "paprika", "piment_poudre"],
            ),
            ("Coupe la viande en lamelles très fines, enrobe-la d’huile puis de yaji et enfile-la sur des brochettes.", ["boeuf", "huile"]),
            ("Fais griller à feu vif quelques minutes de chaque côté.", ["boeuf"]),
            ("Sers brûlant avec l’oignon cru, la tomate et le reste de yaji.", ["oignon", "tomate"]),
        ],
    },
    {
        "id": "doro",
        "nom": "Doro wat",
        "pays": "ethiopie",
        "local": "Doro wat",
        "minutes": 130,
        "ingredients": """poulet 225 g; oeuf 1 pièce; oignon 1.5 pièce; berbere 8 g; niter_kibbeh 20 g; ail 1.5 gousse; gingembre 5 g; citron 0.25 pièce;
            injera 1.5 pièce""",
        "etapes": [
            (
                "Fais cuire les oignons hachés très fin, sans gras, jusqu’à ce qu’ils soient bruns et fondus : compte quarante minutes.",
                ["oignon"],
            ),
            (
                "Ajoute {niter_kibbeh}, l’ail et le gingembre, puis {berbere}. Laisse cuire doucement un quart d’heure.",
                ["niter_kibbeh", "ail", "gingembre", "berbere"],
            ),
            ("Frotte le poulet de citron, ajoute-le avec un peu d’eau et laisse mijoter trois quarts d’heure.", ["poulet", "citron"]),
            ("Ajoute les œufs durs, entaillés pour qu’ils prennent la sauce.", ["oeuf"]),
            ("Verse sur {injera} : on mange avec les doigts.", ["injera"]),
        ],
    },
    {
        "id": "misir",
        "nom": "Misir wat",
        "pays": "ethiopie",
        "local": "Misir wat",
        "minutes": 50,
        "ingredients": """lentilles_corail 75 g; oignon 0.75 pièce; berbere 5 g; niter_kibbeh 15 g; ail 1 gousse; gingembre 4 g; concentre_tomate 10 g;
            injera 1.5 pièce""",
        "etapes": [
            ("Fais fondre l’oignon haché à feu doux jusqu’à ce qu’il soit brun.", ["oignon"]),
            (
                "Ajoute {niter_kibbeh}, l’ail, le gingembre, le concentré de tomate et {berbere}.",
                ["niter_kibbeh", "ail", "gingembre", "concentre_tomate", "berbere"],
            ),
            (
                "Ajoute les lentilles rincées et trois fois leur volume d’eau. Laisse cuire jusqu’à ce qu’elles se défassent.",
                ["lentilles_corail"],
            ),
            ("Sers au milieu de {injera}.", ["injera"]),
        ],
    },
    {
        "id": "atkilt",
        "nom": "Atakilt wat",
        "pays": "ethiopie",
        "local": "Atakilt wat",
        "minutes": 45,
        "ingredients": """chou 150 g; carotte 75 g; pomme_de_terre 100 g; oignon 0.5 pièce; curcuma 0.5 pincée; ail 1 gousse; gingembre 4 g; huile 20 ml;
            injera 1.5 pièce""",
        "etapes": [
            (
                "Fais fondre l’oignon dans l’huile, puis ajoute l’ail, le gingembre et le curcuma.",
                ["oignon", "ail", "gingembre", "curcuma"],
            ),
            (
                "Ajoute les carottes et les pommes de terre en bâtonnets avec un peu d’eau, et couvre dix minutes.",
                ["carotte", "pomme_de_terre"],
            ),
            ("Ajoute le chou en lanières et laisse cuire jusqu’à ce que tout soit tendre.", ["chou"]),
            ("Sers tiède avec {injera}.", ["injera"]),
        ],
    },
    {
        "id": "romazava",
        "nom": "Romazava",
        "pays": "madagascar",
        "local": "Romazava",
        "minutes": 95,
        "ingredients": """boeuf 200 g; bredes_mafane 75 g; epinards 50 g; tomate 0.5 pièce; oignon 0.25 pièce; ail 1 gousse; gingembre 5 g; huile 5 ml;
            riz_long 90 g""",
        "etapes": [
            ("Fais dorer la viande avec l’oignon, l’ail et le gingembre.", ["boeuf", "oignon", "ail", "gingembre"]),
            ("Ajoute la tomate, couvre largement d’eau et laisse mijoter une heure. Le bouillon doit rester clair.", ["tomate", "boeuf"]),
            ("Ajoute les épinards, puis {bredes_mafane}, et cuis encore dix minutes.", ["epinards", "bredes_mafane"]),
            ("Sers avec beaucoup de riz, arrosé de bouillon.", ["riz_long"]),
        ],
    },
    {
        "id": "ravitoto",
        "nom": "Ravitoto au coco",
        "pays": "madagascar",
        "local": "Ravitoto sy voanio",
        "minutes": 80,
        "ingredients": "feuilles_manioc 150 g; lait_coco 100 ml; boeuf 120 g; oignon 0.5 pièce; ail 1.5 gousse; huile 10 ml; riz_long 90 g",
        "etapes": [
            (
                "Fais dorer la viande dans l’huile avec l’oignon et l’ail, puis couvre d’eau et laisse-la s’attendrir.",
                ["boeuf", "oignon", "ail"],
            ),
            ("Ajoute {feuilles_manioc} et laisse cuire à couvert, en remuant de temps en temps.", ["feuilles_manioc"]),
            ("Verse le lait de coco et laisse réduire à feu doux jusqu’à ce que la sauce soit épaisse.", ["lait_coco"]),
            ("Sers avec le riz.", ["riz_long"]),
        ],
    },
    {
        "id": "mofo",
        "nom": "Mofo gasy",
        "pays": "madagascar",
        "local": "Mofo gasy",
        "minutes": 40,
        "ingredients": "farine_riz 60 g; lait_coco 50 ml; sucre 15 g; levure 0.25 sachet; vanille 0.25 sachet; huile 5 ml",
        "etapes": [
            (
                "Mélange la farine de riz, la levure, le sucre et la vanille avec le lait de coco et de l’eau tiède.",
                ["farine_riz", "levure", "sucre", "lait_coco"],
            ),
            ("Couvre et laisse lever plusieurs heures, ou une nuit : la pâte doit faire des bulles.", ["levure"]),
            ("Huile un moule à petits creux, remplis-les aux trois quarts et couvre.", ["huile"]),
            ("Retourne les galettes quand le dessus est pris. Sers chaud, avec un café.", ["farine_riz"]),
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
    # Les pays dans l'ordre du menu, et leurs plats dans l'ordre où ils sont écrits
    ordre = [p["id"] for p in PAYS]
    return sorted(plats, key=lambda p: ordre.index(p["pays"]))


def main() -> None:
    for nom, contenu in (("ingredients", lire_ingredients()), ("plats", lire_plats()), ("publies", PUBLIES), ("pays", PAYS)):
        (DATA / f"{nom}.json").write_text(json.dumps(contenu, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
