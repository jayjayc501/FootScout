# Carte du code de Club Mercato

Fabriquée par `node outils/carte.mjs` : ne pas l'écrire à la main, la relancer après chaque lot.
But : savoir quel fichier, et quelles lignes, lire avant de toucher à quelque chose (lire `sed -n 'A,Bp' fichier`, pas tout le fichier).

## Les fichiers, dans l'ordre de chargement (index.html)

| Fichier | Rôle |
|---|---|
| `index.html` | La page : en-tête, zones #top #main #foot #nav #ov, et la liste des scripts. Plus aucun code. |
| `style.css` | Tout le style (un seul fichier, chargé dans <head>). |
| `textes/fr.js` | Tous les textes du jeu en français (clés → textes ; listes = variantes au hasard). |
| `js/moteur.js` | Le moteur de match COMMUN (window.FS_MATCH) : le même pour tous les matchs (monde, recruteur, DS, coupes, barrages) : 6 tranches de 15 min, 4 lignes, styles qui se contrent, 5 changements, rotation, notes, joueur du mois. Chargé avant monde.js (et requis par monde.js dans Node). |
| `monde.js` | Le monde : championnats réels, clubs, revenus, nationalités par division (natsPour), calendrier, coupes (window.FS_MONDE). |
| `js/textes.js` | Moteur des textes : tt('clé', {variables}), tt.l (variantes), langue. Les textes eux-mêmes sont dans textes/fr.js. |
| `js/noms.js` | Les noms propres dans la langue choisie (window.FS_PROPRES) : clubs, joueurs, championnats, dates, guillemets, %, posés à l'AFFICHAGE (listes : textes/noms-<langue>.js). Le jeu garde les noms d'origine. [data-brut] = jamais touché. |
| `js/retraduire.js` | Une partie reprise dans une autre langue (window.FS_RETRAD) : les textes déjà écrits dans la sauvegarde sont retrouvés dans textes/ et réécrits. |
| `js/clubs.js` | N'importe quel club du monde : profil d'un club tiré de monde.js, écran de choix du club (window.FS_CLUBS). |
| `js/portraits.js` | Banque de visages : FS_PORTRAITS (liste des fichiers), LOOK (visages par nationalité), FS_PHOTO, FS_IMG. |
| `js/histoire.js` | Histoire réelle des clubs (window.FS_HISTOIRE) : FABRIQUÉ par node outils/histoire.mjs depuis histoire/<pays>.json, ne pas modifier à la main. |
| `js/commun.js` | Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois. |
| `js/son.js` | Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision ; réglages dans Mon compte (carriere.js). Fichiers dans son/. |
| `js/recruteur.js` | Tout le rôle de recruteur (scout), dans UN bloc { } : ses const/let ne sortent pas du fichier. Écrans = méthodes de l'objet VUES (ecran('nom', …)). |
| `js/ds.js` | Tout le rôle de directeur sportif, dans UN bloc { } : ses const/let ne sortent pas du fichier. |
| `js/carriere.js` | Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier). |
| `js/transitions.js` | Transitions douces entre écrans (les deux rôles). |

Outils : `robots/` (robots testeurs, voir docs/robots-et-apk.md), `cloudflare/` (serveur, sauvegardes, connexion), `outils/carte.mjs` (cette carte).
Au déploiement, cloudflare/scripts/preparer.mjs et .github/workflows/apk.yml copient index.html, style.css, js/, monde.js, textes/… : un nouveau fichier à la racine doit y être ajouté.

## js/moteur.js (230 lignes)

Le moteur de match COMMUN (window.FS_MATCH) : le même pour tous les matchs (monde, recruteur, DS, coupes, barrages) : 6 tranches de 15 min, 4 lignes, styles qui se contrent, 5 changements, rotation, notes, joueur du mois. Chargé avant monde.js (et requis par monde.js dans Node).

Sections :
- 162 · jouer un match

## js/textes.js (62 lignes)

Moteur des textes : tt('clé', {variables}), tt.l (variantes), langue. Les textes eux-mêmes sont dans textes/fr.js.

Sections :
- 1 · les textes du jeu : tous dans textes/<langue>.js, jamais en dur dans le code

