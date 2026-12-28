import pytest

from saf import donnees, preparer


@pytest.mark.parametrize("ident", list(donnees.plats()))
def test_chaque_plat_est_complet(ident):
    p = preparer.plat(ident, 4)
    assert p["ingredients"] and p["etapes"]
    ids = {i for l in p["ingredients"] for i in l["ids"]}
    for l in p["ingredients"]:
        assert l["statut"] != "introuvable", l["pays"]
        assert l["quantite"]
    for e in p["etapes"]:
        assert "{" not in e["ici"] + e["pays"], "un ingrédient de l'étape n'est pas dans la liste"
        assert set(e["ingredients"]) <= ids


def test_les_etapes_suivent_les_remplacements():
    etape = preparer.plat("thieb")["etapes"][2]
    assert "de la sauce de poisson" in etape["ici"]
    assert "du guedj et du yét" in etape["pays"]


def test_riz_brise_change_seulement_de_nom():
    riz = next(l for l in preparer.plat("thieb")["ingredients"] if l["id"] == "riz_brise")
    assert riz["statut"] == "autre_nom"
    assert riz["ici"]["phrase"] == "Kırık pirinç var mı?"


@pytest.mark.parametrize(
    ("par_personne", "unite", "personnes", "attendu"),
    [
        (225, "g", 4, "900 g"),
        (0.625, "c. à soupe", 4, "2,5 c. à soupe"),
        (0.25, "pièce", 4, "1 pièce"),
        (0.25, "pièce", 1, "0,5 pièce"),
        (1, "gousse", 4, "4 gousses"),
        (0.25, "pincée", 1, "1 pincée"),
    ],
)
def test_quantite(par_personne, unite, personnes, attendu):
    assert preparer.quantite(par_personne, unite, personnes) == attendu


def test_majuscule_turque():
    assert preparer.majuscule_turque("ince bulgur") == "İnce bulgur"
    assert preparer.majuscule_turque("çipura") == "Çipura"


def test_resume_annonce_ce_qui_est_rare():
    assert "À chercher un peu plus : thiof" in preparer.plat("thieb")["resume"]
    assert preparer.plat("bissap")["resume"] == "Rien à remplacer : tout se trouve en Turquie."


def test_demande_au_comptoir():
    assert preparer.demande("thiof", 225, "g", 4) == "900 gram istiyorum. Temizler misiniz?"
    assert preparer.demande("persil", 0.25, "botte", 4) == "1 demet istiyorum."
    assert preparer.demande("huile", 30, "ml", 4) is None


def test_quantites_des_remplacants_ont_un_sens():
    """Pas de « 3 pièces de vinaigre », et la viande se remplace à poids égal."""
    lignes = {x["id"]: x for x in preparer.plat("yassa")["ingredients"]}
    citron = {c["nom"]: c["quantite"] for c in lignes["citron"]["autres"]}
    assert citron["citron vert"] == "3 pièces"
    assert citron["vinaigre"] == "peu à peu, en goûtant"
    assert lignes["poulet"]["autres"][0]["quantite"] == lignes["poulet"]["quantite"]


def test_pas_d_ail_dans_le_bissap():
    gingembre = next(x for x in preparer.plat("bissap")["ingredients"] if x["id"] == "gingembre")
    assert gingembre["autres"] and "ail" not in [c["nom"] for c in gingembre["autres"]]


def test_le_nom_local_vient_avec_sa_langue():
    assert (preparer.plat("tajine")["local"], preparer.plat("tajine")["langue"]) == ("Djaj mqalli", "darija")
    assert preparer.plat("alloco")["local"] is None


def test_un_melange_s_ajoute_peu_a_peu():
    berbere = next(x for x in preparer.plat("doro")["ingredients"] if x["id"] == "berbere")
    assert berbere["remplacant"]["nom"] == "paprika doux, piment en poudre et fenugrec"
    assert berbere["quantite"] == "peu à peu, en goûtant"
