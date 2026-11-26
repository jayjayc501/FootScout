# Foot Scout

Jeu de gestion où l'on incarne un scout de football. Les règles de référence sont dans la fiche
« Règles chiffrées V1 : Foot Scout » (claude.ai).

## Prototype jouable (V0)

Une seule page web statique, `index.html`, sans serveur ni compte, jouable sur téléphone.
Style repris de la maquette « Tablette du scout » : cadre de tablette, onglets, écriture au stylet ;
pendant le match, les actions de Kofi se dessinent sur le terrain et ses frappes sur la cage.
Un trait soupçonné s'écrit avec « ? », il ne prend sa couleur qu'une fois confirmé (✓).
Pour la lancer : ouvrir `index.html` dans un navigateur.

Deux semaines de scout autour d'un joueur fictif, Kofi Mensah (19 ans, ailier droit, Leixões SC),
pour le compte du FC Famalicão, avec Benfica B en concurrent. Kofi joue une fois par week-end,
et il y a des jours sans rien sur lui :

1. S14 mercredi : vidéo d'un ancien match (0,5 jour, image moyenne : on voit moins et moins net).
2. S14 samedi : match de Liga 2 (30 secondes, deux mi-temps de 15 s, pause à la mi-temps).
   Le joueur ne fait que lire les notes ; les actions se dessinent au stylet sur le terrain.
3. S15 mardi : deux entretiens au choix parmi Kofi, ses parents et l'entraîneur des jeunes.
4. S15 dimanche : derby contre le FC Porto B, le gros match (Se transcende / Fébrile).
5. S16 lundi : rapport. Fourchette de potentiel au curseur double (40 à 99) et recommandation.
6. Décision de Kofi (formule de signature de la fiche), puis « la vérité ».

À la fin de chaque match, les joueurs remarqués peuvent être ajoutés à la liste
« Joueurs à aller voir », ou creusés un peu (0,5 jour), ou laissés de côté.

Chaque partie tire un nouveau Kofi (attributs, traits, moral, pied faible, poste secondaire, potentiel).

### Ce qui vient de la fiche

- 12 attributs en match, regroupés en 4 familles validées le 25/11 : Physique (vitesse, endurance, puissance),
  Technique (dribble, passe, vision), Attaque (finition, jeu de tête, appels), Défense (marquage, tacle, sang-froid).
  La fiche montre la moyenne de chaque famille ; le détail s'ouvre au toucher. Un attribut non vu
  compte pour 20 à 90 dans la moyenne : il peut être très bas.
- Poids du poste (AD, BU), chance d'être vu (90 / 50 / 15 %).
- Brouillard : indice = vraie valeur + moral + forme (écart-type 5, 12 si Irrégulier) + bruit du scout ;
  fourchette = moyenne ± 1,3 × √(s² + 5²) / √n, plafonnée à ±30 ; libellés Flou / Correct / Solide / Sûr.
- Moral en 4 états, corrigé quand on l'apprend (entretien, ou deux signes en match).
- Traits de joueur de champ (14 des 18 ; les 4 de gardien ne servent pas ici), « possible » puis « confirmé ».
- 6 attributs hors match, sources avec fiabilité et biais, confiance de 0 à 5 (départ 2,5).
- Barème du verdict (+8 / +4 / +1 / −10) et score de signature (0,30 / 0,30 / 0,25 / 0,15 ± 0,03).

### Simplifications du prototype

- Un attribut central vu dans un match donne souvent une deuxième note dans le même match, tirée du même
  indice (plus d'actions à lire, sans ajouter d'observation). Marquage et tacle d'un ailier vus 30 % du temps.
- Scout d'expérience 2 (bruit 9) pour qu'un attribut central devienne « Solide » en 3 matchs.
- Un trait se montre 1 fois sur 2 quand la situation se présente (1 fois sur 3 dans la fiche),
  sinon on ne verrait presque rien en 3 matchs. Un faux « possible » arrive dans 15 % des matchs.
- La valeur du joueur et la vérité « à 23 ans » sont calculées directement, sans simuler les saisons.

### Test rapide

Ajouter `#rapide` à l'adresse pour des matchs 8 fois plus rapides.