## js/noms.js (86 lignes)

Les noms propres dans la langue choisie (window.FS_PROPRES) : clubs, joueurs, championnats, dates, guillemets, %, posés à l'AFFICHAGE (listes : textes/noms-<langue>.js). Le jeu garde les noms d'origine. [data-brut] = jamais touché.

Sections :
- 1 · les noms propres dans la langue choisie (clubs, villes, joueurs, contacts, championnats, coupes)

## js/retraduire.js (135 lignes)

Une partie reprise dans une autre langue (window.FS_RETRAD) : les textes déjà écrits dans la sauvegarde sont retrouvés dans textes/ et réécrits.

Sections :
- 1 · reprendre une partie dans une autre langue

## js/clubs.js (152 lignes)

N'importe quel club du monde : profil d'un club tiré de monde.js, écran de choix du club (window.FS_CLUBS).

Sections :
- 1 · n'importe quel club du monde : son profil tiré des vrais chiffres (monde.js), et l'écran de choix

## js/portraits.js (55 lignes)

Banque de visages : FS_PORTRAITS (liste des fichiers), LOOK (visages par nationalité), FS_PHOTO, FS_IMG.

Sections :
- 1 · visages : une banque de portraits réalistes (générés par IA, personnes fictives), dans portraits/

## js/histoire.js (4 lignes)

Histoire réelle des clubs (window.FS_HISTOIRE) : FABRIQUÉ par node outils/histoire.mjs depuis histoire/<pays>.json, ne pas modifier à la main.

## js/commun.js (845 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 100 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 131 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 233 · 24/12 (Jérome) : toucher un joueur, sur n'importe quel écran, ouvre SA fiche, toujours la même
- 513 · 15/12 : la vie du club, commune au recruteur et au DS
- 580 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)
- 645 · 20/12 (lot D) : le Club COMMUN au recruteur et au DS : la même barre d'onglets, le même onglet Club
- 756 · commun : la base des deux rôles (hasard, qualités, nationalités, championnats, clubs du départ, petits outils)

## js/son.js (63 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision ; réglages dans Mon compte (carriere.js). Fichiers dans son/.

## js/recruteur.js (4048 lignes)

Tout le rôle de recruteur (scout), dans UN bloc { } : ses const/let ne sortent pas du fichier. Écrans = méthodes de l'objet VUES (ecran('nom', …)).

