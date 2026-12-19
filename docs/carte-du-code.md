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
| `js/clubs.js` | N'importe quel club du monde : profil d'un club tiré de monde.js, écran de choix du club (window.FS_CLUBS). |
| `js/portraits.js` | Banque de visages : FS_PORTRAITS (liste des fichiers), LOOK (visages par nationalité), FS_PHOTO, FS_IMG. |
| `js/histoire.js` | Histoire réelle des clubs (window.FS_HISTOIRE) : FABRIQUÉ par node outils/histoire.mjs depuis histoire/<pays>.json, ne pas modifier à la main. |
| `js/commun.js` | Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois. |
| `js/son.js` | Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision, bouton du haut. Fichiers dans son/. |
| `js/recruteur.js` | Tout le rôle de recruteur (scout), dans UN bloc { } : ses const/let ne sortent pas du fichier. Écrans = méthodes de l'objet VUES (ecran('nom', …)). |
| `js/ds.js` | Tout le rôle de directeur sportif, dans UN bloc { } : ses const/let ne sortent pas du fichier. |
| `js/carriere.js` | Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier). |
| `js/transitions.js` | Transitions douces entre écrans (les deux rôles). |

Outils : `robots/` (robots testeurs, voir docs/robots-et-apk.md), `cloudflare/` (serveur, sauvegardes, connexion), `outils/carte.mjs` (cette carte).
Au déploiement, cloudflare/scripts/preparer.mjs et .github/workflows/apk.yml copient index.html, style.css, js/, monde.js, textes/… : un nouveau fichier à la racine doit y être ajouté.

## js/moteur.js (193 lignes)

Le moteur de match COMMUN (window.FS_MATCH) : le même pour tous les matchs (monde, recruteur, DS, coupes, barrages) : 6 tranches de 15 min, 4 lignes, styles qui se contrent, 5 changements, rotation, notes, joueur du mois. Chargé avant monde.js (et requis par monde.js dans Node).

Sections :
- 125 · jouer un match

## js/textes.js (34 lignes)

Moteur des textes : tt('clé', {variables}), tt.l (variantes), langue. Les textes eux-mêmes sont dans textes/fr.js.

Sections :
- 1 · les textes du jeu : tous dans textes/<langue>.js, jamais en dur dans le code

## js/clubs.js (150 lignes)

N'importe quel club du monde : profil d'un club tiré de monde.js, écran de choix du club (window.FS_CLUBS).

Sections :
- 1 · n'importe quel club du monde : son profil tiré des vrais chiffres (monde.js), et l'écran de choix

## js/portraits.js (31 lignes)

Banque de visages : FS_PORTRAITS (liste des fichiers), LOOK (visages par nationalité), FS_PHOTO, FS_IMG.

Sections :
- 1 · visages : une banque de portraits réalistes (générés par IA, personnes fictives), dans portraits/

## js/histoire.js (4 lignes)

Histoire réelle des clubs (window.FS_HISTOIRE) : FABRIQUÉ par node outils/histoire.mjs depuis histoire/<pays>.json, ne pas modifier à la main.

## js/commun.js (410 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 61 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 92 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 314 · 15/12 : la vie du club, commune au recruteur et au DS
- 370 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)

## js/son.js (86 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision, bouton du haut. Fichiers dans son/.

Sections :
- 58 · le bouton du haut et son petit panneau

## js/recruteur.js (3735 lignes)

Tout le rôle de recruteur (scout), dans UN bloc { } : ses const/let ne sortent pas du fichier. Écrans = méthodes de l'objet VUES (ecran('nom', …)).

