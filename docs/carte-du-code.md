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
| `js/serveur.js` | Le lien avec le serveur (window.FS_SRV) : appels /api (fetch sur le site, CapacitorHttp dans l'appli qui contient le jeu), compte gardé pour jouer sans internet, stockage des parties sur l'appareil (IndexedDB), journal hors ligne. La sauvegarde elle-même (envoi au retour du réseau, deux appareils) : FS_SAVE dans js/ds.js. |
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

## js/commun.js (911 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 100 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 131 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 234 · 24/12 (Jérome) : toucher un joueur, sur n'importe quel écran, ouvre SA fiche, toujours la même
- 454 · 27/12 : les packs découverte de la boutique, communs aux deux rôles
- 470 · 27/12 : « Mes signatures », commun aux deux rôles
- 579 · 15/12 : la vie du club, commune au recruteur et au DS
- 646 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)
- 711 · 20/12 (lot D) : le Club COMMUN au recruteur et au DS : la même barre d'onglets, le même onglet Club
- 822 · commun : la base des deux rôles (hasard, qualités, nationalités, championnats, clubs du départ, petits outils)

## js/son.js (63 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision ; réglages dans Mon compte (carriere.js). Fichiers dans son/.

## js/serveur.js (88 lignes)

Le lien avec le serveur (window.FS_SRV) : appels /api (fetch sur le site, CapacitorHttp dans l'appli qui contient le jeu), compte gardé pour jouer sans internet, stockage des parties sur l'appareil (IndexedDB), journal hors ligne. La sauvegarde elle-même (envoi au retour du réseau, deux appareils) : FS_SAVE dans js/ds.js.

Sections :
- 1 · 28/12 : le lien avec le serveur (sauvegarde en ligne, compte, journal), et le stockage de l'appareil

## js/recruteur.js (4067 lignes)

Tout le rôle de recruteur (scout), dans UN bloc { } : ses const/let ne sortent pas du fichier. Écrans = méthodes de l'objet VUES (ecran('nom', …)).

Sections :
- 15 · le temps : 46 semaines, de S1 (début juillet) à S46 (mi-mai)
- 46 · âge : la question du rapport et la vérité
- 55 · génération des joueurs
- 121 · la pépite : le masque et le geste qui la trahit
- 134 · les matchs : un vrai calendrier par championnat
- 196 · les demandes du club : beaucoup au mercato, peu mais longues en saison
- 237 · 14/12 : hors mercato, la saison se joue mois par mois
- 471 · textes des notes
- 585 · affichage en étoiles : les notes sur 100 restent cachées
- 608 · entretiens : lieux, accroches, événements, signes, secrets
- 713 · les interlocuteurs d'un joueur : toujours lui, son entraîneur, son agent (presque toujours), puis trois proch…
- 834 · l'entretien change selon le joueur : sa situation, qui l'accompagne, ce qu'il cache
- 870 · la semaine, toujours affichée en haut
- 895 · simulation d'un match du joueur suivi
- 989 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 1006 · un nom cliquable, partout : ouvre la fiche rapide
- 1044 · rendu
- 1328 · règles du rapport : l'attente vient de l'effectif au poste
- 1398 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1619 · rendu
- 1620 · interface V4 : icônes, dates, en-têtes, cartes
- 1650 · interface V6 Premium
- 1676 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1732 · candidats d'une demande
- 1777 · navigation
- 1877 · morceaux communs
- 2147 · les écrans
- 3019 · Bureau : joueurs suivis, carrière, offres
- 3093 · 15/12 : l'onglet Club (22/12 : un seul terrain, une seule rangée d'onglets)
- 3157 · Réseau : un carnet de contacts
- 3390 · plusieurs saisons : ce que deviennent les joueurs
- 3515 · le monde du scout : la vraie division de ton club
- 3580 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : fenetre:20 · sudS:24 · jour0:25 · joff:26 · longS:27 · jourCarr:28 · fixerFenetres:29 · HIV:36 · sem:40 · periode:41 · H:43 · quand:44 · declinS:47 · declin:48 · verite:49 · tranche:50 · feeder:58 · genJoueur:61 · titreP:119 · cleDe:125 · eclairs:126 · hs:138 · calendrier:141 · coupeDe:157 · vacances:164 · matchDe:169 · quotaS:210 · estEtr:215 · quotaPlein:216 · quotaTag:218 · jokerOuvert:220 · suivrePerso:223 · moisK:242 · actFaites:243 · preMercato:245 · actRest:248 · phaseSaison:249 · prochainMercatoJ:250 · debutMoisSuivant:253 · sauterMois:254 · prochainMatchJ:260 · sauterMatch:261 · lgDuClub:268 · matchClub:269 · joueursAdv:271 · liguesZone:277 · paysClub:278 · joueursRep:279 · ouvertureGardes:287 · estPerso:298 · persoDe:299 · mesSuivis:300 · retirerPerso:301 · jDem:306 · genDemandes:307 · hiverAssure:331 · avanceDue:339 · demandesEte:340 · budgetSaison:345 · resteClub:350 · envDe:355 · envJ:365 · slotDe:367 · appliquerRaison:368 · absentXI:382 · raisonHtml:383 · creerDossier:384 · absorberGardes:409 · ouvrirDossier:419 · etatNeuf:425 · focus:438 · genPiste:444 · coteK:491 · prixK:493 · aPriori:494 · tierOf:495 · remplir:561 · htier:562 · moralFx:564 · fourchette:565 · fourchetteHors:576 · etH:588 · etA:589 · etT:590 · certi:591 · coul:592 · niveauFourchette:593 · statutTrait:601 · offreDe:659 · clubVend:661 · confie:662 · envie:663 · estFragile:664 · ficheSecrete:689 · titrePers:695 · agentDe:709 · aParle:712 · pickV:740 · parleLangue:745 · lignesDe:746 · dire:747 · enjeuQ:769 · hashI:770 · interDe:773 · lieuDe:803 · roleI:804 · photoI:805 · avaI:806 · connaissent:808 · signalReseau:814 · dejaAppele:817 · connusDe:818 · appeler:820 · garderContact:829 · profilDe:844 · questionsDossier:855 · ouverts:871 · evenementsDu:872 · semaineHtml:882 · finJour:893 · forceClub:897 · tierCtx:899 · probasMatch:901 · preparerMatch:911 · sequencesPiste:990 · nmL:1007 · sigDe:1011 · pictoDe:1013 · pastille:1023 · picto:1037 · noterTrait:1038 · jt:1046 · wob:1047 · seg:1054 · curve:1055 · circ:1056 · el:1057 · encre:1058 · croix:1073 · fleche:1074 · angle:1075 · terrain:1078 · cage:1101 · annot:1108 · couleurPitch:1109 · couleurTier:1110 · dessiner:1116 · tirSurCage:1267 · famille:1280 · opa:1289 · bande:1290 · ligne:1295 · carteFamilles:1300 · brancherFamilles:1314 · caractere:1323 · repere:1332 · recoAttendue:1334 · conf:1340 · envoyerRapport:1341 · signature:1349 · credDe:1376 · affaireAgent:1378 · finirSignature:1379 · argumentsNego:1400 · negoDS:1418 · jouerArg:1423 · planB:1437 · promis:1465 · bilanPromesses:1466 · sixMois:1475 · newsDue:1487 · ligneNouvelle:1489 · momentsDe:1493 · jugement:1494 · valPalier:1533 · transmettre:1534 · reponseDue:1548 · arriveeDe:1550 · arriveeTxt:1551 · promettreArrivee:1552 · arrivees:1557 · deuxiemeAvis:1566 · envoyerFin:1576 · avis2Bulle:1585 · msgDS:1592 · rapportAuto:1609 · icon:1636 · dateDe:1639 · jourLong:1640 · zoneTxt:1642 · titre:1643 · barsNiv:1645 · jPlus:1646 · dl:1647 · prochainMatchDe:1648 · lignesHtml:1656 · cap:1657 · jm:1658 · tagJ:1659 · H1:1660 · SH:1661 · tile:1662 · pctN:1663 · plur:1664 · posteNom:1665 · roleD:1667 · specScout:1678 · majSigna:1686 · sauverScout:1697 · confirmerRecommencerScout:1708 · reprendreScout:1714 · lire:1733 · avec:1734 · nfDe:1735 · nObs:1736 · vuJouer:1737 · vuEnVrai:1738 · statutDe:1739 · peutActiver:1740 · activer:1741 · ecarter:1746 · courses:1753 · courseUrg:1768 · courseTag:1769 · confirmer:1770 · barre:1778 · foot:1797 · ecran:1804 · aller:1812 · retour:1813 · refaire:1814 · surpriseScout:1819 · suite:1821 · sauter:1850 · debug:1863 · besoin:1878 · reperes:1880 · cleJ:1884 · ouvrirJoueur:1885 · ficheLibre:1898 · memePosteOuvert:1912 · prixTag:1913 · statsDe:1916 · nivMoi:1917 · lignesStats:1918 · allerRapport:1920 · cloturer:1929 · ligneCand:1938 · cartePiste:1949 · brancherPistes:1961 · joursHtml:1967 · adversaireDu:1976 · sysClub:1986 · rangsClub:1987 · placesXI:1988 · postesClub:1989 · placeClub:1993 · coachClub:1996 · changerSysteme:2001 · changerCoach:2019 · departCoach:2038 · slotsXI:2046 · figurant:2053 · rechTxt:2058 · demandeAu:2059 · rangsXI:2060 · joueursClub:2067 · ageClub:2074 · carteClub:2075 · fichePosteClub:2078 · joueursDuJour:2087 · sigNote:2097 · ligneNote:2098 · ligneMk:2100 · marquables:2101 · drapeau:2103 · paysDe:2104 · marqueur:2106 · bouger:2121 · resumeMatch:2129 · carteResume:2146 · btqHook:2150 · boutique:2153 · accueil:2159 · arrivees:2165 · coupes:2184 · bureau:2189 · aujourdhui:2209 · actions:2261 · contacts:2303 · demandes:2312 · mesSuivis:2327 · demande:2334 · comparer:2351 · vivier:2378 · rendus:2391 · pistes:2398 · fiche:2413 · avantMatch:2473 · match:2482 · visite:2578 · entretien:2622 · rapport:2771 · nego:2845 · decision:2859 · nouvelles:2874 · six:2882 · barrage:2893 · fete:2897 · finSaison:2902 · verite:2922 · bilan:2940 · accelere:2967 · reperer:2982 · ouverture:2994 · revue:2999 · suivis:3020 · archive:3035 · carriere:3050 · memoire:3057 · club:3094 · recrue:3116 · tempsForts:3126 · debuts:3131 · classements:3145 · reseau:3159 · contactJ:3174 · contactG:3185 · demJoueurs:3198 · appel:3206 · tuyau:3235 · info:3247 · ficheLegere:3251 · ouvrirDemande:3261 · allerStade:3265 · suivisListe:3270 · reseauDonnees:3282 · decisionDe:3299 · proches:3300 · tuyauxScout:3312 · donnerTuyau:3331 · rumeursScout:3354 · indicesHtml:3364 · contactNom:3370 · contactDe:3371 · clientsDe:3373 · carnet:3374 · niveauApres:3391 · coteApres:3397 · ieme:3398 · ouEst:3399 · majEffectif:3408 · revueCalc:3414 · statsRecrues:3457 · recrueSaison:3468 · nouvelleSaison:3491 · clubScout:3517 · FM:3518 · mondeAvance:3519 · rangClub:3520 · ficheClassement:3521 · finOuFete:3541 · mondeFinScout:3542 · blocMondeScout:3548 · moisS:3559 · voirRappel:3560 · appliquerMonde:3567 · niveauXI:3585 · forceScout:3586 · forcerClub:3587 · placeAttendue:3594 · objectifSaison:3599 · objTexte:3603 · mesRecrues:3605 · recrueDe:3617 · nivRecrue:3626 · posteRec:3629 · arriveeRecrue:3630 · resSaison:3641 · semRes:3642 · semF:3643 · bancP:3654 · equipeScout:3663 · butO:3686 · nomCle:3688 · joueDans:3697 · noteEquipe:3714 · noteEquipeSaison:3715 · matchCarte:3717 · tempsForts:3722 · debutsDus:3731 · joueurDuClub:3745 · matchDuJoueur:3752 · saisonsRecrue:3759 · carteDe:3769 · depuisRecrue:3771 · saisonRecrue:3772 · departsRecrues:3778 · clubNeuf:3801 · departTxt:3802 · resumeAccelere:3804 · remplirD:3822 · commencer:3823 · pc:3847 · classement:3849 · motMoral:3860 · repRole:3861 · reponse:3863 · scene:4030 · repCarriere:4042 · rangerPartie:4047 · poserPartie:4048 · adieuScout:4056 · effOffre:4058

