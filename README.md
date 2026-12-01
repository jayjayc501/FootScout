# Foot Scout


Document de conception complet : [docs/conception.md](docs/conception.md).

Jeu de gestion où l'on incarne un scout de football. Les règles de référence sont dans la fiche
« Règles chiffrées V1 : Foot Scout » (claude.ai).

## Prototype jouable : une saison (v13)

Une seule page web statique, `index.html`, sans serveur ni compte, jouable sur téléphone. Pour la lancer :
ouvrir `index.html` dans un navigateur. Le prototype v12 (deux semaines autour de Kofi) reste dans l'historique git.

1. **Choix du club** parmi cinq : FC Rouen 1899 (National), Grenoble Foot 38 (Ligue 2), FC Famalicão (Liga Portugal),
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

La saison couvre juillet, août et septembre (13 semaines, 8 demandes) : le mercato, le début du championnat, puis
une période plus creuse. On ne peut signer un joueur que si on l'a vu jouer (en match ou en vidéo) et si on a parlé
à quelqu'un (lui, sa famille ou son entraîneur). En haut : trois onglets (Semaine, Dossiers, Fiche), les cartouches
de la semaine sont repliées au départ, le terrain est réduit pendant les matchs.

Chaque dossier porte le poste recherché. On peut chercher d'autres joueurs dans la base une fois par semaine, et
faire d'une piste le joueur principal du dossier (ce qu'on sait du premier est gardé). Toucher un nom, n'importe où,
ouvre sa fiche rapide. Une mi-temps dure environ 5 secondes, les séquences d'une piste aussi.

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

### Plan B et signalements

- **Plan B** : dans le rapport, on choisit au plus un nom de sa liste, déjà vu jouer. Si le joueur recommandé ne signe
  pas, le club tente le plan B (offre à 90 % de sa cote, refus possible). Un plan B signé compte dans le bilan
  (+6 s'il dépasse le titulaire de 3, +2 s'il passe le remplaçant, −5 sinon).
- **Signaler au club** : à la fin d'un match, un joueur repéré hors de la demande peut être signalé (un par semaine).
  Il rejoint la liste pour qu'on aille le revoir. En fin de saison : trouvaille +6 s'il a été revu (+3 sinon) et
  +3 de réputation, bon joueur +2 (+1), pas au niveau −2.
- Textes raccourcis, en-tête, onglets et calendrier plus compacts, détail de la signature replié.

### Test rapide

Ajouter `#rapide` à l'adresse pour des matchs 8 fois plus rapides. Le bouton « debug » en haut à droite permet de
passer un jour, d'aller au lundi suivant ou à la prochaine échéance, de rendre les dossiers ouverts en rapport
automatique, ou de sauter à la fin de saison. Il ne montre jamais la vérité d'un joueur. Pendant un match, « ⏩ Tout »
affiche toutes les actions d'un coup.

### Simplifications du prototype

- Pas de gardien ; portraits remplacés par des initiales (pas d'image Kling par joueur).
- Expérience du scout fixée à 2 (bruit 9) ; pas encore de progression.
- La vérité est calculée directement (pas de saisons simulées) ; le rival est tiré parmi trois ou quatre clubs.
- Un trait se montre 1 fois sur 2 quand la situation se présente (1 fois sur 3 dans la fiche).
