# La Poisse

Il y a pire. Mais pire de combien ?

Application web (PWA) pour iPhone et iPad : classer des malheurs du moins grave au pire, 2 à 8 joueurs. Mécanique inspirée de Shit Happens ; nom, malheurs, notes et visuels originaux, projet sans lien avec l'éditeur.

## Modes

- **Contre l'ordinateur** : 1 à 7 adversaires, trois niveaux.
- **Tous sur cet appareil** : 2 à 8 joueurs autour d'un seul écran, rien n'est caché.
- **En ligne** : deux humains, chacun sur son appareil, plus 0 à 6 ordinateurs, avec un code à 4 lettres. Un iPad peut servir de plateau.

## Réglages

- **Ton** : « Sans filtre » (200 malheurs) ou « Tout public » (135).
- **Cartes pour gagner** : 7 ou 10.
- **Si un joueur se trompe** : les autres peuvent voler, ou la carte est perdue.
- **Mes malheurs** : jusqu'à 60 malheurs personnels avec leur note, gardés sur l'appareil. En ligne, ceux de l'appareil qui lance la partie sont ajoutés au paquet, et l'autre joueur les voit.

## Choix de règle

- Les notes sont inventées : la place dans la liste donne la note, de 0,5 à 100, sans doublon.
- Quand un joueur se trompe, la note reste cachée tant que les autres peuvent voler.
- Paquet épuisé : les cartes perdues sont remélangées.

## Installer

Ouvrir l'adresse GitHub Pages dans Safari, puis Partager → « Sur l'écran d'accueil ». Fonctionne ensuite hors ligne.

## Tests

```
node --test tests/*.test.js
python3 tests/e2e/solo.py
python3 tests/e2e/table.py
python3 tests/e2e/en_ligne.py
```

Voir `ARCHITECTURE.md` et `CARNET_DE_BORD.md`.

## Licence

Tous droits réservés © Maximeavril1869. Code publié pour consultation uniquement. Voir `LICENSE`.
