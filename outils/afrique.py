"""Les pays, et les plats ajoutés avec eux. Un format court, pour pouvoir relire une recette d'un coup d'œil.

Pays : identifiant | nom | code du drapeau | région
Plat : identifiant | nom | nom local | langue | minutes | description
       ingrédient quantité unité (par personne) ; ...
       * étape > ingrédients montrés à côté de l'étape
"""

PAYS = """
senegal|Sénégal|sn|ouest
benin|Bénin|bj|ouest
burkina|Burkina Faso|bf|ouest
capvert|Cap-Vert|cv|ouest
ivoire|Côte d’Ivoire|ci|ouest
gambie|Gambie|gm|ouest
ghana|Ghana|gh|ouest
guinee|Guinée|gn|ouest
bissau|Guinée-Bissau|gw|ouest
liberia|Liberia|lr|ouest
mali|Mali|ml|ouest
mauritanie|Mauritanie|mr|ouest
niger|Niger|ne|ouest
nigeria|Nigeria|ng|ouest
sierraleone|Sierra Leone|sl|ouest
togo|Togo|tg|ouest
maroc|Maroc|ma|nord
algerie|Algérie|dz|nord
egypte|Égypte|eg|nord
libye|Libye|ly|nord
soudan|Soudan|sd|nord
tunisie|Tunisie|tn|nord
cameroun|Cameroun|cm|centre
centrafrique|Centrafrique|cf|centre
congo|Congo|cg|centre
rdc|RD Congo|cd|centre
gabon|Gabon|ga|centre
guineeequatoriale|Guinée équatoriale|gq|centre
saotome|São Tomé-et-Príncipe|st|centre
tchad|Tchad|td|centre
ethiopie|Éthiopie|et|est
burundi|Burundi|bi|est
comores|Comores|km|est
djibouti|Djibouti|dj|est
erythree|Érythrée|er|est
kenya|Kenya|ke|est
maurice|Maurice|mu|est
ouganda|Ouganda|ug|est
rwanda|Rwanda|rw|est
seychelles|Seychelles|sc|est
somalie|Somalie|so|est
soudansud|Soudan du Sud|ss|est
tanzanie|Tanzanie|tz|est
afriquesud|Afrique du Sud|za|australe
angola|Angola|ao|australe
botswana|Botswana|bw|australe
eswatini|Eswatini|sz|australe
lesotho|Lesotho|ls|australe
malawi|Malawi|mw|australe
mozambique|Mozambique|mz|australe
namibie|Namibie|na|australe
zambie|Zambie|zm|australe
zimbabwe|Zimbabwe|zw|australe
"""

# Une phrase pour dire ce que c'est, pour les plats écrits dans base.py
DESCRIPTIONS = {
    "thieb": "Le riz au poisson, cuit dans son bouillon à la tomate.",
    "yassa": "Du poulet grillé sous une montagne d’oignons au citron.",
    "mafe": "Un ragoût de bœuf dans une sauce à l’arachide.",
    "kandja": "Une sauce de gombo à l’huile de palme, avec du riz blanc.",
    "thiakry": "Des perles de mil dans du lait caillé sucré.",
    "bissap": "La boisson rouge aux fleurs d’hibiscus, servie très froide.",
    "yapp": "Le riz à la viande, coloré par des oignons bien bruns.",
    "domoda": "Un ragoût à la tomate, lié à la farine et relevé de citron.",
    "kaldu": "Un bouillon de poisson clair et acide, de Casamance.",
    "ngalakh": "Le dessert de Pâques : mil, arachide et fruit du baobab.",
    "tajine": "Du poulet mijoté avec du citron confit et des olives.",
    "couscous": "La semoule à la vapeur, sous sept légumes et leur bouillon.",
    "harira": "La soupe de tomate et de légumes secs du ramadan.",
    "the": "Du thé vert très sucré, versé de haut pour le faire mousser.",
    "attieke": "Du poisson frit sur une semoule de manioc fermenté.",
    "alloco": "Des bananes plantains frites, avec une sauce tomate pimentée.",
    "kedjenou": "Du poulet cuit sans eau, dans le jus des légumes.",
    "ndole": "Des feuilles amères dans une crème d’arachide, aux crevettes.",
    "poulet_dg": "Du poulet sauté avec des plantains frits et des légumes.",
    "koki": "Un gâteau de haricots à l’huile de palme, cuit à la vapeur.",
    "jollof": "Du riz cuit dans une purée de tomates et de poivrons.",
    "egusi": "Une soupe épaisse de graines de melon, avec des feuilles.",
    "suya": "Des brochettes de bœuf dans une poudre d’arachide pimentée.",
    "doro": "Le ragoût de poulet des jours de fête, rouge et épicé.",
    "misir": "Des lentilles corail fondues dans une sauce au berbéré.",
    "atkilt": "Du chou, des carottes et des pommes de terre au curcuma.",
}

