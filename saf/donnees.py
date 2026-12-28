"""Chargement des fichiers de saf/data."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

DATA = Path(__file__).resolve().parent / "data"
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
def ingredients() -> dict[str, dict]:
    return _lire("ingredients.json", {})


@lru_cache(maxsize=1)
def plats() -> dict[str, dict]:
    return {p["id"]: p for p in _lire("plats.json", [])}


@lru_cache(maxsize=1)
def pays() -> dict[str, dict]:
    return {p["id"]: p for p in _lire("pays.json", [])}


@lru_cache(maxsize=1)
def publies() -> list[dict]:
    return _lire("publies.json", [])


@lru_cache(maxsize=1)
def modele() -> dict:
    """Rangs calculés par saf/modele. Vide tant que le modèle n'a pas été entraîné : le moteur s'en passe alors."""
    return _lire("modele.json", {})


@lru_cache(maxsize=1)
def especes() -> dict[str, dict]:
    """Noms relevés sur GBIF pour chaque espèce."""
    return _lire("especes.json", {})
