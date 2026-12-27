"""Classe les 6 653 ingrédients selon leur capacité à en remplacer un autre.

L'idée apprise en route : deux ingrédients qui vont souvent ensemble (sauce de poisson et citronnelle) ne se remplacent pas.
Le graphe seul les confond. On apprend donc, sur de vraies paires de remplacement, combien vaut chaque indice.

Point de comparaison à battre : la fréquence. « Le plus souvent, à la place du beurre, on met de la margarine » est déjà
une très bonne règle, et les deux premières versions de ce modèle faisaient moins bien qu'elle (27,0 et 28,6 de MRR contre 29,6).
La version retenue garde donc cette règle pour les remplacements déjà vus, et n'apprend que ce qu'elle ne sait pas : les autres.
"""

from __future__ import annotations

import re
from collections import Counter

import numpy as np
from scipy.optimize import minimize
from scipy.sparse import csr_matrix

from .graphe import Graphe, idf, normer, vecteurs

INDICES = [
    "remplacements déjà vus",
    "remplacements vus dans l'autre sens",
    "remplaçants des produits voisins",
    "remplaçants des produits au nom proche",
    "mêmes remplacements",
    "mêmes recettes",
    "vont ensemble",
    "mêmes composés",
    "mots en commun",
    "même dernier mot",
]
Paire = tuple[int, int]
VOISINS = 30


class Indices:
    """Les indices, pour un ingrédient donné face à tous les autres.

    Les comptages sont lissés comme dans un modèle de langue : log(n(s, c) + mu * p(c)). Sans paire connue,
    il reste la fréquence générale du remplaçant ; avec beaucoup de paires, elle ne compte presque plus.
    """

    def __init__(self, g: Graphe, paires: list[Paire], dim: int = 96, mu: float = 0.5):
        n = len(g.noms)
        vus = Counter(paires)
        a, b = (np.array(x) for x in zip(*vus, strict=True))
        w = np.array(list(vus.values()), dtype=np.float32)
        self.vus = csr_matrix((w, (a, b)), shape=(n, n))
        self.inverse = self.vus.T.tocsr()
        frequence = np.asarray(self.vus.sum(axis=0)).ravel()
        self.cible = np.log1p(frequence)
        self.fond = mu * (frequence + 0.05) / (frequence.sum() + 0.05 * n)
        lies = self.vus + self.inverse
        lies.data = np.log1p(lies.data)
        self.sub = vecteurs(lies, min(dim, min(lies.shape) - 2))
        self.ctx = vecteurs(g.recettes, min(dim, n - 2))
        self.g = g
        c = idf(g.composes)
        normes = np.sqrt(np.asarray(c.multiply(c).sum(axis=1)).ravel())
        self.comp = csr_matrix(c.multiply(1 / np.maximum(normes, 1e-8)[:, None]))
        mots = [[m for m in re.split(r"[^a-z]+", nom) if m] for nom in g.noms]
        vocab = {m: i for i, m in enumerate(sorted({m for x in mots for m in x}))}
        lignes = [i for i, x in enumerate(mots) for _ in set(x)]
        sac = csr_matrix(
            (np.ones(len(lignes), dtype=np.float32), (lignes, [vocab[m] for x in mots for m in set(x)])), shape=(n, len(vocab))
        )
        self.mots = csr_matrix(normer(idf(sac).toarray()))
        self.dernier = np.array([vocab[x[-1]] if x else -1 - i for i, x in enumerate(mots)])
        # Répartition des remplaçants de chaque ingrédient, pour la prêter à ses voisins
        total = np.maximum(np.asarray(self.vus.sum(axis=1)).ravel(), 1)
        self.part = csr_matrix(self.vus.multiply(1 / total[:, None]))
        self.connus = (np.asarray(self.vus.sum(axis=1)).ravel() > 0).astype(np.float32)

    def _prete(self, s: int, proche: np.ndarray) -> np.ndarray:
        """Ce que les cuisiniers mettent à la place des ingrédients les plus proches de s."""
        proche = np.maximum(proche, 0) * self.connus
        proche[s] = 0
        garde = np.argpartition(-proche, min(VOISINS, len(proche) - 1))[:VOISINS]
        poids = np.zeros_like(proche)
        poids[garde] = proche[garde] ** 2
        somme = poids.sum()
        return np.log((self.part.T @ poids) / somme + self.fond) if somme > 0 else np.log(self.fond)

    def de(self, s: int) -> np.ndarray:
        ctx, sub = self.ctx @ self.ctx[s], self.sub @ self.sub[s]
        mots = (self.mots @ self.mots[s].T).toarray().ravel()
        return np.column_stack(
            [
                np.log(self.vus[s].toarray().ravel() + self.fond),
                np.log(self.inverse[s].toarray().ravel() + self.fond),
                self._prete(s, ctx),
                self._prete(s, mots),
                sub,
                ctx,
                self.g.recettes[s].toarray().ravel(),
                (self.comp @ self.comp[s].T).toarray().ravel(),
                mots,
                (self.dernier == self.dernier[s]).astype(np.float32),
            ]
        ).astype(np.float32)