## js/ds.js (3412 lignes)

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
- 813 · le temps qui passe
- 904 · les jauges
- 969 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1125 · 1. accueil
- 1135 · 2. prise de fonction
- 1153 · les objectifs de la saison
- 1349 · 3. le bureau : quatre onglets
- 1693 · fiches
- 1828 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2178 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2236 · le temps qui avance
- 2239 · sauvegarde de la partie
- 2679 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2841 · événements : les décisions qui pèsent
- 3154 · les extraits vidéo envoyés par les scouts
- 3199 · le bilan de fin de saison
- 3270 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : zoneTxt:10 · pct:11 · avg:12 · avaJ:13 · nomc:14 · sysEffectif:21 · compo:22 · LIGNE:23 · fitRole:39 · roleVoulu:41 · fitJ:42 · fitCls:43 · fitTxt:44 · qualites:46 · phyFort:79 · moisN:89 · etapesV1:97 · etapesV2:108 · construireSteps:117 · calDS:124 · fermeDS:126 · jourDS:128 · genJ:132 · extrasJ:147 · signatureJ:156 · ambTxt:170 · tierDS:171 · observer:176 · obsDe:195 · remontees:199 · trSur:204 · blocVu:205 · valeur:214 · kSalDe:217 · salBrut:218 · setNiv:219 · vu:220 · acadBase:227 · acadCout:228 · acadSuiv:229 · acadArrivees:230 · acadPepite:231 · acadEnt:232 · jeuneAcad:233 · entrerCentre:239 · ouvrirCentre:243 · espoirFlou:245 · espoir:246 · espoirIdx:247 · espoirChip:249 · derniereAnnee:250 · salPro:251 · monterPro:253 · preter:260 · eteCentre:265 · reserviste:276 · reprendreCentre:282 · nouvellePartie:299 · clubDS:348 · syncLigues:351 · nEq:352 · jDe:354 · calendrier:359 · genScouts:371 · precVue:383 · genCoach:391 · planDe:410 · majPlan:420 · genCoachs:422 · planHtml:425 · enPlace:433 · dispo:436 · onzePour:440 · coachSys:459 · systemePour:460 · composer:469 · horsUE:487 · quotaInfo:488 · jouerCoupesDS:490 · coupesHtml:510 · ficheCoupe:511 · facteurs:517 · nivMatch:531 · equipeDS:532 · recuperer:538 · equipeAdv:543 · apresMatch:545 · jouerJournee:553 · dernierMatchDS:579 · tirage:584 · classement:585 · rang:586 · pourquoi:588 · rechType:606 · demTxt:607 · rechTete:609 · titulaireA:610 · duMonde:612 · genCandidat:618 · estimer:636 · horizonDe:655 · sonder:661 · agDe:667 · horizonA:668 · candidatDans:671 · genListe:676 · statsData:693 · rapportDe:694 · prochainMercato:707 · engageOffres:708 · deficitMax:710 · dispoT:711 · promettreVente:715 · jugerVente:716 · alerteDeficit:721 · prixCls:730 · prixBadge:731 · prixMot:732 · salF:734 · coutApres:735 · apresJanvier:737 · proba:738 · envieJ:745 · contreOffre:746 · mvt:754 · signer:755 · affaireAgent:771 · contratSigne:772 · vendre:779 · acheteurPour:793 · genOffres:799 · log:814 · tickMois:815 · verdictRecrue:850 · moisDepuis:861 · semDepuis:862 · niveauConnu:864 · niveauH:872 · integIdx:875 · integTxt:876 · bougerInteg:877 · noterBiais:893 · biaisVus:902 · climVal:914 · climIdx:915 · climCol:916 · photoClimat:917 · climatHtml:918 · budSal:924 · apresSal:926 · apresSalTxt:930 · barre:931 · budgetsHtml:932 · staffSal:948 · salJoueurs:949 · ratio:950 · projet:955 · mulPres:966 · bougerPres:967 · pIdx:970 · ETV:973 · starsH:974 · pal:975 · palR:976 · palC:977 · marge:978 · estTxt:979 · connuDS:982 · saisonJ:984 · estRecrue:989 · depuisJ:990 · tForme:1000 · irrJ:1001 · ecartTxt:1004 · ecartC:1005 · placeTxt:1006 · teinterHaut:1018 · premiersOnglets:1020 · cadre:1021 · lierDans:1049 · modal:1055 · fermer:1066 · lienJ:1067 · lienC:1068 · lienS:1069 · connus:1071 · trouverJ:1072 · ouvrirJ:1073 · lier:1080 · ligneP:1088 · blocPoste:1099 · jauge:1109 · etoiles:1110 · ligneJ:1111 · tagsJ:1112 · accueil:1126 · president:1136 · posteFaible:1154 · ord:1158 · ordF:1159 · objTxt:1160 · pronostic:1162 · etatDesLieux:1171 · posteFaible:1188 · prioPres:1197 · exigence:1199 · soldeMercato:1200 · valEffectif:1201 · poolObjectifs:1202 · jeunesPro:1216 · etatObj:1230 · objIcone:1231 · poidsTag:1232 · btqCtx:1234 · bonusBudgetPris:1239 · objectifs:1243 · phCoach:1274 · bilanCoach:1276 · choixCoach:1287 · coutsProjet:1309 · budgetEcran:1312 · libSuite:1353 · hub:1357 · hub0:1377 · brancher:1399 · finsContrat:1420 · avisCoach:1421 · demandeProlo:1427 · ficheContrats:1428 · ctxPoste:1448 · aFaire:1454 · ongletClub:1473 · ficheBureau:1490 · rangsOnze:1508 · ongletEquipe:1513 · fichePoste:1522 · onglets:1534 · nNeufs:1536 · carteDemande:1537 · courteListe:1547 · ongletRapports:1551 · ongletRecrut:1566 · carteRapport:1580 · mercatoHtml:1586 · ongletJour:1599 · pretAcad:1610 · etatAcad:1611 · jeuneNeuf:1612 · acadNeuf:1613 · acadVu:1614 · acadBarre:1617 · acadHtml:1618 · ficheCentre:1628 · ficheJeune:1648 · ongletClubDS:1665 · ongletSaison:1676 · ficheJ:1694 · ficheScout:1733 · prixRech:1754 · prixMin:1755 · fourchTxt:1756 · fourch:1762 · nouvelleRecherche:1763 · repartir:1799 · rangVisite:1808 · quandRapport:1819 · hashC:1825 · nomAgent:1827 · nomPers:1830 · clubDe:1831 · phContact:1832 · normC:1836 · ancienAgent:1844 · contactAgent:1845 · ajouterContact:1846 · chargerReseau:1847 · scoutC:1866 · contactsDS:1867 · enJeu:1869 · connaitDS:1876 · connusPar:1877 · appele:1878 · signalDS:1879 · connBtn:1881 · rumeur:1882 · tuyau:1885 · appelTuyauDS:1895 · ongletReseau:1912 · clientsDS:1926 · ficheContact:1927 · appelDS:1940 · demJoueursDS:1966 · ficheListe:1995 · ficheRapport:2030 · ficheCible:2107 · ficheCoach:2124 · ficheOffre:2144 · blocVraiNiveau:2162 · voirVerdict:2168 · nomMonde:2180 · ligneTransfert:2181 · ficheMonde:2182 · mondeFinSaison:2205 · blocMondeBilan:2213 · voirPourquoi:2227 · FS_SAVE:2244 · packG:2624 · unpackG:2629 · majSigna:2641 · pageSignaDS:2650 · sauver:2651 · lireSauvegarde:2657 · effacerSauvegarde:2658 · reprendre:2659 · confirmerRecommencer:2664 · suite:2671 · gardesDS:2682 · estGardeDS:2683 · garderDS:2684 · joueursRepDS:2690 · repererDS:2700 · ouvertureDS:2712 · avancer:2726 · surpriseDS:2804 · majJauges:2806 · resumeSemaine:2817 · resumeMois:2828 · decorEv:2845 · ev:2854 · lierH:2857 · ctxEvent:2863 · ecranEvent:2870 · carteEv:2891 · ficheProspect:2892 · P:2910 · evenements:2911 · evVenteCoach:2968 · evDecroche:2981 · evDiscours:3000 · evTournoi:3018 · evMiSaison:3031 · evCrise:3040 · renvoyer:3050 · evPromis:3061 · evBlessure:3070 · jeuneQuiPerce:3083 · evJeune:3084 · avisProlo:3096 · evProlong:3100 · evPresse:3109 · evSupporters:3118 · evReval:3126 · evPrep:3135 · evStar:3143 · voirMontage:3157 · bilan:3200 · anneeDS:3271 · anFin:3272 · forceEffectif:3274 · saisonSuivante:3275 · signerAccordsEte:3350 · interSaisonHtml:3362 · moisDS:3377 · voirRappel:3378 · adieuDS:3395 · effOffre:3397