INGREDIENTS = """
frik|frik (blé vert fumé)|du frik||firik|Triticum durum|amidon3 fume1|cherche|market||gluten
macaronis|macaronis|des macaronis||makarna||pates3 amidon1|partout|market|macaroni|gluten
corete|feuilles de corète séchées|des feuilles de corète séchées||kuru molehiya|Corchorus olitorius|feuille3 liant2 fondant1|cherche|aktar||
coriandre_moulue|coriandre moulue|de la coriandre moulue||toz kişniş|Coriandrum sativum|parfum3|partout|aktar|ground_coriander|
cardamome|cardamome|de la cardamome||kakule|Elettaria cardamomum|parfum3 chaud1|partout|aktar|cardamom|
cannelle|cannelle|de la cannelle||tarçın|Cinnamomum verum|parfum3 chaud2|partout|aktar|ground_cinnamon|
clou_girofle|clous de girofle|des clous de girofle||karanfil|Syzygium aromaticum|parfum3 chaud2|partout|aktar|clove|
farine_orge|farine d’orge|de la farine d’orge||arpa unu|Hordeum vulgare|farineux3 amidon1|cherche|market|barley_flour|gluten
feves|fèves sèches|des fèves sèches||kuru iç bakla|Vicia faba|legumineuse3 amidon1 fondant1|partout|market|fava_bean|
haricots_rouges|haricots rouges|des haricots rouges||barbunya|Phaseolus vulgaris|legumineuse3 amidon1 fondant1|partout|market|red_kidney_bean|
huile_sesame|huile de sésame|de l’huile de sésame||susam yağı|Sesamum indicum|gras3 noisette1|cherche|aktar|sesame_oil|sésame
harissa|harissa|de la harissa||||piquant3 couleur2 pate2 parfum1|absent||harissa|
pate_piment|pâte de piment|de la pâte de piment||acı biber salçası|Capsicum annuum|piquant3 couleur2 pate2|partout|market||
pain|pain|du pain||ekmek||pain3|partout|market|bread|gluten
farine_mais|farine de maïs|de la farine de maïs||mısır unu|Zea mays|boule3 amidon1|partout|market|cornmeal|
farine_mil|farine de mil|de la farine de mil|||Cenchrus americanus|boule3 amidon1 noisette1|absent|||
foufou|farine de foufou (manioc)|de la farine de foufou|||Manihot esculenta|boule3 collant1|absent|||
moringa|feuilles de moringa|des feuilles de moringa|||Moringa oleifera|feuille3|absent|||
gboma|feuilles de gboma|des feuilles de gboma|||Solanum macrocarpon|feuille3 amer1|absent|||
feuilles_patate|feuilles de patate douce|des feuilles de patate douce|||Ipomoea batatas|feuille3 fondant2|absent|||
feuilles_courge|feuilles de courge|des feuilles de courge|||Cucurbita moschata|feuille3 fondant1|absent|||
feuilles_sorgho|feuilles de sorgho|des feuilles de sorgho|||Sorghum bicolor|teinte3|absent|||
bicarbonate|bicarbonate|une pincée de bicarbonate||karbonat||teinte2|partout|market|baking_soda|
chou_vert|chou vert à feuilles|du chou vert à feuilles||karalahana|Brassica oleracea|feuille3 vegetal1|partout|manav|kale|
mais|maïs concassé|du maïs concassé||mısır yarması|Zea mays|grain3 amidon2|cherche|market|hominy|
linguica|linguiça (saucisse fumée)|de la linguiça||||fume2 viande2 gras2 sel1|absent|||
sucuk|sucuk|du sucuk||sucuk||viande2 gras2 chaud1 sel1|partout|kasap||
noix_palme|sauce de noix de palme|de la sauce de noix de palme|||Elaeis guineensis|gras3 liant2 couleur2|absent|||
tilapia|tilapia|du tilapia|||Oreochromis niloticus|mer2 morceaux3|absent||tilapia|poisson
chapati|chapati|des chapatis||||galette3 gras1|absent|||gluten
kisra|kisra (galette de sorgho)|de la kisra|||Sorghum bicolor|galette3|absent|||
matoke|banane verte à cuire|des bananes vertes à cuire|||Musa acuminata|amidon3 fondant2|absent|||
moutarde_graines|graines de moutarde|des graines de moutarde||hardal tohumu|Brassica nigra|piquant1 parfum2|partout|aktar|mustard_seed|moutarde
boeuf_hache|bœuf haché|du bœuf haché||dana kıyma||hache3 viande2|partout|kasap|ground_beef|
lait|lait|du lait||süt||lait3|partout|market|milk|lait
confiture_abricot|confiture d’abricot|de la confiture d’abricot||kayısı reçeli||sucre3 fruit2|partout|market|apricot_jam|
beurre_karite|beurre de karité|du beurre de karité|||Vitellaria paradoxa|gras3|absent|||
"""

# Remplaçants à écarter dans un plat précis : ils y sont déjà, ou changeraient le plat
SAUF: dict[str, dict[str, list[str]]] = {}

PUBLIES = [
    {
        "de": "gboma",
        "vers": ["epinards"],
        "sources": [
            {
                "titre": "Wikibooks, Gboma dessi : le ragoût d’épinards du Togo",
                "url": "https://en.wikibooks.org/wiki/Cookbook:Gboma_Dessi_and_Akoume_(Togolese_Spinach_Stew_with_Corn_Swallow)",
            }
        ],
    },
    {
        "de": "feuilles_sorgho",
        "vers": ["bicarbonate"],
        "quantite": 0.5,
        "unite": "pincée",
        "sources": [{"titre": "IRRI, Rice Today : le bicarbonate pour la couleur du waakye", "url": "https://ricetoday.irri.org/?p=983"}],
    },
    {
        "de": "noix_palme",
        "vers": ["pate_arachide"],
        "quantite": 1.33,
        "unite": "c. à soupe",
        "sources": [
            {
                "titre": "Together Women Rise, Poulet à la moambe",
                "url": "https://togetherwomenrise.org/the-proven-platter-democratic-republic-of-congo-drc/",
            }
        ],
    },
]

