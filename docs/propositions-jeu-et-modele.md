# Foot Scout : propositions concrètes et modèle commercial

> Statut : **proposition, rien n'est ajouté au jeu.** Document de réflexion, 3 décembre 2026.
> Il prolonge la note « Rendre le jeu plus excitant : pistes à creuser » (`docs/pistes-challenge.md`, PR #8)
> et part du prototype actuel (`index.html`) et du document de conception (`docs/conception.md`).

## En bref

**Peaufiner ou changer le jeu ?** Les deux, et il faut les distinguer :

| Proposition | Effet sur le jeu | Pourquoi |
|---|---|---|
| **La pépite masquée** (2) et sa cote cachée | **Change le jeu** | On ne répond plus aux demandes, on chasse ce que personne ne voit |
| **Plusieurs saisons** : revente, regrets, carrière (5, 6, 9, 10) | **Change le jeu** | Ce qu'on décide en juillet revient deux ans plus tard ; c'est la vraie profondeur, et c'est aussi ce qu'on vend |
| Le scout rival, ma parole (3, 4) | Ajoute de la tension | Le temps et la conviction deviennent des enjeux |
| **L'agent et la négociation** (11) | **Nouvelle phase de décision** | Ce qu'on a observé sert une deuxième fois, et le prix compte pour la revente |
| L'entretien qui part du dossier (12) | Peaufine, mais fort | Le plus gros gain de variété pour le moins de règles |
| Les matchs et vidéos (13) | Peaufine | Un choix avant, un bilan après, aucune seconde de plus |

Franchement : **sans la partie A, le jeu restera léger**, même avec de meilleurs entretiens. La partie B
rend chaque journée plus agréable ; la partie A donne une raison de jouer la saison suivante. Mais la
profondeur ne se voit qu'à partir de la **deuxième saison** : c'est le plus gros chantier.

Le reste en quatre points :

1. **Le rythme** (9) : 1 h 30 à 2 h par saison, en sessions de 10 à 15 minutes. Les mercatos se jouent
   jour par jour, la saison semaine par semaine (avec arrêt sur événement), l'intersaison en accéléré.
2. **Deux rôles seulement** (10) : scout, puis directeur sportif. Le DS choisit qui viser, ses scouts
   valident, et il garde un jour de terrain par semaine. On s'arrête avant la tactique et les matchs.
3. **L'agent** (11) : trois échanges, des arguments tirés de ce que tu as vraiment observé, un argument
   faux te coûte ta crédibilité auprès de lui pour toute la carrière.
4. **Modèle commercial** (14) : **gratuit pour la première saison, puis un achat unique « Carrière »
   (vers 9,99 €), puis des extensions de régions (3,99 à 4,99 €)** ; le directeur sportif peut devenir la
   grosse extension. Pas de pub, pas d'énergie, pas de monnaie, et on ne vend jamais ni un indice ni un jour.

---

## 1. Pourquoi le jeu manque de frisson aujourd'hui

Ce que fait le code aujourd'hui (`creerDossier`, `genJoueur`) :

- Les trois noms d'une demande sont tirés **autour du niveau du titulaire** du club (centre T − 2, écart 11).
  Tous les candidats ressemblent donc à ce que le club a déjà. Il n'existe pas de catégorie « pépite ».
- Le potentiel d'un jeune est son niveau plus un écart tiré au hasard (10 à 22 points avant 19 ans).
  Rien, dans ce qu'on voit, ne trahit un gros écart : on ne peut pas **lire** une pépite, on peut seulement
  avoir de la chance.
- La cote (`valeur`) suit le **vrai** niveau. Un très bon joueur est donc cher d'office, ce qui le met hors
  de portée de Rouen (transfert maximum 0,4 M€).
- Le jeu donne beaucoup de réponses : la fourchette se resserre toute seule, le rapport attendu se déduit
  des repères. Le scout exécute plus qu'il ne parie.

Conclusion : il faut (a) des joueurs **rares** dont la valeur est **cachée derrière une raison lisible**,
(b) qu'on les trouve **par initiative**, pas dans la liste du club, et (c) que les trouver **avant les
autres** change quelque chose.

---

# Partie A : ce qui donne de la profondeur

Ce qui change la nature du jeu : on ne répond plus seulement aux demandes du club, on **chasse** des
joueurs que personne ne voit, on **parie** sur eux, et on vit les conséquences **sur plusieurs saisons**.

---

## 2. Le cœur : la pépite masquée

### La règle

**Une pépite est un joueur dont le vrai potentiel dépasse le titulaire de ton club d'au moins 12 points.**
La définition est relative au club, et c'est voulu :

| Club | Titulaire type | Une pépite pour ce club | Où on la trouve |
|---|---|---|---|
| FC Rouen (National) | 58 | potentiel 70 ou plus | National 2, réserves, Cap-Vert, Luxembourg |
| Grenoble (Ligue 2) | 64 | 76 ou plus | National, Belgique |
| Famalicão | 70 | 82 ou plus | Liga 2, Brésil, Afrique de l'Ouest |
| Lille | 77 | 89 ou plus | jeunes de 16-17 ans, très rare |
| Liverpool | 86 | 98 : presque introuvable | une par carrière, au mieux |

Le petit club devient **le meilleur endroit pour trouver des pépites** : un joueur de 72 que Liverpool
ignore est, pour Rouen, celui qui change tout. Le grand club, lui, a de l'argent mais presque pas de pépites :
c'est un autre jeu (sûreté, prix, concurrence).

**Fréquence.** Sur une saison, le scout croise 80 à 120 joueurs. On place **3 à 5 pépites** dans ce vivier :

| D'où vient le joueur | Chance d'être une pépite |
|---|---|
| Les 3 noms proposés par le club | au plus 1 pépite dans toute la saison (le club propose ce que tout le monde voit) |
| La recherche dans la base (« élargir ») | 1 sur 12 |
| Un joueur repéré en match et signalé | 1 sur 8 |
| Un tuyau (contact, informateur) | 1 sur 4, mais un tuyau sur trois est creux ou faux |

Le message implicite : **suivre seulement les demandes du club, c'est passer à côté**. L'initiative paie.

### Le masque : pourquoi personne ne la voit

Chaque pépite a **un masque**. Le masque abaisse ce que tout le monde voit (ligne de stats, cote, avis du
marché) et dicte **quels indices** existent. Cinq masques, tous branchés sur des systèmes déjà présents dans
le prototype :

| Masque | Ce qu'il cache | Indice en match | Indice en entretien | Indice ailleurs |
|---|---|---|---|---|
| **Mal placé** | Il joue hors de son vrai poste (son poste secondaire est son meilleur) | 1 ou 2 notes « ++ » hors de son rôle (« le latéral élimine deux joueurs et centre au cordeau ») ; si l'entraîneur le déplace en cours de match, il change de visage | L'entraîneur : « Chez nous, il dépanne à gauche. » Le joueur : « Petit, je jouais devant. » | La ligne de stats : peu de buts pour son talent offensif |
| **Moral cassé** | Déprimé (−7 sur tout ce qu'on voit) | Des notes moyennes, mais un éclair par match | La famille : « Depuis le départ de son grand-père, il n'est plus le même. » Signe déjà prévu : « des yeux fatigués » | Après un entretien réussi, la fourchette remonte d'un coup |
| **Corps en retard** | 16-18 ans, petit, Puissance et Vitesse basses aujourd'hui, poussée à venir | « Le plus petit du terrain, mais il ne perd pas un ballon » (Sang-froid « ++ ») | La mère : « Il a pris 8 cm cette année. Son père fait 1,90 m. » | Ligne de stats : 8 matchs, mais 5 passes décisives |
| **Championnat oublié** | Il joue là où le club ne regarde pas | Rien de spécial : il est bon, simplement | L'entraîneur : « Personne ne vient jamais nous voir ici. » | On n'y accède que par un tuyau ou une recherche élargie, et le déplacement coûte cher |
| **Mauvais contexte** | Équipe faible, il ne reçoit jamais le ballon | Peu d'actions, mais des appels « ++ » jamais servis : « appel parfait dans le dos, le ballon ne vient pas » | Un coéquipier : « Si on lui donnait la balle… » | Contexte affiché : « dernier du championnat » |

**Les indices ne sont jamais étiquetés.** Chacun, pris seul, est ambigu, et **un joueur ordinaire sur dix
montre un faux signe** (un éclair sans lendemain). Il faut en recouper deux ou trois. Le jeu ne dit jamais
« pépite » avant la vérité.

**Le carnet.** Le scout peut **souligner** une note ou une phrase (un geste, gratuit). Ce qu'il a souligné
revient au verdict : « Tu avais souligné : *appel parfait, le ballon ne vient pas*. Tu avais vu juste. »
C'est la récompense du flair, sans donner la réponse en cours de route.

**La cote suit ce que le marché voit, pas la vérité.** Tant que le masque tient, la pépite coûte le prix
d'un joueur moyen. Quand le masque tombe (le rival la repère, elle marque trois buts de suite, son moral
revient), **sa cote est multipliée par 2 à 4** en quelques semaines. C'est ce qui rend Rouen possible :
une pépite de National à 150 000 € entre dans un transfert maximum de 0,4 M€.

### Le moment de la vérité

Quand la vérité d'une pépite tombe (en fin de saison, en accéléré, comme aujourd'hui), un écran à part :
le polaroid sur le mur, la phrase soulignée, le parcours de sa cote (« 150 k€ → 3,5 M€ »), et un bonus net :
**+8 de réputation**, **+6 de confiance** si elle a signé chez nous. Ne pas l'avoir signée mais l'avoir
signalée au club rapporte quand même +3 : on ne punit pas le scout pour un refus du club.

