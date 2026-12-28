"""API de Saf, et le site React."""

from __future__ import annotations

import mimetypes
import os
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse

from . import donnees, langue, moteur, preparer
from .langue import t

RACINE = Path(__file__).resolve().parent.parent
WEB_DIR = Path(os.environ.get("WEB_DIR", RACINE / "frontend" / "dist"))
PERSONNES = Query(4, ge=1, le=12)
SANS = Query([], max_length=30, description="Produits que le marché n'avait pas")

# L'image Docker allégée ne connaît pas ce type : les vignettes partaient comme du texte
mimetypes.add_type("image/webp", ".webp")

app = FastAPI(title="Saf", version="1.0", dependencies=[Depends(langue.choisir)])
app.add_middleware(GZipMiddleware, minimum_size=1000)


@app.get("/api/sante")
def sante():
    return {
        "ok": True,
        "ingredients": len(donnees.ingredients()),
        "plats": len(donnees.plats()),
        "modele": bool(donnees.modele()),
        "especes_verifiees": len(donnees.especes()),
        "version": os.environ.get("RENDER_GIT_COMMIT", "")[:7] or None,
    }


@app.get("/api/plats")
def plats():
    return preparer.liste()


@app.get("/api/pays")
def pays():
    return list(donnees.pays().values())


@app.get("/api/plats/{ident}")
def plat(ident: str, personnes: int = PERSONNES, sans: list[str] = SANS):
    p = preparer.plat(ident, personnes, set(sans))
    if not p:
        raise HTTPException(404, t("Ce plat n'est pas encore dans Saf.", "This dish is not in Saf yet."))
    return p


@app.get("/api/ingredients")
def ingredients():
    """Pour la recherche : chaque ingrédient des plats, avec ses noms et les plats où il sert."""
    out = []
    for i in donnees.ingredients().values():
        dans = [p["id"] for p in donnees.plats().values() if any(i["id"] in l["ids"] for l in p["ingredients"])]
        if dans:
            out.append({"id": i["id"], "nom": i["nom"], "wolof": i["wolof"], "turc": i["turc"], "plats": dans})
    return sorted(out, key=lambda x: x["nom"])


@app.get("/api/methode")
def methode():
    """De quoi vérifier : les poids du calcul, les mesures du modèle et les sources."""
    return {
        "bonus": {"modele": moteur.BONUS_MODELE, "publie": moteur.BONUS_PUBLIE, "rang_connu": moteur.RANG_CONNU},
        "modele": {k: v for k, v in donnees.modele().items() if k not in ("rangs", "vus")} or None,
        "especes": [{"nom": n, **e} for n, e in sorted(donnees.especes().items())],
        "publies": [
            {
                "de": donnees.ingredients()[p["de"]]["nom"],
                "vers": t(" et ", " and ").join(donnees.ingredients()[v]["nom"] for v in p["vers"]),
                "sources": p["sources"],
            }
            for p in donnees.publies()
        ],
    }


@app.get("/{chemin:path}", include_in_schema=False)
def site(chemin: str):
    if chemin.startswith("api/"):
        raise HTTPException(404)
    cible = (WEB_DIR / chemin).resolve()
    if chemin and cible.is_file() and WEB_DIR.resolve() in cible.parents:
        # Les fichiers de /assets portent une empreinte dans leur nom : ils ne changent jamais
        cache = "public, max-age=31536000, immutable" if chemin.startswith("assets/") else "no-cache"
        return FileResponse(cible, headers={"Cache-Control": cache})
    index = WEB_DIR / "index.html"
    if not index.exists():
        raise HTTPException(404, "Le site n'est pas compilé (npm run build dans frontend/).")
    return FileResponse(index, headers={"Cache-Control": "no-cache"})
