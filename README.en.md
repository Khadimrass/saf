# Saf

[Français](README.md) | English

Cook a dish from home with what you can buy where you live. "Saf" means "tasty" in Wolof.

**Live, in English and French: [saf-33ka.onrender.com](https://saf-33ka.onrender.com/?lang=en)** (free hosting: the first visit wakes the server up)

If you live in Turkey, most of the ingredients of a thieboudienne are at the market, but under another name, and a few are not sold at all. Saf tells you what to ask the seller for, in Turkish, and what to use when something is missing, explaining what you keep and what you lose.

![Thieboudienne in 3D, with Turkish labels and the list of what changes](docs/captures/ordinateur.webp)

![On a phone: the bowl, an ingredient card, the shopping list and the screen to show the seller](docs/captures/telephone.webp)

## What you can do

- **Explore the bowl in 3D**: rotate it, separate the ingredients, tap the fish to open its card, switch from "Back home" to "Here, in Turkey".
- **Do the shopping**: a list arranged like a Turkish market (balıkçı, manav, market, aktar), for 1 to 12 people.
- **Show your phone to the seller**: one sentence, large, in Turkish, which the phone can read aloud. If they have none, Saf suggests something else straight away.
- **Keep going without a network** at the back of the supermarket, after a first visit.
- **Change country**: the row shows the countries of one region, and the "53 countries" button opens the full list, where you can type "Ghana" or "tagine". Each country has its own bowl: six have a pattern of their own, the others a pattern in the colours of their flag.

The 53 African countries of the UN, except Madagascar, and 83 dishes:

<details>
<summary>West Africa (16 countries)</summary>

| Country | Dishes |
| --- | --- |
| Senegal | Thieboudienne, Chicken yassa, Mafé, Soupou kandja, Thiakry, Bissap juice, Thiebou yapp, Domoda, Kaldou, Ngalakh |
| Benin | Amiwo with chicken |
| Burkina Faso | Tô with okra sauce, Riz gras |
| Cape Verde | Cachupa |
| Ivory Coast | Attiéké with fish, Alloco, Chicken kedjenou |
| The Gambia | Gambian domoda |
| Ghana | Waakye, Kelewele |
| Guinea | Sweet potato leaf sauce |
| Guinea-Bissau | Caldo de mancarra |
| Liberia | Palava sauce |
| Mali | Fakoye |
| Mauritania | Maru we-llham |
| Niger | Dambou |
| Nigeria | Jollof rice, Egusi soup, Suya |
| Sierra Leone | Cassava leaf plasas |
| Togo | Gboma dessi |

</details>

<details>
<summary>North Africa (6 countries)</summary>

| Country | Dishes |
| --- | --- |
| Morocco | Chicken tagine, Seven-vegetable couscous, Harira, Mint tea |
| Algeria | Chorba frik |
| Egypt | Koshari, Molokhia |
| Libya | Bazin |
| Sudan | Ful medames |
| Tunisia | Lablabi, Shakshuka |

</details>

<details>
<summary>Central Africa (8 countries)</summary>

| Country | Dishes |
| --- | --- |
| Cameroon | Ndolé, Poulet DG, Koki |
| Central African Republic | Kanda |
| Congo | Moambe chicken |
| DR Congo | Pondu, Fish liboke |
| Gabon | Nyembwe chicken |
| Equatorial Guinea | Pepesup |
| São Tomé and Príncipe | Fish calulu |
| Chad | Daraba |

</details>

<details>
<summary>East Africa (13 countries)</summary>

| Country | Dishes |
| --- | --- |
| Ethiopia | Doro wat, Misir wat, Atakilt wat |
| Burundi | Ibiharage |
| Comoros | Mataba |
| Djibouti | Skoudehkaris |
| Eritrea | Zigni |
| Kenya | Ugali and sukuma wiki, Githeri |
| Mauritius | Fish vindaye |
| Uganda | Rolex, Matoke |
| Rwanda | Isombe |
| Seychelles | Ladob |
| Somalia | Bariis iskukaris |
| South Sudan | Combo |
| Tanzania | Chipsi mayai, Vitumbua |

</details>

<details>
<summary>Southern Africa (10 countries)</summary>

| Country | Dishes |
| --- | --- |
| South Africa | Bobotie, Bunny chow |
| Angola | Muamba de galinha |
| Botswana | Seswaa |
| Eswatini | Umbidvo wetintsanga |
| Lesotho | Papa le moroho |
| Malawi | Chambo and nsima |
| Mozambique | Matapa, Frango piri-piri |
| Namibia | Kapana |
| Zambia | Ifisashi |
| Zimbabwe | Sadza ne nyama |

</details>

## How it chooses

1. **The same product under another name?** Scientific names do not change from one country to the next. Thiof and beyaz lahos are both *Epinephelus aeneus*: there is nothing to replace. Species are checked on GBIF.
2. **If not, the same part in the dish?** Each ingredient is described by what it brings (salt, fermented taste, sea, thickening, colour...). The engine looks for the product sold here that covers the most, or a pair: oil and sweet paprika for red palm oil.
3. **When two are equal, what do cooks use?** A model trained on 49,044 real substitutions gives a nudge. It can help a candidate, never rule one out, because it knows little about African ingredients.

Saf also points out the allergens that a substitute adds (miso contains soy and often gluten, nététou does not).

## How good the model is

Measured on 10,747 substitutions never used for training. The task is to find the real substitute among 6,653 ingredients.

| Method | MRR | In the top 10 |
| --- | ---: | ---: |
| Same aroma compounds | 0.9 | 1.8% |
| Same recipes | 3.9 | 9.0% |
| Most frequent substitute | 29.6 | 51.2% |
| **Saf** | **30.7** | **54.3%** |
| GISMo, the neural network of the [original paper](https://arxiv.org/abs/2302.07960) | 31.5 | |

What these figures say, and what they do not:

- Two ingredients that share the same compounds almost never replace each other. The idea is attractive, the data contradicts it.
- "The most frequent" is a simple and very strong rule: my first two versions did worse (27.0, then 28.6). The final version keeps it for known substitutions and only learns the rest.
- On pairs never seen before, it succeeds 10.1% of the time, against 1.2% for the simple rule. That is better, and still low: this is why the roles come first.
- The GISMo figure comes from the paper, I did not recompute it.

## Limits

- Roles, recipes and amounts are written by hand: no public database describes guedj, ndolé or injera.
- Many dishes are cooked ten different ways in the same country. Saf gives a simple version, not the official one, and a country is more than one or two dishes.
- "Can be found in Turkey" does not mean "in your neighbourhood". Hard-to-find products are marked "not everywhere".
- Some products have no real equivalent here (injera, palm nut sauce): Saf says what you lose.
- Allergens are those of the usual product. Always read the packaging.

## Under the hood

The code and its comments are in French.

- **API**: Python 3.12, FastAPI. `saf/moteur.py` (substitution), `saf/preparer.py` (amounts, market phrases), `saf/langue.py` and `outils/anglais/` (both languages), `saf/modele/` (training with numpy and scipy, offline).
- **Site**: React 19, TypeScript, Vite, TanStack Query, three.js. Every 3D object is built in code (`frontend/src/bol/`), with no 3D file or outside image.
- **GitHub Actions**: tests, Docker image build, and model retraining on demand (`modele.yml`).

```bash
# API
pip install -e ".[dev]"
uvicorn saf.api:app --reload

# Site, in another terminal
cd frontend && npm ci && npm run dev

# Tests
pytest -q && (cd frontend && npm test)
```

Deployment: the `Dockerfile` serves the site and the API on the same port. No key is needed.

## Sources and licences

- [FlavorGraph](https://github.com/lamypark/FlavorGraph), Apache 2.0: ingredients, recipes and compounds.
- [Recipe1MSubs / GISMo](https://github.com/facebookresearch/gismo), CC BY-NC 4.0: substitutions reported by cooks. **No commercial use** of the model trained on it.
- [GBIF](https://www.gbif.org): scientific and common names.
- [circle-flags](https://github.com/HatScripts/circle-flags), MIT: flags.
- Published substitutions: Congo Cookbook, Afrik.com, Explore Parts Unknown, Southern Foodways Alliance and others (all the links are on the Method page).