### Une situation de jeu

> **FC Rouen, semaine 6, mardi.** Deux demandes ouvertes (latéral droit, 7 jours ; milieu, imposé par le
> président). Tu prends une journée pour **élargir la recherche** sur le latéral. Trois noms. L'un d'eux :
> *Yanis Diallo, 17 ans, latéral droit à Racing Club de France (National 2) : 9 matchs, 0 but, 4 passes
> décisives, cote ≈ 90 k€.* Quatre passes décisives pour un latéral de 17 ans en 9 matchs, c'est bizarre.
>
> **Samedi**, tu hésites : le joueur imposé par le président joue à Nancy le même jour. Tu choisis Diallo
> (80 €). Dans le match, sept notes banales, puis à la 63e : « le latéral élimine deux joueurs d'un crochet
> et centre au cordeau ». Tu soulignes. À la 70e, l'entraîneur le monte ailier : trois notes « + » de suite.
>
> **Mardi suivant**, entretien avec l'entraîneur, au bord du terrain : « Il dépanne derrière, on n'a
> personne. Lui, il veut jouer devant. » Deuxième indice. Il te reste un jour avant le rapport sur le
> latéral, et le président attend son avis sur le milieu imposé.
>
> Tu as une pépite probable (masque **Mal placé**, vrai poste ailier droit, potentiel 74), mais ce n'est pas
> ce que le club a demandé. Tu le signales, tu rends le rapport du latéral sur un autre nom, et tu gardes
> Diallo pour ta **parole** (section 4).

### Ce que ça demande au code (pour plus tard)

- `genJoueur` : un champ `masque` et un potentiel « pépite » relatif au titulaire du club ; le masque
  abaisse le niveau apparent (moral, poste, physique) et la ligne de stats.
