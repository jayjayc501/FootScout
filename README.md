# Foot Scout

Jeu de gestion où l'on incarne un scout de football. Les règles de référence sont dans la fiche
« Règles chiffrées V1 : Foot Scout » (claude.ai).

## Prototype jouable (V0)

Une seule page web statique, `index.html`, sans serveur ni compte, jouable sur téléphone.
Style repris de la maquette « Tablette du scout » : cadre de tablette, onglets, écriture au stylet ;
pendant le match, les actions de Kofi se dessinent sur le terrain et ses frappes sur la cage.
Un trait soupçonné s'écrit avec « ? », il ne prend sa couleur qu'une fois confirmé (✓).
Les notes ont un pictogramme (but, arrêt, frappe ratée, faute, carton, récupération, perte, blessure)
et la plus récente s'écrit mot après mot. Le portrait de Kofi est une image Kling (240 px, intégrée à la page).
Pour la lancer : ouvrir `index.html` dans un navigateur.

Deux semaines de scout autour d'un joueur fictif, Kofi Mensah (19 ans, ailier droit, Leixões SC),
pour le compte du FC Famalicão, avec Benfica B en concurrent. Kofi joue une fois par week-end,
et il y a des jours sans rien sur lui :

1. S14 mercredi : résumé vidéo envoyé par l'agent de Kofi (0,5 jour) : quelques actions choisies,
   forcément flatteuses (indices +6, la plupart des ratés coupés, pas de trait négatif). Pas de minutes :
   des séquences numérotées, avec toujours ses frappes et ses buts.
2. S14 samedi : match de Liga 2 (30 secondes, deux mi-temps de 15 s, pause à la mi-temps).
   Le joueur ne fait que lire les notes ; les actions se dessinent au stylet sur le terrain.
   C'est là, et pas dans la vidéo, que l'entraîneur peut le surprendre en l'alignant en pointe.
3. S15 mardi : deux entretiens au choix parmi Kofi, ses parents et l'entraîneur des jeunes. Chacun a un lieu,
   une entrée en matière à choisir (une seule plaît à la personne), un signe à observer (qui pointe 7 fois sur 10
   vers un sujet sensible) et un secret confié si la confiance finit à 3,5 ou plus (un atout pour la signature).
   Le ton des questions n'est plus affiché : chaque personne a deux sujets sensibles cachés (tirés à
   chaque partie) et une humeur du jour. On découvre l'effet sur la confiance après coup, par sa réaction
   (« il croise les bras », « il se détend »). Un sujet sensible peut être refusé ; on peut relancer une
   réponse pour un indice plus précis, au prix d'une question.
4. S15 jeudi : recherche de pistes. Une demande imposée par le club (un latéral gauche dont on a parlé
   au président) et deux jeunes trouvés dans la base de données ; on les garde, on les creuse ou non.
5. S15 dimanche : derby contre le FC Porto B, le gros match (Se transcende / Fébrile).
6. S16 lundi : rapport. Potentiel à 23 ans (une estimation et une marge : ±5 / ±10 / ±15), recommandation en
   quatre niveaux (Signer absolument, Signer, À revoir plus tard, Ne pas signer) et jusqu'à deux pistes proposées.
7. Décision de Kofi, puis « six mois plus tard » : premiers signes, qui comptent peu (±1 ou ±2 par ligne).
8. « Dans quatre ans » : le verdict qui compte. Barème du potentiel (+8 / +4 / +1 / −10), recommandation
   jugée sur ce qu'il est devenu (jusqu'à ±6), pistes proposées (+4 / +1 / −3).

À la fin de chaque match, les joueurs remarqués peuvent être ajoutés à la liste
« Joueurs à aller voir », ou laissés. Une piste n'est qu'un nom tant qu'on ne l'a pas vue jouer : le vendredi de la semaine 15,
on peut aller voir un seul joueur de sa liste (1 jour, 40 €).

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
- Un ailier ou un buteur tire dans presque chaque match (85 %), souvent deux fois.
- Scout d'expérience 2 (bruit 9) pour qu'un attribut central devienne « Solide » en 3 matchs.
- Un trait se montre 1 fois sur 2 quand la situation se présente (1 fois sur 3 dans la fiche),
  sinon on ne verrait presque rien en 3 matchs. Un faux « possible » arrive dans 15 % des matchs.
- La valeur du joueur et la vérité « à 23 ans » sont calculées directement, sans simuler les saisons.

### Test rapide

Ajouter `#rapide` à l'adresse pour des matchs 8 fois plus rapides. Pendant un match ou le résumé vidéo,
le bouton « ⏩ Tout » (debug) affiche d'un coup toutes les actions, sans pause à la mi-temps.