Sections :
- 15 · le temps : 46 semaines, de S1 (début juillet) à S46 (mi-mai)
- 46 · âge : la question du rapport et la vérité
- 55 · génération des joueurs
- 121 · la pépite : le masque et le geste qui la trahit
- 134 · les matchs : un vrai calendrier par championnat
- 196 · les demandes du club : beaucoup au mercato, peu mais longues en saison
- 237 · 14/12 : hors mercato, la saison se joue mois par mois
- 468 · textes des notes
- 582 · affichage en étoiles : les notes sur 100 restent cachées
- 605 · entretiens : lieux, accroches, événements, signes, secrets
- 710 · les interlocuteurs d'un joueur : toujours lui, son entraîneur, son agent (presque toujours), puis trois proch…
- 831 · l'entretien change selon le joueur : sa situation, qui l'accompagne, ce qu'il cache
- 867 · la semaine, toujours affichée en haut
- 892 · simulation d'un match du joueur suivi
- 986 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 1003 · un nom cliquable, partout : ouvre la fiche rapide
- 1041 · rendu
- 1325 · règles du rapport : l'attente vient de l'effectif au poste
- 1395 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1616 · rendu
- 1617 · interface V4 : icônes, dates, en-têtes, cartes
- 1647 · interface V6 Premium
- 1673 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1716 · candidats d'une demande
- 1761 · navigation
- 1861 · morceaux communs
- 2131 · les écrans
- 3001 · Bureau : joueurs suivis, carrière, offres
- 3075 · 15/12 : l'onglet Club (22/12 : un seul terrain, une seule rangée d'onglets)
- 3139 · Réseau : un carnet de contacts
- 3372 · plusieurs saisons : ce que deviennent les joueurs
- 3497 · le monde du scout : la vraie division de ton club
- 3562 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : fenetre:20 · sudS:24 · jour0:25 · joff:26 · longS:27 · jourCarr:28 · fixerFenetres:29 · HIV:36 · sem:40 · periode:41 · H:43 · quand:44 · declinS:47 · declin:48 · verite:49 · tranche:50 · feeder:58 · genJoueur:61 · titreP:119 · cleDe:125 · eclairs:126 · hs:138 · calendrier:141 · coupeDe:157 · vacances:164 · matchDe:169 · quotaS:210 · estEtr:215 · quotaPlein:216 · quotaTag:218 · jokerOuvert:220 · suivrePerso:223 · moisK:242 · actFaites:243 · preMercato:245 · actRest:248 · phaseSaison:249 · prochainMercatoJ:250 · debutMoisSuivant:253 · sauterMois:254 · prochainMatchJ:260 · sauterMatch:261 · lgDuClub:268 · matchClub:269 · joueursAdv:271 · liguesZone:277 · joueursRep:278 · ouvertureGardes:284 · estPerso:295 · persoDe:296 · mesSuivis:297 · retirerPerso:298 · jDem:303 · genDemandes:304 · hiverAssure:328 · avanceDue:336 · demandesEte:337 · budgetSaison:342 · resteClub:347 · envDe:352 · envJ:362 · slotDe:364 · appliquerRaison:365 · absentXI:379 · raisonHtml:380 · creerDossier:381 · absorberGardes:406 · ouvrirDossier:416 · etatNeuf:422 · focus:435 · genPiste:441 · coteK:488 · prixK:490 · aPriori:491 · tierOf:492 · remplir:558 · htier:559 · moralFx:561 · fourchette:562 · fourchetteHors:573 · etH:585 · etA:586 · etT:587 · certi:588 · coul:589 · niveauFourchette:590 · statutTrait:598 · offreDe:656 · clubVend:658 · confie:659 · envie:660 · estFragile:661 · ficheSecrete:686 · titrePers:692 · agentDe:706 · aParle:709 · pickV:737 · parleLangue:742 · lignesDe:743 · dire:744 · enjeuQ:766 · hashI:767 · interDe:770 · lieuDe:800 · roleI:801 · photoI:802 · avaI:803 · connaissent:805 · signalReseau:811 · dejaAppele:814 · connusDe:815 · appeler:817 · garderContact:826 · profilDe:841 · questionsDossier:852 · ouverts:868 · evenementsDu:869 · semaineHtml:879 · finJour:890 · forceClub:894 · tierCtx:896 · probasMatch:898 · preparerMatch:908 · sequencesPiste:987 · nmL:1004 · sigDe:1008 · pictoDe:1010 · pastille:1020 · picto:1034 · noterTrait:1035 · jt:1043 · wob:1044 · seg:1051 · curve:1052 · circ:1053 · el:1054 · encre:1055 · croix:1070 · fleche:1071 · angle:1072 · terrain:1075 · cage:1098 · annot:1105 · couleurPitch:1106 · couleurTier:1107 · dessiner:1113 · tirSurCage:1264 · famille:1277 · opa:1286 · bande:1287 · ligne:1292 · carteFamilles:1297 · brancherFamilles:1311 · caractere:1320 · repere:1329 · recoAttendue:1331 · conf:1337 · envoyerRapport:1338 · signature:1346 · credDe:1373 · affaireAgent:1375 · finirSignature:1376 · argumentsNego:1397 · negoDS:1415 · jouerArg:1420 · planB:1434 · promis:1462 · bilanPromesses:1463 · sixMois:1472 · newsDue:1484 · ligneNouvelle:1486 · momentsDe:1490 · jugement:1491 · valPalier:1530 · transmettre:1531 · reponseDue:1545 · arriveeDe:1547 · arriveeTxt:1548 · promettreArrivee:1549 · arrivees:1554 · deuxiemeAvis:1563 · envoyerFin:1573 · avis2Bulle:1582 · msgDS:1589 · rapportAuto:1606 · icon:1633 · dateDe:1636 · jourLong:1637 · zoneTxt:1639 · titre:1640 · barsNiv:1642 · jPlus:1643 · dl:1644 · prochainMatchDe:1645 · lignesHtml:1653 · cap:1654 · jm:1655 · tagJ:1656 · H1:1657 · SH:1658 · tile:1659 · pctN:1660 · plur:1661 · posteNom:1662 · roleD:1664 · specScout:1675 · sauverScout:1682 · confirmerRecommencerScout:1692 · reprendreScout:1698 · lire:1717 · avec:1718 · nfDe:1719 · nObs:1720 · vuJouer:1721 · vuEnVrai:1722 · statutDe:1723 · peutActiver:1724 · activer:1725 · ecarter:1730 · courses:1737 · courseUrg:1752 · courseTag:1753 · confirmer:1754 · barre:1762 · foot:1781 · ecran:1788 · aller:1796 · retour:1797 · refaire:1798 · surpriseScout:1803 · suite:1805 · sauter:1834 · debug:1847 · besoin:1862 · reperes:1864 · cleJ:1868 · ouvrirJoueur:1869 · ficheLibre:1882 · memePosteOuvert:1896 · prixTag:1897 · statsDe:1900 · nivMoi:1901 · lignesStats:1902 · allerRapport:1904 · cloturer:1913 · ligneCand:1922 · cartePiste:1933 · brancherPistes:1945 · joursHtml:1951 · adversaireDu:1960 · sysClub:1970 · rangsClub:1971 · placesXI:1972 · postesClub:1973 · placeClub:1977 · coachClub:1980 · changerSysteme:1985 · changerCoach:2003 · departCoach:2022 · slotsXI:2030 · figurant:2037 · rechTxt:2042 · demandeAu:2043 · rangsXI:2044 · joueursClub:2051 · ageClub:2058 · carteClub:2059 · fichePosteClub:2062 · joueursDuJour:2071 · sigNote:2081 · ligneNote:2082 · ligneMk:2084 · marquables:2085 · drapeau:2087 · paysDe:2088 · marqueur:2090 · bouger:2105 · resumeMatch:2113 · carteResume:2130 · oeilOn:2134 · oeilSaison:2135 · btqHook:2137 · accueil:2141 · arrivees:2147 · coupes:2166 · bureau:2171 · aujourdhui:2190 · actions:2243 · contacts:2285 · demandes:2294 · mesSuivis:2309 · demande:2316 · comparer:2333 · vivier:2360 · rendus:2373 · pistes:2380 · fiche:2395 · avantMatch:2455 · match:2464 · visite:2560 · entretien:2604 · rapport:2753 · nego:2827 · decision:2841 · nouvelles:2856 · six:2864 · barrage:2875 · fete:2879 · finSaison:2884 · verite:2904 · bilan:2922 · accelere:2949 · reperer:2964 · ouverture:2976 · revue:2981 · suivis:3002 · archive:3017 · carriere:3032 · memoire:3039 · club:3076 · recrue:3098 · tempsForts:3108 · debuts:3113 · classements:3127 · reseau:3141 · contactJ:3156 · contactG:3167 · demJoueurs:3180 · appel:3188 · tuyau:3217 · info:3229 · ficheLegere:3233 · ouvrirDemande:3243 · allerStade:3247 · suivisListe:3252 · reseauDonnees:3264 · decisionDe:3281 · proches:3282 · tuyauxScout:3294 · donnerTuyau:3313 · rumeursScout:3336 · indicesHtml:3346 · contactNom:3352 · contactDe:3353 · clientsDe:3355 · carnet:3356 · niveauApres:3373 · coteApres:3379 · ieme:3380 · ouEst:3381 · majEffectif:3390 · revueCalc:3396 · statsRecrues:3439 · recrueSaison:3450 · nouvelleSaison:3473 · clubScout:3499 · FM:3500 · mondeAvance:3501 · rangClub:3502 · ficheClassement:3503 · finOuFete:3523 · mondeFinScout:3524 · blocMondeScout:3530 · moisS:3541 · voirRappel:3542 · appliquerMonde:3549 · niveauXI:3567 · forceScout:3568 · forcerClub:3569 · placeAttendue:3576 · objectifSaison:3581 · objTexte:3585 · mesRecrues:3587 · recrueDe:3599 · nivRecrue:3608 · posteRec:3611 · arriveeRecrue:3612 · resSaison:3623 · semRes:3624 · semF:3625 · bancP:3636 · equipeScout:3645 · butO:3668 · nomCle:3670 · joueDans:3679 · noteEquipe:3696 · noteEquipeSaison:3697 · matchCarte:3699 · tempsForts:3704 · debutsDus:3713 · joueurDuClub:3727 · matchDuJoueur:3734 · saisonsRecrue:3741 · carteDe:3751 · depuisRecrue:3753 · saisonRecrue:3754 · departsRecrues:3760 · clubNeuf:3783 · departTxt:3784 · resumeAccelere:3786 · remplirD:3804 · commencer:3805 · pc:3829 · classement:3831 · motMoral:3842 · repRole:3843 · reponse:3845 · scene:4012 · repCarriere:4024 · rangerPartie:4029 · poserPartie:4030 · adieuScout:4038 · effOffre:4040