- `creerDossier`, `genPiste`, recherche dans la base, joueur repéré : les chances du tableau.
- `TX`, `TELL`, `REP2`, `SECRETS` : une banque d'indices par masque, plus les faux signes.
- `valeur` : calculée sur le niveau **apparent** tant que le masque tient.
- `jugement`, bilan : l'écran pépite, le carnet souligné.

Aucune nouvelle activité, aucun nouvel écran obligatoire : ça s'appuie sur les matchs, les entretiens, la base
et les signalements qui existent déjà.

---

## 3. Le scout rival dans la tribune (la course)

### La règle

- Chaque division a **3 scouts rivaux nommés**, chacun lié à un club rival existant (`G.club.rivaux`) et
  avec un caractère :
  - **Le Pressé** (ex. Orléans) : rapporte vite, signe vite, se trompe souvent.
  - **Le Réseauteur** (ex. Versailles) : il a les agents, il apprend les noms par tuyau.
  - **L'Œil** (ex. Nîmes) : rare, mais quand il est là, il y a souvent quelque chose.
- Quand tu vas au stade voir un joueur, un rival peut être là : « Tu reconnais **Vasco Mendes** (Benfica B)
  au troisième rang, carnet ouvert. » Sa présence est **elle-même un indice** (surtout L'Œil), mais les
  rivaux vont aussi voir des joueurs ordinaires : ce n'est jamais une preuve.
- Dès qu'un rival est vu sur ton joueur, le dossier affiche **« Benfica B s'intéresse à lui »** et un
  compte à rebours caché démarre : **2 à 4 semaines** avant l'offre du rival (1 à 2 pour Le Pressé).
  Après son offre, la cote monte de 50 % et le joueur penche vers lui.
- **Ce que tu peux faire :**
  - Rendre ton rapport tôt, avec une fourchette plus large (moins de points si juste, mais tu passes avant).
  - Utiliser la **famille** : avec une confiance de 4 ou plus, « Il attendra votre offre jusqu'à vendredi. »
    (Le compte à rebours gagne une semaine.)
  - Utiliser un **secret** au moment de la signature (déjà prévu : +0,03 par atout).
  - **Bluffer** au café : laisser entendre au Réseauteur que le joueur est fragile. Une chance sur deux qu'il
    lâche ; s'il découvre le bluff, −3 de réputation et il ne te souffle plus jamais rien.

Ça reprend des choses déjà là : le rival du dossier (`D.rival`), le prestige face aux rivaux (`prestR`),
le choix du joueur dans `signature`. Pour Liverpool, la course est rare et presque toujours gagnée ; pour
Rouen, elle est fréquente et souvent perdue : **le petit club doit trouver avant les autres**, c'est son
identité.

### Une situation de jeu

> **Famalicão, mercato d'hiver, S28.** Samedi à Leixões, tu suis un milieu de 19 ans (masque **Moral
> cassé**). Mi-temps : « Tu reconnais Vasco Mendes, de Benfica B. » Lundi, le dossier affiche « Benfica B
> s'intéresse à lui ». Ta fourchette est encore « Correct » (±12). Deux choix : un deuxième match samedi,
> ou l'entretien avec la mère demain pour comprendre le moral. Tu prends la mère : confiance 4,1, elle
> confie que le grand-père est mort en octobre (le moral s'explique, la fourchette remonte), et « il
> attendra votre offre ». Rapport mercredi, « Signer absolument ». Benfica arrive le lundi suivant : trop tard.

---

## 4. Ma parole (parier contre le club)

### La règle

- **2 jetons « parole » par saison** (1 la saison qui suit un échec).
- Dans un rapport, ou sur un joueur signalé hors demande : **« Je mets ma parole. »** Le club fait une offre
  quoi qu'il arrive, même si sa confiance est sous 40, même si ce n'est pas le poste demandé. Le président
  appelle : « Si tu te trompes, c'est toi qui sautes. »
- Dans l'autre sens, **« Je m'oppose »** : sur un nom imposé par le président, le club ne signe pas.
- **Enjeu doublé** sur ce dossier au verdict : réussite, effets ×2 et +5 de réputation ; échec, effets ×2
  et −10 de confiance.
- Il ne reste jamais plus de 2 jetons : on ne les accumule pas, il faut s'en servir.

C'est le **pari contre l'avis du club** de la note, rendu concret, et c'est la seule façon pour un petit
club de signer une pépite trouvée hors demande. La parole est une **ressource rare**, donc un vrai choix :
la dépenser en septembre sur Diallo, ou la garder pour l'hiver.

### Une situation de jeu

> **Rouen, S9.** Le président impose un attaquant de 29 ans de Ligue 2 (cote 350 k€, presque tout le budget).
> Tu l'as vu deux fois : il décline. Tu as aussi Diallo, 17 ans, que personne n'a demandé. Tu écris
> « Ne pas signer » sur l'attaquant avec **« Je m'oppose »**, et tu mets **ta parole** sur Diallo. Il ne te
> reste plus de jeton pour l'hiver. Six mois plus tard, Diallo est titulaire à l'aile ; l'attaquant, parti
> à Orléans, a joué 7 matchs. Deux ans plus tard, Lens achète Diallo 3,5 M€.

---

## 5. La revente : le petit club comme tremplin

### La règle

- Chaque joueur signé grâce à toi a une **cote suivie** saison après saison, affichée sur sa fiche de suivi
  (« acheté 150 k€ → cote 1,2 M€ »).
- Quand il est revendu (simulé entre deux saisons), le club encaisse la plus-value et toi :
  **+1 de réputation par tranche de 500 k€ de plus-value** (plafonné à +10), et une **une de journal**
  (« Rouen vend Diallo 3,5 M€ à Lens ») générée comme les autres images du jeu.
- Pour les clubs « achat-revente » (Famalicão, Rouen, Grenoble), le club fixe un **objectif de plus-value**
  en début de saison ; l'atteindre vaut +5 de confiance.
- La réputation fait venir les offres d'emploi (déjà prévu : 25, 45, 70). **Ce sont tes pépites revendues
  qui te font monter**, pas un compteur.

### Une situation de jeu

> **Fin de saison 2, Rouen.** Écran de bilan : « Diallo vendu à Lens 3,5 M€ (plus-value 3,35 M€) : +6 de
> réputation. » Ta réputation passe à 31. Deux offres arrivent : Grenoble (Ligue 2) et Famalicão. Tu peux
> partir avec ta réputation, mais tes contacts et ton carnet de Normandie restent derrière.

---

## 6. Les regrets : ceux qui ont explosé sans toi

### La règle

- Tout joueur que tu as **vu jouer au moins une fois** est suivi en arrière-plan, même écarté.
- En fin de saison, une page **« Ceux qui ont explosé »** : les joueurs de ton carnet devenus bons, avec
  **ta note de l'époque** (« Pas pour nous », « Correct, sans plus »), et ceux qu'un rival a signés.
- Effet léger : pas de pénalité si tu l'avais simplement écarté ; −2 si tu avais écrit « Ne pas signer »
  dans un rapport complet ; +3 si tu l'avais signalé et que le club a refusé (« tu avais raison »).
- C'est la piste « suivre sur plusieurs saisons » de la note, au service de la pépite : chaque regret
  apprend à lire un masque.

---

## 7. Le classement des scouts

- En fin de saison, **un classement des 6 scouts de la division** (toi et les rivaux, simulés) sur trois
  colonnes : pépites trouvées, verdicts justes, plus-values. Les rivaux ont leurs propres succès et ratés,
  y compris sur des joueurs que tu as laissés passer.
- Plus tard, **en ligne : le défi hebdomadaire** (déjà dans la conception). Tout le monde reçoit le même
  vivier de 12 joueurs, dont une pépite masquée, et 10 jours. Classement mondial le lundi. C'est gratuit
  et c'est ce qui fait parler du jeu (voir section 14).

---

## 8. Des choix qui coûtent davantage

Le renoncement existe déjà (beaucoup de demandes, un choix par jour). La pépite lui donne un objet :

- **Le tuyau payant** : un informateur propose un nom pour 300 à 800 €. Une fois sur trois il est creux.
  À Rouen (3 000 € de budget), c'est un vrai sacrifice.
- **Le déplacement lointain** : une pépite en « championnat oublié » (Cap-Vert, Luxembourg) coûte 450 à
  2 200 € et 1,5 à 3,5 jours, le tiers du budget de Rouen. On y va sur deux indices, jamais sur un seul.
- **Le samedi impossible** : la pépite, le joueur imposé par le président et la demande à échéance jouent
  le même jour. Le jeu doit provoquer ce conflit au moins une fois par mois.

---

## 9. Le rythme : une saison en 1 h 30 à 2 h

Une saison jouée jour par jour sur 46 semaines durerait une dizaine d'heures : trop long. Une saison
d'une demi-heure : trop court pour s'attacher à ses joueurs. **Cible : 1 h 30 à 2 h par saison, en
sessions de 10 à 15 minutes** (une session = une à deux semaines de mercato, ou un trimestre de saison).

### Trois vitesses

| Période | Vitesse | Durée de jeu visée | Ce qu'on y fait |
|---|---|---|---|
| **Mercato d'été** (S1 à S9) | **Jour par jour**, comme aujourd'hui | 45 à 60 min | Les demandes urgentes, les courses contre les rivaux, les négociations |
| **La saison** (S10 à S26, S32 à S43) | **Semaine par semaine** | 20 à 30 min | Une décision par semaine : « Cette semaine : Diallo (match + coup de fil), une recherche élargie ». Le jeu résout la semaine et montre le bilan en trois lignes. Il **s'arrête sur un événement** : un tuyau, un rival en tribune, une pépite qui sort du lot, une nouvelle d'une recrue |
| **Mercato d'hiver** (S27 à S31) | **Jour par jour** | 20 à 30 min | Délais courts, prix qui montent, rivaux plus présents |
| **Fin de saison et intersaison** | **En accéléré** | 10 min | Bilan, vérités tombées, reventes, regrets, classement, offres d'emploi |

On peut à tout moment repasser une semaine de saison **au jour le jour** si un dossier le mérite (une pépite,
une course). Le joueur choisit où il met son temps, comme le scout choisit où il met ses jours.

### Et les vérités à trois ou quatre ans ?

Avec 1 h 30 à 2 h par saison, la vérité d'un joueur de 19 ans tombe après **6 à 8 heures de jeu**. Pour ne
jamais attendre sans rien, chaque joueur signé ou repéré envoie des **étapes intermédiaires** entre-temps :
la nouvelle à six mois (déjà là), son premier match professionnel, sa première sélection, l'évolution de sa
cote, une revente. Chaque intersaison en apporte plusieurs : il y a toujours une réponse qui arrive bientôt.

Dans la **saison gratuite**, les vérités tombent en accéléré à la fin, comme aujourd'hui : il faut que le
joueur voie la sienne avant de payer.

---

## 10. La carrière : deux rôles, scout puis directeur sportif

### Scout (le jeu de base, 2 à 4 saisons en général)

Tout ce qui précède. On monte par la réputation (pépites revendues, verdicts justes) et on change de club
grâce aux offres d'emploi : Rouen, puis Grenoble ou Famalicão, puis Lille.

### Directeur sportif (le second rôle)

On y accède avec une confiance de 85 et une réputation de 60 (règle déjà écrite). Ce qui change :

- **Le DS choisit, les scouts valident.** Au début de chaque mercato, tu fixes le **plan** : quels postes,
  quel budget par poste, quel profil (jeune à revendre, titulaire tout de suite). Tu choisis toi-même les
  noms à viser, dans ton carnet et dans le marché.
- **Tes 2 ou 3 scouts** vont voir les joueurs et rendent un **avis de validation** : « Je valide »,
  « Je ne valide pas », avec leur fourchette. Ils ont chacun **un biais caché** qu'on apprend au fil des
  saisons (« Théo surestime les dribbleurs de 6 points », « Mireille est prudente, fourchettes larges »,
  « Ruben est ami des agents »). **Le brouillard ne porte plus sur le joueur mais sur ce qu'on te dit.**
- Pas de gestion « d'équipe de scouts » au sens animateur (pas de moral à soigner, pas de planning à
  remplir) : tu les envoies, tu les lis, tu juges leur jugement. On en recrute un meilleur quand un part.