PLATS = """
@benin
amiwo|Amiwo au poulet|||60|Une pâte de maïs rouge, cuite dans le bouillon et la tomate.
poulet 250 g; farine_mais 80 g; tomate 1 pièce; concentre_tomate 15 g; oignon 0.5 pièce; ail 1 gousse; gingembre 4 g; kaani 0.25 pièce; huile 25 ml
* Cuis le poulet dans de l’eau avec l’ail, le gingembre et la moitié de l’oignon. Garde tout le bouillon. > poulet ail gingembre
* Fais frire le reste d’oignon avec la tomate, le concentré et le piment, jusqu’à ce que l’huile remonte. > tomate concentre_tomate oignon kaani
* Verse le bouillon sur cette sauce, puis la farine en pluie, sans cesser de remuer. > farine_mais
* Travaille la pâte dix minutes à feu doux. Moule-la dans un bol et sers avec le poulet doré à l’huile. > farine_mais poulet huile
@burkina
to|Tô à la sauce gombo|||60|La boule de mil, trempée dans une sauce de gombo bien liée.
farine_mil 100 g; gombo 125 g; boeuf 100 g; netetou 4 g; oignon 0.5 pièce; tomate 0.5 pièce; kaani 0.25 pièce; huile 15 ml
* Fais dorer la viande avec l’oignon et la tomate, couvre d’eau et laisse mijoter. > boeuf oignon tomate
* Ajoute les gombos coupés très fin, {netetou} et le piment. Remue souvent. > gombo netetou kaani
* Délaye un quart de {farine_mil} dans de l’eau froide, verse dans l’eau bouillante, puis ajoute le reste en battant fort. > farine_mil
* Laisse épaissir à feu doux, forme une boule et sers la sauce à côté. > farine_mil gombo
riz_gras|Riz gras|||70|Le riz des fêtes, cuit avec la viande, la tomate et les légumes.
riz_long 90 g; poulet 200 g; tomate 0.75 pièce; concentre_tomate 15 g; oignon 0.5 pièce; ail 1 gousse; carotte 50 g; chou 50 g; aubergine 50 g; kaani 0.25 pièce; huile 25 ml
* Fais dorer le poulet dans l’huile, puis réserve-le. > poulet huile
* Dans la même huile, fais revenir l’oignon, l’ail, la tomate et le concentré. > oignon ail tomate concentre_tomate
* Remets le poulet, mouille, ajoute les légumes en gros morceaux et cuis-les juste ce qu’il faut. > carotte chou aubergine
* Retire les légumes, verse le riz dans le bouillon, couvre et laisse-le boire à feu doux. > riz_long kaani
@capvert
cachupa|Cachupa||créole|150|Le ragoût de maïs et de haricots, mijoté longtemps.
mais 75 g; haricots_rouges 40 g; linguica 50 g; poulet 100 g; manioc 60 g; patate_douce 60 g; chou 50 g; tomate 0.5 pièce; oignon 0.5 pièce; ail 1 gousse; laurier 0.5 feuille; huile_olive 15 ml
* Fais tremper le maïs et les haricots toute la nuit, puis cuis-les ensemble avec le laurier. > mais haricots_rouges laurier
* Fais revenir l’oignon, l’ail, {linguica} et le poulet dans l’huile d’olive. > oignon ail linguica poulet
* Ajoute la viande au maïs, avec le manioc, la patate douce et la tomate. > manioc patate_douce tomate
* Ajoute le chou à la fin, laisse épaissir et repose dix minutes avant de servir. > chou
@gambie
domoda_gambien|Domoda gambien|||80|Le ragoût à l’arachide, avec de la courge.
boeuf 150 g; pate_arachide 50 g; concentre_tomate 25 g; potiron 120 g; oignon 0.5 pièce; ail 1 gousse; citron 0.25 pièce; kaani 0.25 pièce; riz_long 90 g; huile 10 ml
* Fais dorer la viande avec l’oignon et l’ail, puis ajoute le concentré de tomate. > boeuf oignon ail concentre_tomate
* Couvre d’eau, délaye la pâte d’arachide dedans et laisse mijoter à petit feu. > pate_arachide
* Ajoute la courge en gros dés et le piment entier. Elle doit fondre un peu dans la sauce. > potiron kaani
* Termine avec le jus de citron et sers avec le riz. > citron riz_long
@ghana
waakye|Waakye||haoussa|70|Du riz et du niébé cuits ensemble, teintés de brun.
riz_long 90 g; niebe 50 g; feuilles_sorgho 2 g; oeuf 1 pièce; tomate 1 pièce; oignon 0.5 pièce; gingembre 3 g; kaani 0.25 pièce; plantain 100 g; huile 25 ml
* Fais tremper le niébé, puis cuis-le avec {feuilles_sorgho} jusqu’à ce qu’il soit presque tendre. > niebe feuilles_sorgho
* Ajoute le riz dans la même eau et laisse finir à couvert. > riz_long
* Mixe la tomate, l’oignon, le gingembre et le piment, puis fais réduire dans l’huile. > tomate oignon gingembre kaani
* Sers avec un œuf dur et des rondelles de plantain frit. > oeuf plantain
kelewele|Kelewele||ga|25|Des dés de plantain marinés au gingembre et frits.
plantain 250 g; gingembre 8 g; oignon 0.25 pièce; piment_poudre 0.5 pincée; clou_girofle 0.25 pincée; arachides 25 g; huile 60 ml
* Coupe des plantains bien mûrs en dés. > plantain
* Râpe le gingembre et l’oignon, ajoute le piment, le girofle et du sel, puis enrobe les dés. Laisse une demi-heure. > gingembre oignon piment_poudre clou_girofle
* Fais frire par petites quantités, jusqu’à ce que les bords caramélisent. > huile
* Sers brûlant, avec des arachides grillées. > arachides
@guinee
feuilles_guinee|Sauce feuilles de patate|||75|Des feuilles fondues dans l’huile de palme, avec du poisson fumé.
feuilles_patate 150 g; boeuf 100 g; maquereau_fume 50 g; huile_palme 30 ml; oignon 0.5 pièce; kaani 0.25 pièce; riz_brise 100 g
* Cuis la viande dans de l’eau salée avec l’oignon. > boeuf oignon
* Hache très fin {feuilles_patate}, puis ajoute-les au bouillon avec le piment. > feuilles_patate kaani
* Verse {huile_palme} et ajoute le poisson fumé émietté. > huile_palme maquereau_fume
* Laisse réduire à découvert jusqu’à ce que l’eau disparaisse. Sers sur le riz. > riz_brise
@bissau
mancarra|Caldo de mancarra||créole|75|Du poulet dans une sauce à l’arachide, avivée de citron vert.
poulet 250 g; pate_arachide 45 g; tomate 0.75 pièce; oignon 0.5 pièce; gombo 40 g; citron_vert 0.5 pièce; kaani 0.25 pièce; riz_long 90 g; huile 10 ml
* Fais dorer le poulet avec l’oignon et la tomate, puis couvre d’eau. > poulet oignon tomate
* Délaye la pâte d’arachide dans une louche de bouillon et verse-la dans la marmite. > pate_arachide
* Ajoute les gombos et le piment entier, et laisse mijoter jusqu’à ce que la sauce nappe la cuillère. > gombo kaani
* Presse le citron vert hors du feu et sers avec le riz. > citron_vert riz_long
@liberia
palava|Palava sauce|||75|Des feuilles gluantes à l’huile de palme, avec viande et poisson fumé.
corete 25 g; poulet 120 g; maquereau_fume 50 g; crevettes 40 g; huile_palme 30 ml; oignon 0.5 pièce; ail 1 gousse; kaani 0.25 pièce; riz_long 90 g
* Cuis le poulet dans peu d’eau avec l’oignon, l’ail et le piment. > poulet oignon ail kaani
* Fais chauffer {huile_palme} et fais-y revenir les feuilles de corète émiettées. > huile_palme corete
* Ajoute le poulet, son bouillon, le poisson fumé et les crevettes. > maquereau_fume crevettes
* Laisse mijoter à découvert vingt minutes et sers avec le riz. > riz_long
@mali
fakoye|Fakoye||songhaï|120|Une sauce presque noire de feuilles séchées, avec du mouton.
agneau 175 g; corete 15 g; beurre_karite 20 g; tomate 0.5 pièce; oignon 0.5 pièce; netetou 4 g; cumin 0.5 pincée; cannelle 0.25 pincée; poivre 0.5 pincée; kaani 0.25 pièce; riz_long 90 g
* Fais dorer la viande avec l’oignon et la tomate, ajoute les épices et {netetou}, puis couvre d’eau. > agneau oignon tomate cumin cannelle netetou
* Écrase les feuilles en poudre et malaxe-les avec {beurre_karite}, jusqu’à obtenir une pâte. > corete beurre_karite
* Mets cette pâte dans la marmite, avec le piment entier, et laisse mijoter longtemps. > corete kaani
* La sauce est prête quand elle est sombre et que le gras remonte. Sers avec le riz. > riz_long
@mauritanie
marou|Maru we-llham||hassanya|90|Du riz à la viande, avec des légumes.
agneau 175 g; riz_long 90 g; carotte 60 g; pomme_de_terre 60 g; oignon 0.75 pièce; concentre_tomate 10 g; ail 1 gousse; poivre 0.5 pincée; laurier 0.5 feuille; huile 20 ml
* Fais dorer la viande dans l’huile avec beaucoup d’oignon. > agneau oignon huile
* Ajoute l’ail, le concentré de tomate, le poivre et le laurier, puis couvre d’eau. > ail concentre_tomate poivre laurier
* Quand la viande est tendre, ajoute les carottes et les pommes de terre. > carotte pomme_de_terre
* Retire la viande et les légumes, cuis le riz dans ce bouillon et dresse le tout ensemble. > riz_long
@niger
dambou|Dambou||zarma|40|Une semoule à la vapeur mêlée de feuilles de moringa.
couscous 80 g; moringa 75 g; arachides 30 g; oignon 0.5 pièce; kaani 0.25 pièce; huile 25 ml
* Blanchis {moringa}, puis presse pour enlever l’eau. > moringa
* Fais cuire la semoule à la vapeur et égrène-la avec un peu d’huile. > couscous huile
* Mélange la semoule, les feuilles et l’oignon cru émincé, et remets cinq minutes à la vapeur. > oignon moringa
* Ajoute les arachides grillées et pilées, et le piment. > arachides kaani
@sierraleone
plasas|Plasas aux feuilles de manioc||krio|100|Des feuilles de manioc à l’arachide et à l’huile de palme.
feuilles_manioc 150 g; boeuf 120 g; maquereau_fume 50 g; pate_arachide 25 g; huile_palme 30 ml; oignon 0.5 pièce; kaani 0.25 pièce; riz_long 90 g
* Cuis la viande avec l’oignon et le piment, et garde le bouillon. > boeuf oignon kaani
* Ajoute {feuilles_manioc} et laisse cuire longtemps, à couvert. > feuilles_manioc
* Délaye la pâte d’arachide dans un peu de bouillon et verse-la, avec le poisson fumé. > pate_arachide maquereau_fume
* Ajoute {huile_palme}, laisse épaissir et sers sur le riz. > huile_palme riz_long
@togo
gboma|Gboma dessi||éwé|60|Un ragoût de feuilles à la tomate, avec viande et crevettes.
gboma 200 g; boeuf 120 g; crevettes 50 g; tomate 1 pièce; oignon 0.5 pièce; ail 1 gousse; gingembre 4 g; kaani 0.25 pièce; huile 25 ml; farine_mais 80 g
* Cuis la viande avec la moitié de l’oignon, l’ail et le gingembre. > boeuf ail gingembre
* Fais revenir le reste d’oignon, la tomate et le piment dans l’huile. > tomate oignon kaani huile
* Ajoute la viande, un peu de bouillon et {gboma} hachées. Laisse fondre. > gboma
* Ajoute les crevettes à la fin. Sers avec une pâte de maïs : la farine versée dans l’eau bouillante, en battant fort. > crevettes farine_mais
@algerie
chorba|Chorba frik|||80|La soupe rouge du ramadan, au blé vert fumé.
agneau 100 g; frik 30 g; tomate 0.75 pièce; concentre_tomate 12 g; pois_chiches 20 g; oignon 0.5 pièce; celeri 15 g; coriandre 0.15 botte; menthe 0.1 botte; ras_el_hanout 0.5 pincée; citron 0.25 pièce; huile_olive 15 ml
* Fais tremper les pois chiches la veille. Fais revenir la viande avec l’oignon, le céleri et {ras_el_hanout}. > agneau oignon celeri ras_el_hanout
* Ajoute la tomate, le concentré et les pois chiches, puis couvre largement d’eau. > tomate concentre_tomate pois_chiches
* Après une heure, verse le frik rincé et laisse-le gonfler en remuant. > frik
* Ajoute la coriandre et la menthe ciselées, et sers avec du citron. > coriandre menthe citron
@egypte
koshari|Koshari|||60|Riz, lentilles, pâtes et pois chiches sous une sauce tomate relevée.
riz_long 50 g; lentilles 40 g; macaronis 40 g; pois_chiches 25 g; oignon 1 pièce; tomate 1 pièce; ail 1.5 gousse; vinaigre 1 c. à soupe; cumin 0.5 pincée; piment_poudre 0.25 pincée; huile 35 ml
* Émince les oignons très fin et fais-les frire jusqu’à ce qu’ils soient croustillants. Garde l’huile. > oignon huile
* Cuis les lentilles à moitié, ajoute le riz et un peu de cette huile, et termine à couvert. > lentilles riz_long
* Cuis les macaronis à part. Fais réduire la tomate avec l’ail, le vinaigre, le cumin et le piment. > macaronis tomate ail vinaigre cumin
* Monte en couches : riz et lentilles, pâtes, sauce, pois chiches, et les oignons au sommet. > pois_chiches oignon
molokhia|Molokhia|||60|Un velouté de feuilles de corète, à l’ail et à la coriandre.
corete 25 g; poulet 250 g; ail 2 gousse; coriandre_moulue 1 pincée; citron 0.25 pièce; beurre 15 g; oignon 0.25 pièce; cardamome 0.25 pincée; riz_long 90 g
* Cuis le poulet avec l’oignon et la cardamome. Filtre le bouillon. > poulet oignon cardamome
* Fais frémir le bouillon et ajoute les feuilles émiettées. Ne laisse jamais bouillir : elles tomberaient au fond. > corete
* Fais dorer l’ail et la coriandre dans le beurre, puis verse-les d’un coup dans la soupe. > ail coriandre_moulue beurre
* Sers avec le riz, le poulet doré et du citron. > riz_long citron
@libye
bazin|Bazin|||100|Un dôme de pâte d’orge au milieu d’un ragoût d’agneau.
farine_orge 100 g; agneau 175 g; pomme_de_terre 100 g; oeuf 1 pièce; concentre_tomate 20 g; oignon 0.5 pièce; curcuma 0.5 pincée; fenugrec 0.25 pincée; piment_poudre 0.5 pincée; huile_olive 20 ml
* Fais revenir l’oignon et la viande dans l’huile d’olive avec le curcuma, le fenugrec et le piment. > agneau oignon curcuma fenugrec
* Ajoute le concentré de tomate et de l’eau, puis les pommes de terre à mi-cuisson. > concentre_tomate pomme_de_terre
* Cuis la farine d’orge dans de l’eau salée, puis travaille-la énergiquement jusqu’à ce qu’elle soit lisse. > farine_orge
* Forme un dôme au centre du plat, verse la sauce autour et pose les œufs durs. > oeuf
@soudan
ful|Ful medames|||50|Des fèves écrasées à l’huile de sésame, avec du pain.
feves 90 g; huile_sesame 15 ml; oignon 0.25 pièce; tomate 0.5 pièce; cumin 0.5 pincée; citron 0.25 pièce; ail 0.5 gousse; oeuf 1 pièce; pain 100 g
* Fais tremper les fèves une nuit, puis cuis-les longtemps, jusqu’à ce qu’elles s’écrasent sans effort. > feves
* Écrase-les grossièrement avec l’ail, le cumin et le citron. Au Soudan, on se sert du fond d’une bouteille. > ail cumin citron
* Arrose d’huile de sésame, puis couvre de tomate et d’oignon coupés fin. > huile_sesame tomate oignon
* Sers avec un œuf dur et du pain chaud, qui remplace la fourchette. > oeuf pain
@tunisie
lablabi|Lablabi|||60|Un bouillon de pois chiches brûlant, versé sur du pain.
pois_chiches 90 g; pain 80 g; harissa 10 g; cumin 1 pincée; ail 1.5 gousse; citron 0.5 pièce; oeuf 1 pièce; huile_olive 20 ml
* Fais tremper les pois chiches la veille, puis cuis-les jusqu’à ce qu’ils soient très tendres. > pois_chiches
* Ajoute l’ail écrasé, le cumin et {harissa} dans le bouillon. > ail cumin harissa
* Mets du pain rassis en morceaux au fond du bol et verse le bouillon dessus. > pain
* Ajoute un œuf mollet, le jus de citron et un bon filet d’huile d’olive. > oeuf citron huile_olive
chakchouka|Chakchouka|||35|Des œufs pochés dans une sauce de poivrons et de tomates.
oeuf 2 pièce; poivron 1 pièce; tomate 1.5 pièce; oignon 0.5 pièce; ail 1 gousse; harissa 5 g; cumin 0.5 pincée; paprika 0.5 pincée; huile_olive 20 ml; pain 80 g
* Fais fondre l’oignon et les poivrons dans l’huile d’olive. > oignon poivron huile_olive
* Ajoute l’ail, le cumin, le paprika et {harissa}, puis les tomates en morceaux. > ail cumin paprika harissa tomate
* Laisse réduire jusqu’à ce que la sauce soit épaisse, puis creuse des trous et casse un œuf dans chacun. > oeuf
* Couvre : le blanc doit prendre, le jaune rester coulant. Sers dans la poêle, avec du pain. > pain
@centrafrique
kanda|Kanda|||50|Des boulettes de bœuf liées aux graines de courge.
boeuf_hache 150 g; graines_courge 50 g; oignon 0.75 pièce; ail 1 gousse; tomate 1 pièce; concentre_tomate 10 g; kaani 0.25 pièce; huile 20 ml; riz_long 90 g
* Mouds les graines de courge, puis mélange-les au bœuf avec l’ail et la moitié de l’oignon râpé. > graines_courge boeuf_hache ail
* Forme des boulettes de la taille d’une noix. > boeuf_hache
* Fais revenir le reste d’oignon, la tomate, le concentré et le piment, puis ajoute un verre d’eau. > oignon tomate concentre_tomate kaani
* Pose les boulettes dans la sauce et laisse mijoter une demi-heure. Sers avec le riz. > riz_long
@congo
moambe|Poulet à la moambe|||90|Du poulet dans une crème de noix de palme.
poulet 250 g; noix_palme 100 g; oignon 0.5 pièce; ail 1 gousse; tomate 0.5 pièce; kaani 0.25 pièce; huile 10 ml; foufou 80 g; epinards 75 g
* Fais dorer le poulet avec l’oignon et l’ail. > poulet oignon ail
* Ajoute la tomate, {noix_palme} et un peu d’eau. > tomate noix_palme
* Laisse mijoter à petit feu avec le piment, jusqu’à ce que la sauce épaississe et que le gras remonte. > kaani
* Sers avec des épinards sautés et une boule faite avec {foufou}. > epinards foufou
@rdc
pondu|Pondu||lingala|100|Des feuilles de manioc pilées, longuement fondues à l’huile de palme.
feuilles_manioc 200 g; huile_palme 30 ml; maquereau_fume 60 g; aubergine 60 g; poivron 0.5 pièce; oignon 0.5 pièce; ail 1 gousse; foufou 80 g
* Fais bouillir {feuilles_manioc} longuement : c’est cette cuisson qui les rend bonnes à manger. > feuilles_manioc
* Ajoute l’oignon, l’ail, le poivron et l’aubergine coupés petit. > oignon ail poivron aubergine
* Verse {huile_palme}, ajoute le poisson fumé et laisse réduire à feu doux. > huile_palme maquereau_fume
* Sers avec une boule faite avec {foufou}. > foufou
liboke|Liboke de poisson||lingala|50|Du poisson cuit en papillote dans une feuille de bananier.
tilapia 250 g; tomate 0.75 pièce; oignon 0.5 pièce; ail 1 gousse; gingembre 4 g; kaani 0.25 pièce; citron 0.25 pièce; huile 10 ml; plantain 200 g
* Pile l’ail, le gingembre et le piment avec le citron et un peu d’huile, puis frotte le poisson. > ail gingembre kaani citron tilapia
* Pose-le sur une feuille de bananier, ou du papier cuisson, avec la tomate et l’oignon en rondelles. > tomate oignon
* Ferme bien le paquet et cuis-le sur la braise ou au four, une demi-heure. > tilapia
* Ouvre à table et sers avec du plantain. > plantain
@gabon
nyembwe|Poulet nyembwe||myènè|100|Du poulet fumé dans la pulpe de noix de palme, avec du gombo.
poulet 275 g; noix_palme 100 g; gombo 60 g; oignon 0.5 pièce; ail 1 gousse; kaani 0.25 pièce; poivre 0.5 pincée; plantain 150 g; riz_long 60 g
* Fais griller le poulet jusqu’à ce que la peau soit bien brune : ce goût remplace le fumé. > poulet
* Chauffe {noix_palme} avec l’oignon, l’ail et un verre d’eau. > noix_palme oignon ail
* Ajoute le poulet, le poivre et le piment entier, et laisse mijoter à couvert. > poivre kaani
* Ajoute les gombos dix minutes avant la fin. Sers avec du plantain et du riz. > gombo plantain riz_long
@guineeequatoriale
pepesup|Pepesup|||45|Une soupe de poisson claire et vraiment piquante.
tilapia 200 g; oignon 0.5 pièce; tomate 0.5 pièce; ail 1 gousse; gingembre 5 g; kaani 0.5 pièce; muscade 0.25 pincée; poivre 0.5 pincée; citron_vert 0.5 pièce; plantain 150 g
* Mixe l’oignon, la tomate, l’ail, le gingembre et le piment, puis fais bouillir avec un litre d’eau. > oignon tomate ail gingembre kaani
* Ajoute la muscade et le poivre et laisse frémir un quart d’heure. Le bouillon doit rester clair. > muscade poivre
* Pose le poisson en tranches et cuis-le sans remuer, une dizaine de minutes. > tilapia
* Presse le citron vert et sers avec du plantain bouilli. > citron_vert plantain
@saotome
calulu|Calulu de poisson||portugais|80|Du poisson fumé et des feuilles dans l’huile de palme.
maquereau_fume 80 g; crevettes 50 g; gombo 60 g; aubergine 75 g; epinards 75 g; tomate 0.75 pièce; oignon 0.5 pièce; ail 1 gousse; huile_palme 30 ml; laurier 0.5 feuille; kaani 0.25 pièce; riz_long 90 g
* Fais revenir l’oignon et l’ail dans {huile_palme}, puis ajoute la tomate. > oignon ail huile_palme tomate
* Ajoute l’aubergine et les gombos en morceaux, le laurier, le piment et un peu d’eau. > aubergine gombo laurier kaani
* Ajoute le poisson fumé et les épinards, et laisse mijoter jusqu’à ce que la sauce se lie. > maquereau_fume epinards
* Ajoute les crevettes à la fin et sers avec le riz. > crevettes riz_long
@tchad
daraba|Daraba|||60|Un ragoût de gombo et de légumes, lié à l’arachide.
gombo 125 g; patate_douce 100 g; aubergine 75 g; epinards 60 g; tomate 0.75 pièce; pate_arachide 35 g; oignon 0.5 pièce; piment_poudre 0.25 pincée; farine_mil 90 g
* Coupe les gombos en rondelles et fais-les bouillir avec l’oignon et la tomate. > gombo oignon tomate
* Ajoute la patate douce et l’aubergine en dés, puis le piment. > patate_douce aubergine piment_poudre
* Délaye la pâte d’arachide et verse-la quand les légumes sont tendres. Ajoute les épinards. > pate_arachide epinards
* Sers avec une boule faite avec {farine_mil}. > farine_mil
@burundi
ibiharage|Ibiharage||kirundi|70|Des haricots rouges aux oignons, avec du plantain.
haricots_rouges 90 g; plantain 200 g; oignon 0.75 pièce; ail 1 gousse; huile_palme 25 ml; piment_poudre 0.25 pincée; tomate 0.5 pièce
* Fais tremper les haricots une nuit et cuis-les jusqu’à ce qu’ils soient tendres. > haricots_rouges
* Fais brunir les oignons et l’ail dans {huile_palme}. > oignon ail huile_palme
* Ajoute la tomate, le plantain en rondelles épaisses et un peu d’eau. > tomate plantain
* Verse les haricots et le piment, et laisse mijoter un quart d’heure. > haricots_rouges piment_poudre
@comores
mataba|Mataba||comorien|100|Des feuilles de manioc fondues dans le lait de coco.
feuilles_manioc 200 g; lait_coco 120 ml; thon 100 g; oignon 0.5 pièce; ail 1 gousse; kaani 0.25 pièce; riz_long 90 g
* Fais bouillir {feuilles_manioc} longuement avec l’oignon et l’ail. > feuilles_manioc oignon ail
* Jette l’eau, verse le lait de coco et ajoute le piment entier. > lait_coco kaani
* Laisse réduire à feu très doux, jusqu’à ce que le coco rende son huile. > lait_coco
* Ajoute le thon grillé en morceaux et sers avec le riz. > thon riz_long
@djibouti
skoudehkaris|Skoudehkaris|||80|Du riz et de l’agneau aux épices des caravanes.
agneau 150 g; riz_long 90 g; oignon 0.5 pièce; tomate 0.75 pièce; ail 1 gousse; cardamome 0.5 pincée; cumin 0.5 pincée; cannelle 0.25 pincée; clou_girofle 0.25 pincée; piment_poudre 0.25 pincée; beurre 15 g
* Fais fondre l’oignon dans le beurre et fais-y dorer la viande. > oignon beurre agneau
* Ajoute l’ail et toutes les épices, et remue une minute, juste le temps qu’elles sentent. > ail cardamome cumin cannelle clou_girofle
* Ajoute la tomate, couvre d’eau et laisse mijoter jusqu’à ce que la viande soit tendre. > tomate piment_poudre
* Verse le riz et cuis à couvert, jusqu’à ce qu’il ait tout bu. > riz_long
@erythree
zigni|Zigni||tigrinya|120|Un ragoût de bœuf rouge et piquant, servi sur l’injera.
boeuf 200 g; berbere 8 g; oignon 1 pièce; tomate 1 pièce; concentre_tomate 15 g; ail 1.5 gousse; niter_kibbeh 15 g; injera 1.5 pièce
* Fais fondre longuement les oignons à sec, puis ajoute {niter_kibbeh}. > oignon niter_kibbeh
* Ajoute {berbere} et l’ail, et laisse cuire à feu doux sans brûler. > berbere ail
* Ajoute la viande, la tomate et le concentré, et laisse mijoter deux heures. > boeuf tomate concentre_tomate
* Verse sur {injera} et mange avec les doigts. > injera
@kenya
sukuma|Ugali et sukuma wiki||swahili|35|La boule de maïs avec du chou vert sauté.
farine_mais 100 g; chou_vert 150 g; oignon 0.5 pièce; tomate 0.75 pièce; boeuf 100 g; ail 0.5 gousse; huile 15 ml
* Fais dorer la viande en petits morceaux, puis ajoute l’oignon, l’ail et la tomate. > boeuf oignon ail tomate
* Roule les feuilles de chou et coupe-les en fines lanières. Fais-les sauter à peine : elles doivent rester vertes. > chou_vert
* Verse la farine en pluie dans l’eau bouillante, en remuant jusqu’à ce que la pâte se décolle. > farine_mais
* Retourne l’ugali sur une assiette. On en prend un morceau pour attraper le chou. > farine_mais chou_vert
githeri|Githeri||kikuyu|90|Du maïs et des haricots, simples et nourrissants.
mais 75 g; haricots_rouges 60 g; tomate 0.75 pièce; oignon 0.5 pièce; carotte 50 g; pomme_de_terre 75 g; curry 0.5 pincée; coriandre 0.1 botte; huile 15 ml
* Fais tremper le maïs et les haricots, puis cuis-les ensemble une bonne heure. > mais haricots_rouges
* Fais revenir l’oignon et la tomate avec le curry. > oignon tomate curry
* Ajoute la carotte et la pomme de terre en dés, puis le maïs et les haricots avec un peu de leur eau. > carotte pomme_de_terre
* Laisse mijoter vingt minutes et finis avec la coriandre. > coriandre
@maurice
vindaye|Vindaye de poisson||créole|40|Du poisson frit, mariné à la moutarde et au curcuma.
thon 200 g; moutarde_graines 5 g; curcuma 0.5 pincée; vinaigre 1.5 c. à soupe; ail 2 gousse; oignon 0.75 pièce; gingembre 4 g; piment_rouge 0.5 pièce; huile 40 ml; riz_long 90 g
* Fais frire le poisson en tranches et égoutte-le. > thon huile
* Pile les graines de moutarde, puis fais-les revenir avec le curcuma, l’ail et le gingembre. > moutarde_graines curcuma ail gingembre
* Ajoute l’oignon en quartiers et le piment, une minute seulement, puis le vinaigre. > oignon piment_rouge vinaigre
* Verse sur le poisson. C’est meilleur le lendemain, avec du riz. > riz_long
@ouganda
rolex|Rolex|||20|Une omelette aux légumes roulée dans un chapati.
chapati 1 pièce; oeuf 2 pièce; chou 40 g; tomate 0.5 pièce; oignon 0.25 pièce; poivron 0.25 pièce; huile 10 ml
* Bats les œufs avec l’oignon, le poivron et le chou coupés très fin. > oeuf oignon poivron chou
* Verse dans une poêle huilée et laisse prendre. > oeuf huile
* Pose {chapati} sur l’omelette encore humide et retourne le tout. > chapati
* Ajoute des tranches de tomate, roule bien serré et mange debout : son nom vient de « rolled eggs ». > tomate
matoke|Matoke||luganda|60|Des bananes vertes mijotées dans une sauce à la viande.
matoke 300 g; boeuf 120 g; tomate 0.75 pièce; oignon 0.5 pièce; ail 1 gousse; gingembre 4 g; coriandre 0.1 botte; curry 0.5 pincée; huile 15 ml
* Fais dorer la viande avec l’oignon, l’ail et le gingembre. > boeuf oignon ail gingembre
* Ajoute le curry et la tomate, couvre d’eau et laisse attendrir. > curry tomate
* Ajoute {matoke} en gros morceaux et cuis à couvert. > matoke
* Écrase-en quelques morceaux pour lier la sauce et finis avec la coriandre. > coriandre
@rwanda
isombe|Isombe||kinyarwanda|100|Des feuilles de manioc à l’arachide, avec aubergine et poivron.
feuilles_manioc 175 g; aubergine 75 g; poivron 0.5 pièce; oignon 0.5 pièce; pate_arachide 30 g; huile_palme 20 ml; riz_long 90 g
* Fais bouillir {feuilles_manioc} jusqu’à ce qu’elles soient très tendres. > feuilles_manioc
* Ajoute l’oignon, le poivron et l’aubergine coupés petit. > oignon poivron aubergine
* Mélange la pâte d’arachide et {huile_palme}, puis verse dans la marmite. > pate_arachide huile_palme
* Laisse épaissir dix minutes et sers avec le riz. > riz_long
@seychelles
ladob|Ladob||créole|35|Des bananes et de la patate douce dans du lait de coco vanillé.
plantain 200 g; patate_douce 75 g; lait_coco 120 ml; sucre 20 g; vanille 0.5 sachet; muscade 0.25 pincée
* Coupe les plantains bien mûrs en long et la patate douce en rondelles. > plantain patate_douce
* Couvre de lait de coco, ajoute le sucre, la vanille et la muscade. > lait_coco sucre vanille muscade
* Laisse frémir vingt minutes sans remuer, pour ne pas casser les bananes. > plantain
* Sers tiède ou froid, nappé de sa crème. > lait_coco
@somalie
bariis|Bariis iskukaris||somali|80|Le riz des mariages, à l’agneau, aux raisins et au safran.
agneau 150 g; riz_long 90 g; oignon 0.5 pièce; tomate 0.5 pièce; ail 1 gousse; cumin 0.5 pincée; coriandre_moulue 0.5 pincée; cardamome 0.5 pincée; cannelle 0.25 pincée; safran 0.25 pincée; raisins_secs 15 g; beurre 15 g
* Cuis la viande dans de l’eau avec la cannelle et la cardamome. Garde le bouillon. > agneau cannelle cardamome
* Fais fondre l’oignon dans le beurre, ajoute l’ail, le cumin, la coriandre et la tomate. > oignon beurre ail cumin coriandre_moulue tomate
* Ajoute le riz, couvre de bouillon et arrose de safran infusé. > riz_long safran
* Fais dorer la viande au four, pose-la sur le riz et parsème de raisins. > raisins_secs agneau
@soudansud
combo|Combo|||60|Un ragoût épais d’épinards et d’arachide, avec du bœuf.
epinards 200 g; pate_arachide 50 g; boeuf 125 g; tomate 0.75 pièce; oignon 0.5 pièce; ail 1 gousse; huile 10 ml; kisra 1.5 pièce
* Fais dorer la viande avec l’oignon et l’ail, puis couvre d’eau et laisse attendrir. > boeuf oignon ail
* Incorpore la pâte d’arachide : la sauce devient très épaisse, c’est normal. > pate_arachide
* Ajoute la tomate et les épinards, et cuis jusqu’à ce que l’huile d’arachide brille en surface. > tomate epinards
* Sers avec {kisra}. > kisra
@tanzanie
chipsi|Chipsi mayai||swahili|30|Une omelette de frites, reine de la rue.
pomme_de_terre 200 g; oeuf 2 pièce; oignon 0.25 pièce; tomate 0.5 pièce; chou 40 g; piment_rouge 0.25 pièce; huile 40 ml
* Coupe les pommes de terre en frites et fais-les bien dorer. > pomme_de_terre huile
* Mets-les dans une poêle, avec l’oignon et le piment. > oignon piment_rouge
* Verse les œufs battus dessus et laisse prendre, puis retourne comme une tortilla. > oeuf
* Sers avec une salade de tomate et de chou. > tomate chou
vitumbua|Vitumbua||swahili|40|Des petites galettes de riz au lait de coco et à la cardamome.
farine_riz 60 g; lait_coco 60 ml; sucre 15 g; levure 0.25 sachet; cardamome 0.5 pincée; huile 5 ml
* Mélange la farine de riz, le sucre, la levure et la cardamome avec le lait de coco tiède. > farine_riz sucre levure cardamome lait_coco
* Couvre et laisse lever, jusqu’à ce que la pâte fasse des bulles. > levure
* Verse dans un moule à petits creux bien huilé. > huile
* Retourne les galettes quand le bord est doré. Sers chaud. > farine_riz
@afriquesud
bobotie|Bobotie||afrikaans|70|De la viande hachée au curry sous une crème d’œufs dorée.
boeuf_hache 150 g; pain 25 g; lait 75 ml; oeuf 0.75 pièce; oignon 0.5 pièce; curry 1 pincée; curcuma 0.5 pincée; confiture_abricot 15 g; raisins_secs 12 g; vinaigre 0.5 c. à soupe; laurier 1 feuille; riz_long 80 g
* Fais tremper le pain dans la moitié du lait, puis écrase-le. > pain lait
* Fais revenir l’oignon et la viande avec le curry et le curcuma. > oignon boeuf_hache curry curcuma
* Ajoute le pain, la confiture, les raisins et le vinaigre, et tasse dans un plat à four. > confiture_abricot raisins_secs vinaigre
* Bats les œufs avec le reste du lait, verse dessus, pose le laurier et cuis au four jusqu’à ce que ce soit doré. > oeuf laurier riz_long
bunny|Bunny chow|||80|Un curry servi dans un pain creusé, né à Durban.
agneau 150 g; pain 200 g; pomme_de_terre 100 g; haricots_rouges 30 g; tomate 1 pièce; oignon 0.5 pièce; ail 1 gousse; gingembre 5 g; curry 1.5 pincée; cannelle 0.25 pincée; coriandre 0.1 botte; huile 20 ml
* Fais revenir l’oignon, l’ail et le gingembre, puis le curry et la cannelle. > oignon ail gingembre curry cannelle
* Ajoute la viande et la tomate, couvre d’eau et laisse mijoter une heure. > agneau tomate
* Ajoute les pommes de terre et les haricots déjà cuits, et laisse épaissir. > pomme_de_terre haricots_rouges
* Coupe un pain non tranché en deux, creuse-le, remplis-le de curry et repose la mie dessus. > pain coriandre
@angola
muamba|Muamba de galinha||portugais|90|Du poulet à l’huile de palme, avec courge et gombo.
poulet 250 g; huile_palme 35 ml; potiron 100 g; gombo 60 g; oignon 0.5 pièce; ail 1.5 gousse; tomate 0.75 pièce; citron 0.25 pièce; kaani 0.25 pièce; farine_mais 80 g
* Fais mariner le poulet avec le citron, l’ail et le piment. > poulet citron ail kaani
* Fais-le dorer dans {huile_palme}, puis ajoute l’oignon et la tomate. > huile_palme oignon tomate
* Ajoute la courge et un peu d’eau, puis les gombos à la fin. > potiron gombo
* Sers avec du funge : la farine cuite dans l’eau, battue jusqu’à ce qu’elle soit lisse. > farine_mais
@botswana
seswaa|Seswaa||tswana|180|Du bœuf bouilli pendant des heures, puis pilé.
boeuf 225 g; oignon 0.5 pièce; laurier 0.5 feuille; poivre 0.5 pincée; farine_mais 90 g; chou_vert 75 g; huile 5 ml
* Mets la viande dans une marmite avec l’oignon, le laurier, le poivre et du sel, et couvre d’eau. > boeuf oignon laurier poivre
* Laisse cuire trois heures à petit feu, jusqu’à ce qu’elle s’effiloche toute seule. > boeuf
* Égoutte et pile la viande à la cuillère en bois, puis remets-la dans un peu de son jus. > boeuf
* Sers avec une bouillie de maïs épaisse et du chou vert sauté. > farine_mais chou_vert huile
@eswatini
umbidvo|Umbidvo wetintsanga||swati|35|Des feuilles de courge aux arachides pilées.
feuilles_courge 200 g; arachides 50 g; oignon 0.5 pièce; tomate 0.5 pièce; farine_mais 90 g; huile 5 ml
* Lave {feuilles_courge}, coupe-les et cuis-les dans très peu d’eau. > feuilles_courge
* Ajoute l’oignon et la tomate. > oignon tomate
* Pile les arachides en poudre et mélange-les aux feuilles. Laisse épaissir. > arachides
* Sers avec une bouillie de maïs épaisse. > farine_mais
@lesotho
moroho|Papa le moroho||sotho|35|La bouillie de maïs ferme avec des feuilles sautées.
farine_mais 100 g; chou_vert 100 g; epinards 75 g; oignon 0.5 pièce; piment_poudre 0.25 pincée; huile 15 ml
* Verse la farine en pluie dans l’eau bouillante salée et remue jusqu’à ce que la pâte soit ferme. > farine_mais
* Couvre et laisse cuire vingt minutes à feu très doux. > farine_mais
* Fais revenir l’oignon, puis les feuilles de chou et les épinards hachés, avec le piment. > oignon chou_vert epinards piment_poudre
* Laisse-les fondre dans leur eau et sers à côté du papa. > chou_vert huile
@malawi
chambo|Chambo et nsima||chichewa|45|Le poisson du lac grillé, avec sa pâte de maïs.
tilapia 250 g; farine_mais 100 g; tomate 1 pièce; oignon 0.5 pièce; chou_vert 75 g; citron 0.25 pièce; curry 0.25 pincée; huile 30 ml
* Entaille le poisson, frotte-le de sel et de citron, puis fais-le frire ou griller. > tilapia citron huile
* Fais fondre l’oignon et la tomate avec le curry pour la sauce. > oignon tomate curry
* Fais sauter le chou vert en lanières. > chou_vert
* Prépare la nsima : la farine dans l’eau bouillante, travaillée jusqu’à ce qu’elle soit bien ferme. > farine_mais
@mozambique
matapa|Matapa|||90|Des feuilles de manioc à l’arachide, au coco et aux crevettes.
feuilles_manioc 175 g; arachides 40 g; lait_coco 100 ml; crevettes 80 g; ail 1 gousse; oignon 0.5 pièce; riz_long 90 g
* Pile {feuilles_manioc} avec l’ail et fais-les bouillir longuement. > feuilles_manioc ail
* Mouds les arachides et ajoute-les avec l’oignon et le lait de coco. > arachides oignon lait_coco
* Laisse mijoter jusqu’à ce que la sauce soit épaisse. > lait_coco
* Ajoute les crevettes juste avant de servir, avec le riz. > crevettes riz_long
piripiri|Frango piri-piri||portugais|60|Du poulet grillé, mariné au piment, à l’ail et au citron.
poulet 300 g; piment_rouge 1 pièce; ail 2 gousse; citron 0.75 pièce; paprika 0.5 pincée; huile_olive 25 ml; pomme_de_terre 200 g; laurier 0.5 feuille
* Mixe le piment, l’ail, le citron, le paprika et l’huile. > piment_rouge ail citron paprika huile_olive
* Ouvre le poulet à plat et fais-le mariner plusieurs heures avec le laurier. > poulet laurier
* Grille-le à feu moyen en le badigeonnant souvent. > poulet
* Sers avec des frites et le reste de sauce, que tu auras fait bouillir. > pomme_de_terre
@namibie
kapana|Kapana||oshiwambo|20|Des lamelles de bœuf grillées au marché, trempées dans du piment.
boeuf 225 g; piment_poudre 1 pincée; oignon 0.5 pièce; tomate 1 pièce; kaani 0.25 pièce; pain 80 g; huile 5 ml
* Coupe la viande en lamelles et grille-la à feu très vif. > boeuf huile
* Coupe la tomate, l’oignon et le piment en petits dés, avec du sel. > tomate oignon kaani
* Mélange du sel et le piment en poudre sur un papier. > piment_poudre
* Trempe chaque morceau brûlant dans le piment, puis dans la salade, avec du pain. > pain
@zambie
ifisashi|Ifisashi||bemba|40|Des feuilles vertes dans une crème d’arachide.
chou_vert 200 g; arachides 60 g; tomate 1 pièce; oignon 0.5 pièce; farine_mais 100 g
* Pile les arachides crues en poudre fine. > arachides
* Fais bouillir l’arachide avec la tomate et l’oignon en remuant : elle attache facilement. > tomate oignon arachides
* Ajoute le chou vert en lanières et laisse cuire jusqu’à ce que la sauce soit crémeuse. > chou_vert
* Sers avec une nshima bien ferme. > farine_mais
@zimbabwe
sadza|Sadza ne nyama||shona|90|La pâte de maïs, avec un ragoût de bœuf et des feuilles.
farine_mais 100 g; boeuf 175 g; tomate 1 pièce; oignon 0.5 pièce; ail 0.5 gousse; chou_vert 75 g; huile 15 ml
* Fais dorer la viande, puis ajoute l’oignon, l’ail et la tomate. > boeuf oignon ail tomate
* Couvre d’eau et laisse mijoter jusqu’à ce que la sauce soit courte. > boeuf
* Délaye un peu de farine à froid, porte à ébullition, puis ajoute le reste en battant. > farine_mais
* Fais sauter le chou vert et sers le tout ensemble. > chou_vert huile
"""