## js/ds.js (3273 lignes)

Tout le rôle de directeur sportif, dans UN bloc { } : ses const/let ne sortent pas du fichier.

Sections :
- 25 · le jeu : l'entraîneur apporte un système, des principes et un profil voulu à chaque poste
- 56 · les clubs vus du bureau du DS
- 64 · le président : un profil caché
- 71 · les scouts : des notes cachées, comme un joueur
- 91 · le calendrier : 8 semaines d'été, 4 mois, 4 semaines d'hiver, 3 mois, bilan
- 130 · joueurs
- 222 · le centre de formation (22/12)
- 349 · le monde (monde.js) : les autres championnats jouent en même temps que nous
- 358 · calendrier aller-retour
- 369 · scouts
- 390 · entraîneurs
- 435 · l'équipe : composition, force, pourquoi
- 485 · 14/12 : calendrier par pays (monde.js) : coupes jouées dans le monde (tirages, tableaux, phase de ligue), quo…
- 603 · recrutement : rapports des scouts
- 704 · transferts
- 812 · le temps qui passe
- 903 · les jauges
- 968 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1124 · 1. accueil
- 1134 · 2. prise de fonction
- 1152 · les objectifs de la saison
- 1343 · 3. le bureau : quatre onglets
- 1687 · fiches
- 1822 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2174 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2232 · le temps qui avance
- 2235 · sauvegarde de la partie
- 2547 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2708 · événements : les décisions qui pèsent
- 3016 · les extraits vidéo envoyés par les scouts
- 3061 · le bilan de fin de saison
- 3132 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : zoneTxt:10 · pct:11 · avg:12 · avaJ:13 · nomc:14 · sysEffectif:21 · compo:22 · LIGNE:23 · fitRole:39 · roleVoulu:41 · fitJ:42 · fitCls:43 · fitTxt:44 · qualites:46 · phyFort:79 · moisN:89 · etapesV1:97 · etapesV2:108 · construireSteps:117 · calDS:124 · fermeDS:126 · jourDS:128 · genJ:132 · extrasJ:147 · signatureJ:156 · ambTxt:170 · tierDS:171 · observer:176 · obsDe:195 · remontees:199 · trSur:204 · blocVu:205 · valeur:214 · kSalDe:217 · salBrut:218 · setNiv:219 · vu:220 · acadBase:227 · acadCout:228 · acadSuiv:229 · acadArrivees:230 · acadPepite:231 · acadEnt:232 · jeuneAcad:233 · entrerCentre:239 · ouvrirCentre:243 · espoirFlou:245 · espoir:246 · espoirIdx:247 · espoirChip:249 · derniereAnnee:250 · salPro:251 · monterPro:253 · preter:260 · eteCentre:265 · reserviste:276 · reprendreCentre:282 · nouvellePartie:299 · clubDS:348 · syncLigues:351 · nEq:352 · jDe:354 · calendrier:359 · genScouts:371 · precVue:383 · genCoach:391 · planDe:410 · majPlan:420 · genCoachs:422 · planHtml:425 · enPlace:433 · dispo:436 · onzePour:440 · coachSys:459 · systemePour:460 · composer:469 · horsUE:487 · quotaInfo:488 · jouerCoupesDS:490 · coupesHtml:510 · ficheCoupe:511 · facteurs:517 · nivMatch:531 · equipeDS:532 · recuperer:538 · equipeAdv:543 · apresMatch:545 · jouerJournee:553 · dernierMatchDS:579 · tirage:584 · classement:585 · rang:586 · pourquoi:588 · rechType:606 · demTxt:607 · rechTete:609 · titulaireA:610 · duMonde:612 · genCandidat:618 · estimer:636 · horizonDe:655 · sonder:661 · agDe:667 · horizonA:668 · candidatDans:671 · genListe:676 · statsData:693 · rapportDe:694 · prochainMercato:707 · engageOffres:708 · deficitMax:710 · dispoT:711 · promettreVente:715 · jugerVente:716 · alerteDeficit:721 · prixCls:730 · prixBadge:731 · prixMot:732 · salF:734 · coutApres:735 · apresJanvier:737 · proba:738 · envieJ:745 · contreOffre:746 · mvt:754 · signer:755 · affaireAgent:770 · contratSigne:771 · vendre:778 · acheteurPour:792 · genOffres:798 · log:813 · tickMois:814 · verdictRecrue:849 · moisDepuis:860 · semDepuis:861 · niveauConnu:863 · niveauH:871 · integIdx:874 · integTxt:875 · bougerInteg:876 · noterBiais:892 · biaisVus:901 · climVal:913 · climIdx:914 · climCol:915 · photoClimat:916 · climatHtml:917 · budSal:923 · apresSal:925 · apresSalTxt:929 · barre:930 · budgetsHtml:931 · staffSal:947 · salJoueurs:948 · ratio:949 · projet:954 · mulPres:965 · bougerPres:966 · pIdx:969 · ETV:972 · starsH:973 · pal:974 · palR:975 · palC:976 · marge:977 · estTxt:978 · connuDS:981 · saisonJ:983 · estRecrue:988 · depuisJ:989 · tForme:999 · irrJ:1000 · ecartTxt:1003 · ecartC:1004 · placeTxt:1005 · teinterHaut:1017 · premiersOnglets:1019 · cadre:1020 · lierDans:1048 · modal:1054 · fermer:1065 · lienJ:1066 · lienC:1067 · lienS:1068 · connus:1070 · trouverJ:1071 · ouvrirJ:1072 · lier:1079 · ligneP:1087 · blocPoste:1098 · jauge:1108 · etoiles:1109 · ligneJ:1110 · tagsJ:1111 · accueil:1125 · president:1135 · posteFaible:1153 · ord:1157 · ordF:1158 · objTxt:1159 · pronostic:1161 · etatDesLieux:1170 · posteFaible:1187 · prioPres:1196 · exigence:1198 · soldeMercato:1199 · valEffectif:1200 · poolObjectifs:1201 · jeunesPro:1215 · etatObj:1229 · objIcone:1230 · poidsTag:1231 · bonusBudgetPris:1233 · objectifs:1237 · phCoach:1268 · bilanCoach:1270 · choixCoach:1281 · coutsProjet:1303 · budgetEcran:1306 · libSuite:1347 · hub:1351 · hub0:1371 · brancher:1393 · finsContrat:1414 · avisCoach:1415 · demandeProlo:1421 · ficheContrats:1422 · ctxPoste:1442 · aFaire:1448 · ongletClub:1467 · ficheBureau:1484 · rangsOnze:1502 · ongletEquipe:1507 · fichePoste:1516 · onglets:1528 · nNeufs:1530 · carteDemande:1531 · courteListe:1541 · ongletRapports:1545 · ongletRecrut:1560 · carteRapport:1574 · mercatoHtml:1580 · ongletJour:1593 · pretAcad:1604 · etatAcad:1605 · jeuneNeuf:1606 · acadNeuf:1607 · acadVu:1608 · acadBarre:1611 · acadHtml:1612 · ficheCentre:1622 · ficheJeune:1642 · ongletClubDS:1659 · ongletSaison:1670 · ficheJ:1688 · ficheScout:1727 · prixRech:1748 · prixMin:1749 · fourchTxt:1750 · fourch:1756 · nouvelleRecherche:1757 · repartir:1793 · rangVisite:1802 · quandRapport:1813 · hashC:1819 · nomAgent:1821 · nomPers:1824 · clubDe:1825 · phContact:1826 · normC:1830 · ancienAgent:1838 · contactAgent:1839 · ajouterContact:1840 · chargerReseau:1841 · scoutC:1860 · contactsDS:1861 · enJeu:1863 · connaitDS:1870 · connusPar:1871 · appele:1872 · signalDS:1873 · connBtn:1875 · rumeur:1876 · tuyau:1879 · appelTuyauDS:1889 · ongletReseau:1906 · clientsDS:1920 · ficheContact:1921 · appelDS:1934 · demJoueursDS:1960 · ficheListe:1989 · ficheRapport:2024 · ficheCible:2103 · ficheCoach:2120 · ficheOffre:2140 · blocVraiNiveau:2158 · voirVerdict:2164 · nomMonde:2176 · ligneTransfert:2177 · ficheMonde:2178 · mondeFinSaison:2201 · blocMondeBilan:2209 · voirPourquoi:2223 · FS_SAVE:2240 · packG:2504 · unpackG:2509 · sauver:2520 · lireSauvegarde:2525 · effacerSauvegarde:2526 · reprendre:2527 · confirmerRecommencer:2532 · suite:2539 · gardesDS:2550 · estGardeDS:2551 · garderDS:2552 · joueursRepDS:2558 · repererDS:2567 · ouvertureDS:2579 · avancer:2593 · surpriseDS:2671 · majJauges:2673 · resumeSemaine:2684 · resumeMois:2695 · decorEv:2712 · ev:2721 · lierH:2724 · ctxEvent:2730 · ecranEvent:2737 · carteEv:2758 · ficheProspect:2759 · P:2777 · evenements:2778 · evVenteCoach:2835 · evDecroche:2848 · evDiscours:2867 · evTournoi:2885 · evMiSaison:2898 · evCrise:2907 · renvoyer:2917 · evPromis:2928 · evBlessure:2937 · jeuneQuiPerce:2950 · evJeune:2951 · evProlong:2962 · evPresse:2971 · evSupporters:2980 · evReval:2988 · evPrep:2997 · evStar:3005 · voirMontage:3019 · bilan:3062 · anneeDS:3133 · anFin:3134 · forceEffectif:3136 · saisonSuivante:3137 · signerAccordsEte:3212 · interSaisonHtml:3224 · moisDS:3239 · voirRappel:3240 · adieuDS:3257 · effOffre:3259

