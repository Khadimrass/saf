"""Assemble les traductions de outils/anglais en saf/data/en.json, et refuse un oubli.

python outils/anglais.py
"""

import json
import re
from pathlib import Path

ICI = Path(__file__).parent
DATA = ICI.parent / "saf" / "data"
TROU = re.compile(r"\{(\w+)\}")


def lignes(nom: str) -> list[str]:
    return [l for l in (ICI / "anglais" / nom).read_text(encoding="utf-8").splitlines() if l.strip()]


def assembler() -> dict:
    ingredients = {}
    for l in lignes("ingredients.txt"):
        ident, nom, *reste = l.split("|")
        ingredients[ident] = {"nom": nom, "article": reste[0] if reste else nom}
    plats, ici = {}, None
    for l in lignes("plats.txt"):
        if l.startswith("#"):
            ident, nom = l[1:].split("|")
            ici = plats[ident] = {"nom": nom, "description": "", "etapes": []}
        elif l.startswith("- "):
            ici["etapes"].append(l[2:])
        else:
            ici["description"] = l
    return {
        "ingredients": ingredients,
        "plats": plats,
        "pays": dict(l.split("|") for l in lignes("pays.txt")),
        "sources": dict(l.split("|") for l in lignes("sources.txt")),
    }


def verifier(en: dict) -> list[str]:
    """Chaque texte français a sa traduction, avec les mêmes ingrédients aux mêmes étapes."""
    lire = lambda n: json.loads((DATA / n).read_text(encoding="utf-8"))  # noqa: E731
    fautes = [f"ingrédient {i}" for i in set(lire("ingredients.json")) ^ set(en["ingredients"])]
    fautes += [f"pays {i}" for i in {p["id"] for p in lire("pays.json")} ^ set(en["pays"])]
    titres = {s["titre"] for p in lire("publies.json") for s in p["sources"]}
    fautes += [f"source {s}" for s in set(en["sources"]) - titres]
    fautes += [f"source {s}" for s in titres - set(en["sources"]) if re.search(r"[àéè] | : | ou ", s)]
    fr = {p["id"]: p for p in lire("plats.json")}
    fautes += [f"plat {i}" for i in set(fr) ^ set(en["plats"])]
    for i in set(fr) & set(en["plats"]):
        a, b = [e["texte"] for e in fr[i]["etapes"]], en["plats"][i]["etapes"]
        if [sorted(TROU.findall(x)) for x in a] != [sorted(TROU.findall(x)) for x in b]:
            fautes.append(f"étapes de {i} : {[TROU.findall(x) for x in a]} et {[TROU.findall(x) for x in b]}")
    return fautes


if __name__ == "__main__":
    en = assembler()
    if fautes := verifier(en):
        raise SystemExit("\n".join(fautes))
    (DATA / "en.json").write_text(json.dumps(en, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print({k: len(v) for k, v in en.items()})
