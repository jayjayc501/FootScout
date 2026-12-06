# Le monde de Foot Scout (`monde.js`)

Un seul fichier, sans dépendance, chargé par la page (`window.FS_MONDE`) et par les robots (Node).

## Les championnats de la saison 2026-27

| Code | Championnat | Clubs | Niveau de référence | Monte vers / descend vers |
|---|---|---|---|---|
| L1 | Ligue 1 | 18 | 75 | — / Ligue 2 (2 + barrage) |
| L2 | Ligue 2 | 18 | 64 | Ligue 1 / Ligue 3 (2 + barrage) |
| N | Ligue 3 | 18 | 58 | Ligue 2 / réservoir National 2 (3) |
| PL | Premier League | 20 | 82 | — / réservoir Championship (3) |
| LL | Liga | 20 | 80 | — / réservoir Segunda (3) |
| BL | Bundesliga | 18 | 79 | — / réservoir 2. Bundesliga (2 + barrage) |
| NL | Eredivisie | 18 | 73 | — / réservoir Eerste Divisie (1 + barrage) |
| BE | Pro League | 18 | 70 | — / réservoir Challenger Pro League (2) |
| LP | Liga Portugal | 18 | 71 | — / Liga 2 (2 + barrage) |
| LP2 | Liga 2 | 18 | 62 | Liga Portugal / réservoir Liga 3 (2) ; les équipes B ne montent pas |

Les listes de clubs viennent des compositions annoncées pour 2026-27 (presse sportive et sites des ligues, décembre 2026).
La liste de Liga 2 (Portugal) est la moins sûre : quelques clubs peuvent différer de la réalité.
Les revenus sont des **ordres de grandeur estimés** (droits TV, billetterie, sponsors), pas des chiffres officiels.
Pour l'instant, les vrais noms de clubs sont utilisés (décision de Jérome, 6 décembre) ; les droits seront à revoir avant une version payante. Aucun logo officiel.

## Le moteur

- **Niveau d'un club** : la moyenne de ses onze meilleurs joueurs. Le niveau qu'il peut tenir dépend de son argent :
  niveau de la division + 3,8 × ln(revenus / revenus médians de la division), borné.
- **Match** : le même modèle que le jeu du directeur sportif (écart de niveau, avantage du terrain, buts tirés au sort).
- **Fin de saison** : montées et descentes, barrages aller-retour, puis l'argent : 70 % des revenus de l'an passé
  et 30 % de ce que rapporte la nouvelle place (division et classement), selon la « taille » du club (public, ville).
- **Joueurs** : chaque club a 25 joueurs (âge, niveau, potentiel, poste, nationalité). Chaque été, les jeunes progressent
  vers leur potentiel, les plus de 29 ans déclinent, certains arrêtent, le centre de formation comble les départs.
- **Marché** : un club plus faible que ce que permet son argent achète, chez des clubs plus modestes, des joueurs meilleurs
  que son onze ; le vendeur encaisse et lance un jeune.

## Le robot « 10 saisons »

`node robots/monde.mjs [--graines 20] [--saisons 10]` : quelques secondes. Le rapport (`robots/rapport-monde.md`) donne les
dérives de niveau et de revenus par championnat, le taux de promus qui redescendent, les grands clubs qui restent en haut,
le lien argent ↔ classement, les champions, et une France saison par saison. Il échoue si :

- un championnat change de nombre de clubs, un club est en double, des revenus ou un niveau sont impossibles ;
- le niveau moyen d'un championnat dérive de plus de 2,5 points, ou ses revenus de plus de 35 %, en 10 saisons ;
- l'âge moyen sort de 23,5 à 28 ans ;
- moins de 10 % ou plus de 75 % des promus redescendent aussitôt ;
- les trois plus riches de chaque grand championnat y passent moins de 90 % des saisons ;
- l'argent n'explique presque plus le classement (corrélation sous 0,35).
