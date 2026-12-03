# Foot Scout : document de conception

Version 1 · 26 novembre 2026 · Jérome

Ce document décrit le jeu complet, tel qu'on veut le construire. Il part du prototype jouable (version 12,
fusionné dans `main`), de la fiche « Règles chiffrées V1 », du document de concept « De scout à directeur
sportif » et de tous les retours de Jérome sur le prototype. Les chiffres sont des premiers réglages, à
ajuster en jouant. Quand le prototype simplifie une règle, c'est signalé.

---

## 1. Le jeu en une page

**Pitch.** Tu es scout de football. Tu ne joues jamais les matchs : tu regardes, tu écoutes, tu estimes.
La vraie valeur d'un joueur est cachée dans un brouillard qui ne se lève qu'à force d'observations. Tu rends
un rapport, le club décide, le joueur choisit son club, et des années plus tard la vérité tombe. Ta carrière
dépend de la justesse de ton jugement.

**Plateforme.** Mobile d'abord (navigateur de téléphone), jouable aussi sur ordinateur. Une partie se joue
par petites sessions de quelques minutes.

**Ton.** Sérieux : un vrai métier, de vrais enjeux, sans humour forcé.

**Ce qui le rend différent.** Le jeu juge ton jugement. Ailleurs, la note d'un joueur est donnée et l'on
optimise des chiffres. Ici, la note est à deviner, et le jeu garde la trace de chaque pari.

### Les cinq piliers

1. **Le brouillard.** On ne voit jamais une vraie valeur, seulement des indices et des fourchettes.
2. **Le temps est la monnaie.** La partie avance jour par jour, un choix par jour. On ne peut pas tout faire.
3. **C'est toi qui estimes.** Le jeu ne donne pas la réponse : ni le potentiel, ni l'avis sur une piste vue
   en vidéo. Il montre des indices, tu conclus.
4. **Un jugement honnête, sans triche.** Le barème récompense une estimation juste et cohérente. Il tolère
   une petite sous-estimation, mais aucune stratégie « prudente » ne rapporte à coup sûr.
5. **Le long terme compte plus que le court terme.** Le verdict final (quatre ans pour un jeune) pèse plus lourd que les
   premiers signes à six mois.

---

## 2. Les boucles de jeu

| Échelle | Ce que fait le joueur | Ce qui le récompense |
|---|---|---|
| La minute | Lire les notes d'un match qui s'écrivent au stylet | Une action qui confirme ou dément une intuition |
| Le jour | Choisir une activité dans le calendrier | Une fourchette qui se resserre, un secret confié |
| Le dossier (2 à 10 semaines) | Suivre un joueur, rendre un rapport | La décision du club, la signature |
| Six mois | Lire les premiers signes | Un petit retour de confiance |
| Quatre ans | Découvrir ce que le joueur est devenu | Le vrai verdict, la réputation |
| La carrière | Changer de club, monter en grade | Chef scout, puis directeur sportif |

Le joueur doit toujours avoir un pari en cours dont la réponse arrive bientôt. Le jeu empile donc des attentes
de durées différentes.

---

## 3. Le temps : la partie se joue jour par jour

### Le calendrier, toujours affiché

En haut de **tous** les écrans (match, entretien, fiche, rapport…), la semaine en cours s'affiche en sept
petits carrés, du lundi au dimanche :

- un jour passé est plein, avec le pictogramme de ce qu'on y a fait (vidéo, entretien, base, piste, match) ;
- le jour en cours est entouré de rouge ;
- un jour pris par un autre dossier est hachuré ;
- un jour à venir montre les matchs prévus (le joueur suivi, les pistes de la liste).

L'agenda détaillé (onglet de la tablette) montre aussi les semaines suivantes, pour s'organiser.

### Un choix par jour

Chaque jour libre, le joueur choisit **une** activité. Les activités et leur coût :

| Activité | Durée | Coût | Ce qu'elle donne |
|---|---|---|---|
| Aller voir un match (sa région) | 1 jour | 80 € | Indices nets sur les attributs sollicités |
| Aller voir un match (même pays) | 1 jour | 220 € | Idem |
| Aller voir un match (Europe) | 1,5 jour | 450 € | Idem |
| Aller voir un match (autre continent) | 3,5 jours | 2 200 € | Idem |
| Regarder des séquences vidéo | 1 jour | 0 € | Indices moins sûrs, montage flatteur |
| Entretien (même ville) | 1 jour, ou +0,5 jour pendant un voyage | 0 € | Hors match, traits, confiance, secrets |
| Recherche de pistes dans la base | 1 jour | 0 € | 1 à 3 nouveaux noms |
| Rédiger un rapport | 0,5 jour | 0 € | Clôt un dossier |
| Avancer un autre dossier | 1 jour | variable | Voir « plusieurs dossiers en parallèle » |
| Repos | 1 jour | 0 € | Rien (utile quand rien ne joue) |

