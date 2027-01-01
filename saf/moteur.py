"""Le moteur de remplacement.

Trois questions, dans l'ordre :
1. Le même produit se vend-il ici sous un autre nom ? Si oui, il n'y a rien à remplacer.
2. Sinon, quel produit vendu ici joue le même rôle dans le plat ? On compare ce que chacun apporte (sel, fermenté, mer...).
3. À rôle égal, lequel les cuisiniers utilisent-ils vraiment comme remplaçant ? C'est le coup de pouce du modèle (saf/modele).
   Il connaît bien les ingrédients courants et mal les autres : il peut donc aider un candidat, jamais l'écarter.
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from itertools import combinations

from . import donnees
from .langue import t

NOMS_ROLES = {
    "sel": ("le sel", "salt"),
    "fermente": ("le goût fermenté", "the fermented taste"),
    "mer": ("le goût de la mer", "the taste of the sea"),
    "corse": ("la profondeur du bouillon", "the depth of the broth"),
    "fume": ("le goût fumé", "the smoky taste"),
    "morceaux": ("les morceaux à mâcher", "the bite"),
    "acide": ("l’acidité", "the acidity"),
    "amer": ("la pointe d’amertume", "the hint of bitterness"),
    "piquant": ("le piquant", "the heat"),
    "sucre": ("le sucré", "the sweetness"),
    "gras": ("le gras", "the richness"),
    "parfum": ("le parfum", "the aroma"),
    "couleur": ("la couleur", "the colour"),
    "liant": ("la sauce liée", "the thick sauce"),
    "amidon": ("le féculent", "the starch"),
    "collant": ("le côté collant", "the stickiness"),
    "perles": ("les petites perles", "the small pearls"),
    "fondant": ("le fondant", "the melting texture"),
    "vegetal": ("le goût de légume", "the vegetable taste"),
    "viande": ("la viande", "the meat"),
    "feuille": ("les feuilles vertes", "the green leaves"),
    "noisette": ("le goût de graine", "the nutty taste"),
    "chaud": ("les épices chaudes", "the warm spices"),
    "poivre": ("le poivre", "the pepper"),
    "galette": ("la galette qui sert de cuillère", "the flatbread that works as a spoon"),
    "infusion": ("l’infusion", "the infusion"),
    "coco": ("la noix de coco", "the coconut"),
    "legumineuse": ("la légumineuse", "the pulses"),
    "farineux": ("la farine", "the flour"),
    "crustace": ("la chair de crevette", "the prawn meat"),
    "oeuf": ("l’œuf", "the egg"),
    "croquant": ("le croquant", "the crunch"),
    "frais": ("la fraîcheur", "the freshness"),
    "tomate": ("la tomate", "the tomato"),
    "gingembre": ("le gingembre", "the ginger"),
    "pates": ("les pâtes fines", "the fine pasta"),
    "levee": ("ce qui fait lever la pâte", "what makes the dough rise"),
    "boule": ("la boule de pâte qui accompagne la sauce", "the ball of dough that goes with the sauce"),
    "teinte": ("la couleur brune", "the brown colour"),
    "pain": ("le pain", "the bread"),
    "lait": ("le lait", "the milk"),
    "hache": ("la viande hachée", "the mince"),
    "fruit": ("le goût de fruit", "the fruity taste"),
    "grain": ("les grains à mâcher", "the grains to chew on"),
    "pate": ("la texture de pâte", "the doughy texture"),
}
BONUS_MODELE, BONUS_PUBLIE = 0.1, 0.15
ALLERGENES_EN = {
    "céleri": "celery",
    "sésame": "sesame",
    "moutarde": "mustard",
    "soja": "soy",
    "lait": "milk",
    "arachide": "peanut",
    "œuf": "egg",
    "poisson": "fish",
    "crustacés": "crustaceans",
    "mollusques": "molluscs",
    "gluten": "gluten",
}
RANG_CONNU = 100  # au-delà, le modèle n'a rien vu d'utile : on ne tient pas compte de son avis
SURPLUS = 0.3  # ce qu'un remplaçant ajoute sans qu'on le demande compte contre lui
COUT_DUO = 0.08  # à résultat proche, un seul produit vaut mieux que deux
COUT_ALLERGENE = 0.03  # à résultat égal, celui qui n'ajoute pas d'allergène passe devant
COUT_RARE = 0.02  # et entre deux équivalents, celui qu'on trouve partout
MINIMUM_ABSENT, MINIMUM_VENDU = 0.5, 0.6  # en dessous, on préfère dire qu'on n'a pas de bon remplaçant


@dataclass
class Choix:
    ids: list[str]
    note: float
    garde: list[str]
    perd: list[str]
    ajoute: list[str]
    rang_modele: int | None = None
    deja_vu: int = 0  # combien de fois des cuisiniers ont raconté avoir fait ce remplacement
    sources: list[dict] = field(default_factory=list)
    quantite: float | None = None
    unite: str | None = None


def _reunir(profils: list[dict[str, int]]) -> dict[str, int]:
    """Deux produits ensemble apportent, pour chaque rôle, le plus fort des deux."""
    return {r: max(p.get(r, 0) for p in profils) for p in profils for r in p}


def comparer(voulu: dict[str, int], offert: dict[str, int]) -> tuple[float, list[str], list[str], list[str]]:
    """Part des rôles couverts, moins ce qui est en trop. Renvoie aussi ce qui est gardé, perdu et ajouté."""
    total = sum(voulu.values())
    couvert = sum(min(n, offert.get(r, 0)) for r, n in voulu.items())
    trop = sum(max(0, n - voulu.get(r, 0)) for r, n in offert.items())
    par_force = sorted(voulu, key=lambda r: -voulu[r])
    garde = [r for r in par_force if offert.get(r, 0) >= max(1, voulu[r] - 1)]
    perd = [r for r in par_force if r not in garde]
    ajoute = [r for r, n in offert.items() if n >= 2 and voulu.get(r, 0) == 0]
    return max(0.0, (couvert - SURPLUS * trop) / total), garde, perd, ajoute


def _rang(de: list[str], vers: str) -> int | None:
    rangs = donnees.modele().get("rangs", {})
    trouves = [rangs[d][vers] for d in de if vers in rangs.get(d, {})]
    return min(trouves) if trouves else None


def _deja_vu(de: list[str], vers: str) -> int:
    vus = donnees.modele().get("vus", {})
    return max((vus.get(d, {}).get(vers, 0) for d in de), default=0)


def _coup_de_pouce(rang: int | None) -> float:
    """Premier : le bonus entier. Dixième : la moitié. Centième ou plus loin : rien."""
    return BONUS_MODELE * max(0.0, 1 - math.log(rang) / math.log(RANG_CONNU)) if rang else 0.0


def _publie(de: list[str], vers: list[str]) -> dict | None:
    return next((p for p in donnees.publies() if p["de"] in de and sorted(p["vers"]) == sorted(vers)), None)


def vendu_ici(ident: str) -> bool:
    return donnees.ingredients()[ident]["dispo"] != "absent"


def profil(ids: list[str]) -> dict[str, int]:
    return _reunir([donnees.ingredients()[i]["roles"] for i in ids])


def remplacants(ids: list[str], limite: int = 3, sauf: set[str] | None = None) -> list[Choix]:
    """Les meilleurs remplaçants vendus en Turquie pour un ingrédient (ou deux qui jouent le même rôle)."""
    tous = donnees.ingredients()
    voulu = profil(ids)
    ecartes = set(ids) | (sauf or set())
    candidats = [c for c in tous.values() if c["dispo"] != "absent" and c["id"] not in ecartes and set(c["roles"]) & set(voulu)]

    def juger(groupe: tuple[dict, ...]) -> Choix:
        noms = [c["id"] for c in groupe]
        roles, garde, perd, ajoute = comparer(voulu, _reunir([c["roles"] for c in groupe]))
        publie = _publie(ids, noms)
        rang = _rang(ids, noms[0]) if len(noms) == 1 else None
        vu = _deja_vu(ids, noms[0]) if len(noms) == 1 else 0
        note = (
            roles
            + _coup_de_pouce(rang)
            + (BONUS_PUBLIE if publie else 0)
            - COUT_DUO * (len(noms) - 1)
            - COUT_ALLERGENE * len(nouveaux_allergenes(ids, noms))
            - COUT_RARE * sum(c["dispo"] == "cherche" for c in groupe)
        )
        p = publie or {}
        return Choix(noms, round(note, 3), garde, perd, ajoute, rang, vu, p.get("sources", []), p.get("quantite"), p.get("unite"))

    seuls = [juger((c,)) for c in candidats]
    if any(vendu_ici(i) for i in ids):
        # Le produit existe ici, il manque seulement chez ce vendeur : on n'accepte qu'un remplaçant sans surprise.
        if voulu.get("parfum", 0) == max(voulu.values()):
            return []  # l'ail et la menthe parfument tous les deux, mais l'un ne remplace pas l'autre
        surs = [c for c in seuls if c.note >= MINIMUM_VENDU and not c.ajoute and not any(voulu[r] == 3 for r in c.perd)]
        return sorted(surs, key=lambda c: (-c.note, c.ids))[:limite]
    # Un mélange publié compte comme un choix entier : le berbéré, c'est du paprika, du piment et du fenugrec
    melanges = [p["vers"] for p in donnees.publies() if p["de"] in ids and len(p["vers"]) > 1 and not ecartes & set(p["vers"])]
    choix = [c for c in seuls + [juger(tuple(tous[i] for i in m)) for m in melanges] if c.note >= MINIMUM_ABSENT]
    # Un duo n'est proposé que si aucun produit seul ne suffit : l'huile de palme rouge, c'est du gras et de la couleur.
    if not choix or max(c.note for c in choix) < 0.7:
        utiles = sorted(seuls, key=lambda c: -c.note)[:12]
        # Le premier du duo est celui qui porte le rôle principal
        principal = max(voulu, key=lambda r: voulu[r])
        duos = [
            juger(tuple(sorted((tous[a.ids[0]], tous[b.ids[0]]), key=lambda c: -c["roles"].get(principal, 0))))
            for a, b in combinations(utiles, 2)
        ]
        choix += sorted(
            (d for d in duos if d.note >= MINIMUM_ABSENT and set(d.ids) not in map(set, melanges)), key=lambda c: (-c.note, c.ids)
        )[:1]
    return sorted(choix, key=lambda c: (-c.note, c.ids))[:limite]


def nouveaux_allergenes(de: list[str], vers: list[str]) -> list[str]:
    tous = donnees.ingredients()
    avant = {a for i in de for a in tous[i]["allergenes"]}
    return sorted({a for i in vers for a in tous[i]["allergenes"]} - avant)


def phrase_roles(roles: list[str]) -> str:
    noms = [t(*NOMS_ROLES[r]) for r in roles]
    return noms[0] if len(noms) == 1 else ", ".join(noms[:-1]) + t(" et ", " and ") + noms[-1] if noms else ""


def expliquer(choix: Choix) -> str:
    """La phrase affichée est construite à partir des rôles : elle ne peut pas dire autre chose que le calcul."""
    phrases = []
    if choix.garde:
        phrases.append(t("Tu gardes {}.", "You keep {}.").format(phrase_roles(choix.garde[:3])))
    if choix.perd:
        phrases.append(t("Tu perds {}.", "You lose {}.").format(phrase_roles(choix.perd[:3])))
    if choix.ajoute:
        phrases.append(
            t("Il ajoute {} : goûte avant d’assaisonner.", "It adds {}: taste before seasoning.").format(phrase_roles(choix.ajoute[:2]))
        )
    return " ".join(phrases)
