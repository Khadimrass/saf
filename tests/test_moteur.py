import pytest

from saf import donnees, moteur


@pytest.fixture(autouse=True)
def sans_modele(monkeypatch):
    """Les règles se testent seules : le modèle change quand on le réentraîne."""
    monkeypatch.setattr(donnees, "modele", lambda: {})


def noms(ids, **k):
    return [c.ids for c in moteur.remplacants(ids, **k)]


def test_guedj_et_yet_deviennent_une_seule_sauce():
    premier = moteur.remplacants(["guedj", "yet"])[0]
    assert premier.ids == ["sauce_poisson"]
    assert premier.perd == ["morceaux"]
    assert premier.sources, "ce choix vient de recettes publiées, il faut pouvoir les citer"


def test_huile_de_palme_devient_un_duo():
    premier = moteur.remplacants(["huile_palme"])[0]
    assert premier.ids == ["huile", "paprika"]
    assert not premier.perd


def test_mil_devient_kuskus_avec_alerte_gluten():
    assert noms(["semoule_mil"])[0] == ["kuskus"]
    assert moteur.nouveaux_allergenes(["semoule_mil"], ["kuskus"]) == ["gluten"]


def test_pas_de_remplacant_invente():
    """Aucun légume ne lie une sauce comme le gombo : mieux vaut ne rien proposer."""
    assert noms(["gombo"]) == []
    assert noms(["ail"]) == []
    assert noms(["bissap"]) == []


def test_ecarter_un_produit_introuvable_donne_le_suivant():
    assert noms(["guedj", "yet"], sauf={"sauce_poisson"})[0] == ["anchois"]


def test_a_resultat_egal_moins_d_allergenes_passe_devant():
    duo = moteur.remplacants(["huile_palme"])[0].ids
    assert "beurre" not in duo


def test_comparer():
    note, garde, perd, ajoute = moteur.comparer({"sel": 3, "mer": 1}, {"sel": 3, "sucre": 2})
    assert (garde, perd, ajoute) == (["sel"], ["mer"], ["sucre"])
    assert note == pytest.approx((3 - 0.3 * 2) / 4)


def test_le_modele_departage(monkeypatch):
    monkeypatch.setattr(donnees, "modele", lambda: {"rangs": {"thiof": {"bar": 900, "daurade": 2}}})
    assert noms(["thiof"])[0] == ["daurade"]


def test_le_modele_n_ecarte_personne(monkeypatch):
    """Il classe la daurade 6085e pour remplacer un mérou : c'est qu'il ne connaît pas ces poissons, pas qu'elle est mauvaise."""
    avant = {tuple(c.ids): c.note for c in moteur.remplacants(["thiof"])}
    monkeypatch.setattr(donnees, "modele", lambda: {"rangs": {"thiof": {"bar": 3004, "daurade": 6085}}})
    assert {tuple(c.ids): c.note for c in moteur.remplacants(["thiof"])} == avant


def test_expliquer_dit_ce_que_le_calcul_a_trouve():
    texte = moteur.expliquer(moteur.remplacants(["netetou"])[0])
    assert texte.startswith("Tu gardes le goût fermenté")
    assert "Il ajoute le sel" in texte


def test_donnees_coherentes():
    tous = donnees.ingredients()
    for i in tous.values():
        assert set(i["roles"]) <= set(moteur.NOMS_ROLES), i["id"]
        assert (i["dispo"] == "absent") == (i["turc"] is None), i["id"]
        assert i["dispo"] == "absent" or i["lieu"] in donnees.LIEUX, i["id"]
    for p in donnees.publies():
        assert {p["de"], *p["vers"]} <= set(tous)
        assert all(s["url"].startswith("https://") for s in p["sources"])
