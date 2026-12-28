# Jojo Combat

Jeu de combat en 3D vu de côté : https://johnmooz.github.io/jojo-combat-/

- 50 combattants originaux (classiques, super-héros, monstres, animaux) et un maître du tournoi
- 16 arènes, une musique chacune ; 4 stages bonus
- Solo (3 difficultés, histoire avant chaque combat), versus à deux, en ligne par code, entraînement, réalité virtuelle
- Classement en ligne commun aux jeux du portail

## Fichiers

- `index.html` : page d'accueil avec les liens par appareil
- `jeu/` : le jeu. `js/donnees.js` contient les combattants, coups, histoires et arènes ; `js/sim.js` les règles ; `js/anim.js` les animations
- `sources/personnages/` : fabrique les modèles 3D (`npm i meshoptimizer`, puis `node cuit.mjs [nom]`)
- `sources/liste.py` : à relancer après chaque changement dans `jeu/`
- `sources/apk/construire-apk.sh`, `sources/pack.mjs` : versions APK et Windows. La clé de signature n'est pas dans ce dépôt.