Il y a des jours sans activité : un joueur joue environ un match par semaine, souvent le week-end.
Un dossier sur deux semaines compte donc en général deux matchs du joueur principal, pas plus.

### La saison

Une saison compte 46 semaines, de S1 (début juillet) à S46 (mi-mai).

| Période | Semaines | Ce qui change |
|---|---|---|
| Mercato d'été | S1 à S9 | 3 à 5 demandes du club, 1 à 2 semaines pour rendre un avis, prix qui montent |
| Saison | S10 à S26 | 1 à 2 demandes, 6 à 10 semaines pour y répondre : pistes longues |
| Mercato d'hiver | S27 à S31 | 3 à 5 demandes, délais courts, rivaux plus présents |
| Saison | S32 à S43 | Pistes longues, préparation de l'été |
| Fin de saison | S44 à S46 | Bilan, jauges, offres d'autres clubs |

Trêves internationales vers S11, S15, S20 et S38 : peu de matchs de club, mais des sélections de jeunes.
Un rapport rendu après la date limite coûte −3 de confiance du club.

---

## 4. Les pistes

Une piste est un joueur qu'on **met de côté pour aller le voir plus tard, en vrai ou en vidéo**. Ce n'est
jamais une fouille instantanée : tant qu'on ne l'a pas vu jouer, une piste n'est qu'un nom.

### D'où viennent les pistes

- **La liste de départ.** Une partie (ou un nouveau dossier) commence sur une liste de noms posés sur le
  bureau. Le joueur choisit son dossier principal et met de côté ceux qu'il voudrait aller voir.
- **La demande du club.** Le club envoie une commande (« un latéral gauche de moins de 21 ans ») et parfois
  impose un nom (« le président a entendu parler de lui »). Le scout ne veut pas forcément le creuser, mais
  ignorer une demande imposée coûte de la confiance.
- **La recherche dans la base.** Une journée de bureau sort 1 à 3 jeunes selon des critères. On ne connaît
  que leur âge, leur poste, leur club et une ligne de stats.
- **Les joueurs repérés en match.** À la fin d'un match, le jeu propose le joueur adverse ou coéquipier qui
  a été remarqué. C'est le joueur qui choisit : l'ajouter à la liste « à aller voir », ou le laisser.
  La liste ne se remplit jamais toute seule.
- **Les tuyaux.** Un joueur suivi avec un lien fort, un informateur, un rival au café peuvent souffler un nom
  (un rival peut mentir pour éloigner le scout).

### Aller voir une piste

- **En vrai**, le jour où il joue : coût du déplacement, indices nets.
- **En séquences vidéo** envoyées par son club ou son agent, n'importe quel jour libre : gratuit, mais le
  montage est flatteur (ratés coupés, indices gonflés).

Dans les deux cas, les actions se dessinent au stylet comme pour le joueur principal, et **le jeu ne donne
aucune fourchette** : c'est le joueur qui donne son avis d'après ses notes, sur quatre niveaux :

1. « Il a quelque chose de rare »
2. « Bon joueur, à suivre »
3. « Correct, sans plus »
4. « Pas pour nous »

Cet avis apparaît dans la liste et dans le rapport. Une piste vue plusieurs fois peut devenir un dossier
principal, avec sa propre fiche et ses fourchettes.

### Proposer des pistes au club

Dans un rapport, le scout peut proposer jusqu'à deux joueurs de sa liste. Elles sont jugées à six mois
(premier signe) puis à la vérité finale (potentiel réel) : +4 pour une vraie trouvaille, +1 pour un bon joueur,
−3 pour un joueur pas au niveau. Proposer un joueur qu'on n'a jamais vu jouer est possible, mais c'est un
pari à l'aveugle.

---

## 5. Le joueur observé

### Attributs en match : 12 attributs, 4 familles

| Famille | Attributs |
|---|---|
| Physique | Vitesse, Endurance, Puissance |
| Technique | Dribble, Passe, Vision |
| Attaque | Finition, Jeu de tête, Appels |
| Défense | Marquage, Tacle, Sang-froid |

Tous notés de 1 à 100. Un gardien a ses quatre attributs propres (Réflexes, Placement, Sorties, Jeu au pied).

**Affichage.** Par défaut, la fiche n'affiche que les 4 familles, chacune avec sa **fourchette** en grand
(par exemple « 39–78 »), le nombre d'attributs non vus et le libellé de certitude. Le détail des trois
attributs s'ouvre au toucher. Pas de note ponctuelle du type « ≈ 63 ».

**Un attribut non vu compte pour 20 à 90** dans la fourchette de sa famille : il peut être très bas, donc la
famille ne peut pas paraître haute tant qu'on n'a pas tout vu.

### Postes, pied et niveau

