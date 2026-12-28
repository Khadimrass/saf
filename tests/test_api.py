import pytest
from fastapi.testclient import TestClient

from saf import api, donnees

client = TestClient(api.app)


def test_sante():
    r = client.get("/api/sante").json()
    assert r["ok"] and r["plats"] == len(donnees.plats())


def test_plats_et_personnes():
    assert len(client.get("/api/plats").json()) == len(donnees.plats())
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
    assert set(par_id["gombo"]["plats"]) == {"thieb", "kandja", "kaldu"}
    assert "miso" not in par_id, "un remplaçant n'est pas un ingrédient du pays"


def test_chaque_pays_a_ses_plats():
    pays = [p["id"] for p in client.get("/api/pays").json()]
    plats = client.get("/api/plats").json()
    assert pays[0] == "senegal" and {"maroc", "ethiopie", "madagascar"} <= set(pays)
    assert {p["pays"] for p in plats} == set(pays), "un pays sans plat, ou un plat sans pays"
    assert [p["id"] for p in plats if p["pays"] == "maroc"][0] == "tajine"


def test_methode():
    r = client.get("/api/methode").json()
    assert r["bonus"]["modele"] < r["bonus"]["publie"]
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


def test_le_marche_n_en_a_pas():
    """Sans sauce de poisson, l'anchois prend sa place, dans la liste comme dans les étapes."""
    p = client.get("/api/plats/thieb", params={"sans": ["sauce_poisson"]}).json()
    guedj = p["ingredients"][1]
    assert guedj["remplacant"]["nom"] == "anchois au sel"
    assert guedj["ecartes"] == ["sauce_poisson"]
    assert "des filets d’anchois" in p["etapes"][2]["ici"]


def test_un_produit_du_marche_peut_manquer():
    p = client.get("/api/plats/thieb", params={"sans": ["thiof"]}).json()
    assert p["ingredients"][0]["statut"] == "remplace"
    assert p["ingredients"][0]["remplacant"]["quantite"] == "900 g"


def test_rien_ne_remplace_le_gombo():
    p = client.get("/api/plats/kandja", params={"sans": ["gombo"]}).json()
    assert p["ingredients"][0]["statut"] == "introuvable"