- **Signer sans validation** demande ta **parole** (section 4) : c'est le même jeton, avec le même risque.
- **Le dernier regard** : un jour par semaine, tu peux aller toi-même au stade. Le jeu reste un jeu de
  tribune jusqu'au bout.
- **Ce qui s'ajoute** : la négociation du prix avec l'agent (trois offres, pas plus), l'entraîneur qui veut
  de l'expérience face au président qui veut revendre.

### Où on s'arrête

- **Pas de tactique, pas de composition d'équipe, pas de match à diriger, pas de finances du club au-delà
  du mercato.** Ce serait Football Manager, en moins bien et en beaucoup plus long à faire.
- **Le but final** : directeur sportif d'un grand club, ou le **mur des pépites** complet. Après, on
  recommence une carrière, avec une difficulté « Légende » (départ en National 2, expérience 0).
- **Ordre de fabrication conseillé** : le rôle de scout d'abord, complet ; le DS seulement si le jeu se vend,
  en **extension** (section 14).

### Une situation de jeu (DS)

> **Grenoble, DS, mercato d'été.** Ton plan : un ailier à revendre (budget 1 M€), un défenseur central tout de
> suite. Tu vises Kofi Mensah (Belgique), vu toi-même l'an dernier. Théo revient : « Je valide, 74-82. »
> Mais Théo a surestimé deux dribbleurs sur trois ces deux dernières saisons. Mireille, envoyée en
> doublon, dit : « Je ne valide pas, 66-78. » Tu peux suivre Mireille, mettre ta parole, ou garder ton
> jour de « dernier regard » pour aller voir Kofi samedi, au risque de rater le défenseur.