Sections :
- 2 · hasard
- 15 · règles (fiche V1)
- 25 · postes
- 42 · le monde : nationalités, championnats, clubs (joueurs inventés, clubs réels)
- 98 · le temps : 46 semaines, de S1 (début juillet) à S46 (mi-mai)
- 122 · âge : la question du rapport et la vérité
- 130 · génération des joueurs
- 187 · la pépite : le masque et le geste qui la trahit
- 200 · les matchs : un vrai calendrier par championnat
- 256 · les demandes du club : beaucoup au mercato, peu mais longues en saison
- 295 · 14/12 : hors mercato, la saison se joue mois par mois
- 481 · textes des notes
- 593 · affichage en étoiles : les notes sur 100 restent cachées
- 616 · entretiens : lieux, accroches, événements, signes, secrets
- 704 · les interlocuteurs d'un joueur : toujours lui, son entraîneur, son agent (presque toujours), puis trois proch…
- 814 · l'entretien change selon le joueur : sa situation, qui l'accompagne, ce qu'il cache
- 865 · la semaine, toujours affichée en haut
- 890 · simulation d'un match du joueur suivi
- 976 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 993 · un nom cliquable, partout : ouvre la fiche rapide
- 1031 · rendu
- 1315 · règles du rapport : l'attente vient de l'effectif au poste
- 1383 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1599 · rendu
- 1600 · interface V4 : icônes, dates, en-têtes, cartes
- 1632 · interface V6 Premium
- 1662 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1704 · candidats d'une demande
- 1744 · navigation
- 1836 · morceaux communs
- 1987 · les écrans
- 2777 · Bureau : joueurs suivis, carrière, offres
- 2851 · 15/12 : l'onglet Club : classement, objectif, dernier match (tes recrues en avant), tes recrues, équipe type,…
- 2917 · Réseau : un carnet de contacts
- 3146 · plusieurs saisons : ce que deviennent les joueurs
- 3268 · le monde du scout : la vraie division de ton club
- 3331 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:103 · fixerFenetres:106 · HIV:111 · sem:115 · periode:116 · H:118 · quand:119 · mv:120 · declin:123 · verite:124 · tranche:125 · feeder:133 · valeur:134 · genJoueur:138 · titreP:185 · cleDe:191 · eclairs:192 · hs:204 · calendrier:207 · coupeDe:223 · matchDe:229 · quotaS:268 · estEtr:273 · quotaPlein:274 · quotaTag:276 · jokerOuvert:278 · suivrePerso:281 · moisK:299 · actFaites:300 · actRest:301 · phaseSaison:302 · prochainMercatoJ:303 · debutMoisSuivant:305 · sauterMois:306 · lgDuClub:312 · matchClub:313 · joueursAdv:315 · liguesZone:321 · joueursRep:322 · ouvertureGardes:328 · estPerso:338 · persoDe:339 · mesSuivis:340 · retirerPerso:341 · genDemandes:346 · avanceDue:368 · demandesEte:369 · budgetSaison:374 · resteClub:379 · envDe:384 · envJ:394 · creerDossier:395 · absorberGardes:419 · ouvrirDossier:429 · etatNeuf:435 · focus:448 · genPiste:454 · aPriori:500 · tierOf:501 · remplir:567 · htier:568 · moralFx:572 · fourchette:573 · fourchetteHors:584 · ETV:595 · etH:596 · etA:597 · etT:598 · certi:599 · coul:600 · niveauFourchette:601 · statutTrait:609 · titrePers:686 · agentDe:700 · aParle:703 · pickV:735 · enjeuQ:752 · hashI:753 · visageI:754 · interDe:761 · roleI:787 · photoI:788 · avaI:789 · connaissent:791 · signalReseau:795 · connusDe:798 · appeler:800 · garderContact:809 · profilDe:839 · questionsDossier:850 · ouverts:866 · evenementsDu:867 · semaineHtml:877 · finJour:888 · forceClub:892 · tierCtx:894 · probasMatch:896 · preparerMatch:906 · sequencesPiste:977 · nmL:994 · sigDe:998 · pictoDe:1000 · pastille:1010 · picto:1024 · noterTrait:1025 · jt:1033 · wob:1034 · seg:1041 · curve:1042 · circ:1043 · el:1044 · encre:1045 · croix:1060 · fleche:1061 · angle:1062 · terrain:1065 · cage:1088 · annot:1095 · couleurPitch:1096 · couleurTier:1097 · dessiner:1103 · tirSurCage:1254 · famille:1267 · opa:1276 · bande:1277 · ligne:1282 · carteFamilles:1287 · brancherFamilles:1301 · caractere:1310 · repere:1319 · recoAttendue:1321 · conf:1327 · envoyerRapport:1328 · signature:1336 · credDe:1363 · finirSignature:1364 · argumentsNego:1385 · negoDS:1403 · jouerArg:1408 · planB:1422 · sixMois:1449 · newsDue:1461 · nouvelle:1463 · ligneNouvelle:1485 · momentsDe:1490 · jugement:1491 · valPalier:1530 · transmettre:1531 · deuxiemeAvis:1548 · envoyerFin:1558 · avis2Bulle:1567 · msgDS:1574 · rapportAuto:1589 · icon:1616 · dateDe:1619 · jourLong:1620 · zoneTxt:1622 · eur:1624 · titre:1625 · barsNiv:1627 · jPlus:1628 · dl:1629 · prochainMatchDe:1630 · virg:1639 · ini:1640 · lignesHtml:1641 · cap:1642 · jm:1643 · tagJ:1644 · H1:1645 · SH:1646 · tile:1647 · on:1648 · pctN:1649 · plur:1650 · posteNom:1651 · roleD:1653 · specScout:1664 · sauverScout:1671 · confirmerRecommencerScout:1681 · reprendreScout:1687 · lire:1705 · avec:1706 · nfDe:1707 · nObs:1708 · vuJouer:1709 · vuEnVrai:1710 · statutDe:1711 · peutActiver:1712 · activer:1713 · ecarter:1718 · courses:1725 · courseUrg:1735 · courseTag:1736 · confirmer:1737 · barre:1745 · foot:1762 · ecran:1769 · aller:1777 · retour:1778 · refaire:1779 · suite:1783 · sauter:1810 · debug:1822 · besoin:1837 · reperes:1839 · memePosteOuvert:1849 · prixTag:1850 · statsDe:1853 · nivMoi:1854 · lignesStats:1855 · allerRapport:1857 · cloturer:1866 · ligneCand:1875 · cartePiste:1886 · brancherPistes:1898 · joursHtml:1904 · adversaireDu:1913 · slotsXI:1924 · joueursDuJour:1931 · sigNote:1941 · ligneNote:1942 · ligneMk:1944 · marquables:1945 · drapeau:1947 · paysDe:1948 · abrClub:1949 · marqueur:1950 · bouger:1963 · resumeMatch:1971 · accueil:1989 · arrivees:1995 · coupes:2014 · bureau:2019 · aujourdhui:2041 · actions:2087 · contacts:2129 · demandes:2137 · mesSuivis:2152 · demande:2159 · comparer:2176 · vivier:2199 · rendus:2212 · pistes:2219 · fiche:2234 · avantMatch:2294 · match:2303 · visite:2396 · entretien:2440 · rapport:2541 · nego:2611 · decision:2625 · nouvelles:2640 · six:2649 · barrage:2660 · finSaison:2664 · verite:2684 · bilan:2702 · accelere:2725 · reperer:2740 · ouverture:2752 · revue:2757 · suivis:2778 · archive:2793 · carriere:2808 · memoire:2815 · club:2852 · recrue:2874 · matchsSaison:2889 · tempsForts:2895 · debuts:2900 · effectif:2913 · reseau:2919 · contactJ:2934 · contactG:2945 · demJoueurs:2960 · appel:2969 · tuyau:2996 · info:3008 · ficheLegere:3012 · ouvrirDemande:3022 · allerStade:3026 · suivisListe:3031 · reseauDonnees:3043 · decisionDe:3061 · proches:3062 · tuyauxScout:3074 · donnerTuyau:3093 · rumeursScout:3116 · indicesHtml:3126 · carnet:3131 · niveauApres:3147 · coteApres:3153 · ieme:3154 · ouEst:3155 · majEffectif:3164 · revueCalc:3170 · statsRecrues:3213 · recrueSaison:3223 · nouvelleSaison:3246 · clubScout:3270 · FM:3271 · mondeAvance:3272 · rangClub:3273 · ficheClassement:3274 · mondeFinScout:3293 · blocMondeScout:3299 · moisS:3310 · voirRappel:3311 · appliquerMonde:3318 · niveauXI:3336 · forceScout:3337 · forcerClub:3338 · placeAttendue:3345 · objectifSaison:3350 · objTexte:3354 · mesRecrues:3356 · recrueDe:3368 · nivRecrue:3377 · arriveeRecrue:3379 · resSaison:3386 · semRes:3387 · semF:3388 · equipeScout:3394 · butO:3415 · nomCle:3417 · joueDans:3426 · noteEquipe:3443 · noteEquipeSaison:3444 · matchCarte:3446 · tempsForts:3451 · debutsDus:3460 · saisonRecrue:3473 · departsRecrues:3479 · clubNeuf:3502 · departTxt:3503 · resumeAccelere:3505 · remplirD:3523 · commencer:3524 · pc:3543 · classement:3545 · repRole:3551 · reponse:3557 · scene:3722