## js/carriere.js (578 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle
- 378 · 21/12 : Mon compte : la partie, les sauvegardes, le compte Google, la confidentialité, supprimer le compte

Fonctions (nom:ligne) : h:4 · LOGO:7 · nommer:10 · estAdmin:19 · nouvellePartie:20 · jeuCarriere:29 · choixRole:34 · lireJ:67 · ecrireJ:68 · PAY:79 · SKU:80 · btq:85 · reserver:86 · prendreReserve:87 · consommerDepart:89 · departCarriere:92 · MO:96 · nivLg:97 · repNiv:101 · clubsNiv:102 · nivClub:108 · rangDiv:111 · clubsVers:112 · genOffres:117 · mvA:148 · infoOffre:149 · carr:159 · ecrireC:161 · carrPerso:162 · offres:191 · saisonsAu:267 · finSaison:271 · offreSurprise:294 · LIGUES_OK:311 · chargerPrix:314 · btqHtml:319 · acheter:336 · brancherBoutique:355 · boutique:363 · ongletBoutique:376 · enLigne:380 · ouvrirWeb:381 · fermerCompte:383 · compte:384 · liste:435 · migrerCarriere:448 · unique:466 · labSaison:473 · choix:477 · connexionObligatoire:536 · PLUG:553 · allerVersGoogle:554

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