- Douze postes (G, DD, DC, DG, MDC, MC, MOC, MD, MG, AD, AG, BU). Un poste principal et 0 à 2 postes
  secondaires (−5 s'il y est à l'aise, −15 s'il dépanne). On ne découvre un poste secondaire qu'en le voyant
  y jouer ou par une source.
- Le niveau est une moyenne pondérée selon le poste (attributs clés ×3, importants ×2, autres ×0,5).
- Pied fort visible dès le premier match ; pied faible de 1 à 5, cerné en 3 matchs environ.
- Chance qu'un attribut soit sollicité dans un match : 90 % pour le cœur du poste, 50 % en moyenne, 15 % hors
  du poste.

### Traits

Un trait est un effet dans une situation précise (Magicien, Renard des surfaces, Se transcende, Fragile,
Fébrile, Irrégulier…). 11 positifs et 7 négatifs, dont certains propres aux gardiens (liste complète dans la
fiche de règles).

- Un trait **soupçonné** s'écrit avec un « ? » (« Magicien ? »), **sans couleur**.
- Il ne prend sa couleur, avec un ✓, qu'une fois **confirmé** : vu dans deux matchs différents, ou confirmé
  par deux sources indépendantes, ou par une source de fiabilité 0,9 (le kiné pour Fragile).
- Un très bon ou très mauvais jour peut donner un faux « possible ».

### Attributs hors match

Sérieux, Discipline, Humilité, Ambition, Adaptation, Entourage. Presque invisibles en match (1 signe sur 10),
on les découvre surtout en entretien. Ils évoluent avec l'âge et les événements, et les fourchettes hors match
s'élargissent de 5 points par saison sans nouvel entretien.

### Moral et forme

Moral en quatre états (En confiance +4, Tout va bien 0, Dans le doute −3, Déprimé −7) et forme du jour
(écart-type 5, 12 pour un Irrégulier). Un joueur déprimé paraît plus faible qu'il n'est. Quand le scout
apprend son moral (entretien, ou deux signes en match), le jeu corrige la fourchette.

### Potentiel

De 40 à 99, **jamais affiché**. L'écart possible avec le niveau actuel dépend de l'âge (±20 avant 18 ans,
±12 de 18 à 20 ans, ±6 de 21 à 23 ans, presque 0 après).

---

## 6. Le brouillard

**Indice** d'un attribut observé = vraie valeur + effet du moral + forme du jour + bruit du scout.

**Bruit du scout** : s = 12 − 1,5 × expérience (de 0 à 5), minimum 4.

**Fourchette** = moyenne des indices ± 1,3 × √(s² + 5²) / √n, n étant le nombre de matchs où l'attribut a été
vu. Demi-largeur plafonnée à 30. Réglée ainsi, la vraie valeur tombe dans la fourchette environ 8 fois sur 10 :
le scout peut se tromper, et c'est voulu.

| Libellé | Demi-largeur |
|---|---|
| Flou | plus de ±15 |
| Correct | ±9 à ±15 |
| Solide | ±8 ou moins |
| Sûr | ±5 ou moins |

Un débutant (expérience 0) a besoin de 5 matchs pour qu'un attribut devienne Solide, un vétéran de 2.
L'expérience est la vraie progression du scout.

**Le contexte trompe.** Un ailier face à une défense lente paraît plus rapide. Le jeu affiche le contexte
(« adversaire : dernier du championnat »), au joueur d'en tenir compte. Les indices tirés de vidéos montées
par un agent sont gonflés (+6 dans le prototype) et la plupart des ratés sont coupés.

---

## 7. Le match en tribune

C'est la vitrine du jeu. On ne voit jamais le match, seulement la tablette du scout qui se remplit.

- **Durée** : 30 secondes pour 90 minutes, deux mi-temps de 15 secondes, pause possible, arrêt à la mi-temps
  pour relire.
- **Le terrain** : vu de dessus, vide. Chaque action du joueur suivi s'y dessine au stylet (course, dribble,
  centre, repli, pressing, interception). Seule l'action en cours garde son étiquette.
- **La cage** : une seule cage, où chaque frappe s'ajoute (« arrêt », « à côté », « BUT ! »). Un ailier ou un
  buteur tire dans presque chaque match.
- **Les notes** : 8 à 12 notes par match, en notation de scout (« passe + », « dribble ++ », « tacle − »).
  Bonne action en bleu, ratée en rouge, moyenne en noir. La plus récente s'écrit mot après mot, assez
  lentement pour être lue, avec un contour qui la rend lisible sur la pelouse.
- **Les pictogrammes** : but, arrêt, frappe ratée, faute, carton, récupération, perte, blessure, joueur
  repéré. Pastilles soignées, dans une colonne à gauche de la minute. Les buts des autres joueurs en gris.
- **La liste** : à la mi-temps et en fin de match, les notes vont de la plus récente à la plus ancienne.
- **Les événements** : un changement de poste décidé par l'entraîneur peut arriver en vrai match, jamais dans
  une vidéo.
- **Fin de match** : proposition d'ajouter le joueur repéré à la liste.

Les notes viennent des vraies valeurs cachées, déformées par le brouillard. Le score et les autres joueurs
ne sont que du décor : il n'y a pas de match simulé.

