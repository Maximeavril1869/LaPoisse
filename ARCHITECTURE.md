# Architecture de La Poisse

Application web statique : HTML, CSS et JavaScript classique, sans compilation ni bibliothèque.

| Fichier | Rôle | Propre au jeu |
|---|---|---|
| `index.html` | structure, identité visuelle (bloc `<style>`), `APP_VERSION` | en partie |
| `malheurs.js` | les 200 malheurs, du moins grave au pire. `*` au début = sans filtre | oui |
| `jeu.js` | moteur pur, testable sous Node (`window.Jeu`) | oui |
| `vue.js` | affichage, règles, écran « Mes malheurs » (`window.Vue`) | oui |
| `outils.js`, `noyau.js`, `noyau.css`, `en-ligne.js` | accueil, sauvegarde, ordinateurs, en ligne, plateau, mise en page | non |
| `sw.js` | cache hors ligne ; `VERSION` identique à `APP_VERSION` | nom du cache |

Les fichiers communs viennent des jeux du 23/12/2026. `noyau.js` et `noyau.css` ont ici en plus le mode « Tous sur cet appareil », activé par `Jeu.table = [mini, maxi]` ; les autres dépôts ne l'ont pas.

## Modifier les malheurs

Dans `malheurs.js`, la place dans la liste donne la note (ligne 1 = 0,5 ; ligne 200 = 100). Déplacer une ligne change sa note et décale les autres. Garder exactement 200 lignes. Après une modification, incrémenter aussi `format` dans `jeu.js`, car les parties sauvegardées désignent les malheurs par leur numéro.

## Moteur

`G` est un objet JSON (sièges, options) et `G.R` la partie :

- `phase` : `place` → `vu` (carte révélée) → `place`… → `over` ;
- `lect` : joueur dont c'est le tour, `turn` : joueur qui tente (différent de `lect` pendant un vol) ;
- `lignes` : cartes de chaque joueur, triées ; `carte` : malheur en cours ; `pio`, `def` : pioche et cartes perdues ;
- `essais` : emplacements déjà ratés, affichés à tous ; `res` : qui a trouvé (`p: -1` = personne) ;
- `perso` : malheurs personnels copiés au début de la partie ; carte 1000 + rang.

Coups : `{t:'place', i}` (`i` = emplacement dans la ligne) et `{t:'suite'}`, que n'importe quel humain peut jouer.

## Ordinateur

Il connaît la note, mais brouillée par une erreur aléatoire (écart type 24, 15 ou 8 selon le niveau), et écarte les emplacements déjà ratés par les autres. Sur 600 parties simulées à trois, un Fort gagne 59 % contre deux Normal (hasard 33 %) et 71 % contre deux Débutant.

## En ligne

Table `parties` de Supabase, `jeu = 'lapoisse'`. Chaque coup est une action rejouable. L'hôte joue les ordinateurs. Les notes sont dans l'application : le jeu repose sur la confiance.

## Données locales

`lapoisse_partie_v1`, `lapoisse_prefs_v1`, `lapoisse_online_v1`, `lapoisse_perso_v1` (malheurs personnels), et `foyer_session_v1` (connexion commune à tous les jeux).

## Cache partagé entre applications

Toutes les applications du compte partagent la même origine GitHub Pages. `sw.js` n'efface que ses propres anciens caches (préfixe `lapoisse-v`).

## Identité visuelle

Mode sombre uniquement : fond #1A1420, surfaces #271D31, texte #F8F0FA, accent #DD6BFF, carte claire inclinée #F6ECF7. Les notes vont du vert au rouge. Haut d'écran : réglage de Plan du jour.

## Tactile

Pas de zoom au double appui : style et garde dans le `<head>` de chaque page.
