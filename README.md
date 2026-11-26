# Foot Scout


Document de conception complet : [docs/conception.md](docs/conception.md).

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
pour le compte du FC Famalicão, avec Benfica B en concurrent.

1. S14 lundi : trois noms sur le bureau. Kofi est le dossier principal ; les deux autres (dont un latéral
   gauche demandé par le président) peuvent être mis de côté pour aller les voir.
2. Ensuite, jour par jour : 8 jours où tu as la main, les autres partent dans tes autres dossiers. La semaine
   en cours reste affichée en petits carrés en haut de l'écran. Chaque jour, tu choisis :
   - le résumé vidéo de l'agent (une fois) : actions choisies, flatteuses (indices +6, ratés coupés) ;
   - un entretien avec Kofi, ses parents ou l'entraîneur des jeunes (chacun une fois). Chaque entretien a un
     lieu, une entrée en matière (une seule plaît), un signe à observer (qui pointe 7 fois sur 10 vers un sujet
     sensible), deux sujets sensibles cachés, et un secret confié si la confiance finit à 3,5 ou plus ;
   - la recherche de pistes dans la base (une fois) ;
   - aller voir jouer un joueur mis de côté, les jours où il joue (40 €, plus précis), ou regarder ses
     séquences vidéo au bureau (moins sûr) : ses actions se dessinent au stylet comme pour Kofi, et c'est
     toi qui donnes ton avis, le jeu ne te donne pas de fourchette ;
   - avancer sur tes autres dossiers.
   Samedi S14 et dimanche S15, Kofi joue (Feirense, puis le derby contre le FC Porto B) : tu y vas ou non.
   Un match dure 30 secondes ; on ne fait que lire les notes, les actions se dessinent au stylet.
3. S16 lundi : rapport. Potentiel à 23 ans (une estimation et une marge : ±5 / ±10 / ±15), recommandation en
   quatre niveaux (Signer absolument, Signer, À revoir plus tard, Ne pas signer) et jusqu'à deux pistes proposées.
4. Décision de Kofi (les secrets appris sont des atouts), puis « six mois plus tard » : premiers signes, qui
   comptent peu.
5. « Dans quatre ans » : le verdict qui compte. Barème du potentiel (+8 / +4 / +1 si juste ; −10 s'il fait
   moins bien ; s'il fait mieux : 0 jusqu'à 5 points, −5 jusqu'à 10, −10 au-delà), recommandation jugée sur ce
   qu'il est devenu (jusqu'à ±6), −4 si elle contredit ton estimation et l'attente du club (niveau 70 à 23 ans),
   pistes proposées (+4 / +1 / −3).

À la fin de chaque match, le joueur adverse remarqué peut être mis de côté. Une piste n'est qu'un nom tant
qu'on ne l'a pas vue jouer.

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
