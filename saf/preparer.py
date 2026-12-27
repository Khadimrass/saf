"""Prépare un plat pour la cuisine d'ici : ce qu'il faut acheter, sous quel nom, en quelle quantité, et les étapes adaptées."""

from __future__ import annotations

import math

from . import donnees, moteur

PAS = {"g": 5, "ml": 5, "pièce": 0.5, "c. à soupe": 0.5, "gousse": 1, "botte": 0.5, "feuille": 1, "pincée": 1, "sachet": 0.5}
PLURIEL = {"pièce": "pièces", "gousse": "gousses", "botte": "bottes", "feuille": "feuilles", "pincée": "pincées", "sachet": "sachets"}
# Rôles pour lesquels on met le même poids du remplaçant : un féculent pour un féculent, un poisson pour un poisson
MEME_POIDS = {"morceaux", "amidon", "vegetal", "acide", "piquant", "fondant", "gras"}


def quantite(par_personne: float, unite: str, personnes: int) -> str:
    """Arrondie au pas de l'unité, vers le haut pour ce qui s'achète à la pièce."""
    brut, pas = par_personne * personnes, PAS[unite]
    if brut >= 200 and unite in ("g", "ml"):
        pas = 50
    n = max(pas, math.ceil(brut / pas - 1e-9) * pas if unite not in ("g", "ml") else round(brut / pas) * pas)
    texte = f"{n:g}".replace(".", ",")
    return f"{texte} {PLURIEL.get(unite, unite) if n >= 2 else unite}"


def majuscule_turque(s: str) -> str:
    """En turc, la majuscule de « i » est « İ »."""
    return ("İ" if s[0] == "i" else s[0].upper()) + s[1:]


def _produit(ident: str) -> dict:
    """Ce qu'il faut savoir pour demander un produit au marché."""
    i = donnees.ingredients()[ident]
    lieu = donnees.LIEUX.get(i["lieu"] or "")
    return {
        "id": ident,
        "nom": i["nom"],
        "wolof": i["wolof"],
        "turc": i["turc"],
        "phrase": f"{majuscule_turque(i['turc'])} var mı?" if i["turc"] else None,
        "traduction": f"Avez-vous {i['article']} ?",
        "rare": i["dispo"] == "cherche",
        "lieu": {"id": i["lieu"], **lieu} if lieu else None,
        "allergenes": i["allergenes"],
    }


def _choix(c: moteur.Choix, de: list[str], ligne: dict, personnes: int) -> dict:
    tous = donnees.ingredients()
    produits = [_produit(i) for i in c.ids]
    premier = tous[c.ids[0]]["roles"]
    if c.quantite:
        q = quantite(c.quantite, c.unite, personnes)
    elif any(n >= 2 and premier.get(r, 0) >= 2 for r, n in moteur.profil(de).items() if r in MEME_POIDS):
        q = quantite(ligne["quantite"], ligne["unite"], personnes)
    else:
        q = None
    return {
        "produits": produits,
        "nom": " et ".join(p["nom"] for p in produits),
        "note": c.note,
        "explication": moteur.expliquer(c),
        "garde": [moteur.NOMS_ROLES[r] for r in c.garde],
        "perd": [moteur.NOMS_ROLES[r] for r in c.perd],
        "nouveaux_allergenes": moteur.nouveaux_allergenes(de, c.ids),
        "rang_modele": c.rang_modele,
        "sources": c.sources,
        "quantite": (f"{q}, {produits[1]['nom']} à ajouter peu à peu" if q and len(produits) > 1 else q) or "peu à peu, en goûtant",
    }


def _preuve(ident: str) -> str | None:
    """Pourquoi on peut dire que c'est le même produit."""
    i = donnees.ingredients()[ident]
    if not i["espece"]:
        return None
    turcs = donnees.especes().get(i["espece"], {}).get("noms", {}).get("tr", [])
    connu = any(i["turc"].lower() == t.lower() for t in turcs)
    return f"Même espèce : {i['espece']}" + (", nom turc vérifié sur GBIF" if connu else "")


def ligne(l: dict, personnes: int, sauf: set[str] | None = None) -> dict:
    """Un ingrédient du plat, et ce qu'il devient ici."""
    tous, ids = donnees.ingredients(), l["ids"]
    pays = " et ".join(tous[i]["nom"] for i in ids)
    choix = [_choix(c, ids, l, personnes) for c in moteur.remplacants(ids, sauf=sauf)]
    base = {
        "id": ids[0],
        "ids": ids,
        "pays": pays,
        "wolof": tous[ids[0]]["wolof"],
        "quantite_pays": quantite(l["quantite"], l["unite"], personnes),
    }
    if all(moteur.vendu_ici(i) for i in ids):
        p = _produit(ids[0])
        change = p["turc"].lower() != tous[ids[0]]["nom"].lower()
        return {
            **base,
            "statut": "autre_nom" if change else "pareil",
            "ici": p,
            "quantite": base["quantite_pays"],
            "preuve": _preuve(ids[0]),
            "autres": choix,
        }
    if not choix:
        return {**base, "statut": "introuvable", "ici": None, "quantite": base["quantite_pays"], "preuve": None, "autres": []}
    return {
        **base,
        "statut": "remplace",
        "ici": None,
        "remplacant": choix[0],
        "quantite": choix[0]["quantite"],
        "preuve": None,
        "autres": choix[1:],
    }


def _etape(e: dict, lignes: dict[str, dict]) -> dict:
    """{guedj} devient « de la sauce de poisson » ici et « du guedj et du yét » au pays."""
    tous = donnees.ingredients()
    ici, pays = e["texte"], e["texte"]
    for ident, l in lignes.items():
        au_pays = " et ".join(tous[i]["article"] for i in l["ids"])
        produits = l["remplacant"]["produits"] if l["statut"] == "remplace" else None
        chez_nous = " et ".join(tous[p["id"]]["article"] for p in produits) if produits else au_pays
        ici, pays = ici.replace("{" + ident + "}", chez_nous), pays.replace("{" + ident + "}", au_pays)
    return {"ici": ici, "pays": pays, "ingredients": e["ingredients"]}


def plat(ident: str, personnes: int = 4) -> dict | None:
    p = donnees.plats().get(ident)
    if not p:
        return None
    lignes = [ligne(l, personnes) for l in p["ingredients"]]
    par_id = {l["id"]: l for l in lignes}
    return {
        "id": p["id"],
        "nom": p["nom"],
        "wolof": p["wolof"],
        "minutes": p["minutes"],
        "personnes": personnes,
        "resume": resume(lignes),
        "ingredients": lignes,
        "etapes": [_etape(e, par_id) for e in p["etapes"]],
    }


def resume(lignes: list[dict]) -> str:
    n = sum(l["statut"] == "remplace" for l in lignes)
    rares = [l["pays"] for l in lignes if l["ici"] and l["ici"]["rare"]]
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
                "wolof": p["wolof"],
                "minutes": p["minutes"],
                "a_remplacer": sum(not all(map(moteur.vendu_ici, i)) for i in ids),
            }
        )
    return out
