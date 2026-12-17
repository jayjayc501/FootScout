# Le monde de Foot Scout (`monde.js`)

Un seul fichier, sans dépendance, chargé par la page (`window.FS_MONDE`) et par les robots (Node).

## Les championnats de la saison 2026-27

29 divisions : trois par pays (France, Angleterre, Espagne, Allemagne, Italie, Portugal, Pays-Bas, Belgique).
Quand la troisième division se joue en groupes (Primera Federación, Serie C, Liga 3, Nationale 1), chaque groupe est une division :
les premiers de chaque groupe montent d'abord, puis les deuxièmes ; un club qui descend va dans le groupe le moins rempli
(de préférence celui d'où il vient). Les équipes B (réserves, U23, « Jong ») ne montent pas. Un groupe au nombre impair de clubs
a un club au repos à chaque journée.

| Pays | 1re division | 2e division | 3e division |
|---|---|---|---|
| France | Ligue 1 (18) | Ligue 2 (18) | Ligue 3 (18) |
| Angleterre | Premier League (20) | Championship (24) | League One (24) |
| Espagne | Liga (20) | Segunda División (22) | Primera Federación, 2 groupes de 20 |
| Allemagne | Bundesliga (18) | 2. Bundesliga (18) | 3. Liga (20) |
| Italie | Serie A (20) | Serie B (20) | Serie C, 3 gironi de 20 |
| Portugal | Liga Portugal (18) | Liga 2 (18) | Liga 3, 2 séries de 10 |
| Pays-Bas | Eredivisie (18) | Eerste Divisie (20) | Tweede Divisie (18) |
| Belgique | Pro League (18) | Challenger Pro League (15) | Nationale 1 : Flandre (16) et Wallonie-Bruxelles (12) |

Sous chaque troisième division, un « réservoir » de clubs amateurs réels fait monter les remplaçants.
Les moins sûres : Liga 3 (deux clubs de la série A supposés), la 3. Liga (reconstituée à partir des montées et descentes),
la Nationale 1 Wallonie-Bruxelles, et le nombre de descentes entre Eerste et Tweede Divisie (1, à vérifier).
Les revenus des divisions semi-professionnelles sont tirés entre deux bornes, du plus gros au plus modeste.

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

## Rayonnement, mérite et parachute (lot B, 17/12)

- `c.b` (la « taille » d'un club) est son **rayonnement** ; `FS_MONDE.rayon(c)` le donne de 0 à 100 sur l'échelle du monde.
- Chaque été il bouge **au mérite** : la place obtenue contre celle que promettait la force (`c.mer`), plus un bonus pour une coupe gagnée
  (Europe plus que national). Au-delà de 1,5 fois sa taille de départ, il monte trois fois moins vite (plafond souple) ; bornes 0,6 à 2 fois.
- Les revenus suivent : division × rayonnement × classement. Une **descente** donne une saison de parachute (les revenus baissent moins vite).
- Le budget du DS et l'enveloppe du recruteur viennent de ces revenus (20 %), chaque saison.
- L'histoire réelle des clubs (`histoire/<pays>.json` → `node outils/histoire.mjs` → `js/histoire.js`) donne l'ambition : places visées en plus
  de la force et priorité du président (FS_COM.ambition). Un club sans fiche = profil neutre.
