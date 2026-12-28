"""Prépare un plat pour la cuisine d'ici : ce qu'il faut acheter, sous quel nom, en quelle quantité, et les étapes adaptées."""

from __future__ import annotations

import math

from . import donnees, moteur
from .langue import t

PAS = {"g": 5, "ml": 5, "pièce": 0.5, "c. à soupe": 0.5, "gousse": 1, "botte": 0.5, "feuille": 1, "pincée": 1, "sachet": 0.5}
PLURIEL = {"pièce": "pièces", "gousse": "gousses", "botte": "bottes", "feuille": "feuilles", "pincée": "pincées", "sachet": "sachets"}
# Rôles pour lesquels on met le même poids du remplaçant : un féculent pour un féculent, un poisson pour un poisson
MEME_POIDS = {
    "morceaux",
    "amidon",
    "vegetal",
    "viande",
    "piquant",
    "fondant",
    "gras",
    "feuille",
    "noisette",
    "galette",
    "crustace",
    "legumineuse",
    "farineux",
    "boule",
    "pain",
    "lait",
    "hache",
    "perles",
    "pates",
}
UNITES_EN = {
    "g": ("g", "g"),
    "ml": ("ml", "ml"),
    "pièce": ("piece", "pieces"),
    "c. à soupe": ("tbsp", "tbsp"),
    "gousse": ("clove", "cloves"),
    "botte": ("bunch", "bunches"),
    "feuille": ("leaf", "leaves"),
    "pincée": ("pinch", "pinches"),
    "sachet": ("sachet", "sachets"),
}
SECS = {"corete"}  # des feuilles séchées pèsent bien moins que des fraîches : le même poids n'aurait pas de sens
AGRUMES = {"citron", "citron_vert"}  # entre eux, un pour un ; du vinaigre ou du tamarin à la place, cela se dose en goûtant


# Comment la quantité se dit au comptoir. Une cuillère ou un sachet ne se demande pas : on achète le flacon.
AU_COMPTOIR = {"g": "gram", "pièce": "tane", "botte": "demet", "gousse": "diş"}
A_VIDER = {"thiof", "bar", "daurade", "palamut"}


def demande(ident: str, par_personne: float, unite: str, personnes: int) -> str | None:
    if unite not in AU_COMPTOIR:
        return None
    n = round(par_personne * personnes / 50) * 50 or 50 if unite == "g" else math.ceil(par_personne * personnes)
    return f"{n} {AU_COMPTOIR[unite]} istiyorum." + (" Temizler misiniz?" if ident in A_VIDER else "")


def quantite(par_personne: float, unite: str, personnes: int) -> str:
    """Arrondie au pas de l'unité, vers le haut pour ce qui s'achète à la pièce."""
    brut, pas = par_personne * personnes, PAS[unite]
    if brut >= 200 and unite in ("g", "ml"):
        pas = 50
    n = max(pas, math.ceil(brut / pas - 1e-9) * pas if unite not in ("g", "ml") else round(brut / pas) * pas)
    if t(False, True):
        return f"{n:g} {UNITES_EN[unite][n > 1]}"
    texte = f"{n:g}".replace(".", ",")
    return f"{texte} {PLURIEL.get(unite, unite) if n >= 2 else unite}"


def majuscule_turque(s: str) -> str:
    """En turc, la majuscule de « i » est « İ »."""
    return ("İ" if s[0] == "i" else s[0].upper()) + s[1:]


def allergene(nom: str) -> str:
    return t(nom, moteur.ALLERGENES_EN[nom])


def _produit(ident: str, comptoir: str | None = None) -> dict:
    """Ce qu'il faut savoir pour demander un produit au marché."""
    i = donnees.ingredients()[ident]
    lieu = donnees.LIEUX.get(i["lieu"] or "")
    return {
        "id": ident,
        "nom": i["nom"],
        "wolof": i["wolof"],
        "turc": i["turc"],
        "phrase": f"{majuscule_turque(i['turc'])} var mı?" if i["turc"] else None,
        "traduction": t(f"Avez-vous {i['article']} ?", f"Do you have {i['article']}?"),
        "demande": comptoir,
        "rare": i["dispo"] == "cherche",
        "lieu": {"id": i["lieu"], **lieu, "nom": t(lieu["nom"], donnees.LIEUX_EN[i["lieu"]])} if lieu else None,
        "allergenes": [allergene(a) for a in i["allergenes"]],
    }


def _et(noms) -> str:
    """« paprika, piment et fenugrec »"""
    *debut, fin = noms
    return f"{', '.join(debut)} {t('et', 'and')} {fin}" if debut else fin


def _avec(q: str, suite: str) -> str:
    return t(f"{q}, {suite} à ajouter peu à peu", f"{q}, then add {suite} little by little")


def _choix(c: moteur.Choix, de: list[str], ligne: dict, personnes: int) -> dict:
    tous = donnees.ingredients()
    premier = tous[c.ids[0]]["roles"]
    combien = None
    if c.quantite:
        combien = (c.quantite, c.unite, personnes)
    elif {*de, c.ids[0]} <= AGRUMES or (
        not SECS & {*de, c.ids[0]} and any(n >= 2 and premier.get(r, 0) >= 2 for r, n in moteur.profil(de).items() if r in MEME_POIDS)
    ):
        combien = (ligne["quantite"], ligne["unite"], personnes)
    q = quantite(*combien) if combien else None
    produits = [_produit(i, demande(i, *combien) if combien and n == 0 else None) for n, i in enumerate(c.ids)]
    return {
        "produits": produits,
        "nom": _et(p["nom"] for p in produits),
        "note": c.note,
        "explication": moteur.expliquer(c),
        "garde": [t(*moteur.NOMS_ROLES[r]) for r in c.garde],
        "perd": [t(*moteur.NOMS_ROLES[r]) for r in c.perd],
        "nouveaux_allergenes": [allergene(a) for a in moteur.nouveaux_allergenes(de, c.ids)],
        "deja_vu": c.deja_vu,
        "sources": c.sources,
        "quantite": (_avec(q, _et(p["nom"] for p in produits[1:])) if q and len(produits) > 1 else q)
        or t("peu à peu, en goûtant", "little by little, to taste"),
    }


