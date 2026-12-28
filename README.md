# Saf

Français | [English](README.en.md)

**En ligne, en français et en anglais : [saf-33ka.onrender.com](https://saf-33ka.onrender.com)** (hébergement gratuit : la première visite réveille le serveur)

Cuisiner un plat du pays avec les courses d'ici. « Saf » veut dire « savoureux » en wolof.

Quand on vit en Turquie, la plupart des ingrédients d'un thiéboudienne existent au marché, mais sous un autre nom, et quelques-uns ne s'y vendent pas. Saf dit quoi demander au vendeur, en turc, et par quoi remplacer ce qui manque, en expliquant ce qu'on garde et ce qu'on perd.

![Le thiéboudienne en 3D, ses étiquettes en turc et la liste de ce qui change](docs/captures/ordinateur.webp)

![Sur téléphone : le bol, la fiche d'un ingrédient, les courses et l'écran à montrer au vendeur](docs/captures/telephone.webp)

## Ce qu'on peut faire

- **Explorer le bol en 3D** : le tourner, séparer les ingrédients, toucher le poisson pour ouvrir sa fiche, passer de « Au pays » à « Ici, en Turquie ».
- **Faire ses courses** : une liste rangée comme un marché turc (balıkçı, manav, market, aktar), pour 1 à 12 personnes.
- **Montrer le téléphone au vendeur** : une phrase en grand, en turc, que le téléphone peut lire à voix haute. S'il n'en a pas, Saf propose aussitôt autre chose.
- **Continuer sans réseau** au fond du supermarché, après une première visite.
- **Changer de pays** : la rangée montre les pays d'une région, et le bouton « 53 pays » ouvre la liste complète, où l'on peut écrire « Ghana » ou « tajine ». Chaque pays a son bol : six ont un motif à eux, les autres un motif aux couleurs de leur drapeau.

Les 53 pays africains de l'ONU, sauf Madagascar, et 83 plats :

<details>
<summary>Afrique de l'Ouest (16 pays)</summary>

| Pays | Plats |
| --- | --- |
| Sénégal | Thiéboudienne, Yassa au poulet, Mafé, Soupou kandja, Thiakry, Jus de bissap, Thiébou yapp, Domoda, Kaldou, Ngalakh |
| Bénin | Amiwo au poulet |
| Burkina Faso | Tô à la sauce gombo, Riz gras |
| Cap-Vert | Cachupa |
| Côte d’Ivoire | Attiéké poisson, Alloco, Kedjenou de poulet |
| Gambie | Domoda gambien |
| Ghana | Waakye, Kelewele |
| Guinée | Sauce feuilles de patate |
| Guinée-Bissau | Caldo de mancarra |
| Liberia | Palava sauce |
| Mali | Fakoye |
| Mauritanie | Maru we-llham |
| Niger | Dambou |
| Nigeria | Jollof rice, Soupe d’égousi, Suya |
| Sierra Leone | Plasas aux feuilles de manioc |
| Togo | Gboma dessi |

</details>

<details>
<summary>Afrique du Nord (6 pays)</summary>

| Pays | Plats |
| --- | --- |
| Maroc | Tajine de poulet, Couscous aux sept légumes, Harira, Thé à la menthe |
| Algérie | Chorba frik |
| Égypte | Koshari, Molokhia |
| Libye | Bazin |
| Soudan | Ful medames |
| Tunisie | Lablabi, Chakchouka |

</details>

<details>
<summary>Afrique centrale (8 pays)</summary>

| Pays | Plats |
| --- | --- |
| Cameroun | Ndolé, Poulet DG, Koki |
| Centrafrique | Kanda |
| Congo | Poulet à la moambe |
| RD Congo | Pondu, Liboke de poisson |
| Gabon | Poulet nyembwe |
| Guinée équatoriale | Pepesup |
| São Tomé-et-Príncipe | Calulu de poisson |
| Tchad | Daraba |

</details>

<details>
<summary>Afrique de l'Est (13 pays)</summary>

| Pays | Plats |
| --- | --- |
| Éthiopie | Doro wat, Misir wat, Atakilt wat |
| Burundi | Ibiharage |
| Comores | Mataba |
| Djibouti | Skoudehkaris |
| Érythrée | Zigni |
| Kenya | Ugali et sukuma wiki, Githeri |
| Maurice | Vindaye de poisson |
| Ouganda | Rolex, Matoke |
| Rwanda | Isombe |
| Seychelles | Ladob |
| Somalie | Bariis iskukaris |
| Soudan du Sud | Combo |
| Tanzanie | Chipsi mayai, Vitumbua |

</details>

<details>
<summary>Afrique australe (10 pays)</summary>

| Pays | Plats |
| --- | --- |
| Afrique du Sud | Bobotie, Bunny chow |
| Angola | Muamba de galinha |
| Botswana | Seswaa |
| Eswatini | Umbidvo wetintsanga |
| Lesotho | Papa le moroho |
| Malawi | Chambo et nsima |
| Mozambique | Matapa, Frango piri-piri |
| Namibie | Kapana |
| Zambie | Ifisashi |
| Zimbabwe | Sadza ne nyama |

</details>

## Comment il choisit

1. **Le même produit, sous un autre nom ?** Le nom scientifique ne change pas d'un pays à l'autre. Le thiof et le beyaz lahos sont tous les deux *Epinephelus aeneus* : il n'y a rien à remplacer. Les espèces sont vérifiées sur GBIF.
2. **Sinon, le même rôle dans le plat ?** Chaque ingrédient est décrit par ce qu'il apporte (sel, goût fermenté, mer, liant, couleur...). Le moteur cherche le produit vendu ici qui en couvre le plus, ou un duo : huile et paprika doux pour l'huile de palme rouge.
3. **À rôle égal, que font les cuisiniers ?** Un modèle appris sur 49 044 remplacements réels donne un coup de pouce. Il peut aider un candidat, jamais l'écarter, parce qu'il connaît mal les ingrédients africains.

Saf signale aussi les allergènes qu'un remplaçant ajoute (le miso contient du soja et souvent du gluten, le nététou n'en a pas).

