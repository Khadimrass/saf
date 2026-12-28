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


def test_mil_devient_couscous_avec_alerte_allergenes():
    """Le kuskus turc contient souvent de l'œuf et du lait : le couscous fin passe devant."""
    assert noms(["semoule_mil"])[:2] == [["couscous"], ["kuskus"]]
    assert moteur.nouveaux_allergenes(["semoule_mil"], ["kuskus"]) == ["gluten", "lait", "œuf"]


@pytest.mark.parametrize(
    ("de", "vers"),
    [
        ("ndole", ["epinards"]),
        ("egusi", ["graines_courge"]),
        ("smen", ["beurre"]),
        ("injera", ["lavas"]),
        ("feuilles_sorgho", ["bicarbonate"]),
        ("noix_palme", ["pate_arachide"]),
        ("feuilles_manioc", ["epinards"]),
        ("harissa", ["pate_piment"]),
        ("foufou", ["farine_mais"]),
        ("oseille_guinee", ["oseille"]),
        ("ras_el_hanout", ["cumin", "gingembre_poudre"]),
    ],
)
def test_remplacants_des_autres_pays(de, vers):
    assert noms([de])[0] == vers


def test_un_melange_publie_peut_avoir_trois_epices():
    """Le berbéré est doux et piquant : le remplacer par du piment seul serait immangeable."""
    premier = moteur.remplacants(["berbere"])[0]
    assert premier.ids[0] == "paprika" and len(premier.ids) == 3
    assert premier.sources
    assert ["paprika", "piment_poudre", "fenugrec"] not in noms(["berbere"], sauf={"fenugrec"})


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