## js/carriere.js (627 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle
- 402 · 21/12 : Mon compte : la partie, les sauvegardes, le compte Google, la confidentialité, supprimer le compte

Fonctions (nom:ligne) : h:4 · LOGO:6 · nommer:9 · estAdmin:18 · nouvellePartie:19 · jeuCarriere:28 · choixRole:33 · lireJ:67 · ecrireJ:68 · PACK:78 · btqDispo:79 · PAY:87 · SKU:88 · btq:93 · reserver:94 · prendreReserve:95 · consommerDepart:97 · departCarriere:100 · MO:105 · nivLg:106 · repNiv:110 · clubsNiv:111 · nivClub:117 · rangDiv:120 · clubsVers:121 · genOffres:126 · mvA:158 · infoOffre:159 · carr:169 · ecrireC:171 · carrPerso:172 · offres:201 · saisonsAu:287 · finSaison:291 · offreSurprise:314 · LIGUES_OK:331 · chargerPrix:334 · btqHtml:339 · acheter:357 · btqBandeau:377 · brancherBoutique:378 · boutique:387 · ongletBoutique:400 · enLigne:404 · ouvrirWeb:405 · fermerCompte:407 · compte:408 · liste:462 · migrerCarriere:475 · unique:493 · labSaison:500 · choix:504 · deuxVersions:558 · connexionObligatoire:572 · PLUG:595 · allerVersGoogle:596 · aConnecter:618

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

