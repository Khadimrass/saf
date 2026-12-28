"""Chargement des fichiers de saf/data."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from .langue import Langue, courante

DATA = Path(__file__).resolve().parent / "data"
LANGUES_EN = {
    "afrikaans": "Afrikaans",
    "amharique": "Amharic",
    "bemba": "Bemba",
    "chichewa": "Chichewa",
    "comorien": "Comorian",
    "créole": "Creole",
    "darija": "Darija",
    "ga": "Ga",
    "haoussa": "Hausa",
    "hassanya": "Hassaniya",
    "kikuyu": "Kikuyu",
    "kinyarwanda": "Kinyarwanda",
    "kirundi": "Kirundi",
    "krio": "Krio",
    "lingala": "Lingala",
    "luganda": "Luganda",
    "myènè": "Myene",
    "oshiwambo": "Oshiwambo",
    "portugais": "Portuguese",
    "shona": "Shona",
    "somali": "Somali",
    "songhaï": "Songhay",
    "sotho": "Sotho",
    "swahili": "Swahili",
    "swati": "Swati",
    "tigrinya": "Tigrinya",
    "tswana": "Tswana",
    "wolof": "Wolof",
    "zarma": "Zarma",
    "éwé": "Ewe",
}
LIEUX_EN = {"balikci": "fishmonger", "manav": "greengrocer", "kasap": "butcher", "market": "supermarket", "aktar": "herbalist"}
LIEUX = {
    "balikci": {"turc": "Balıkçı", "nom": "poissonnier"},
    "manav": {"turc": "Manav", "nom": "primeur"},
    "kasap": {"turc": "Kasap", "nom": "boucher"},
    "market": {"turc": "Market", "nom": "supermarché"},
    "aktar": {"turc": "Aktar", "nom": "herboriste"},
}


def _lire(nom: str, defaut):
    p = DATA / nom
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else defaut


@lru_cache(maxsize=1)
def anglais() -> dict:
    """Écrit par outils/anglais.py, qui refuse d'oublier un texte."""
    return _lire("en.json", {})


def ingredients() -> dict[str, dict]:
    return _ingredients(courante())


@lru_cache(maxsize=2)
def _ingredients(langue: Langue) -> dict[str, dict]:
    tous = _lire("ingredients.json", {})
    return {i: x | anglais()["ingredients"][i] for i, x in tous.items()} if langue == "en" else tous


def francais(ident: str) -> str:
    return _ingredients("fr")[ident]["nom"]


def plats() -> dict[str, dict]:
    return _plats(courante())


@lru_cache(maxsize=2)
def _plats(langue: Langue) -> dict[str, dict]:
    tous = {p["id"]: p for p in _lire("plats.json", [])}
    if langue == "fr":
        return tous
    en = anglais()["plats"]
    return {
        i: p
        | {"nom": en[i]["nom"], "description": en[i]["description"], "langue": LANGUES_EN.get(p["langue"])}
        | {"etapes": [e | {"texte": t} for e, t in zip(p["etapes"], en[i]["etapes"], strict=True)]}
        for i, p in tous.items()
    }


def pays() -> dict[str, dict]:
    return _pays(courante())


@lru_cache(maxsize=2)
def _pays(langue: Langue) -> dict[str, dict]:
    tous = {p["id"]: p for p in _lire("pays.json", [])}
    return {i: p | {"nom": anglais()["pays"][i]} for i, p in tous.items()} if langue == "en" else tous


def publies() -> list[dict]:
    return _publies(courante())


@lru_cache(maxsize=2)
def _publies(langue: Langue) -> list[dict]:
    tous = _lire("publies.json", [])
    if langue == "fr":
        return tous
    titres = anglais()["sources"]
    return [p | {"sources": [s | {"titre": titres.get(s["titre"], s["titre"])} for s in p["sources"]]} for p in tous]


@lru_cache(maxsize=1)
def modele() -> dict:
    """Rangs calculés par saf/modele. Vide tant que le modèle n'a pas été entraîné : le moteur s'en passe alors."""
    return _lire("modele.json", {})


@lru_cache(maxsize=1)
def especes() -> dict[str, dict]:
    """Noms relevés sur GBIF pour chaque espèce."""
    return _lire("especes.json", {})