---

## 8. Les séquences vidéo

Une vidéo n'est pas un match entier : c'est un **montage préparé et envoyé par quelqu'un** (agent, club),
donc une information d'une autre nature.

- Séquences numérotées (« séquence 3 sur 8 »), **sans minutes ni score**.
- Toujours des frappes du joueur, souvent un but : on ne monte pas un résumé sans occasion.
- Pas de changement de poste ni de surprise de match.
- Montage flatteur : indices gonflés, ratés coupés. À la tablette d'en tenir compte.
- Une vidéo d'un joueur suivi ne se regarde qu'une fois par dossier (on ne reçoit pas dix montages).
- Pour une piste, la vidéo remplace le déplacement, sans fourchette donnée.

---

## 9. Les entretiens

Un entretien a deux buts, aussi importants l'un que l'autre : **créer la confiance** avec le joueur et son
entourage, et **déceler ce que le terrain ne montre pas** (caractère, blessures, envies). Ils doivent être
**riches, variés et imprévisibles** : on ne doit jamais voir d'avance si une réponse fera monter ou baisser
la confiance.

### Qui interroger

| Personne | Fiabilité | Biais | Ce qu'elle sait |
|---|---|---|---|
| Le joueur | 0,6 | Minimise ses défauts | Ses envies, son moral |
| Les parents | 0,7 | Cachent une blessure 1 fois sur 2 | Adaptation, entourage, études |
| L'entraîneur des jeunes | 0,8 | Information dépassée 3 fois sur 10 | Sérieux, discipline, poste secondaire |
| L'agent | 0,4 | Gonfle de +10, cache les défauts | Les autres offres, les exigences |
| Le kiné | 0,9 | Ne parle que des blessures | Fragile, vieilles lésions |
| Un coéquipier | 0,65 | Discipline et mental | Vestiaire, sorties |

Le prototype n'a que les trois premiers. La vraie version ajoute l'agent, le kiné et le coéquipier, qu'on
débloque en partie par la confiance (« appelez son ancien coach de ma part »).

### Le déroulé d'un entretien

1. **Le lieu et la scène.** Une image du lieu, une petite scène écrite (le café du port, le salon des Mensah,
   le bord du terrain), l'humeur du jour de la personne.
2. **L'entrée en matière.** Trois façons d'ouvrir (parler foot, parler de sa vie, aller droit au but). Une
   seule plaît à cette personne ce jour-là, tirée à chaque partie. La réaction se lit sans chiffre (« il
   retire ses écouteurs et sourit », « il jette un œil vers la porte »).
3. **Le signe à observer.** Avant les questions, le scout remarque un détail (« une crispation dès que tu
   parles de contrat »). Il pointe 7 fois sur 10 vers un sujet sensible.
4. **Les questions.** On tire 5 questions, on en pose 3 (4 avec la compétence Contact). Pas d'étiquette
   « directe / attentionnée » ni d'effet affiché : on découvre l'effet après coup, par la réaction et par la
   jauge de confiance.
5. **Les sujets sensibles.** Chaque personne a deux sujets sensibles cachés, tirés à chaque partie. Sur un
   sujet sensible, elle peut refuser de répondre, même posé avec tact, surtout si la confiance est basse.
   Elle peut aussi esquiver sans raison (« Revenez me voir dans un mois »).
6. **La relance.** Après une réponse, « Vous pouvez m'en dire plus ? » donne un indice plus précis, au prix
   d'une question.
