# Fiche entretien : Saf

## L'idée en trois phrases

Je vis en Turquie et je cuisine africain : la plupart des ingrédients existent ici sous un autre nom, et quelques-uns manquent. Saf dit quoi demander au marché en turc, et par quoi remplacer ce qui manque en expliquant ce qu'on garde et ce qu'on perd. Il combine des règles lisibles (le rôle de chaque ingrédient) et un modèle appris sur 49 044 remplacements réels.

## Les choix techniques

- **Des règles d'abord, le modèle ensuite.** Aucune donnée publique ne décrit le guedj ou le nététou. Un modèle seul aurait donné une réponse assurée et fausse. Il départage donc des candidats déjà valables.
- **Le nom scientifique comme clé.** C'est lui qui relie thiof et beyaz lahos, vérifié automatiquement sur GBIF.
- **Une régression softmax sur 10 indices**, pas un réseau de neurones : l'apprentissage tient sur la machine gratuite de GitHub Actions, et chaque poids se lit.
- **Modèle entraîné hors ligne.** Le serveur ne lit qu'un petit fichier JSON : pas de numpy en production.
- **three.js chargé à part.** Une image fixe s'affiche tout de suite, la 3D prend sa place quand elle est prête.
- **Hors ligne avec un service worker**, parce qu'on s'en sert au fond d'un supermarché.

## Sept questions probables

**Comment passer de un à 53 pays sans tout réécrire ?**
Le moteur ne connaît pas les pays : il compare des rôles. Ajouter un pays, c'est ajouter des lignes de données. La relecture a quand même trouvé des absurdités (du beurre rance remplacé par de la sauce soja) : les rôles étaient trop vagues. Je les ai précisés, et des tests gardent les bons choix. Pour la 3D, placer chaque objet à la main ne tenait plus : un petit programme lit une ligne par plat, pose les plus grandes pièces d'abord le long d'une spirale, et garde la première place libre.

**Comment as-tu évalué le modèle ?**
Sur 10 747 paires mises de côté, avec le MRR et le taux dans les 10 premiers, face à trois méthodes simples. La plus dure à battre est la fréquence : 29,6 de MRR, contre 30,7 pour Saf.

**L'écart est petit. Ça valait le coup ?**
En moyenne, l'écart est petit. Sur les paires jamais vues, il passe de 1,2 % à 10,1 % dans les 10 premiers, et c'est le cas qui m'intéresse. Le modèle reste faible, donc il ne décide jamais seul.

**Qu'est-ce qui n'a pas marché ?**
Mes deux premières versions perdaient contre la fréquence (27,0 et 28,6). Je leur demandais de réapprendre une règle que je connaissais déjà. J'ai gardé la règle pour le connu et réservé l'apprentissage au reste. J'ai regardé les résultats du test entre deux versions : le chiffre final est donc un peu optimiste, il faudrait un nouveau jeu de test pour le confirmer.

**Quel biais as-tu trouvé ?**
Les données viennent surtout de recettes nord-américaines. Les ingrédients africains y sont rares ou absents. Si le modèle pouvait écarter un candidat, il écarterait ce qu'il ne connaît pas. J'ai donc interdit ce cas, et un test le vérifie.

**Comment afficher 53 pays sans noyer les gens ?**
Une rangée de 53 boutons serait trop longue. La rangée montre donc une région, et un menu cherchable range tout le reste. Le site ne charge d'avance que les plats de la région affichée, et la 3D ne garde en mémoire que les six derniers bols.

**Que ferais-tu ensuite ?**
Faire goûter et noter les remplacements par des gens qui cuisinent, pour avoir de vraies données sur ces plats. Puis ajouter un deuxième pays d'accueil : aujourd'hui, Saf couvre 53 pays de cuisine, mais un seul pays où faire ses courses.

## Pour le CV

Saf, assistant de cuisine africaine en Turquie (53 pays, 83 plats) (Python, FastAPI, React, TypeScript, three.js) : moteur de remplacement d'ingrédients combinant règles et modèle appris sur 49 000 paires, 54,3 % de bonnes réponses dans les 10 premières parmi 6 653 ingrédients, bol 3D interactif, usage hors ligne, tests et déploiement Docker automatisés.

## À relire avant un entretien

Les recettes, les quantités, les noms wolof et les rôles de chaque ingrédient (`outils/base.py` et `outils/afrique.py`). Je dois pouvoir défendre chaque ligne, surtout pour les plats des autres pays : les faire relire par quelqu'un qui les cuisine.
