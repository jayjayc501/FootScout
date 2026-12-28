# Robots testeurs et APK Android

## Les robots testeurs (`robots/`)

Des petits programmes, sans intelligence artificielle, qui jouent des parties entières de Foot Scout dans la vraie page,
avec une horloge accélérée. Une partie de directeur sportif prend quelques secondes.

- **Quand** : automatiquement à chaque pull request (5 minutes de jeu, environ 50 parties).
  Pour une longue séance : Actions › **robots** › Run workflow, choisir la durée (jusqu'à 300 minutes, des milliers de parties).
- **Stratégies** : `hasard` (n'importe quel bouton), `avance` (surtout « Continuer »), `moins-cher` (choisit la ligne la moins chère),
  `mieux-note` (choisit le joueur avec le plus d'étoiles).
- **Ce qu'ils signalent** : erreur JavaScript, bouton du bas qui ne répond plus (« Continuer » figé), partie coincée
  (500 actions sans avancer), écran sans aucun bouton, état impossible (budget négatif, jauge hors de 0 à 100, NaN dans la sauvegarde,
  joueur en double, moins de 11 joueurs), texte cassé à l'écran (« NaN », « undefined »).
- **À regarder, sans faire échouer le test** : un budget qui passe sous zéro (aujourd'hui possible avec les indemnités d'un entraîneur
  renvoyé) et une stratégie qui gagne 90 % du temps ou plus.
- **Le rapport** : dans le résumé du run GitHub (et en pièce jointe `rapport-robots`). Chaque problème donne la commande pour rejouer
  exactement la même partie, action par action : `node robots/robot.mjs --rejouer ds:avance:3`.
- **En local** : `cd robots && npm install && npx playwright install chromium && node robot.mjs --minutes 2`.

Une même graine rejoue toujours la même partie : le hasard du jeu, l'horloge et les choix du robot sont tous fixés par elle.

## Le robot « 10 saisons » (`robots/monde.mjs`)

Sans navigateur, en quelques secondes : il fait vivre le monde (`monde.js`) pendant 10 saisons, avec 20 graines, et vérifie
que les montées, descentes, budgets, niveaux et âges restent crédibles. Il tourne avant les autres robots à chaque PR ;
son rapport s'affiche en tête du résumé. Détails : [monde.md](monde.md).

## Les tests des calculs (`tests/`)

`node --test tests/*.test.mjs` : environ 2 secondes, sans navigateur ni installation. Chaque test appelle une vraie fonction du jeu et vérifie
son résultat : `prix`, `budget`, `points`, `dates` (mercatos par pays), `marche` (offres, transferts d'hiver),
`saisons` (les deux calendriers : juillet-mai, et janvier-novembre au Brésil et en Argentine), `offres` (carrière). Bloquant à chaque PR (job « calculs »).

- **Accès au code** : `tests/charger.mjs` charge les fichiers de `index.html` dans Node ; `ds('nom')` et `rec('nom')` donnent les fonctions
  privées de `js/ds.js` et `js/recruteur.js`, `partieDS()` et `partieRec()` commencent une vraie partie. Le hasard est toujours le même.
- **Défaut connu, pas encore corrigé** : `{ todo: 'raison' }` ; le test tourne et s'affiche sans bloquer. Une fois le défaut corrigé, retirer le `todo`.
- **Quand en ajouter** : pour toute nouvelle règle qui calcule un prix, un budget, des points, une date ou une offre, et pour tout calcul faux corrigé.

## Le robot des entretiens (`robots/entretiens.mjs`)

Il joue des milliers d'entretiens complets dans la vraie page (joueur, agent, entraîneur, proches, en face et au téléphone,
plus les appels du directeur sportif), dans chaque langue de `textes/`, sans IA : 2 000 par langue en moins d'une minute.
Il lit les bulles, le visage et la jauge, et retrouve la clé de chaque phrase : les règles valent donc pour toutes les langues.

- **Ce qu'il signale** : même réplique dite contente ou fâchée, jauge qui chute sans raison visible, promesse sans suite, réponse hors sujet,
  contradiction, annonce non tenue, bilan faux, répétition, question reposée, entretien bloqué, description dans une bulle, tu / vous,
  texte manquant ou resté en français. Pour chaque langue, il compare aussi la traduction au français : même « tu » / « vous »
  (« você » en portugais, politesse です / ます du joueur et du recruteur en japonais), même « oui » / « non », rien de latin en japonais.
  Deux règles ajoutées après la relecture complète du 28/12 : les faux amis (table `FAUX_AMIS`, ex. « gli anziani » = les personnes âgées ;
  y ajouter tout nouveau cas trouvé) et les répliques au masculin dites aussi par une sœur, une mère ou une agente (« je suis venu », `MASCULIN`).
- **Problèmes connus** : `robots/entretiens-connus.txt`. Seul un problème absent de cette liste fait échouer le robot.
  Après une correction : `node robots/entretiens.mjs --nombre 4000 --maj-connus`, et vérifier que la liste raccourcit.
- **Relire le sens** : `--couples` écrit chaque question avec ses réponses possibles (`robots/couples-<langue>.md`), à relire une fois par langue.
  Un couple jugé hors sujet s'ajoute à la table `HORS_SUJET` ; une réponse qui engage le recruteur, à la table `ENGAGEMENTS`.
- **Les trois robots** : `dialogues.mjs` relit les textes un par un, `voix.mjs` vérifie que chaque proche a ses mots, `entretiens.mjs` joue.

## L'APK Android

Le jeu entier dans l'appli (depuis le 28/12), emballé avec Capacitor et fabriqué par GitHub Actions (pas Expo). Seulement à la demande.
Il se joue **sans internet** : le réseau ne sert qu'à la première connexion Google, à la sauvegarde en ligne et aux achats.
Une nouveauté du jeu arrive tout de suite sur le site, mais dans l'appli seulement avec un nouvel APK.

- **Le code** : `js/serveur.js` (FS_SRV : appels, compte gardé, stockage IndexedDB, journal hors ligne) et `FS_SAVE` dans `js/ds.js` (envoi au retour du réseau).
- **Même partie sur deux appareils** : chaque envoi dit de quelle version il part (`base`) ; si les deux ont avancé, le jeu demande laquelle garder.
- **Testé par** `robots/hors-ligne.mjs` (à chaque PR, workflow cloudflare) et `robots/apk.mjs` (le vrai APK dans un Android, réseau coupé, avant chaque publication ;
  Run workflow avec « Publier » décoché = seulement fabriquer et essayer).

1. Sur GitHub, onglet **Actions**, à gauche **apk**, puis **Run workflow** (branche `main`), et encore **Run workflow**.
2. Attendre environ 15 minutes que la ligne passe au vert.
3. Sur le téléphone Android, ouvrir : https://github.com/jayjayc501/FootScout/releases/latest/download/ClubMercato.apk
4. Ouvrir le fichier téléchargé. La première fois, Android demande d'autoriser l'installation depuis Chrome : accepter, puis **Installer**.

Chaque nouvel APK s'installe par-dessus le précédent (même signature, clé d'essai `apk/debug.keystore`), et la partie en cours reste.
Pour publier un jour sur le Play Store, il faudra une vraie clé privée, gardée dans les secrets du dépôt.

## Robot des langues (22/12)
`node robots/langues.mjs --langues en,ja --parties 2 --actions 350` joue les deux rôles dans chaque langue (parties neuves, parties commencées
en français puis reprises, stage, accueil, Mon compte) et liste tout texte affiché qui n'est pas dans la langue. Bloquant en CI (job « langues »).
Une nouvelle langue : `textes/<langue>.js`, `textes/noms-<langue>.js`, `index.html`, `tt.LANGUES`, puis ce robot.
Rejouer un seul parcours : `node robots/parcours.mjs --seulement nomEtCompte`.

## Choix du mode réservé à l'admin (22/12)
Seul un compte admin (secret `ADMINS` du Worker, renvoyé par `/api/etat`) voit Carrière / Stage / Recruteur / DS. Les autres : stage, puis carrière.
Les robots posent `window.FS_ADMIN = true` pour garder le choix ; le parcours `modeReserve` joue les deux cas.
