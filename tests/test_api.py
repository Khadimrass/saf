import pytest
from fastapi.testclient import TestClient

from saf import api

client = TestClient(api.app)


def test_sante():
    r = client.get("/api/sante").json()
    assert r["ok"] and r["plats"] == 6


def test_plats_et_personnes():
    assert len(client.get("/api/plats").json()) == 6
    deux = client.get("/api/plats/thieb", params={"personnes": 2}).json()
    assert deux["ingredients"][0]["quantite"] == "450 g"


@pytest.mark.parametrize("chemin", ["/api/plats/pizza", "/api/rien"])
def test_introuvable(chemin):
    assert client.get(chemin).status_code == 404


@pytest.mark.parametrize("n", [0, 13, "x"])
def test_personnes_refusees(n):
    assert client.get("/api/plats/thieb", params={"personnes": n}).status_code == 422


def test_recherche_par_nom():
    par_id = {i["id"]: i for i in client.get("/api/ingredients").json()}
    assert par_id["gombo"]["turc"] == "bamya"
    assert set(par_id["gombo"]["plats"]) == {"thieb", "kandja"}
    assert "miso" not in par_id, "un remplaçant n'est pas un ingrédient du pays"


def test_methode():
    r = client.get("/api/methode").json()
    assert r["poids"]["roles"] + r["poids"]["modele"] == 1
    assert "rangs" not in (r["modele"] or {})


def test_site(tmp_path, monkeypatch):
    (tmp_path / "index.html").write_text("<title>Saf</title>")
    (tmp_path / "assets").mkdir()
    (tmp_path / "assets" / "a.js").write_text("1")
    (tmp_path.parent / "secret.txt").write_text("non")
    monkeypatch.setattr(api, "WEB_DIR", tmp_path)
    assert "Saf" in client.get("/courses").text
    assert "immutable" in client.get("/assets/a.js").headers["cache-control"]
    assert "non" not in client.get("/%2e%2e/secret.txt").text
