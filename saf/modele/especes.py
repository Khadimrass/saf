"""Vérifie sur GBIF le nom scientifique de chaque ingrédient, et relève ses noms en turc, en français et en wolof.

Lancer : python -m saf.modele.especes
"""

from __future__ import annotations

import json
import time

import httpx

from .. import donnees

GBIF = "https://api.gbif.org/v1/species"
LANGUES = {"tur": "tr", "fra": "fr", "wol": "wo"}


def relever(c: httpx.Client, nom: str) -> dict:
    m = c.get(f"{GBIF}/match", params={"name": nom}).raise_for_status().json()
    if m.get("matchType") == "NONE" or "usageKey" not in m:
        return {"trouve": False, "noms": {}}
    cle = m.get("acceptedUsageKey") or m["usageKey"]
    noms: dict[str, set[str]] = {}
    for cle_i in {cle, m["usageKey"]}:
        for v in c.get(f"{GBIF}/{cle_i}/vernacularNames", params={"limit": 500}).raise_for_status().json()["results"]:
            if v.get("language") in LANGUES:
                noms.setdefault(LANGUES[v["language"]], set()).add(v["vernacularName"].strip())
    return {
        "trouve": True,
        "gbif": cle,
        "nom_accepte": m.get("species") or m.get("canonicalName"),
        "noms": {k: sorted(v) for k, v in sorted(noms.items())},
    }


def main() -> None:
    especes = sorted({i["espece"] for i in donnees.ingredients().values() if i["espece"]})
    out = {}
    with httpx.Client(timeout=30, headers={"User-Agent": "Saf/1.0 (projet etudiant ; https://github.com/Khadimrass/saf)"}) as c:
        for e in especes:
            out[e] = relever(c, e)
            print(e, "->", out[e])
            time.sleep(0.2)
    (donnees.DATA / "especes.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