7. **Le secret.** Si la confiance finit à 3,5 ou plus, la personne confie quelque chose en partant (« Benfica
   nous a reçus », « il a été opéré du genou à 16 ans », « Leixões doit vendre avant l'hiver »). Un secret
   est un atout au moment de la signature, ou confirme un trait.

### Ce qui rend les entretiens variés

- **Des voix différentes.** Le joueur, la mère, l'entraîneur ne parlent pas pareil. Chaque type de personne a
  sa banque de réponses : par sujet, par niveau (bas, moyen, haut) et par personne, avec **5 à 10 tournures**
  dans la vraie version (2 dans le prototype).
- **Des détails concrets.** Les réponses citent des prénoms et des lieux tirés à chaque partie (l'agent, la
  petite sœur, « Mister Bruno », la ville natale).
- **Des demi-vérités.** Personne ne ment tout le temps. Beaucoup de réponses sont vraies sur les mots et
  fausses sur le fond, selon la fiabilité et le biais de la source. Au-dessus de 3,5 de confiance, le biais
  disparaît.
- **Les contradictions.** Quand une réponse contredit une note de match (« jamais blessé » alors qu'il s'est
  tenu la cuisse à la 78e), le scout la souligne en rouge. Les deux indices pointent vers le même trait.
- **La mémoire.** On peut revenir voir quelqu'un plus tard. La personne se souvient de la dernière fois, des
  promesses faites (+1 si tenue, −2 si rompue) et du temps passé sans nouvelles (−0,5 après 8 semaines).
- **Les langues.** Un entretien dans une langue que le scout ne parle pas passe par un interprète : 150 €, la
  moitié de l'information, des gains de confiance divisés par deux.
- **Des événements.** Le téléphone qui vibre (l'agent), le père qui éteint la télévision, une sœur qui passe
  dans le salon : des scènes courtes qui changent l'humeur.

### Confiance

De 0 à 5 par personne, départ à 2,5. À 3,5 ou plus, réponses franches et secret possible ; à 4 ou plus, de
nouveaux contacts s'ouvrent ; à 1,5 ou moins, plus d'entretien possible. La confiance de la famille pèse
lourd le jour où le joueur choisit son club.

---

## 10. Le rapport au club

Le rapport tient sur un écran et contient trois choses.

### 1. L'estimation, selon l'âge

Il n'y a pas d'âge figé : la question posée dépend de la tranche d'âge du joueur, parce qu'on ne cherche pas
la même chose chez un gamin et chez un joueur confirmé.

| Tranche d'âge | La question du rapport | Quand la vérité tombe |
|---|---|---|
| Moins de 19 ans | « Quel niveau aura-t-il à son sommet ? » (potentiel) | Quand il arrête de progresser, vers 23 ou 24 ans (4 à 6 ans plus tard) |
| 19 à 21 ans | « Quel niveau aura-t-il à son sommet ? » (potentiel) | 3 à 4 ans plus tard |
| 22 à 25 ans | « Quel niveau aura-t-il dans deux saisons ? » | 2 saisons plus tard |
| 26 ans et plus | « Quel niveau tiendra-t-il sur les trois saisons à venir ? » (déclin compris) | 3 saisons plus tard |

Le joueur place son estimation sur une échelle avec des repères (niveau actuel du joueur, titulaire et
remplaçant du club à ce poste, niveaux de championnats), puis choisit sa marge :

| Marge | Largeur | Gain si juste |
|---|---|---|
| Sûr ±5 | 10 points | +8 |
| Assez sûr ±10 | 20 points | +4 |
| Prudent ±15 | 30 points | +1 |

### 2. La recommandation, en quatre niveaux

| Niveau | Ce que fait le club |
|---|---|
| Signer absolument | Met le prix, un peu plus que le rival |
| Signer | Offre prudente |
| À revoir plus tard | Pas d'offre maintenant : possible, mais pas convaincu |
| Ne pas signer | Classe le dossier |

### 3. Jusqu'à deux pistes proposées

Choisies dans la liste, avec l'avis du scout.

### L'attente du club : l'effectif au poste

Il n'y a pas de seuil fixe par club ni par âge. L'attente vient de **l'effectif actuel du club, au poste
visé** : le niveau du titulaire et celui du remplaçant. La même règle vaut à tout âge, puisqu'on juge sur
la note réelle. Le niveau du club se retrouve tout seul dans l'effectif : le titulaire d'un club de National
est vers 58, celui de Liverpool vers 86.

Le rapport affiche les deux repères du poste, par exemple pour Famalicão à l'aile droite : titulaire 71,
remplaçant 63. Ils sont figés à la date du rapport, pour que le scout soit jugé sur ce qu'il savait.

Avec c le centre de l'estimation, T le niveau du titulaire et R celui du remplaçant :

| Centre de l'estimation | Ce que ça veut dire | Recommandation attendue |
|---|---|---|
| c ≥ T + 3 | Il prend la place du titulaire | Signer absolument |
| T − 3 ≤ c < T + 3 | Il est en concurrence avec le titulaire | Signer |
| R ≤ c < T − 3 | Il sera au mieux remplaçant | À revoir plus tard |
| c < R | Il ne fait pas mieux que ce que le club a déjà | Ne pas signer |

Un écart d'**un cran** est toléré (c'est la part de flair du scout). Un écart de **deux crans ou plus** est
un rapport incohérent : −4 au verdict final, avec l'explication (« avec ton estimation et l'effectif du
club à ce poste, tu aurais dû écrire Signer »).

Le club peut préciser sa demande : « un remplaçant pas cher » abaisse le cran attendu, « un titulaire tout de
suite » le relève. Un poste où le titulaire part en fin de contrat ou vieillit compte comme un poste à
pourvoir, avec un T plus bas.

---

## 11. La signature

**Le club décide** selon la confiance qu'il accorde au scout (C) : à 70 ou plus, il suit l'avis et offre
jusqu'à 110 % de la valeur ; de 40 à 69, offre prudente (80 %) ; sous 40, il range le rapport sauf si le
scout se dit très sûr.

**Le joueur choisit** entre les offres :
score = 0,30 × argent + 0,30 × exigences satisfaites + 0,25 × confiance de la famille / 5 + 0,15 × prestige,
plus un hasard de ±0,03. Chaque secret utile appris en entretien ajoute un atout (+0,03 dans le prototype).
L'écran de décision montre pourquoi il a choisi.