def apprendre(ind: Indices, paires: list[Paire], l2: float = 1e-3, maximum: int = 2500) -> np.ndarray:
    """Poids des indices : on maximise la probabilité du vrai remplaçant parmi les ingrédients jamais vus à cette place (softmax)."""
    par_source: dict[int, Counter] = {}
    for s, c in paires:
        if ind.vus[s, c] == 0:
            par_source.setdefault(s, Counter())[c] += 1
    sources = sorted(par_source, key=lambda s: -sum(par_source[s].values()))[:maximum]
    blocs = [(ind.de(s), s, np.array(list(par_source[s])), np.array(list(par_source[s].values()), dtype=np.float64)) for s in sources]
    total = sum(w.sum() for *_, w in blocs)

    def cout(w: np.ndarray) -> tuple[float, np.ndarray]:
        perte, grad = 0.0, np.zeros_like(w)
        for x, s, c, n in blocs:
            z = (x @ w.astype(np.float32)).astype(np.float64)
            z[s] = -np.inf
            z[ind.vus[s].indices] = -np.inf
            haut = z.max()
            p = np.exp(z - haut)
            somme = p.sum()
            perte -= float((n * (z[c] - haut - np.log(somme))).sum())
            grad -= (n[:, None] * x[c]).sum(axis=0) - n.sum() * ((p / somme).astype(np.float32) @ x)
        return perte / total + l2 * float(w @ w), grad / total + 2 * l2 * w

    return minimize(cout, np.zeros(len(INDICES)), jac=True, method="L-BFGS-B", options={"maxiter": 80}).x


def frequence(ind: Indices, s: int) -> np.ndarray:
    """La règle simple : le remplaçant vu le plus souvent, puis le plus courant en général."""
    return ind.vus[s].toarray().ravel() + 1e-3 * ind.cible


def noter(ind: Indices, w: np.ndarray, s: int) -> np.ndarray:
    """La règle simple pour les remplacements déjà vus, le modèle pour tous les autres."""
    x = ind.de(s) @ w
    vus = ind.vus[s].toarray().ravel()
    return np.where(vus > 0, x.max() + 1 + frequence(ind, s), x)


def rang(notes: np.ndarray, s: int, c: int) -> int:
    """Place du vrai remplaçant parmi tous les autres ingrédients. À égalité, on compte la moins bonne place."""
    notes = notes.copy()
    notes[s] = -np.inf
    return int((notes >= notes[c]).sum())


def mesurer(noter, paires: list[Paire]) -> dict[str, float]:
    """MRR et part des vrais remplaçants retrouvés dans les 1, 3 et 10 premiers, en pourcentage."""
    cache: dict[int, np.ndarray] = {}
    rangs = []
    for s, c in paires:
        if s not in cache:
            cache[s] = noter(s)
        rangs.append(rang(cache[s], s, c))
    r = np.array(rangs)
    return {
        "mrr": round(float((1 / r).mean() * 100), 2),
        **{f"top{k}": round(float((r <= k).mean() * 100), 2) for k in (1, 3, 10)},
        "paires": len(r),
    }