def _preuve(ident: str) -> str | None:
    """Pourquoi on peut dire que c'est le même produit."""
    i = donnees.ingredients()[ident]
    if not i["espece"]:
        return None
    turcs = donnees.especes().get(i["espece"], {}).get("noms", {}).get("tr", [])
    connu = any(i["turc"].lower() == t.lower() for t in turcs)
    return t(f"Même espèce : {i['espece']}", f"Same species: {i['espece']}") + (
        t(", nom turc vérifié sur GBIF", ", Turkish name checked on GBIF") if connu else ""
    )


def ligne(l: dict, personnes: int, manque: set[str]) -> dict:
    """Un ingrédient du plat, et ce qu'il devient ici. `manque` : les produits que le marché n'avait pas."""
    tous, ids = donnees.ingredients(), l["ids"]
    choix = [_choix(c, ids, l, personnes) for c in moteur.remplacants(ids, sauf=manque | set(l.get("sauf", [])))]
    connus = {*ids, *(i for c in moteur.remplacants(ids, limite=9) for i in c.ids)}
    base = {
        "id": ids[0],
        "ids": ids,
        "pays": _et(tous[i]["nom"] for i in ids),
        "wolof": tous[ids[0]]["wolof"],
        "quantite_pays": quantite(l["quantite"], l["unite"], personnes),
        "ecartes": sorted(manque & connus),
        "ici": None,
        "preuve": None,
    }
    if all(moteur.vendu_ici(i) for i in ids) and not manque & set(ids):
        p = _produit(ids[0], demande(ids[0], l["quantite"], l["unite"], personnes))
        change = p["turc"].lower() != donnees.francais(ids[0]).lower()  # le statut ne dépend pas de la langue du lecteur
        statut = "autre_nom" if change else "pareil"
        return {**base, "statut": statut, "ici": p, "quantite": base["quantite_pays"], "preuve": _preuve(ids[0]), "autres": choix}
    if not choix:
        return {**base, "statut": "introuvable", "quantite": base["quantite_pays"], "autres": []}
    return {**base, "statut": "remplace", "remplacant": choix[0], "quantite": choix[0]["quantite"], "autres": choix[1:]}


def _etape(e: dict, lignes: dict[str, dict]) -> dict:
    """{guedj} devient « de la sauce de poisson » ici et « du guedj et du yét » au pays."""
    tous = donnees.ingredients()
    ici, pays = e["texte"], e["texte"]
    for ident, l in lignes.items():
        au_pays = _et(tous[i]["article"] for i in l["ids"])
        produits = l["remplacant"]["produits"] if l["statut"] == "remplace" else None
        chez_nous = _et(tous[p["id"]]["article"] for p in produits) if produits else au_pays
        ici, pays = ici.replace("{" + ident + "}", chez_nous), pays.replace("{" + ident + "}", au_pays)
    return {"ici": ici, "pays": pays, "ingredients": e["ingredients"]}


def plat(ident: str, personnes: int = 4, manque: set[str] | None = None) -> dict | None:
    p = donnees.plats().get(ident)
    if not p:
        return None
    lignes = [ligne(l, personnes, manque or set()) for l in p["ingredients"]]
    par_id = {l["id"]: l for l in lignes}
    return {
        "id": p["id"],
        "nom": p["nom"],
        "pays": p["pays"],
        "local": p["local"],
        "langue": p["langue"],
        "description": p["description"],
        "minutes": p["minutes"],
        "personnes": personnes,
        "resume": resume(lignes),
        "ingredients": lignes,
        "etapes": [_etape(e, par_id) for e in p["etapes"]],
    }


def resume(lignes: list[dict]) -> str:
    n = sum(l["statut"] == "remplace" for l in lignes)
    rares = [l["pays"] for l in lignes if l["ici"] and l["ici"]["rare"]]
    if t(False, True):
        debut = (
            "Nothing to replace: everything can be found in Turkey."
            if n == 0
            else f"{'One ingredient' if n == 1 else f'{n} ingredients'} to replace, the rest can be found in Turkey."
        )
        return debut + (f" Harder to find: {', '.join(rares)}." if rares else "")
    debut = (
        "Rien à remplacer : tout se trouve en Turquie."
        if n == 0
        else f"{'Un ingrédient' if n == 1 else f'{n} ingrédients'} à remplacer, le reste se trouve en Turquie."
    )
    return debut + (f" À chercher un peu plus : {', '.join(rares)}." if rares else "")


def liste() -> list[dict]:
    out = []
    for p in donnees.plats().values():
        ids = [l["ids"] for l in p["ingredients"]]
        out.append(
            {
                "id": p["id"],
                "nom": p["nom"],
                "pays": p["pays"],
                "local": p["local"],
                "description": p["description"],
                "minutes": p["minutes"],
                "a_remplacer": sum(not all(map(moteur.vendu_ici, i)) for i in ids),
            }
        )
    return out