---

## 12. Les verdicts : six mois, puis la vérité

Le verdict final **compte nettement plus** que celui à six mois. Il tombe quand la réponse à la question du
rapport est connue (voir le tableau des tranches d'âge) : quatre ans plus tard pour un joueur de 19 ans comme
Kofi, deux ou trois saisons pour un joueur plus âgé. Six mois, c'est tôt : de premiers
signes, qui ne bougent la confiance que de ±1 ou ±2 par ligne.

### Six mois plus tard (premiers signes)

| Ligne | Effet |
|---|---|
| Il a signé chez nous (si on a recommandé de signer) | +2 |
| Il est parti chez le rival | −1 |
| Sa progression colle à ta fourchette / en dessous | +1 / −1 |
| Chaque piste proposée : bonne saison, en rodage, peine | +1 / 0 / −1 |
| Demande imposée du club ignorée / traitée | −2 / +1 |

### La vérité (verdict final)

**L'estimation** (potentiel ou niveau, selon la tranche d'âge) :

| Résultat | Effet |
|---|---|
| Dedans, fourchette de 10 points | +8 |
| Dedans, fourchette de 20 points | +4 |
| Dedans, fourchette de 30 points | +1 (trop prudent) |
| Il fait mieux que la fourchette, jusqu'à 5 points | 0 (le club ne s'en plaint pas) |
| Il fait mieux, de 6 à 10 points | −5 |
| Il fait mieux, de plus de 10 points | −10 |
| Il fait moins bien que la fourchette | −10 |

**La recommandation**, jugée sur ce qu'il est devenu, par rapport aux repères du poste fixés dans le rapport
(il plafonne : sous le remplaçant ; correct : entre le remplaçant et le titulaire ; il explose : au-dessus du
titulaire + 3) :

| Recommandation | Il plafonne | Correct | Il explose |
|---|---|---|---|
| Signer absolument | −6 | 0 | +6 |
| Signer | −3 | +2 | +4 |
| À revoir plus tard | +2 | +1 | −3 |
| Ne pas signer | +4 | −1 | −6 |

Plus −4 si le rapport était incohérent, et le jugement des pistes proposées (+4 / +1 / −3).

### Pourquoi on ne peut pas tricher

- **La sous-estimation légère est tolérée, pas récompensée.** Un joueur qui fait 4 points de mieux ne coûte
  rien, mais ne rapporte rien non plus. Seule une fourchette juste rapporte.
- **Une estimation basse et prudente ne paie pas.** Dire 50–60 en espérant que le joueur fera mieux donne
  −10 s'il dépasse de plus de 10 points.
- **On ne peut pas découpler l'estimation et la recommandation.** « 50–60 » avec « Signer absolument » quand le
  remplaçant du poste est à 63, c'est trois crans d'écart : −4, en plus du jugement du potentiel.
- **Une fourchette très large rapporte peu** (+1), donc ne garantit rien.

L'écran final montre le parcours de la confiance (« 50 → six mois → vérité ») et le relevé de vérité :
les fourchettes du scout face aux vraies valeurs, attribut par attribut.

---

## 13. La carrière de scout

### Plusieurs joueurs suivis en parallèle

Dans la vraie version, le scout mène **plusieurs dossiers en même temps** (2 à 5 en saison, plus pendant les
mercatos ; réglage validé le 26/11). Le calendrier est partagé : un samedi, le joueur A joue à Porto et le joueur B à Braga, il faut
choisir. Chaque dossier a sa date limite, sa liste de pistes et son rapport. Ce que le prototype appelle « tes
autres dossiers » devient de vrais dossiers.

L'onglet « Dossiers » de la tablette les liste avec leur état (fourchettes, jours restants, prochain match).

### Les deux jauges

- **Confiance du club** (C, de 0 à 100, départ à 50) : monte avec les bons verdicts, baisse avec les avis
  démentis, les rapports en retard, une recrue chère qui échoue (−15). À 65, budget de la saison suivante
  +25 %. À 75 avec une réputation de 30, poste de chef scout proposé. À 85 avec 60, directeur sportif possible.
- **Réputation** (R, de 0 à 100, départ à 5) : publique, elle suit le scout d'un club à l'autre. Une découverte
  qui joue en première division +3, un transfert de plus de 5 M€ +8, une sélection +10, un flop médiatisé −5.
  À 25, offres de clubs du même niveau ; à 45, du niveau au-dessus ; à 70, des grands clubs.

### La progression