## Ce que vaut le modèle

Mesuré sur 10 747 remplacements jamais utilisés pour l'apprentissage. Il faut retrouver le vrai remplaçant parmi 6 653 ingrédients.

| Méthode | MRR | Dans les 10 premiers |
| --- | ---: | ---: |
| Mêmes composés aromatiques | 0,9 | 1,8 % |
| Mêmes recettes | 3,9 | 9,0 % |
| Remplaçant le plus fréquent | 29,6 | 51,2 % |
| **Saf** | **30,7** | **54,3 %** |
| GISMo, réseau de neurones de l'[article d'origine](https://arxiv.org/abs/2302.07960) | 31,5 | |

Ce que ces chiffres disent, et ce qu'ils ne disent pas :

- Deux ingrédients qui partagent les mêmes composés ne se remplacent presque jamais. L'idée est séduisante, les données la contredisent.
- « Le plus fréquent » est une règle simple et très solide : mes deux premières versions faisaient moins bien qu'elle (27,0 puis 28,6). La version retenue la garde pour les remplacements connus et n'apprend que le reste.
- Sur les paires jamais vues, il trouve dans 10,1 % des cas, contre 1,2 % pour la règle simple. C'est mieux, et c'est encore peu : voilà pourquoi les rôles passent avant lui.
- Le chiffre de GISMo vient de l'article, je ne l'ai pas recalculé.

## Limites

- Les rôles, les recettes et les quantités sont écrits à la main : aucune base publique ne décrit le guedj, le ndolé ou l'injera.
- Beaucoup de plats se cuisinent de dix façons dans le même pays. Saf en donne une version simple, pas la version officielle, et un pays ne se résume pas à un ou deux plats.
- « Se trouve en Turquie » ne veut pas dire « dans ton quartier ». Les produits difficiles sont marqués « pas partout ».
- Certains produits n'ont pas de vrai équivalent ici (l'injera, la sauce de noix de palme) : Saf dit ce qu'on perd.
- Les allergènes sont ceux du produit courant. Il faut toujours lire l'emballage.

## Technique

- **API** : Python 3.12, FastAPI. `saf/langue.py` et `outils/anglais/` (les deux langues ; `python outils/anglais.py` refuse un texte oublié). `saf/moteur.py` (remplacement), `saf/preparer.py` (quantités, phrases au marché), `saf/modele/` (apprentissage avec numpy et scipy, hors ligne).
- **Site** : React 19, TypeScript, Vite, TanStack Query, three.js. Tous les objets 3D sont construits par le code (`frontend/src/bol/`), sans fichier 3D ni image extérieure. Les nouveaux bols tiennent chacun sur une ligne de `recettes.ts` ; `assembler.ts` range les pièces sans qu'elles se chevauchent.
- **GitHub Actions** : tests, construction de l'image Docker, et réentraînement du modèle à la demande (`modele.yml`).

```bash
# API
pip install -e ".[dev]"
uvicorn saf.api:app --reload

# Site, dans un autre terminal
cd frontend && npm ci && npm run dev

# Tests
pytest -q && (cd frontend && npm test)
```

Déploiement : le `Dockerfile` à la racine sert le site et l'API sur le même port. Aucune clé n'est nécessaire.

## Sources et licences

- [FlavorGraph](https://github.com/lamypark/FlavorGraph), Apache 2.0 : ingrédients, recettes et composés.
- [Recipe1MSubs / GISMo](https://github.com/facebookresearch/gismo), CC BY-NC 4.0 : remplacements racontés par des cuisiniers. **Pas d'usage commercial** du modèle appris dessus.
- [GBIF](https://www.gbif.org) : noms scientifiques et noms courants.
- [circle-flags](https://github.com/HatScripts/circle-flags), MIT : drapeaux.
- Remplacements publiés : Congo Cookbook, Afrik.com, Explore Parts Unknown, Southern Foodways Alliance et d'autres (tous les liens sont dans la page Méthode).
