"""Entraîne le modèle, le mesure sur des paires jamais vues, et écrit saf/data/modele.json.

Lancer : python -m saf.modele.construire (environ dix minutes, sans carte graphique)
"""

from __future__ import annotations

import io
import json
import pickle
import time
from datetime import date

import httpx
import numpy as np

from .. import donnees
from .classement import INDICES, Indices, Paire, apprendre, frequence, mesurer, noter
from .graphe import SOURCE, Graphe, charger

SUBS = "https://dl.fbaipublicfiles.com/gismo"


class _Vocabulaire:
    """Remplace la classe du projet GISMo : on n'a besoin que de ses deux dictionnaires."""


class _Lecteur(pickle.Unpickler):
    """Un fichier pickle peut exécuter du code : on n'accepte que la classe attendue."""

    def find_class(self, module, name):
        if name == "Vocabulary":
            return _Vocabulaire
        raise pickle.UnpicklingError(f"Objet refusé : {module}.{name}")


def _telecharger(c: httpx.Client, url: str) -> bytes:
    for essai in range(3):
        try:
            r = c.get(url)
            r.raise_for_status()
            return r.content
        except httpx.HTTPError:
            if essai == 2:
                raise
            time.sleep(5)
    raise AssertionError


def _paires(brut: bytes, vocab: _Vocabulaire, g: Graphe) -> list[Paire]:
    out = []
    for ex in _Lecteur(io.BytesIO(brut)).load():
        noms = []
        for m in ex["subs"][:2]:
            groupe = vocab.idx2word.get(vocab.word2idx.get(m, -1), [m])
            noms.append(groupe[0] if isinstance(groupe, list) else groupe)
        a, b = (g.index.get(n) for n in noms)
        if a is not None and b is not None and a != b:
            out.append((a, b))
    return out


def pour_saf(g: Graphe, ind: Indices, w: np.ndarray) -> tuple[dict[str, dict[str, int]], dict[str, dict[str, int]]]:
    """Pour chaque ingrédient de Saf présent dans le graphe : le rang de chaque produit vendu ici, et combien de fois on l'a vu servir."""
    tous = [i for i in donnees.ingredients().values() if i["noeud"] in g.index]
    rangs: dict[str, dict[str, int]] = {}
    vus: dict[str, dict[str, int]] = {}
    for i in tous:
        s = g.index[i["noeud"]]
        notes = noter(ind, w, s)
        notes[s] = -np.inf
        place = np.empty(len(notes), dtype=int)
        place[np.argsort(-notes, kind="stable")] = np.arange(1, len(notes) + 1)
        autres = [(j["id"], g.index[j["noeud"]]) for j in tous if j["dispo"] != "absent" and j["noeud"] != i["noeud"]]
        rangs[i["id"]] = {j: int(place[c]) for j, c in autres}
        fois = {j: int(ind.vus[s, c]) for j, c in autres if ind.vus[s, c] > 0}
        if fois:
            vus[i["id"]] = fois
    return rangs, vus


def entrainer(g: Graphe, train: list[Paire], val: list[Paire], test: list[Paire]) -> tuple[dict, Indices, np.ndarray]:
    # Les comptages viennent de 80 % des paires et les poids des 20 % restants : sinon chaque paire se reconnaîtrait elle-même.
    melange = np.random.default_rng(0).permutation(len(train))
    coupe = int(len(train) * 0.8)
    a, b = ([train[i] for i in part] for part in (melange[:coupe], melange[coupe:]))
    essais = []
    for mu in (0.1, 0.5, 2.0):
        partiel = Indices(g, a, mu=mu)
        for l2 in (1e-4, 1e-2):
            w = apprendre(partiel, b, l2)
            note = mesurer(lambda s, p=partiel, w=w: noter(p, w, s), val)["mrr"]
            print(f"mu={mu} l2={l2} : MRR {note} sur la validation")
            essais.append((note, mu, w))
    _, mu, w = max(essais, key=lambda e: e[0])
    final = Indices(g, train, mu=mu)
    vues = set(train)
    nouvelles = [p for p in test if p not in vues]
    mesures = {
        "contexte": mesurer(lambda s: final.ctx @ final.ctx[s], test),
        "composes": mesurer(lambda s: (final.comp @ final.comp[s].T).toarray().ravel(), test),
        "frequence": mesurer(lambda s: frequence(final, s), test),
        "saf": mesurer(lambda s: noter(final, w, s), test),
        "frequence_nouvelles": mesurer(lambda s: frequence(final, s), nouvelles),
        "saf_nouvelles": mesurer(lambda s: noter(final, w, s), nouvelles),
    }
    return mesures, final, w


def main() -> None:
    with httpx.Client(timeout=120, follow_redirects=True) as c:
        g = charger(_telecharger(c, f"{SOURCE}/nodes_191120.csv").decode(), _telecharger(c, f"{SOURCE}/edges_191120.csv").decode())
        vocab = _Lecteur(io.BytesIO(_telecharger(c, f"{SUBS}/vocab_ingrs.pkl"))).load()
        train, val, test = (_paires(_telecharger(c, f"{SUBS}/{n}_comments_subs.pkl"), vocab, g) for n in ("train", "val", "test"))
    print(f"{len(g.noms)} ingrédients, {len(train)} paires pour apprendre, {len(val)} pour régler, {len(test)} pour mesurer")
    mesures, ind, w = entrainer(g, train, val, test)
    print(json.dumps(mesures, indent=1))
    rangs, vus = pour_saf(g, ind, w)
    sortie = {
        "date": date.today().isoformat(),
        "paires": {"apprendre": len(train), "regler": len(val), "mesurer": len(test)},
        "mesures": mesures,
        "poids": dict(zip(INDICES, (round(float(x), 3) for x in w), strict=True)),
        "rangs": rangs,
        "vus": vus,
    }
    (donnees.DATA / "modele.json").write_text(json.dumps(sortie, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
