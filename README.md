# Club Mercato

## Refonte Club Mercato (7 décembre)

D'après le cahier des charges validé (le texte prime sur les maquettes) :

- **Étoiles Bronze / Argent / Or** (code commun `FS_COM.etoiles`) : 15 paliers sur une échelle absolue, la même dans tous les clubs,
  toujours cinq étoiles. Pleine = borne basse de l'estimation, contour = encore possible, grise = hors estimation. Si l'estimation
  chevauche deux métaux, une petite pastille dit jusqu'où elle peut monter. Plus aucune note chiffrée de niveau à l'écran.
- **Pictogrammes** recréés en SVG (`FS_COM.picto`), **icône de l'appli** refaite d'après l'icône validée (`icone/`), logo en HTML/SVG.
- **Scout** : candidats en nombre libre (tous au poste demandé), demande compacte (poste + phrase du DS, titulaire et remplaçant sur une ligne),
  **rapport de supervision multi-joueurs** : pour chaque joueur, « Mon estimation » (niveau au poste, potentiel s'il a moins de 26 ans),
  « Ma recommandation » (Coup de cœur, À recruter, À suivre, À écarter) et l'horizon (Renfort immédiat, Pari sur l'avenir) ;
  le club tente les joueurs recommandés dans l'ordre. Terrain de supervision redessiné (même fonctionnement), entretien avec l'interlocuteur,
  **historique des joueurs** toutes saisons, **réussites et regrets**.
- **Directeur sportif** : menu Bureau / Club / Mercato (recherches et rapports) / Saison, bureau avec philosophie et deux budgets,
  aucun classement avant la première journée, faits marquants au bilan.