---

# Partie B : ce qui peaufine les actions

Ce qui rend chaque journée plus vivante. Ça ne change pas la nature du jeu, mais c'est ce qu'on touche dix
fois par semaine : si c'est répétitif, le joueur décroche avant d'avoir vécu la partie A. Une exception :
**l'agent** ajoute une vraie phase de décision, et il fait le lien avec la profondeur (le prix payé compte
pour la revente).

---

## 11. L'agent : la négociation en trois échanges

### Pourquoi

Aujourd'hui, l'agent n'existe que comme auteur du résumé vidéo, et la signature se calcule toute seule
(le club offre 110, 90 ou 80 % de la cote). Tout ce qu'on a appris sur le joueur ne sert qu'au rapport.
Avec l'agent, **ce qu'on a observé sert une deuxième fois** : pour faire baisser le prix.

### La règle

- Chaque joueur a un **agent nommé** (le prototype tire déjà son nom : Rui Teixeira, Karim Bensaïd…). Les
  agents reviennent d'un joueur à l'autre et d'une saison à l'autre : un agent gère 3 à 6 joueurs du monde.
- **Deux rencontres possibles :**
  1. **Pendant le dossier** (une activité d'entretien de plus) : l'agent vend son joueur. Il gonfle (+10),
     parle des « autres offres » (vraies ou fausses), propose le résumé vidéo. Peu fiable (0,4), mais c'est
     lui qui connaît **le prix plancher et les exigences**.
  2. **À la signature** : quand le club suit la recommandation, il envoie le scout (petit club) ou le DS
     (grand rôle) négocier. **Trois échanges, pas plus.**
- **Le déroulé :**
  - L'agent ouvre : « **1,2 M€, et il veut être titulaire.** Lyon est sur le coup. »
  - À chaque échange, tu joues **un argument** parmi ceux que tu as **réellement** dans ton dossier, présentés
    comme des cartes (3 à 5 au choix) :

    | Source de l'argument | Exemple | Force |
    |---|---|---|
    | Trait confirmé (✓) | « Fragile : opéré du genou à 16 ans, son entraîneur me l'a dit. » | Forte |
    | Trait soupçonné (?) | « Il disparaît dans les gros matchs. » | Moyenne, risquée |
    | Fourchette d'un attribut | « Pied faible : en trois matchs, jamais une frappe du gauche. » | Moyenne |
    | Secret | « Son club doit vendre avant l'hiver. » | Forte |
    | Confiance de la famille (4 ou plus) | « Ses parents veulent un club qui l'encadre. C'est nous. » | Forte sur les exigences |
    | Ce que tu sais du rival | « Lyon n'a rien envoyé, je le sais. » | Forte si c'est vrai |
    | Rien (céder) | « D'accord pour 1,1. » | Clôt la négociation |

  - **Un argument faux se paie** : si tu joues « Fragile ? » et qu'il ne l'est pas, l'agent démonte
    (« Fragile ? Il n'a pas manqué un match en trois ans. ») : le prix remonte et ta **crédibilité auprès de
    lui** baisse.
  - L'agent **bluffe** aussi : « Lyon a offert 1,5 M€. » Tu peux le croire, ou le défier si un secret te dit
    le contraire.
  - **Ne montre pas trop ce que tu sais.** Sur une pépite masquée, parler de sa vraie qualité (« on sait
    qu'il est meilleur ailier ») fait **monter** le prix : l'agent comprend ce qu'il a entre les mains.
- **Le résultat** : un prix (de −40 % à +20 % de la demande d'ouverture), des exigences acceptées ou non, ou
  une **rupture** (l'agent part chez le rival). Le prix payé reste sur la fiche et compte pour la **revente**
  (section 5).
- **La crédibilité auprès de chaque agent** (0 à 5, départ 2,5) suit toute la carrière, comme la confiance en
  entretien. Haute : il t'appelle en premier pour ses nouveaux joueurs (des tuyaux, parfois une pépite).
  Basse : il gonfle davantage et parle à tes rivaux.

### Une situation de jeu

> **Rouen, S12.** Le club suit ta recommandation sur un ailier de 21 ans. Transfert maximum : 0,4 M€.
> L'agent, Karim Bensaïd, ouvre à **550 k€** « et du temps de jeu garanti ».
>
> **Échange 1.** Tu joues « Son club doit vendre avant l'hiver » (secret de l'entraîneur). Bensaïd sourit :
> « Vous êtes bien renseigné. » **480 k€.**
>
> **Échange 2.** Tu hésites entre « Irrégulier ? » (soupçonné, un seul match fantôme) et « Pied faible »
> (fourchette solide). Tu prends le pied faible : **420 k€.**
>
> **Échange 3.** Encore 20 k€ au-dessus du maximum. Tu joues la famille (confiance 4,2) : « Sa mère veut un
> club proche de Caen. Nous sommes à une heure. » Bensaïd lâche le temps de jeu garanti, pas le prix. Tu
> peux céder à 420 (le club refusera), ou **mettre ta parole** pour que le président dépasse son plafond.

---

## 12. L'entretien : moins bateau, moins répétitif

### Pourquoi il est répétitif aujourd'hui

Toujours les trois mêmes personnes, la même structure (lieu, ouverture, signe, trois questions, secret), et
une liste fixe de 7 à 9 questions par personne. Au cinquième entretien, on a tout vu.

### Les propositions

1. **Les questions partent de ton dossier.** Sur trois questions proposées, **deux sont écrites à partir de
   ce que tu as vu** : une note de match (« Samedi, à la 63e, tu as éliminé deux joueurs. Pourquoi tu ne le
   fais pas plus souvent ? »), un trait soupçonné (« Tu t'es tenu la cuisse à la 78e. »), une rumeur (« On
   dit que Braga t'a appelé. »). Une question précise rapporte plus d'information et de confiance qu'une
   question générale : la personne voit que tu as fait ton travail. Comme chaque dossier est différent,
   **deux entretiens ne se ressemblent plus**.
2. **Chaque personne vient avec son propre but.** Le père veut connaître le salaire ; l'entraîneur veut
   garder son joueur jusqu'à l'hiver (il minimise) ; le joueur veut être rassuré sur le temps de jeu. Le
   « signe à observer » pointe vers ce but. Si tu y réponds, la personne s'ouvre ; si tu l'ignores, elle
   reste polie et vide. Ça remplace les « sujets sensibles » abstraits par une intention lisible.
3. **On demande des promesses.** « Vous lui garantissez du temps de jeu ? » Promettre ou non est un vrai
   choix : une promesse fait signer, mais elle est vérifiée trois mois plus tard (règle déjà écrite : +1 si
   tenue, −2 si rompue) et l'agent s'en servira en négociation.
4. **Des formats différents, pas toujours un face-à-face de trois questions :**

   | Format | Durée | Ce qu'il donne |
   |---|---|---|
   | **Le bord du terrain** : l'entraîneur pendant l'échauffement | +0,5 jour, le jour d'un match | 1 question, réponse franche, pas de secret |
   | **Le repas de famille** | 1 jour | 4 questions, un oncle ou un grand frère qui parle à la place de l'agent |
   | **Le coup de fil** | gratuit, 1 par semaine | 1 question, fiabilité réduite, pour un joueur lointain |
   | **L'ancien coéquipier** croisé au stade | +0,5 jour | vestiaire, discipline, sorties |
   | **L'agent** (section 11) | 1 jour | prix plancher, exigences, autres offres |

5. **Des imprévus qui cassent le script** (1 entretien sur 3) : le joueur arrive avec son agent, qui prend
   la parole ; le père refuse de parler tant qu'il n'a pas vu le président ; l'entraîneur annonce « il
   s'est blessé ce matin » ; le joueur parle d'un autre club pour te tester.
6. **Plus de tournures** : 5 à 10 par réponse au lieu de 2 (déjà prévu dans la conception), et des réponses
   qui citent les vrais noms et lieux du dossier.

Effet attendu : **c'est le plus gros gain de variété pour le moins de règles**. Le point 1 seul change déjà
l'impression de redite.

---

## 13. Les matchs et les vidéos : plus concrets, sans les ralentir

Rien à juger action par action : ce serait trop long. Les propositions ajoutent **un choix avant** et **un
résultat après**, et au plus un geste facultatif pendant.

1. **« Ce que je viens voir »** (un toucher, avant le coup d'envoi). Trois propositions tirées de la fiche
   (« son pied gauche », « son repli défensif », « sa réaction après une erreur »). Le match garantit 2 ou 3
   actions sur ce point et resserre ces attributs plus vite, les autres moins. Le match a un but, et c'est
   un vrai choix : on vise ce qui manque.
2. **Un duel nommé.** Face à lui, un adversaire précis : « Diop, latéral, le meilleur du championnat. »
   Les notes le citent (« prend le dos de Diop »), et la fin de match affiche « Duel contre Diop : 3 gagnés,
   2 perdus ». C'est concret, et c'est aussi le contexte qui trompe (un duel contre le dernier du
   championnat vaut moins).
3. **Le bilan de fin de match en trois lignes**, comme un vrai rapport de scout : *ce qui ressort*, *ce qui
   manque*, *la question qui reste*, plus ce qui a bougé sur la fiche (« Technique : 45–80 → 58–74 »). On voit
   tout de suite ce que la journée a rapporté.
4. **Souligner** (facultatif) : toucher une note pendant ou après le match pour la garder au carnet. Elle
   revient au verdict, et en négociation comme argument (section 11).
5. **La vidéo : choisir sa source, pas regarder plus longtemps.**
   - *Le montage de l'agent* : rapide et flatteur, comme aujourd'hui, avec un compteur visible
     « **3 séquences coupées** » : un indice concret sur ce qu'on te cache.
   - *Le match complet demandé au club* : honnête, une journée, mais seulement les temps forts du joueur.
   - *Les données* : une ligne de chiffres (duels, courses), instantanée, qui ne dit rien du caractère.
6. **Des événements qui racontent quelque chose** : l'entraîneur le sort à la 55e (pourquoi ?), il
   s'échauffe seul à l'écart, il chambre l'arbitre, un rival est en tribune. Une ligne chacun, pas plus.

Effet attendu : **un peu plus de sens à chaque match, sans une seconde de plus**. C'est du peaufinage.

---

## 14. Le modèle commercial

### Ce qui marche aujourd'hui (décembre 2026)

| Jeu | Modèle | Ce qu'on paie |
|---|---|---|
| Football Manager 26 et 27 Mobile | **Inclus dans l'abonnement Netflix**, sans pub ni achat intégré. FM23 Mobile était encore une appli payante | L'abonnement Netflix |
| Top Eleven (Nordeus, Zynga) | Gratuit avec achats | Jetons, carte mensuelle, **pass de saison** (sponsor), objets aléatoires |
| Soccer Manager 2026 | Gratuit avec achats et pubs | Packs d'or de 1,99 à 9,99 $, édition « Ultimate » à 19,99 $, packs de départ |
| Football Club Management 2026 (équipe de Club Soccer Director) | Gratuit avec achats | Pièces de 4,99 à 19,99 $, « VIP Pass » à 3,99 $ |
| Jeux narratifs à chapitres (Choices, Episode) | Gratuit | Tickets de chapitre qui se rechargent, **choix payants** |
| Jeux premium | Achat unique ou essai gratuit puis déblocage | Le jeu complet |

Tendances utiles :

- **Le premium revient sur mobile** : en 2025, les sorties de jeux payants ont augmenté de 77 % (près de
  750 titres, chiffres AppMagic), et Apple pousse les jeux premium vendus directement sur l'App Store en
  plus d'Apple Arcade (octobre 2026). La stratégie fait partie des genres qui marchent le mieux en premium.
- **Les deux magasins proposent l'essai** : Google Play a des « essais de jeu » ; Apple décrit le modèle
  « téléchargement gratuit, puis le jeu complet en un seul achat intégré ». Ce qui fait le plus convertir :
  que la progression de l'essai soit gardée.
- **Les jeux à monnaie** (Top Eleven, Soccer Manager) vendent de la vitesse et de la force : accélérer,
  améliorer ses joueurs. Les jeux foot très chargés en pubs sont critiqués pour ça.
- **Les jeux narratifs** vendent des chapitres ou les meilleurs choix : dans Foot Scout, ça reviendrait à
  vendre la vérité sur un joueur.

### Les options pour Foot Scout

| Option | Pour | Contre | Avis |
|---|---|---|---|
| Payant d'entrée (9,99 €) | Simple, honnête | Très peu de gens achètent sans essayer un jeu inconnu | Non au lancement |
| **Gratuit pour la 1re saison, puis achat unique « Carrière »** | On montre la pépite et la vérité avant de demander de l'argent ; aucun réglage du jeu à fausser | Une seule vente par joueur | **Oui : le socle** |
| **Extensions de contenu (régions, rôle de DS)** | Elles vendent de **nouveaux endroits où chercher des pépites** : le cœur du jeu, sans le casser | Du contenu à produire | **Oui : ensuite** |
| Monnaie et achats (modèle Top Eleven) | Rapporte beaucoup sur les gros joueurs | Ce qu'on vendrait, c'est du temps ou de l'information : exactement ce qui fait le jeu | Non |
| Publicité (vidéos récompensées) | Revenus sans achat | Casse l'ambiance « métier sérieux » ; récompenser une pub par un indice, c'est vendre la vérité | Non |
| Pass de saison | À la mode | Pousse à jouer tous les jours pour des récompenses, alors que le jeu se joue à son rythme | Non, sauf cosmétique un jour |
| Abonnement (2,99 €/mois) | Revenu régulier | N'a de sens qu'avec du contenu chaque semaine (défis exclusifs, nouvelles régions) | Plus tard, si le défi hebdo prend |
| Netflix Games ou Apple Arcade | Le précédent Football Manager ; revenu garanti négocié | Il faut un jeu déjà abouti et une plateforme intéressée | À tenter avec une version aboutie, en parallèle |

### La recommandation

1. **Gratuit** : la **première saison complète à Rouen** (13 semaines comme le prototype, ou la saison
   entière plus tard), avec **au moins une pépite garantie dans le vivier** et la vérité en accéléré à la
   fin. Le joueur doit vivre le frisson gratuitement, sinon il n'achètera pas. Les autres clubs se voient,
   verrouillés.
2. **Achat unique « Carrière » vers 9,99 €** (le prix de FM Mobile quand il était payant ; à tester entre
   7,99 et 12,99 €) : tous les clubs, les saisons suivantes, la revente, les regrets, le mur des pépites,
   les offres d'emploi. La saison gratuite continue dans la carrière, sans rien perdre.
3. **Extensions à 3,99 – 4,99 €** : des **régions de recrutement**, chacune avec ses championnats, ses
   masques favoris et ses rivaux (« Le marché brésilien », « Les académies d'Afrique de l'Ouest »,
   « L'Europe de l'Est »). Puis **« Directeur sportif »** comme grosse extension (6,99 à 9,99 €), ou dans
   une **édition complète** vendue un peu moins cher que le total.
4. **Le défi hebdomadaire gratuit et en ligne** pour tout le monde, même sans achat : c'est l'outil qui fait
   revenir et parler du jeu, et il montre chaque semaine une pépite à ceux qui n'ont pas acheté.

### Ce qu'on ne vend jamais

- Un indice, une fourchette, un trait, la vérité d'un joueur.
- Un jour de plus, une activité de plus, une relance d'entretien.
- Un jeton « parole », de la confiance du club, de la réputation, de l'expérience de scout.
- Pas d'énergie, pas de minuteur, pas de pub, pas de tirage aléatoire payant.

La règle d'or de la conception (« vendre du temps et du confort, jamais la vérité ») devient plus stricte :
**on vend des endroits où chercher et des rôles à jouer, jamais un avantage pour trouver.**

### Un ordre de grandeur (hypothèse, à vérifier)

Pour fixer les idées, sans donnée sur un jeu comparable : avec **10 000 téléchargements** et **5 %**
d'acheteurs de la Carrière à 9,99 €, on vend 500 Carrières, soit environ **4 250 € nets** après la
commission de 15 % des magasins (petits développeurs). Si un acheteur sur trois prend une extension, on
ajoute environ 600 €. Le chiffre qui compte est donc **le nombre de téléchargements** : d'où l'intérêt du
défi hebdomadaire, du bouche-à-oreille et d'une éventuelle plateforme (Netflix, Apple Arcade). Le taux de
5 % est une hypothèse ; il se mesure dès la première version publiée.

---

## 15. Par quoi commencer, quand on décidera de coder

| Ordre | Quoi | Nouvelles règles | Effet |
|---|---|---|---|
| 1 | La pépite masquée (2 masques d'abord : Mal placé et Moral cassé), sa cote cachée, le carnet souligné | Peu : s'appuie sur le poste secondaire, le moral, la base, les signalements | Change le jeu |
| 2 | L'entretien qui part du dossier (questions tirées des notes, but de chaque personne) | Peu | Variété immédiate |
| 3 | L'agent : rencontre et négociation en trois échanges | Moyennes | Nouvelle phase |
| 4 | Le scout rival dans la tribune, ma parole | Moyennes | Tension |
| 5 | Matchs : « ce que je viens voir », duel nommé, bilan en trois lignes | Peu | Peaufine |
| 6 | Le rythme à trois vitesses et la saison 2 : revente, regrets, offres d'emploi (c'est aussi ce qu'on vend) | Importantes | Change le jeu |
| 7 | Directeur sportif | Importantes | À tester, extension |

Un test simple pour la première étape : faire jouer la saison de Rouen à 3 ou 4 personnes, avec une pépite
garantie, et regarder **combien la trouvent, et à quel indice**. Si personne ne la trouve, les indices sont
trop discrets ; si tout le monde la trouve, ils sont trop gros.

---

## Sources

- [Netflix Tudum : Football Manager 26 Mobile](https://www.netflix.com/tudum/articles/football-manager-26-mobile-game-news)
- [What's on Netflix : FM 2026 sur Netflix Games](https://www.whats-on-netflix.com/news/netflix-games/football-manager-2026-will-join-netflix-games-on-mobile-in-november-2025/)
- [What's on Netflix : FM 2027 Mobile](https://www.whats-on-netflix.com/news/netflix-games/football-manager-2027-mobile-netflix-release-date/)
- [App Store : Top Eleven](https://apps.apple.com/gb/app/id459035295)
- [Pocket Gamer : Top Eleven, mise à jour 2026](https://www.pocketgamer.com/top-eleven/2026-update/)
- [App Store : Soccer Manager 2026](https://apps.apple.com/us/app/id6449935779)
- [App Store : Football Club Management 2026](https://apps.apple.com/us/app/football-club-management-2026/id6752708527)
- [Pocket Gamer.biz : comment Choices monétise](https://www.pocketgamer.biz/how-does-choices-stories-you-play-monetise)
- [Pocket Gamer.biz : conception et monétisation de la fiction interactive](https://www.pocketgamer.biz/news/71419/devcom-2019-gamebooks-design-and-monetisation-tips-for-interactive-fiction/)
- [Mobilegamer.biz : lancer un jeu premium sur mobile](https://mobilegamer.biz/how-to-launch-a-premium-game-on-mobile/)
- [Android Developers : Game Trials](https://developer.android.com/games/distribute/game-trials)
- [Apple : modèles économiques des jeux (Meet with Apple)](https://developer.apple.com/videos/play/meet-with-apple/246)
- [MacRumors : Apple et les jeux premium (octobre 2026)](https://macrumors.com/2026/10/20/app-store-chief-explains-premium-games-push)
- [RevenueCat : State of Subscription Apps 2025](https://revenuecat.com/state-of-subscription-apps-2025)
- [Gamezebo : critique de Flick Kick Football Legends (pubs)](https://www.gamezebo.com/reviews/flick-kick-football-legends-review/)
