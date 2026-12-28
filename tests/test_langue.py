import json
import re

import pytest
from fastapi.testclient import TestClient

from outils.anglais import assembler, verifier
from saf import donnees
from saf.api import app

client = TestClient(app)
FRANCAIS = re.compile(r"\b(le|la|les|des|du|une|et|est|avec|dans|pas|que|qui|puis|jusqu|goût)\b|[dl]['’][a-zé]", re.I)


def test_les_traductions_sont_completes_et_a_jour():
    en = assembler()
    assert verifier(en) == []
    assert en == json.loads((donnees.DATA / "en.json").read_text(encoding="utf-8")), "relancer python outils/anglais.py"


@pytest.mark.parametrize("ident", donnees.plats())
def test_un_plat_en_anglais_ne_contient_pas_de_francais(ident):
    fr, en = (client.get(f"/api/plats/{ident}?langue={l}").json() for l in ("fr", "en"))
    assert len(fr["etapes"]) == len(en["etapes"])
    assert [l["statut"] for l in fr["ingredients"]] == [l["statut"] for l in en["ingredients"]]
    textes = [en["description"], en["resume"], *(e[k] for e in en["etapes"] for k in ("ici", "pays"))]
    for l in en["ingredients"]:
        textes += [l["quantite"], l["pays"], *(c["explication"] for c in l["autres"]), (l["ici"] or {}).get("traduction") or ""]
        textes += [a for c in l["autres"] for a in c["nouveaux_allergenes"]]
    for x in textes:
        assert not FRANCAIS.search(x) and "{" not in x, x


def test_les_deux_langues_ne_se_melangent_pas():
    for _ in range(2):
        assert client.get("/api/pays?langue=en").json()[0]["nom"] == "Senegal"
        assert client.get("/api/pays").json()[0]["nom"] == "Sénégal"
    assert client.get("/api/pays?langue=xx").status_code == 422