## js/ds.js (3121 lignes)

Tout le rôle de directeur sportif, dans UN bloc { } : ses const/let ne sortent pas du fichier.

Sections :
- 2 · hasard
- 15 · règles (fiche V1)
- 25 · postes
- 42 · le monde : nationalités, championnats, clubs (joueurs inventés, clubs réels)
- 110 · le jeu : l'entraîneur apporte un système, des principes et un profil voulu à chaque poste
- 144 · les clubs vus du bureau du DS
- 152 · le président : un profil caché
- 159 · les scouts : des notes cachées, comme un joueur
- 177 · le calendrier : 8 semaines d'été, 4 mois, 4 semaines d'hiver, 3 mois, bilan
- 202 · joueurs
- 341 · le monde (monde.js) : les autres championnats jouent en même temps que nous
- 350 · calendrier aller-retour
- 361 · scouts
- 382 · entraîneurs
- 432 · l'équipe : composition, force, pourquoi
- 480 · 14/12 : calendrier par pays (monde.js) : coupes jouées dans le monde (tirages, tableaux, phase de ligue), quo…
- 587 · recrutement : rapports des scouts
- 678 · transferts
- 769 · le temps qui passe
- 862 · les jauges
- 927 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1071 · 1. accueil
- 1081 · 2. prise de fonction
- 1099 · les objectifs de la saison
- 1302 · 3. le bureau : quatre onglets
- 1562 · fiches
- 1700 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2048 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2105 · le temps qui avance
- 2108 · sauvegarde de la partie
- 2418 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2574 · événements : les décisions qui pèsent
- 2887 · les extraits vidéo envoyés par les scouts
- 2932 · le bilan de fin de saison
- 2998 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:93 · virg:94 · zoneTxt:95 · mv:97 · pct:98 · avg:99 · ini:100 · avaJ:101 · nomc:102 · LIGNE:108 · fitRole:129 · roleVoulu:131 · fitJ:132 · fitCls:133 · fitTxt:134 · qualites:136 · phyFort:167 · construireSteps:183 · calDS:196 · fermeDS:198 · jourDS:200 · genJ:204 · extrasJ:219 · signatureJ:228 · ambTxt:242 · tierDS:243 · observer:248 · obsDe:267 · remontees:271 · trSur:276 · blocVu:277 · valeur:286 · salBrut:289 · setNiv:290 · vu:291 · nouvellePartie:293 · clubDS:340 · syncLigues:343 · nEq:344 · jDe:346 · calendrier:351 · genScouts:363 · precVue:375 · genCoach:385 · planDe:404 · genCoachs:413 · LGN:421 · planHtml:423 · enPlace:430 · dispo:433 · onzePour:437 · coachSys:455 · systemePour:456 · composer:465 · horsUE:482 · quotaInfo:483 · jouerCoupesDS:485 · coupesHtml:506 · ficheCoupe:507 · facteurs:513 · nivMatch:527 · equipeDS:528 · equipeAdv:533 · apresMatch:535 · jouerJournee:543 · dernierMatchDS:564 · classement:569 · rang:570 · pourquoi:572 · rechType:590 · demTxt:591 · rechTete:593 · titulaireA:594 · genCandidat:595 · estimer:610 · horizonDe:629 · sonder:635 · agDe:641 · horizonA:642 · candidatDans:645 · genListe:650 · statsData:667 · rapportDe:668 · prochainMercato:681 · engageOffres:682 · deficitMax:684 · dispoT:685 · alerteDeficit:688 · prixCls:697 · prixBadge:698 · prixMot:699 · salF:701 · coutApres:702 · proba:703 · envieJ:710 · contreOffre:711 · mvt:719 · signer:720 · contratSigne:734 · vendre:741 · genOffres:754 · log:770 · tickMois:771 · verdictRecrue:807 · moisDepuis:818 · semDepuis:820 · niveauConnu:822 · niveauH:830 · integIdx:833 · integTxt:834 · bougerInteg:835 · noterBiais:851 · biaisVus:860 · climVal:872 · climIdx:873 · climCol:874 · photoClimat:875 · climatHtml:876 · budSal:882 · apresSal:884 · apresSalTxt:888 · barre:889 · budgetsHtml:890 · staffSal:906 · salJoueurs:907 · ratio:908 · projet:913 · mulPres:924 · bougerPres:925 · pIdx:928 · ETV:931 · starsH:932 · pal:933 · palR:934 · palC:935 · marge:936 · estTxt:937 · tForme:947 · irrJ:948 · ecartTxt:950 · ecartC:951 · placeTxt:952 · on:964 · teinterHaut:966 · premiersOnglets:968 · cadre:969 · lierDans:997 · modal:1003 · fermer:1013 · lienJ:1014 · lienC:1015 · lienS:1016 · connus:1018 · trouverJ:1019 · ouvrirJ:1020 · lier:1026 · ligneP:1034 · blocPoste:1045 · jauge:1055 · etoiles:1056 · ligneJ:1057 · tagsJ:1058 · accueil:1072 · president:1082 · posteFaible:1100 · ord:1104 · objTxt:1105 · pronostic:1107 · etatDesLieux:1116 · posteFaible:1138 · prioPres:1147 · exigence:1149 · soldeMercato:1150 · valEffectif:1151 · poolObjectifs:1152 · jeunesPro:1166 · etatObj:1180 · objIcone:1181 · poidsTag:1182 · objectifs:1183 · phCoach:1225 · bilanCoach:1227 · choixCoach:1238 · coutsProjet:1260 · budgetEcran:1263 · libSuite:1306 · hub:1310 · hub0:1330 · brancher:1345 · finsContrat:1365 · avisCoach:1366 · demandeProlo:1372 · ficheContrats:1373 · ctxPoste:1393 · aFaire:1399 · ongletClub:1418 · ficheBureau:1436 · ongletEffectif:1452 · onglets:1466 · nNeufs:1468 · carteDemande:1469 · courteListe:1479 · ongletRapports:1483 · ongletRecrut:1498 · listeCoach:1512 · carteRapport:1526 · mercatoHtml:1532 · plurDS:1544 · ongletSaison:1545 · ficheJ:1563 · ficheScout:1607 · prixRech:1628 · prixMin:1629 · fourchTxt:1630 · fourch:1636 · nouvelleRecherche:1637 · repartir:1670 · rangVisite:1679 · quandRapport:1690 · hashC:1697 · nomAgent:1699 · nomPers:1702 · clubDe:1703 · phContact:1704 · normC:1708 · ajouterContact:1715 · chargerReseau:1716 · scoutC:1735 · contactsDS:1736 · enJeu:1738 · connaitDS:1745 · connusPar:1746 · appele:1747 · signalDS:1748 · connBtn:1750 · rumeur:1751 · tuyau:1754 · appelTuyauDS:1764 · ongletReseau:1781 · ficheContact:1794 · appelDS:1811 · demJoueursDS:1837 · ficheListe:1866 · ficheRapport:1901 · ficheCible:1977 · ficheCoach:1994 · ficheOffre:2014 · blocVraiNiveau:2032 · voirVerdict:2038 · nomMonde:2050 · ligneTransfert:2051 · ficheMonde:2052 · mondeFinSaison:2074 · blocMondeBilan:2082 · voirPourquoi:2096 · FS_SAVE:2113 · packG:2375 · unpackG:2380 · sauver:2391 · lireSauvegarde:2396 · effacerSauvegarde:2397 · reprendre:2398 · confirmerRecommencer:2403 · suite:2410 · gardesDS:2421 · estGardeDS:2422 · garderDS:2423 · joueursRepDS:2429 · repererDS:2438 · ouvertureDS:2450 · avancer:2464 · majJauges:2539 · resumeSemaine:2550 · resumeMois:2561 · decorEv:2578 · ev:2587 · lierH:2590 · ctxEvent:2596 · ecranEvent:2603 · carteEv:2624 · ficheProspect:2625 · P:2643 · evenementsDebut:2644 · evenements:2651 · evVenteCoach:2708 · evDecroche:2721 · evDiscours:2740 · evTournoi:2758 · evMiSaison:2771 · evCrise:2780 · renvoyer:2790 · evPromis:2801 · evBlessure:2810 · evJeune:2822 · evProlong:2833 · evPresse:2842 · evSupporters:2851 · evReval:2859 · evPrep:2868 · evStar:2876 · voirMontage:2890 · bilan:2933 · anneeDS:2999 · anFin:3000 · forceEffectif:3002 · jeuneCentre:3004 · saisonSuivante:3009 · signerAccordsEte:3080 · interSaisonHtml:3090 · moisDS:3104 · voirRappel:3105

## js/carriere.js (327 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:38 · ecrireJ:39 · btq:47 · MO:49 · divsPays:50 · palierRep:52 · clubsDuPalier:53 · genOffres:59 · mvA:73 · infoOffre:74 · carr:83 · ecrireC:85 · carrPerso:86 · offres:117 · finSaison:158 · boutique:168 · migrerCarriere:196 · unique:214 · labSaison:221 · choix:225 · connexionObligatoire:285 · PLUG:302 · allerVersGoogle:303

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

