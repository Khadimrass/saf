import io
import os
import pickle

import pytest

np = pytest.importorskip("numpy")
pytest.importorskip("scipy")

from saf.modele import classement, construire, graphe  # noqa: E402

NOMS = [f"{sorte}_{genre}" for genre in ("oil", "fish", "rice", "sauce") for sorte in ("red", "dry", "white", "old", "hot")]


@pytest.fixture
def g():
    noeuds = "node_id,name,id,node_type,is_hub\n" + "".join(f"{i},{n},,ingredient,\n" for i, n in enumerate(NOMS))
    noeuds += "".join(f"{100 + i},c{i},,compound,\n" for i in range(4))
    aretes = "id_1,id_2,score,edge_type\n"
    aretes += "".join(f"{i},{(i * 7 + 3) % 20},0.{1 + i % 8},ingr-ingr\n" for i in range(20) if (i * 7 + 3) % 20 != i)
    aretes += "".join(f"{i},{100 + i // 5},,ingr-fcomp\n" for i in range(20))
    return graphe.charger(noeuds, aretes)


def paires():
    """Ici, seuls les produits du même genre se remplacent."""
    return [(b * 5 + i, b * 5 + j) for b in range(4) for i in range(5) for j in range(5) if i != j]


def test_charger(g):
    assert g.recettes.shape == (20, 20) and g.composes.shape == (20, 4)
    assert (g.recettes != g.recettes.T).nnz == 0


def test_rang_compte_les_egalites():
    assert classement.rang(np.array([9.0, 1.0, 3.0, 3.0]), 0, 2) == 2
    assert classement.rang(np.array([9.0, 1.0, 3.0, 2.0]), 0, 2) == 1


def test_le_modele_trouve_des_paires_jamais_vues(g):
    toutes = paires()
    connues, inconnues = toutes[::2] + toutes[1::4], toutes[3::4]
    mesures, _, _ = construire.entrainer(g, connues, toutes[3::8], inconnues + toutes[::4])
    assert mesures["saf"]["mrr"] > mesures["frequence"]["mrr"]
    assert mesures["saf_nouvelles"]["paires"] == len(toutes[3::4])
    assert mesures["saf_nouvelles"]["mrr"] > mesures["frequence_nouvelles"]["mrr"]


def test_un_remplacement_deja_vu_reste_devant(g):
    ind = classement.Indices(g, [(0, 7), (0, 7), (0, 12), (1, 2), (3, 4)])
    notes = classement.noter(ind, np.ones(len(classement.INDICES)), 0)
    assert list(np.argsort(-notes)[:2]) == [7, 12]


class _Piege:
    def __reduce__(self):
        return os.system, ("echo piege",)


def test_un_pickle_piege_est_refuse():
    with pytest.raises(pickle.UnpicklingError, match="refusé"):
        construire._Lecteur(io.BytesIO(pickle.dumps(_Piege()))).load()