- **L'expérience du scout** (0 à 5) monte avec les saisons et les matchs vus, et resserre le brouillard.
- **Les compétences** : Contact (une question de plus en entretien), Psychologie (hors match plus net), langues
  (une saison de cours pour supprimer l'interprète).
- **Les postes** : scout, puis chef scout (2 à 4 scouts juniors avec leurs propres biais, dont on juge les
  rapports), puis directeur sportif (coach, mercato, président). Le brouillard porte alors sur ce qu'on dit au
  scout plutôt que sur ce qu'il voit.
- **Les clubs** : du petit club de troisième division au géant européen. Chaque club a son budget, son
  effectif, sa culture (formation, achat-revente, résultats) et son histoire.

### Le monde qui vit

Environ 30 000 joueurs fictifs dans de vrais clubs, simulés chaque trimestre ; les 50 à 300 joueurs du carnet
du scout sont simulés chaque semaine. Des rivaux (4 à 8 par région, chacun avec un profil) font monter les
prix et peuvent souffler un joueur. En fin de saison, une page « Ceux qui ont explosé » montre les joueurs de
la région devenus bons, avec ce que le scout en avait noté.

### Après la signature

Le joueur signé a une fiche de suivi et un fil d'actualité. Le lien avec lui (0 à 5) continue : prendre des
nouvelles, aller le voir, être là au bon moment. Un lien fort donne des alertes, des tuyaux, et un bonus pour
le faire venir plus tard. Le mur des pépites (polaroids qui vieillissent) raconte la carrière du scout.

---

## 14. Interface et direction visuelle

- **La tablette du scout** : cadre de tablette, onglets (Dossier, Agenda, Fiche, Match, Entretien, Rapport),
  écriture au stylet. Pas de tableur, pas de boutons carrés.
- **Le calendrier de la semaine** toujours en haut, sur tous les écrans.
- **La fiche** : 4 familles en fourchettes, détail au toucher. Une estimation floue reste en trait de stylet,
  une estimation sûre devient nette.
- **Les traits** : « ? » sans couleur tant qu'ils sont soupçonnés, couleur et ✓ une fois confirmés.
- **Les portraits** : images réalistes générées (Kling), petites et intégrées. Pas de dessin de joueur fait
  à la main. Kling sert aussi aux lieux d'entretien, stades et unes de journaux, jamais aux actions de match.
- **Textes** : pas de phrase qui explique l'évidence (« tu vas voir sur la tablette… »). La page Dossier tient
  sur un écran.
- **Thème** clair et sombre. Mobile d'abord, utilisable d'une main.

---

## 15. Technique

### Le prototype

Une seule page HTML statique (`index.html`), sans serveur ni compte, avec le portrait intégré. `#rapide`
accélère les matchs, le bouton « ⏩ Tout » affiche toutes les actions d'un coup.

### La vraie version

- **Web d'abord**, pour garder une porte vers le téléphone et l'ordinateur sans doubler le travail.
- **Données séparées** : clubs, noms et compétitions dans un fichier remplaçable (risque de droits sur les
  vrais clubs, aucun logo officiel).
- **Textes dans des fichiers de langue** dès le départ (français d'abord, puis anglais, espagnol, portugais).
  Les phrases générées (notes, réponses d'entretien) sont des modèles écrits par langue.
- **Tirage reproductible** : une graine par partie, pour rejouer et tester une partie à l'identique.
- **Sauvegarde** locale d'abord, puis en ligne.
- **Hébergement sur Cloudflare**, plus tard : le jeu en site statique (Workers ou Pages), une petite base
  (D1 ou KV) pour les sauvegardes en ligne, puis pour le défi hebdomadaire (une pépite commune générée à
  partir d'une même graine, seuls les verdicts remontent au serveur).

---

## 16. Modèle économique (pas encore tranché)

Règle d'or : vendre du temps et du confort, jamais la vérité sur un joueur. Pas d'énergie qui bloque. Pistes
en discussion : essai gratuit puis achat unique pour continuer la carrière, petits achats de confort, ou jeu
payant. Vigilance : le temps est la ressource centrale, le vendre peut casser la tension.

---

## 17. Du prototype à la vraie version

| Sujet | Prototype (v12) | Vraie version |
|---|---|---|
| Durée | Deux semaines, un dossier | Une saison, puis une carrière |
| Dossiers | Kofi seul en dossier principal | Plusieurs joueurs suivis en parallèle |
| Joueur suivi | Kofi, ailier, tiré à chaque partie | Base de joueurs, tous postes, gardiens compris |
| Club | Famalicão, attente fixe 70 à 23 ans | Club choisi, attente tirée de son effectif au poste |
| Expérience du scout | Fixée à 2 | De 0 à 5, progresse |
| Traits | Se montrent 1 fois sur 2 | 1 fois sur 3 (règle) |
| Entretiens | 3 personnes, 2 tournures par niveau | 6 personnes, 5 à 10 tournures, retours possibles |
| Évolution | Vérité à 23 ans calculée directement, pour un seul âge | Saisons simulées trimestre par trimestre |
| Rivaux | Benfica B, sans scout rival | Rivaux nommés, buzz, prix |
| Déplacements | Région seulement | Carte du monde, budget de saison |

---

## 18. Feuille de route

### Étape 1 : le prototype d'un dossier (fait)

Deux semaines autour de Kofi, jour par jour, de la liste de pistes au verdict à quatre ans. Version 12,
fusionnée dans `main`.

### Étape 2 : le prochain prototype, une saison dans un club

Objectif : vérifier que le jeu tient sur la durée d'une saison et que le choix du club change vraiment la
partie.

- **On joue une saison complète dans un club**, en **commençant pendant le mercato d'été** (S1) : plusieurs
  demandes à la fois, délais courts, prix qui montent. Puis la saison, le mercato d'hiver et le bilan.
- **On choisit son club au départ**, d'une équipe de **National (troisième division française)** jusqu'à
  **Liverpool**. Le club fixe le budget de scouting, l'effectif poste par poste (donc l'attente), le prestige face aux rivaux, le
  type de joueurs demandés et les déplacements possibles. Une première sélection de 4 à 5 clubs suffit, par
  exemple : un club de National, un de Ligue 2, un milieu de Ligue 1 ou de Liga Portugal, un haut de tableau,
  Liverpool.
- **Plusieurs dossiers en parallèle** dans le même calendrier, avec des conflits de jours.
- **Plusieurs joueurs générés** (au moins trois postes différents), et une petite base de pistes.
- **Des joueurs de tous âges** (moins de 19 ans à plus de 26 ans), pour tester les questions par tranche d'âge.
- **Un effectif par club**, poste par poste, qui fixe l'attente de chaque demande.
- **Les verdicts** : six mois et vérité finale pour chaque dossier rendu (le temps est compressé après la saison), et un bilan de fin de saison (confiance,
  réputation, offres d'autres clubs).
- **À mesurer en jouant** : la durée d'une saison (viser 1 à 2 heures), si
  la différence entre National et Liverpool se sent.

### Étape 3 : la carrière

Plusieurs saisons, changements de club, monde simulé, rivaux, chef scout puis directeur sportif, mur des
pépites.

### Étape 4 : la sortie

Langues, sauvegarde en ligne, défi hebdomadaire, hébergement Cloudflare, tests auprès de 5 à 10 joueurs de
Football Manager ou de jeux d'agent.

---

## 19. Questions ouvertes

- Le verdict final (quatre ans pour un jeune) arrive-t-il trop tard dans une vraie carrière ? Faut-il compresser le temps entre
  deux saisons, ou ajouter des étapes intermédiaires (premier match pro, première sélection) ?
- Le hasard de ±0,03 dans le choix du joueur est-il trop faible ?
- Les écarts de ±3 autour du titulaire sont-ils les bons ?
- Que se passe-t-il quand la confiance du club tombe très bas (renvoi, rétrogradation) ?
- Le public visé : fans de Football Manager, ou fans de foot qui n'y ont jamais joué ?
- Le jeu manque de frisson, surtout dans un petit club : pistes notées dans [pistes-challenge.md](pistes-challenge.md)
  (à creuser, rien de décidé).

---

## Annexe : les décisions prises sur le prototype

| Date | Décision |
|---|---|
| 25/11 | Style « Tablette du scout » : terrain tactique, cage, stylet |
| 25/11 | 4 familles : Physique, Technique, Attaque, Défense ; moyenne visible, détail dépliable |
| 25/11 | Trait soupçonné avec « ? », sans couleur |
| 26/11 | Attribut non vu compté de 20 à 90 |
| 26/11 | Deux semaines au lieu d'une, environ un match par semaine pour un joueur |
| 26/11 | Joueurs repérés en fin de match : c'est le joueur qui choisit de les garder |
| 26/11 | Portrait réaliste (Kling) au lieu d'un dessin |
| 26/11 | Vidéo = résumé monté par l'agent, flatteur, en séquences sans minutes ni surprise |
| 26/11 | Six mois après la décision, puis vérité à quatre ans, qui compte plus |
| 26/11 | Fourchettes sur les familles au lieu de « ≈ » |
| 26/11 | Recommandation en quatre niveaux |
| 26/11 | Une piste = un joueur mis de côté pour aller le voir, pas une fouille instantanée |
| 26/11 | Partie jour par jour, qui démarre sur une liste de pistes |
| 26/11 | Entretiens riches : lieu, entrée en matière, signe, sujets sensibles, relance, secret |
| 26/11 | Calendrier de la semaine toujours affiché en haut |
| 26/11 | Pistes vues en séquences, sans fourchette donnée : c'est le joueur qui juge |
| 26/11 | Barème asymétrique (petite sous-estimation tolérée) sans faille, cohérence avec l'attente du club |
| 26/11 | Dossiers suivis en même temps : 2 à 5 en saison, plus pendant les mercatos |
| 26/11 | Plus d'âge figé à 23 ans : la question du rapport dépend de la tranche d'âge |
| 26/11 | Attente du club tirée de l'effectif au poste (titulaire, remplaçant), la même à tout âge |
| 26/11 | Prochain prototype : une saison dans un club choisi, de National à Liverpool, en partant du mercato |
