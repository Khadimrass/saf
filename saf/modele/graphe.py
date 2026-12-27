"""FlavorGraph : 6 653 ingrédients reliés par les recettes où ils vont ensemble et par leurs composés aromatiques."""

from __future__ import annotations

import csv
import io
from dataclasses import dataclass

import numpy as np
from scipy.sparse import csr_matrix, diags
from scipy.sparse.linalg import svds

SOURCE = "https://raw.githubusercontent.com/lamypark/FlavorGraph/master/input"


@dataclass
class Graphe:
    noms: list[str]
    index: dict[str, int]
    recettes: csr_matrix  # ingrédient x ingrédient : à quel point ils vont ensemble (NPMI)
    composes: csr_matrix  # ingrédient x composé aromatique


def charger(noeuds_csv: str, aretes_csv: str) -> Graphe:
    lignes = list(csv.DictReader(io.StringIO(noeuds_csv)))
    ingredients = [x for x in lignes if x["node_type"] == "ingredient"]
    pos = {x["node_id"]: i for i, x in enumerate(ingredients)}
    comp = {x["node_id"]: i for i, x in enumerate(x for x in lignes if x["node_type"] != "ingredient")}
    a, b, poids, ci, cc = [], [], [], [], []
    for e in csv.DictReader(io.StringIO(aretes_csv)):
        x, y = e["id_1"], e["id_2"]
        if x in pos and y in pos:
            a += [pos[x], pos[y]]
            b += [pos[y], pos[x]]
            poids += [float(e["score"])] * 2
        elif (x in pos and y in comp) or (y in pos and x in comp):
            x, y = (x, y) if x in pos else (y, x)
            ci.append(pos[x])
            cc.append(comp[y])
    n = len(ingredients)
    noms = [x["name"] for x in ingredients]
    return Graphe(
        noms,
        {m: i for i, m in enumerate(noms)},
        csr_matrix((poids, (a, b)), shape=(n, n), dtype=np.float32),
        csr_matrix((np.ones(len(ci), dtype=np.float32), (ci, cc)), shape=(n, len(comp))),
    )


def normer(e: np.ndarray) -> np.ndarray:
    return (e / np.maximum(np.linalg.norm(e, axis=1, keepdims=True), 1e-8)).astype(np.float32)


def vecteurs(m: csr_matrix, dim: int) -> np.ndarray:
    """Résume chaque ligne de la matrice en `dim` nombres (décomposition en valeurs singulières)."""
    u, s, _ = svds(m.astype(np.float64), k=dim, random_state=0)
    return normer(u * np.sqrt(s))


def idf(m: csr_matrix) -> csr_matrix:
    """Un composé présent partout renseigne moins qu'un composé rare."""
    df = np.asarray((m > 0).sum(axis=0)).ravel()
    return csr_matrix(m @ diags(np.log((1 + m.shape[0]) / (1 + df))))
