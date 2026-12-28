"""Dessine les vignettes de public/img à partir des modèles 3D du site.

Lancer depuis frontend/ : pip install playwright pillow, puis python scripts/vignettes.py
Pour n'en refaire que quelques-unes : python scripts/vignettes.py CHROME tajine navet
"""

import base64
import io
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ICI = Path(__file__).resolve().parent.parent
IMAGES = ICI / "public" / "img"
CHROME = sys.argv[1] if len(sys.argv) > 1 else None
SEULEMENT = set(sys.argv[2:])


def main() -> None:
    compiler = ["npx", "esbuild", "src/bol/vignettes.ts", "--bundle", "--format=iife", "--minify"]
    js = subprocess.run(compiler, cwd=ICI, capture_output=True, text=True, check=True).stdout
    attendus = set(json.loads((ICI.parent / "saf" / "data" / "ingredients.json").read_text(encoding="utf-8")))
    with sync_playwright() as p:
        nav = p.chromium.launch(executable_path=CHROME, args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        page = nav.new_page()
        page.add_script_tag(content=js)
        manque = attendus - set(page.evaluate("vignettes.produits"))
        if manque:
            sys.exit(f"Sans dessin : {sorted(manque)}")

        def garder(genre: str, nom: str, fichier: str, large: int, haut: int) -> None:
            url = page.evaluate("([g, n, l, h]) => vignettes.photographier(g, n, l, h)", [genre, nom, large * 2, haut * 2])
            image = Image.open(io.BytesIO(base64.b64decode(url.split(",")[1]))).resize((large, haut), Image.LANCZOS)
            image.save(IMAGES / f"{fichier}.webp", quality=82, method=6)

        def voulus(liste: str) -> list[str]:
            return [n for n in page.evaluate(f"vignettes.{liste}") if not SEULEMENT or n in SEULEMENT]

        for nom in voulus("produits"):
            garder("produit", nom, nom, 320, 260)
        for nom in voulus("plats"):
            garder("plat", nom, f"plat-{nom}", 360, 270)
            garder("scene", nom, f"scene-{nom}", 900, 640)
        nav.close()


if __name__ == "__main__":
    main()