- **Accueil** : écran de connexion (globe, bouton Google seul) puis « Mes sauvegardes » (reprise d'un toucher, suppression dans ⋮ avec confirmation).



Document de conception complet : [docs/conception.md](docs/conception.md).

Jeu de gestion où l'on incarne un scout de football. Les règles de référence sont dans la fiche
« Règles chiffrées V1 : Foot Scout » (claude.ai).

## N'importe quel club, 3 divisions par pays (6 décembre, soir)

- **Choix du club** (scout et DS) : pays, division, puis n'importe quel vrai club, avec son budget tiré de ses revenus ; ou « Club au hasard ».
- **29 championnats** : 3 divisions par pays pour la France, l'Angleterre, l'Espagne, l'Allemagne, l'Italie, le Portugal, les Pays-Bas et la Belgique, groupes compris (voir `docs/monde.md`).
- **Scout** : plus de budget de déplacements ; une zone de recrutement selon le club (elle s'élargit quand il monte). Ton club joue sa vraie division : classement au bureau, montée ou descente au bilan.
- **DS** : « Demander un autre avis », « Mois suivant · N matchs » ; le chef du recrutement répartit tous les noms d'une recherche (« X ira le voir, rapport dans N semaines ») ; un scout voit jusqu'à 3 noms du même championnat sur un déplacement.
- **Mercato fermé** : on peut négocier et trouver un accord, la signature devient officielle à l'ouverture ; liste « À revoir au mercato ».
- **Rapports** : un accordéon par joueur, avec la note moyenne et le nombre d'avis ; les joueurs clairement trop faibles sont écartés en une ligne.

## Un monde du foot qui vit (6 décembre, nuit)

- **Les vrais championnats 2026-27** (fichier `monde.js`) : Ligue 1, Ligue 2 et Ligue 3 (18 clubs chacune), Premier League et Liga (20),
  Bundesliga, Eredivisie, Pro League, Liga Portugal et Liga 2 (18). Les vrais clubs de cette saison, et pour chacun des revenus
  réalistes (ordres de grandeur estimés, en M€ par an). Sous les divisions qu'on ne joue pas (Championship, 2. Bundesliga…),
  un « réservoir » de vrais clubs prêts à monter. Détails et sources : [docs/monde.md](docs/monde.md).
- **Le directeur sportif joue la vraie division de son club** : 18 ou 20 clubs, 34 ou 38 journées, réparties sur la saison.
  Les autres championnats jouent en même temps (onglet Saison › « Les autres championnats »).
- **Fin de saison pour tout le monde** : montées, descentes, barrages, argent qui suit les résultats (un promu gagne plus,
  un relégué garde une partie de ses revenus), joueurs qui progressent, vieillissent, arrêtent, jeunes qui sortent du centre,
  marché des transferts entre clubs. Le bilan du DS montre où va son club, les champions, les gros transferts de l'été.
- **Robot « 10 saisons »** (`robots/monde.mjs`, à chaque PR) : 20 mondes de 10 saisons ; il vérifie le nombre de clubs,
  les niveaux et les budgets qui ne dérivent pas, les grands clubs qui restent en haut, les promus qui redescendent
  (ni jamais, ni toujours), l'argent qui explique le classement sans tout décider.

## Clarté et visages (6 décembre, soir)

- **Signature** : une offre envoyée met son montant de côté ; on peut signer plusieurs joueurs tant que le budget suit.
  Quand c'est trop cher, la fiche le dit et propose l'offre qui passerait. Les prix s'affichent en vert, ambre ou rouge d'emblée.
- **Historique des transferts** de la saison (onglet Saison), **visages** plus grands et partout, **bandeau** aux couleurs du club,
  **icône** de l'app (`icone/`).

- **Téléphone (APK)** : l'en-tête (écusson, nom du club, budget) ne passe plus sous l'heure et les icônes du téléphone.
- **Deux budgets bien séparés** : le budget transferts (une somme pour la saison : achats, académie, chantier ; les ventes le rechargent)
  et le budget salaires (chaque année : joueurs, entraîneur, staff ; plafond 70 % des revenus). Pour chacun : engagé et restant.
  Le staff est maintenant un salaire annuel, il ne mange plus l'argent des transferts.
- **Le lien objectif ↔ budget** est écrit : budget de base du club, effet de la priorité du président, effet de l'ambition choisie.
  Chaque choix de classement montre le budget transferts qui va avec.
- **Avant de valider** : une prolongation, une revalorisation, un contrat pro, un préparateur physique montrent le budget salaires avant → après.
- **Écrans « À trancher »** : le joueur concerné est affiché (titulaire ou non, matchs joués, salaire, contrat), avec sa fiche et
  les autres joueurs à son poste. La fiche s'ouvre en lecture seule : on la ferme et on tranche.
- **« À faire »** en haut de l'onglet Club : les décisions en attente (rapports, offres, fins de contrat, salaires, demandes aux scouts), 4 au plus.
- **Noms cliquables** dans les écrans à trancher, leurs réponses, le bilan et la fenêtre de demande aux scouts.
- **Visages** : une banque de portraits réalistes de personnes fictives (dossier `portraits/`), attribués selon la nationalité et l'âge, dans les deux rôles.
- **Noms** : listes de prénoms et de noms bien plus longues par nationalité, inventées (les combinaisons trop proches de vrais joueurs ont été retirées).

## Objectifs du président et sauvegarde (5 décembre)

- Plus d'objectif personnel du DS. Le président fixe deux objectifs tirés de sa priorité, et tous dépendent des décisions du DS, jamais de la composition d'équipe :
  - Les résultats : recruter un titulaire au poste le plus faible, et un joueur de 4 étoiles ou plus.
  - Assainir les comptes : vendre pour un montant minimum, et finir sous un plafond de salaires.
  - Construire : que des recrues de 24 ans ou moins, et deux jeunes du centre qui signent pro.
- Les jeunes du centre ont un contrat aspirant. Leur fiche propose un premier contrat pro, qui coûte du salaire.
- Le verdict du bilan suit les mots du climat : « Satisfait » veut dire prolongé.
- La partie du DS est sauvegardée à chaque retour au tableau de bord et au bilan. Dans l'artifact, elle va dans la base privée de chaque personne, avec une copie dans le navigateur. L'accueil propose « Reprendre », et l'onglet Club a un lien « Recommencer » qui efface la partie après confirmation.
- Le rôle scout est sauvegardé de la même façon, à chaque retour au bureau, à Aujourd'hui, aux demandes ou au réseau. Un match en cours de visionnage n'est pas gardé : on reprend au début de la journée. Dans les deux rôles, le bouton ↺ en haut à droite recommence la partie, après confirmation.

## Interface du DS reliée (5 décembre)

- **Une fiche par joueur, accessible partout** : chaque nom (effectif, onze, rapports, liste data, nouvelles, résumés,
  décisifs, offres) ouvre la fiche. Elle montre ce que le DS sait vraiment (avis du staff pour l'effectif, rapports
  des scouts pour une cible, stats data sinon) et un bloc « À ce poste chez toi » pour comparer avant d'acheter ou de
  vendre. Une fiche ouverte depuis une autre se referme avec « Retour ».
- **Fiche de l'entraîneur** (son nom est un lien partout) : réputation, vraie qualité qui se précise avec les matchs,
  lecture des résultats par rapport à la force de l'effectif, progression des jeunes, relation, son onze.
- **Noms des scouts cliquables** ; leur fiche liste leurs derniers rapports.
- **Recrutement** : chaque demande regroupe ses rapports (à traiter en haut, traités repliés) ; demandes fermées repliées.
- **Club** : objectifs, budgets, climat, nouvelles ; un lien vers les rapports à traiter ; chaque offre pour un de tes
  joueurs dit sa place à son poste et qui le remplacerait.
- **Effectif** : l'entraîneur et le staff en tête, le onze du coach sur le terrain avec les étoiles de chaque titulaire,
  la même ligne joueur partout.

## Ce que le DS apprend d'une recrue (5 décembre)

- **Le niveau** : à l'arrivée, seulement l'avis des scouts ; après une semaine, un premier avis du coach (à une étoile
  près) ; après un mois, le niveau net. Les scouts sont jugés à ce moment-là.
- **L'intégration** ne se fige jamais : isolé, en adaptation, trouve sa place, s'est imposé. Elle bouge chaque semaine
  ou chaque mois selon le temps de jeu, le profil voulu par le coach, l'ambiance du vestiaire, le caractère, le pays,
  et les ententes ou accrochages avec les coéquipiers. Un joueur mal intégré joue sous son niveau.
- **Les jeunes** progressent en jouant ; la fiche dit s'ils progressent vite, progressent ou stagnent, et leur
  potentiel (étoiles pâles) se précise avec le temps passé au club.

## Deux rôles, un même club (5 décembre)

Le recrutement suit le même circuit dans les deux rôles, vu d'en haut (DS) ou d'en bas (scout) :

1. **Le DS écrit des demandes**, plusieurs en parallèle (5 au plus) : poste, type (les mêmes que côté scout : un
   titulaire tout de suite, pour la rotation pas cher, un jeune de 20 ans au plus, sans précision), prix maximum,
   priorité.
2. **La cellule data** sort trois noms par demande, tirés des stats (profil annoncé plus fiable avec un analyste data).
   Le DS peut en redemander trois par semaine.
3. **Les scouts travaillent sur toutes les demandes ouvertes**, chacun dans sa zone : un rapport par semaine au mercato,
   par mois en saison, sur un nom de la liste ou sur un joueur de leur réseau (hors liste, selon leur flair). Le DS peut
   envoyer un scout voir un nom précis.
4. **Le rapport** a la même échelle des deux côtés (étoiles, « Signer absolument » à « Ne pas signer »).

Côté scout, les demandes viennent du directeur sportif, les trois noms de la cellule data, et le « nom imposé » est un
nom que le DS veut faire voir.

Page Club du DS : les jauges chiffrées sont remplacées par **le climat** (ta place, puis le président, le vestiaire, les
supporters, l'entraîneur et le projet, chacun en un mot, avec une flèche quand ça bouge).

## Retours du 5 décembre sur la v17

- L'objectif imposé « garder le même entraîneur » est retiré.
- **Finances en euros** : deux budgets, comme dans un jeu de gestion. Budget transferts (ce qui reste sur l'enveloppe du
  président) et budget salaires (salaires et transferts étalés, sur un budget égal à 70 % des revenus, avec ce qu'il
  reste par an). Plus aucun pourcentage à l'écran.
- **Fiche joueur** : les étoiles des familles sont recalées sur la note du joueur (leur moyenne vaut sa note) ; ses
  points forts dépassent, ses points faibles sont en dessous.
- **Effectif en une seule liste**, triée par poste : pastille de poste en couleur, postes secondaires dessous, étoile
  verte pour les titulaires, et le onze du coach sur un terrain, replié en haut.
- **Le plan de l'entraîneur sur un terrain** : 11 pastilles à leur place, chacune avec le profil voulu.

## Prototype v17 : des objectifs négociés, avec un état des lieux (décembre 2026)

- **L'état des lieux**, entre la réunion avec le président et les objectifs : l'effectif par ligne en étoiles
  (titulaires et remplaçants, point faible), l'âge moyen et les fins de contrat ; le pronostic du staff (les 12 équipes
  classées par force estimée, et une fourchette pour le club) ; les finances (revenus, salaires, ratio sur le plafond
  de 70 %, marge sous le plafond, valeur de l'effectif).
- **Le président fixe la priorité du club** (les résultats, assainir les comptes ou construire), selon son caractère, le
  modèle du club et l'état des comptes. Elle compte double au bilan et fixe l'enveloppe et la marge sur le classement.
  Le classement est **une fourchette**, que tu peux discuter (plus d'ambition contre plus d'argent, ou l'inverse) ;
  finir au-dessus rapporte un bonus. En recrutement, deux objectifs sont imposés et **tu en proposes un**.

## Prototype v16 : le DS plus fin (décembre 2026)

Trois changements dans le rôle de directeur sportif, demandés après le test de la v15 :

- **Plus de questionnaire sur la tactique.** L'écran de charte disparaît : le club garde son identité, et c'est
  **l'entraîneur qui porte le jeu**. Chaque candidat arrive avec un système (4-3-3, 4-2-3-1, 4-4-2, 3-5-2), des principes
  (pressing haut, possession, bloc et contres, jeu direct) et **un profil voulu à chaque poste** (stoppeur ou relanceur,
  latéral offensif ou piston, récupérateur ou meneur reculé, neuf de surface ou neuf qui décroche…). L'écran dit combien
  de ces profils sont déjà dans l'effectif. Changer d'entraîneur change les profils à recruter.
- **Des objectifs fixés avec le président.** Il propose une place ; tu peux viser plus haut (plus d'enveloppe) ou plus bas
  (moins d'enveloppe, et il tique). Il ajoute deux ou trois objectifs de recrutement selon le club et son caractère
  (un titulaire au poste le plus faible, vendre pour tant, faire jouer des jeunes, coûts sous un seuil, un grand nom…).
  Point de mi-saison en janvier (tenir le cap, demander un effort pour l'hiver, revoir l'objectif) ; le bilan coche
  chaque objectif et le président juge dessus.
- **Des fiches joueurs plus riches**, sans tomber dans le manager : profil de joueur, 4 familles en étoiles, qualités et
  défauts marquants, caractère, place dans le plan de l'entraîneur, moral, stats de la saison, contrat, salaire, valeur.
  Les rapports des scouts donnent aussi le profil et les qualités vues.
- Dans l'onglet Recrutement, **la liste de l'entraîneur** : chaque profil voulu, couvert, sans doublure ou manquant ;
  toucher une ligne lance la recherche sur ce poste.

## Prototype v15 : deux rôles (décembre 2026)

`index.html` s'ouvre sur un choix : **Scout** (le jeu v14 ci-dessous) ou **Directeur sportif** (nouveau). Concept du rôle
de DS : document « Foot Scout · Rôle 2 : directeur sportif (concept) » (claude.ai).

### Les étoiles, partout

Plus aucune note sur 100 à l'écran, dans les deux rôles : les notes existent toujours, cachées. Tout s'affiche en
**étoiles** (de 0 à 5, par demi-étoile). Trois étoiles = le niveau d'un titulaire du club ; une étoile = 5 points.
Étoiles **pleines** : sûr ; **pâles** : possible ; grises : non. Une fourchette « 61–72 » devient des étoiles pleines
jusqu'au bas de la fourchette et pâles jusqu'au haut. Au rapport du scout, l'estimation avance par demi-étoile et la marge
devient ±1, ±2 ou ±3 étoiles (mêmes barèmes qu'avant : ±5, ±10, ±15). Le hors-match (sérieux, ambition…) suit une
échelle absolue (100 = 5 étoiles).

### Le directeur sportif : une saison

Le DS ne va jamais lui-même sur le terrain : il décide. Il ne voit jamais les vrais niveaux.

1. **Prise de fonction** : choix du club (les cinq du scout), réunion avec le président (son caractère est caché :
   patient, impulsif, comptable ou amateur de grands noms, révélé au bilan), objectif de classement, enveloppe.
2. **La charte du club** : un jeu (pressing haut, possession, bloc bas et contres, jeu direct ; chacun demande des
   qualités par ligne) et un modèle (formation, achat-revente, gagner tout de suite).
3. **L'entraîneur** parmi trois : idée de jeu, réputation (sa vraie qualité est cachée), caractère, préférence jeunes ou
   confirmés, salaire. Puis **le staff** (préparateur physique, médical, analyste vidéo et data, directeur de l'académie),
   le niveau de **l'académie** et un **chantier** (centre d'entraînement, livré en décembre). Ce qui reste va aux transferts.
4. **Le bureau**, quatre onglets : **Club** (six jauges : président, vestiaire, supporters, finances = coûts de l'effectif
   sur revenus avec plafond de 70 % comme l'UEFA, projet, relation avec l'entraîneur ; offres reçues ; nouvelles),
   **Effectif** (le onze choisi par l'entraîneur, pas par toi ; étoiles du staff ; pastille d'adéquation au jeu),
   **Recrutement** (scouts, recherches, rapports, verdicts), **Saison** (classement à 12, résultats, « Pourquoi »).
5. **Les scouts** : trois, avec des notes cachées comme un joueur (précision, biais : surévalue les jeunes, séduit par le
   physique, trop optimiste, trop prudent, préfère ses compatriotes ; zone forte ; flair). On voit leur CV et une
   fourchette d'étoiles de précision. Chaque recherche (poste, profil) donne un rapport par semaine de mercato, un par mois
   en saison : estimation en étoiles, recommandation, phrase sur l'adéquation au jeu, et des **extraits vidéo** choisis par
   le scout (six séquences sur le terrain 2D ; un scout au biais positif garde surtout les réussites). On peut demander
   un **deuxième avis** à un autre scout.
6. **Les transferts** (pendant les mercatos) : offre basse, au prix ou au-dessus, 3 ou 5 ans, promesse de place de
   titulaire, salaire +20 % ; coûts de l'effectif après signature affichés. Offres reçues pour tes joueurs : refuser,
   demander plus, vendre (option « garder 20 % à la revente »). Mettre en vente, prêter un jeune.
7. **Les verdicts du staff** : deux mois après l'arrivée d'une recrue, le staff connaît son vrai niveau ; chaque scout
   qui l'avait évaluée est jugé (juste, un peu ou nettement surestimé/sous-estimé). Un écart dans le sens de son biais fait
   apparaître « biais ? », un deuxième le confirme ✓ (un faux soupçon reste possible). Sa précision se resserre.
8. **Le temps** : mercato d'été semaine par semaine (8 semaines, championnat dès la 6e), puis un point par mois, mercato
   d'hiver (4 semaines), février à avril, bilan en mai. 22 journées. Chaque mois : résultats, « Pourquoi » (niveau du
   onze, adéquation au jeu, cohésion, moral, condition), et une ou deux décisions : crise de résultats (soutenir,
   recadrer, renvoyer l'entraîneur), promesse non tenue, blessure longue, jeune qui brille en réserve, prolongation d'un
   cadre, entraîneur qui se plaint dans la presse, supporters en colère, revalorisation, série de blessures, conflit
   entre l'entraîneur et une star ; stage de présaison en juillet ; vedette imposée par un président amateur de noms.
9. **Le bilan** : verdict du président (prolongation, sous surveillance, renvoi), son caractère révélé, la vraie qualité
   de l'entraîneur, **l'héritage** (valeur et âge de l'effectif, jeunes de l'académie, installations, finances,
   pourcentages à la revente), les vraies notes des scouts face à ce que tu avais deviné, tes recrues et ceux que tu as
   écartés, avec leur vrai niveau.

Simplifications du prototype : une saison, championnat à 12 équipes, gardiens sans qualités propres, pas de médias,
pas de négociation détaillée (celle du scout sera reprise).

## Prototype jouable : deux saisons (v14)

### Retours de test v14 (décembre 2026)

- **Que veux-tu faire ?** : la fiche du joueur (niveau estimé, transfert, prochain match) est une carte ambrée « Fiche du joueur »,
  séparée des actions par le titre « Tes actions ».
- **Résumé de l'agent** : plus d'écran de transition, « Regarder le résumé » lance directement les séquences. Le biais tient
  en une ligne en haut (« Montage de son agent · biais possible »). En-tête et phrase d'aide raccourcis.
- **Dessins** : chaque type d'action a son tracé, du bon côté du terrain (on attaque vers la droite) : adversaires en rouge,
  partenaires en blanc, course du joueur en vert clair, ballon en pointillés ; le joueur suit sa course.
- **Parler à l'agent** : l'agent est un 4e interlocuteur dans « Mener un entretien » (fiabilité 0,4). On peut sonder ce
  qu'il attend du transfert, les autres clubs sur le coup, son prix, sa commission, ce qu'il cache, ce qu'il vante et ce que
  veut vraiment le joueur. Chaque agent a sa nature pour toute la partie (gourmand ou non, franc ou non) : un agent peu
  franc enfume (il gonfle les qualités qu'il vante, ce qui fausse l'estimation, et nie les défauts). Ce qu'on apprend
  sert à la négociation, qui reste une étape à part : argument « prime pour vous » (juste seulement s'il est gourmand),
  rappel du prix qu'il a annoncé, confidences, et crédibilité de départ (+0,25 si l'entretien s'est bien passé). Parler
  à l'agent ne suffit pas pour signer : il faut avoir parlé au joueur, à sa famille ou à son entraîneur.
- **Vitesse** : la vitesse normale vaut 2,2 fois l'ancienne (un peu moins que l'ancien « Accélérer », 2,5) ;
  « Accélérer » passe à 3.

### Nouveautés v14 (décembre 2026)

- **Rythme** : on ne joue jour par jour que les mercatos (été : S1 à S9, cinq demandes ; hiver : S27 à S30,
  trois demandes). Septembre à décembre, puis février à mai passent **en accéléré** avec un résumé (classement
  du club, nouvelles des recrues, joueurs partis ailleurs). Une demande pas rendue à la fermeture : −5.
- **Deux saisons** : au début de la saison 2, l'écran **« Que sont-ils devenus ? »** montre, un an après, les
  recrues, les joueurs recommandés mais pas signés, ceux qu'on a déconseillés, ceux vus puis laissés qui ont
  percé, et les signalements (niveau, club, cote). Les recrues changent l'effectif (et donc les repères des
  rapports). En fin de saison 2 : « Deux ans après » sur la saison 1, puis fin du prototype.
- **L'agent** : quand le club suit le rapport, l'agent annonce un prix (au-dessus de la cote) et le club fixe
  un plafond. Trois échanges : on joue des arguments tirés de son dossier (trait confirmé ou soupçonné,
  attribut faible observé, pied faible, moral, confidence, « personne d'autre n'a fait d'offre », exigence,
  chiffres publics). Un argument juste fait baisser le prix, un faux le fait remonter et coûte de la
  crédibilité auprès de cet agent, pour toute la partie. Parler de ses gestes rares fait monter le prix.
- **Entretiens** : chaque joueur a une situation (jeune timide venu avec son père, star avec son agent,
  blessé qui minimise, exilé loin de chez lui, ancien capitaine, ou rien de spécial) qui change la scène,
  ajoute ses propres questions et un imprévu une fois sur trois. Deux questions sont tirées du dossier :
  une action notée en match (« à la 63e, j'ai noté… ») et un trait soupçonné. Elles en apprennent plus et
  font gagner la confiance ; certaines réponses démentent, à tort ou à raison.
- **Vidéos et matchs** : pas de note à donner ; un toucher sur une action la marque comme **moment
  marquant**. Les moments marqués partent dans le rapport et reviennent à la vérité.
- **La pépite** : environ un joueur sur quarante, toujours 21 ans au plus, avec des stats et une cote
  moyennes, cachée par un masque (mal placé, moral cassé, corps en retard, équipe faible). Elle se trahit
  surtout par un **geste rare** en match ou en séquences (un joueur ordinaire en a parfois un aussi), et par
  des indices en entretien (« qu'est-ce que les autres ne voient pas chez lui ? »). Révélée à la vérité, avec
  bonus si elle a signé ou si on avait marqué son geste.
- **Le scout rival** : sur une demande sur trois environ, un rival vise le meilleur des noms proposés. On le
  découvre en tribune ou par l'agent ; s'il signe avant ton rapport, le joueur est perdu. **Classement** des
  scouts de la division au bilan.

Une seule page web statique, `index.html`, sans serveur ni compte, jouable sur téléphone. Pour la lancer :
ouvrir `index.html` dans un navigateur. Le prototype v12 (deux semaines autour de Kofi) reste dans l'historique git.

1. **Choix du club** parmi cinq : FC Rouen 1899 (Ligue 3), Grenoble Foot 38 (Ligue 2), FC Famalicão (Liga Portugal),
   LOSC Lille (haut de Ligue 1), Liverpool FC. Le club fixe le budget de déplacements (3 000 à 60 000 €), le transfert
   maximum (0,4 à 150 M€), le prestige face aux rivaux, les championnats où l'on cherche et l'effectif poste par poste
   (titulaire et remplaçant, vers 58 à Rouen et 86 à Liverpool ; deux postes « à pourvoir » plus faibles).
2. **La saison** : 46 semaines, de S1 (mercato d'été) au bilan en S44. Quinze demandes du club : 5 pendant le mercato
   d'été (1 à 2 semaines pour répondre), 3 longues en saison (7 à 10 semaines), 4 au mercato d'hiver, 3 au printemps.
   Types : normal, jeune (20 ans au plus), titulaire tout de suite (relève le cran attendu), rotation (l'abaisse).
   Trois noms par demande, le scout choisit son dossier principal ; une fois sur trois, le président impose le nom.
3. **Un choix par jour**, sur tous les dossiers ouverts : aller au stade (80 € région, 220 € même pays, 450 € étranger),
   résumé vidéo de l'agent, trois entretiens (joueur, famille, entraîneur), recherche dans la base, pistes en vrai ou
   en séquences vidéo (sans fourchette : c'est le joueur qui donne son avis), rapport, repos. Les matchs de tous les
   joueurs suivis tombent dans le même calendrier : un samedi, il faut choisir. Trêves en S11, S15, S20, S38.
4. **Le calendrier de la semaine** (lundi à dimanche) reste en haut de tous les écrans : jours faits, jour en cours,
   matchs et rapports à venir.
5. **Le rapport** : la question dépend de l'âge (sommet avant 22 ans, niveau dans deux saisons de 22 à 25 ans, niveau
   moyen sur trois saisons ensuite, déclin compris), une marge ±5 / ±10 / ±15, une recommandation en quatre niveaux
   jugée face au titulaire et au remplaçant du poste (repères figés au rapport), jusqu'à deux pistes proposées.
   Rapport en retard : −3 de confiance ; demande sans rapport en fin de saison : −5.
6. **La signature** : le club suit selon sa confiance (110 % / 90 % / 80 % / rien), refuse si c'est au-dessus de son
   transfert maximum ; le joueur choisit entre le club et un rival (argent, exigences, famille, prestige, secrets).
7. **Des nouvelles d'une recrue** : une semaine, six semaines et trois mois et demi après la signature, l'avis de
   l'entraîneur et le temps de jeu (de simples signes, sans points).
8. **Six mois après chaque rapport** (en cours de saison pour les rapports d'été), puis **en fin de saison, en accéléré**,
   la vérité de chaque dossier et le **bilan** : confiance du club, réputation, offres, poste proposé.

Chaque saison va de juillet à mi-mai ; seuls les deux mercatos se jouent jour par jour (voir v14). On ne peut signer un joueur que si on l'a vu jouer (en match ou en vidéo) et si on a parlé
à quelqu'un (lui, sa famille ou son entraîneur). En haut : trois onglets (Semaine, Dossiers, Fiche), les cartouches
de la semaine sont repliées au départ, le terrain est réduit pendant les matchs.

Chaque dossier porte le poste recherché. On peut chercher d'autres joueurs dans la base une fois par semaine, et
faire d'une piste le joueur principal du dossier (ce qu'on sait du premier est gardé). Toucher un nom, n'importe où,
ouvre sa fiche rapide. Une séquence se lit en un peu plus d'une seconde à la vitesse normale.

### Interface V4

L'interface suit les maquettes V4 (mobile d'abord, référence 390 × 664) : style Football Manager moderne en vert
nuit et vert lumineux, annotations manuscrites discrètes (demandes du DS, remarques du scout). En-tête compact avec
blason, semaine, date et budget de déplacements restant ; onglets Semaine / Dossiers / Fiche et calendrier de la
semaine sur ces trois écrans seulement, masqués pendant les matchs, entretiens et rapports. Les matchs, résumés
vidéo et séquences de pistes se jouent sur un terrain tactique 2D animé (seul le joueur suivi y figure, avec son trajet et
ses annotations), sans vidéo réaliste ; « Tout » et « Pause » restent en bas d'écran. Pendant un
entretien, la jauge de confiance reste visible en haut. Les règles et le déroulement du jeu n'ont pas changé.
La saison démarre le lundi 6 juillet (dates affichées uniquement).

Entretiens variés : trois lieux par personne, une scène qui change l'humeur, prénoms, villes, sélection et langue
tirés de la nationalité, secrets différents. Les joueurs viennent de 12 pays et 10 championnats (clubs réels, joueurs
inventés), à 8 postes de champ.

### Interface V6 Premium (décembre 2026)

Charte V6 Premium (pétrole/anthracite, jade, ambre), textes plus gros et plus courts, pensée pour 390 × 664 et 390 × 844.
Barre basse à quatre onglets : **Bureau** (accueil) · **Aujourd'hui** · **Demandes** · **Réseau**. Elle disparaît pendant
un match, un entretien, un rapport et les épilogues. « Retour » en haut à gauche, sans flèche.

| Fonction | État |
|---|---|
| Choisir 1 à 3 candidats parmi les 3 noms du club, avec un principal (★) | fonctionnel |
| Chaque candidat actif a sa propre fiche, ses matchs, son résumé vidéo, ses 3 entretiens | fonctionnel |
| Comparaison des candidats sur une même échelle (brouillard, repères titulaire et remplaçant) ; 1 seul actif : fiche directe | fonctionnel |
| Changer de principal, écarter, réactiver, ajouter une piste (3 actifs au plus) : gratuit, sans perdre de journée | fonctionnel |
| Élargir la recherche : 1 journée, une fois par semaine et par demande | fonctionnel (règle existante) |
| Rapport sur la demande et sur le principal ; plan B parmi les joueurs déjà vus jouer | fonctionnel |
| Signaler au club un joueur repéré en match (un par semaine) | fonctionnel (règle existante) |
| Terrain 2D compact : seul le joueur observé, son numéro et le ballon | fonctionnel |
| Bureau → Joueurs suivis : recherche, filtres poste / âge / statut, tri, fiche d'archive | fonctionnel pour la saison en cours |
| Réseau : contacts rencontrés en entretien, indices non confirmés et confidences, avec leur fiabilité | fonctionnel (données réelles des entretiens) |
| Réseau : contacts qui appellent d'eux-mêmes, rumeurs du mercato | à concevoir (signalé à l'écran) |
| Bureau → Carrière : saison en cours et saisons jouées dans la session | fonctionnel ; progression du scout à concevoir |
| Bureau → Offres d'emploi, changement de club | démonstration (signalé à l'écran) |
| Historique d'un joueur sur plusieurs saisons | revue « Que sont-ils devenus ? » en début de saison 2, puis « Deux ans après » |
| Sauvegarde d'une partie (sessions de 10 à 15 minutes) | à concevoir : la partie se perd si on ferme la page |

### Plan B et signalements

- **Plan B** : dans le rapport, on choisit au plus un nom de sa liste, déjà vu jouer. Si le joueur recommandé ne signe
  pas, le club tente le plan B (offre à 90 % de sa cote, refus possible). Un plan B signé compte dans le bilan
  (+6 s'il dépasse le titulaire de 3, +2 s'il passe le remplaçant, −5 sinon).
- **Signaler au club** : à la fin d'un match, un joueur repéré hors de la demande peut être signalé (un par semaine).
  Il rejoint la liste pour qu'on aille le revoir. En fin de saison : trouvaille +6 s'il a été revu (+3 sinon) et
  +3 de réputation, bon joueur +2 (+1), pas au niveau −2.
- Textes raccourcis, en-tête, onglets et calendrier plus compacts, détail de la signature replié.

### Test rapide

Ajouter `#rapide` à l'adresse pour des matchs 8 fois plus rapides. Le lien « Outils de test » en bas du Bureau et d'Aujourd'hui permet de
passer un jour, d'aller au lundi suivant ou à la prochaine échéance, de rendre les dossiers ouverts en rapport
automatique, ou de sauter à la fin de saison. Il ne montre jamais la vérité d'un joueur. Pendant un match, « Tout »
affiche toutes les actions d'un coup.

### Simplifications du prototype

- Pas de gardien ; portraits remplacés par des initiales (pas d'image Kling par joueur).
- Expérience du scout fixée à 2 (bruit 9) ; pas encore de progression.
- La vérité est calculée directement (pas de saisons simulées) ; le rival est tiré parmi trois ou quatre clubs.
- Un trait se montre 1 fois sur 2 quand la situation se présente (1 fois sur 3 dans la fiche).

## Les séquences et les remontées des scouts dans le rôle DS (6 décembre)

- Les séquences qu'un scout envoie au DS passent par le même moteur que le rôle de scout : même terrain, mêmes tracés, mêmes phrases (« laisse son latéral sur place dans la profondeur »), mêmes annotations (« vitesse ++ »). C'est le best-of de ce qu'il a vu : il choisit ce qu'il montre, et un scout qui croit en un joueur garde surtout ses réussites.
- Chaque rapport porte « Ce qu'il a vu » : des + et des − par qualité (« Très rapide », « Dribble limité »), avec un « ? » quand il ne l'a vu qu'une fois ou que ça variait, plus le trait du joueur (Magicien, Renard des surfaces, Fragile…), son pied faible, son ambition et son caractère, ou « ? » s'il ne sait pas.
- Chaque joueur a maintenant un style (un des profils de son poste, poussé) : les défenseurs centraux ne sont plus tous des stoppeurs. Le trait compte : un joueur fragile se blesse deux fois plus, un ambitieux progresse un peu plus vite et supporte mal le banc.
- La cellule data donne des stats par poste (duels gagnés, dribbles réussis, vitesse de pointe, passes clés…) pour choisir qui faire observer. Elles gonflent dans un championnat plus faible.

## Le lot du 6 décembre : le DS plus complet, le scout qui sonde l'agent

- **Séquences des scouts** : même vitesse et mêmes boutons que dans le rôle de scout (Accélérer / Ralentir, Tout). « Retour au rapport » apparaît à la fin.
- **Reprise** : l'écran du choix du rôle montre tes parties en cours, DS et scout, avec un bouton pour reprendre.
- **Recherches** : tes recherches en cours d'abord, puis les besoins de l'entraîneur, toujours dans l'ordre de son plan de jeu. Une ligne déjà en recherche le dit et ouvre la liste.
- **Rapports** : ordre fixe, par date de lancement de la demande. Sous chaque demande, la courte liste du chef du recrutement.
- **Demande** : tu choisis le style recherché (relanceur, défenseur aérien, rapide…). La cellule data le trouve trois fois sur quatre. Le gardien a ses buts encaissés dans les stats.
- **Rapport du scout** : un horizon (renfort immédiat, pari pour la revente, complément) et l'agent sondé. Celui-ci annonce un prix souhaité, parfois gonflé, et parle de clubs concurrents, parfois en bluffant. Le scout dit s'il le croit.
- **Ton offre** : c'est toi qui négocies, à partir du prix annoncé. Tu peux payer en trois fois et ajouter un bonus, payé si le joueur dispute 10 matchs.
- **Fins de contrat** (onglet Club) : chaque joueur à un an de la fin, avec l'avis de l'entraîneur (indispensable, remplaçable ou à vendre). Tu prolonges, avec un salaire plus élevé et un refus possible des meilleurs, tu vends ou tu laisses partir.
- **Événements** :
  - l'entraîneur demande de vendre un joueur ;
  - un joueur décroche : tu le convoques pour savoir pourquoi (mauvais poste, temps de jeu, envie de partir), puis tu décides ;
  - un discours au vestiaire (crise, sprint final, belle série) ;
  - un tournoi U17 deux fois par saison, où ton scout le plus fin repère trois gamins pour le centre.
- **Moral** : chaque joueur a son moral. Il baisse sur le banc ou à contre-emploi. Sous 35, il coûte au niveau de l'équipe.
- **Réseau** : les contacts de ta carrière de scout te suivent en DS, avec deux contacts de départ. Le réseau grandit avec les agents des joueurs signés et les clubs acheteurs. Il envoie des tuyaux sur tes demandes ouvertes, plus ou moins fiables.
- **Rôle de scout** : tu ne négocies plus le prix. Tu sondes l'agent, et le directeur sportif négocie avec ce que tu lui as remonté.

Les prochaines étapes techniques (APK, Cloudflare) sont dans [docs/prochaines-etapes.md](docs/prochaines-etapes.md).
