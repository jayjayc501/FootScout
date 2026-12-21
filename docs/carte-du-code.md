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

## js/moteur.js (201 lignes)

Le moteur de match COMMUN (window.FS_MATCH) : le même pour tous les matchs (monde, recruteur, DS, coupes, barrages) : 6 tranches de 15 min, 4 lignes, styles qui se contrent, 5 changements, rotation, notes, joueur du mois. Chargé avant monde.js (et requis par monde.js dans Node).

Sections :
- 133 · jouer un match

## js/textes.js (34 lignes)

Moteur des textes : tt('clé', {variables}), tt.l (variantes), langue. Les textes eux-mêmes sont dans textes/fr.js.

Sections :
- 1 · les textes du jeu : tous dans textes/<langue>.js, jamais en dur dans le code

## js/clubs.js (151 lignes)

N'importe quel club du monde : profil d'un club tiré de monde.js, écran de choix du club (window.FS_CLUBS).

Sections :
- 1 · n'importe quel club du monde : son profil tiré des vrais chiffres (monde.js), et l'écran de choix

## js/portraits.js (55 lignes)

Banque de visages : FS_PORTRAITS (liste des fichiers), LOOK (visages par nationalité), FS_PHOTO, FS_IMG.

Sections :
- 1 · visages : une banque de portraits réalistes (générés par IA, personnes fictives), dans portraits/

## js/histoire.js (4 lignes)

Histoire réelle des clubs (window.FS_HISTOIRE) : FABRIQUÉ par node outils/histoire.mjs depuis histoire/<pays>.json, ne pas modifier à la main.

## js/commun.js (524 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 63 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 94 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 329 · 15/12 : la vie du club, commune au recruteur et au DS
- 385 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)
- 444 · 20/12 (lot D) : le Club COMMUN au recruteur et au DS : la même barre d'onglets, le même onglet Club

## js/son.js (86 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision, bouton du haut. Fichiers dans son/.

Sections :
- 58 · le bouton du haut et son petit panneau

## js/recruteur.js (3842 lignes)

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
- 504 · textes des notes
- 616 · affichage en étoiles : les notes sur 100 restent cachées
- 639 · entretiens : lieux, accroches, événements, signes, secrets
- 728 · les interlocuteurs d'un joueur : toujours lui, son entraîneur, son agent (presque toujours), puis trois proch…
- 832 · l'entretien change selon le joueur : sa situation, qui l'accompagne, ce qu'il cache
- 883 · la semaine, toujours affichée en haut
- 908 · simulation d'un match du joueur suivi
- 1002 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 1019 · un nom cliquable, partout : ouvre la fiche rapide
- 1057 · rendu
- 1341 · règles du rapport : l'attente vient de l'effectif au poste
- 1409 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1627 · rendu
- 1628 · interface V4 : icônes, dates, en-têtes, cartes
- 1660 · interface V6 Premium
- 1690 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1732 · candidats d'une demande
- 1777 · navigation
- 1872 · morceaux communs
- 2023 · les écrans
- 2853 · Bureau : joueurs suivis, carrière, offres
- 2927 · 15/12 : l'onglet Club : classement, objectif, dernier match (tes recrues en avant), tes recrues, équipe type,…
- 3017 · Réseau : un carnet de contacts
- 3246 · plusieurs saisons : ce que deviennent les joueurs
- 3368 · le monde du scout : la vraie division de ton club
- 3433 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:103 · fixerFenetres:106 · HIV:111 · sem:115 · periode:116 · H:118 · quand:119 · mv:120 · declin:123 · verite:124 · tranche:125 · feeder:133 · valeur:134 · genJoueur:138 · titreP:185 · cleDe:191 · eclairs:192 · hs:204 · calendrier:207 · coupeDe:223 · matchDe:229 · quotaS:268 · estEtr:273 · quotaPlein:274 · quotaTag:276 · jokerOuvert:278 · suivrePerso:281 · moisK:300 · actFaites:301 · preMercato:303 · actRest:306 · phaseSaison:307 · prochainMercatoJ:308 · debutMoisSuivant:311 · sauterMois:312 · prochainMatchJ:318 · sauterMatch:319 · lgDuClub:326 · matchClub:327 · joueursAdv:329 · liguesZone:335 · joueursRep:336 · ouvertureGardes:342 · estPerso:352 · persoDe:353 · mesSuivis:354 · retirerPerso:355 · genDemandes:360 · hiverAssure:383 · avanceDue:391 · demandesEte:392 · budgetSaison:397 · resteClub:402 · envDe:407 · envJ:417 · creerDossier:418 · absorberGardes:442 · ouvrirDossier:452 · etatNeuf:458 · focus:471 · genPiste:477 · aPriori:523 · tierOf:524 · remplir:590 · htier:591 · moralFx:595 · fourchette:596 · fourchetteHors:607 · ETV:618 · etH:619 · etA:620 · etT:621 · certi:622 · coul:623 · niveauFourchette:624 · statutTrait:632 · titrePers:710 · agentDe:724 · aParle:727 · pickV:756 · enjeuQ:773 · hashI:774 · interDe:777 · roleI:805 · photoI:806 · avaI:807 · connaissent:809 · signalReseau:813 · connusDe:816 · appeler:818 · garderContact:827 · profilDe:857 · questionsDossier:868 · ouverts:884 · evenementsDu:885 · semaineHtml:895 · finJour:906 · forceClub:910 · tierCtx:912 · probasMatch:914 · preparerMatch:924 · sequencesPiste:1003 · nmL:1020 · sigDe:1024 · pictoDe:1026 · pastille:1036 · picto:1050 · noterTrait:1051 · jt:1059 · wob:1060 · seg:1067 · curve:1068 · circ:1069 · el:1070 · encre:1071 · croix:1086 · fleche:1087 · angle:1088 · terrain:1091 · cage:1114 · annot:1121 · couleurPitch:1122 · couleurTier:1123 · dessiner:1129 · tirSurCage:1280 · famille:1293 · opa:1302 · bande:1303 · ligne:1308 · carteFamilles:1313 · brancherFamilles:1327 · caractere:1336 · repere:1345 · recoAttendue:1347 · conf:1353 · envoyerRapport:1354 · signature:1362 · credDe:1389 · finirSignature:1390 · argumentsNego:1411 · negoDS:1429 · jouerArg:1434 · planB:1448 · sixMois:1475 · newsDue:1487 · nouvelle:1489 · ligneNouvelle:1511 · momentsDe:1516 · jugement:1517 · valPalier:1556 · transmettre:1557 · deuxiemeAvis:1574 · envoyerFin:1584 · avis2Bulle:1593 · msgDS:1600 · rapportAuto:1617 · icon:1644 · dateDe:1647 · jourLong:1648 · zoneTxt:1650 · eur:1652 · titre:1653 · barsNiv:1655 · jPlus:1656 · dl:1657 · prochainMatchDe:1658 · virg:1667 · ini:1668 · lignesHtml:1669 · cap:1670 · jm:1671 · tagJ:1672 · H1:1673 · SH:1674 · tile:1675 · on:1676 · pctN:1677 · plur:1678 · posteNom:1679 · roleD:1681 · specScout:1692 · sauverScout:1699 · confirmerRecommencerScout:1709 · reprendreScout:1715 · lire:1733 · avec:1734 · nfDe:1735 · nObs:1736 · vuJouer:1737 · vuEnVrai:1738 · statutDe:1739 · peutActiver:1740 · activer:1741 · ecarter:1746 · courses:1753 · courseUrg:1768 · courseTag:1769 · confirmer:1770 · barre:1778 · foot:1797 · ecran:1804 · aller:1812 · retour:1813 · refaire:1814 · suite:1818 · sauter:1846 · debug:1858 · besoin:1873 · reperes:1875 · memePosteOuvert:1885 · prixTag:1886 · statsDe:1889 · nivMoi:1890 · lignesStats:1891 · allerRapport:1893 · cloturer:1902 · ligneCand:1911 · cartePiste:1922 · brancherPistes:1934 · joursHtml:1940 · adversaireDu:1949 · slotsXI:1960 · joueursDuJour:1967 · sigNote:1977 · ligneNote:1978 · ligneMk:1980 · marquables:1981 · drapeau:1983 · paysDe:1984 · abrClub:1985 · marqueur:1986 · bouger:1999 · resumeMatch:2007 · btqHook:2025 · accueil:2029 · arrivees:2035 · coupes:2054 · bureau:2059 · aujourdhui:2080 · actions:2130 · contacts:2172 · demandes:2181 · mesSuivis:2196 · demande:2203 · comparer:2220 · vivier:2247 · rendus:2260 · pistes:2267 · fiche:2282 · avantMatch:2342 · match:2351 · visite:2447 · entretien:2491 · rapport:2604 · nego:2678 · decision:2692 · nouvelles:2707 · six:2716 · barrage:2727 · fete:2731 · finSaison:2736 · verite:2756 · bilan:2774 · accelere:2801 · reperer:2816 · ouverture:2828 · revue:2833 · suivis:2854 · archive:2869 · carriere:2884 · memoire:2891 · club:2928 · recrue:2951 · matchsSaison:2966 · tempsForts:2972 · debuts:2977 · effectif:2991 · classements:3005 · reseau:3019 · contactJ:3034 · contactG:3045 · demJoueurs:3060 · appel:3069 · tuyau:3096 · info:3108 · ficheLegere:3112 · ouvrirDemande:3122 · allerStade:3126 · suivisListe:3131 · reseauDonnees:3143 · decisionDe:3161 · proches:3162 · tuyauxScout:3174 · donnerTuyau:3193 · rumeursScout:3216 · indicesHtml:3226 · carnet:3231 · niveauApres:3247 · coteApres:3253 · ieme:3254 · ouEst:3255 · majEffectif:3264 · revueCalc:3270 · statsRecrues:3313 · recrueSaison:3323 · nouvelleSaison:3346 · clubScout:3370 · FM:3371 · mondeAvance:3372 · rangClub:3373 · ficheClassement:3374 · finOuFete:3394 · mondeFinScout:3395 · blocMondeScout:3401 · moisS:3412 · voirRappel:3413 · appliquerMonde:3420 · niveauXI:3438 · forceScout:3439 · forcerClub:3440 · placeAttendue:3447 · objectifSaison:3452 · objTexte:3456 · mesRecrues:3458 · recrueDe:3470 · nivRecrue:3479 · arriveeRecrue:3481 · resSaison:3488 · semRes:3489 · semF:3490 · equipeScout:3497 · butO:3518 · nomCle:3520 · joueDans:3529 · noteEquipe:3546 · noteEquipeSaison:3547 · matchCarte:3549 · tempsForts:3554 · debutsDus:3563 · saisonRecrue:3576 · departsRecrues:3582 · clubNeuf:3605 · departTxt:3606 · resumeAccelere:3608 · remplirD:3626 · commencer:3627 · pc:3648 · classement:3650 · repRole:3656 · reponse:3662 · scene:3827 · repCarriere:3839

## js/ds.js (3163 lignes)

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
- 343 · le monde (monde.js) : les autres championnats jouent en même temps que nous
- 352 · calendrier aller-retour
- 363 · scouts
- 384 · entraîneurs
- 434 · l'équipe : composition, force, pourquoi
- 483 · 14/12 : calendrier par pays (monde.js) : coupes jouées dans le monde (tirages, tableaux, phase de ligue), quo…
- 593 · recrutement : rapports des scouts
- 684 · transferts
- 775 · le temps qui passe
- 868 · les jauges
- 933 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1079 · 1. accueil
- 1089 · 2. prise de fonction
- 1107 · les objectifs de la saison
- 1310 · 3. le bureau : quatre onglets
- 1598 · fiches
- 1736 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2084 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2141 · le temps qui avance
- 2144 · sauvegarde de la partie
- 2456 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2612 · événements : les décisions qui pèsent
- 2925 · les extraits vidéo envoyés par les scouts
- 2970 · le bilan de fin de saison
- 3040 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:93 · virg:94 · zoneTxt:95 · mv:97 · pct:98 · avg:99 · ini:100 · avaJ:101 · nomc:102 · LIGNE:108 · fitRole:129 · roleVoulu:131 · fitJ:132 · fitCls:133 · fitTxt:134 · qualites:136 · phyFort:167 · construireSteps:183 · calDS:196 · fermeDS:198 · jourDS:200 · genJ:204 · extrasJ:219 · signatureJ:228 · ambTxt:242 · tierDS:243 · observer:248 · obsDe:267 · remontees:271 · trSur:276 · blocVu:277 · valeur:286 · salBrut:289 · setNiv:290 · vu:291 · nouvellePartie:293 · clubDS:342 · syncLigues:345 · nEq:346 · jDe:348 · calendrier:353 · genScouts:365 · precVue:377 · genCoach:387 · planDe:406 · genCoachs:415 · LGN:423 · planHtml:425 · enPlace:432 · dispo:435 · onzePour:439 · coachSys:458 · systemePour:459 · composer:468 · horsUE:485 · quotaInfo:486 · jouerCoupesDS:488 · coupesHtml:509 · ficheCoupe:510 · facteurs:516 · nivMatch:530 · equipeDS:531 · equipeAdv:536 · apresMatch:538 · jouerJournee:546 · dernierMatchDS:569 · tirage:574 · classement:575 · rang:576 · pourquoi:578 · rechType:596 · demTxt:597 · rechTete:599 · titulaireA:600 · genCandidat:601 · estimer:616 · horizonDe:635 · sonder:641 · agDe:647 · horizonA:648 · candidatDans:651 · genListe:656 · statsData:673 · rapportDe:674 · prochainMercato:687 · engageOffres:688 · deficitMax:690 · dispoT:691 · alerteDeficit:694 · prixCls:703 · prixBadge:704 · prixMot:705 · salF:707 · coutApres:708 · proba:709 · envieJ:716 · contreOffre:717 · mvt:725 · signer:726 · contratSigne:740 · vendre:747 · genOffres:760 · log:776 · tickMois:777 · verdictRecrue:813 · moisDepuis:824 · semDepuis:826 · niveauConnu:828 · niveauH:836 · integIdx:839 · integTxt:840 · bougerInteg:841 · noterBiais:857 · biaisVus:866 · climVal:878 · climIdx:879 · climCol:880 · photoClimat:881 · climatHtml:882 · budSal:888 · apresSal:890 · apresSalTxt:894 · barre:895 · budgetsHtml:896 · staffSal:912 · salJoueurs:913 · ratio:914 · projet:919 · mulPres:930 · bougerPres:931 · pIdx:934 · ETV:937 · starsH:938 · pal:939 · palR:940 · palC:941 · marge:942 · estTxt:943 · tForme:953 · irrJ:954 · ecartTxt:957 · ecartC:958 · placeTxt:959 · on:971 · teinterHaut:973 · premiersOnglets:975 · cadre:976 · lierDans:1005 · modal:1011 · fermer:1021 · lienJ:1022 · lienC:1023 · lienS:1024 · connus:1026 · trouverJ:1027 · ouvrirJ:1028 · lier:1034 · ligneP:1042 · blocPoste:1053 · jauge:1063 · etoiles:1064 · ligneJ:1065 · tagsJ:1066 · accueil:1080 · president:1090 · posteFaible:1108 · ord:1112 · objTxt:1113 · pronostic:1115 · etatDesLieux:1124 · posteFaible:1146 · prioPres:1155 · exigence:1157 · soldeMercato:1158 · valEffectif:1159 · poolObjectifs:1160 · jeunesPro:1174 · etatObj:1188 · objIcone:1189 · poidsTag:1190 · objectifs:1191 · phCoach:1233 · bilanCoach:1235 · choixCoach:1246 · coutsProjet:1268 · budgetEcran:1271 · libSuite:1314 · hub:1318 · hub0:1338 · brancher:1358 · finsContrat:1378 · avisCoach:1379 · demandeProlo:1385 · ficheContrats:1386 · ctxPoste:1406 · aFaire:1412 · ongletClub:1431 · ficheBureau:1448 · ongletEffectif:1464 · onglets:1478 · nNeufs:1480 · carteDemande:1481 · courteListe:1491 · ongletRapports:1495 · ongletRecrut:1510 · listeCoach:1524 · carteRapport:1538 · mercatoHtml:1544 · plurDS:1556 · ongletJour:1558 · ongletClubDS:1567 · ongletSaison:1581 · ficheJ:1599 · ficheScout:1643 · prixRech:1664 · prixMin:1665 · fourchTxt:1666 · fourch:1672 · nouvelleRecherche:1673 · repartir:1706 · rangVisite:1715 · quandRapport:1726 · hashC:1733 · nomAgent:1735 · nomPers:1738 · clubDe:1739 · phContact:1740 · normC:1744 · ajouterContact:1751 · chargerReseau:1752 · scoutC:1771 · contactsDS:1772 · enJeu:1774 · connaitDS:1781 · connusPar:1782 · appele:1783 · signalDS:1784 · connBtn:1786 · rumeur:1787 · tuyau:1790 · appelTuyauDS:1800 · ongletReseau:1817 · ficheContact:1830 · appelDS:1847 · demJoueursDS:1873 · ficheListe:1902 · ficheRapport:1937 · ficheCible:2013 · ficheCoach:2030 · ficheOffre:2050 · blocVraiNiveau:2068 · voirVerdict:2074 · nomMonde:2086 · ligneTransfert:2087 · ficheMonde:2088 · mondeFinSaison:2110 · blocMondeBilan:2118 · voirPourquoi:2132 · FS_SAVE:2149 · packG:2413 · unpackG:2418 · sauver:2429 · lireSauvegarde:2434 · effacerSauvegarde:2435 · reprendre:2436 · confirmerRecommencer:2441 · suite:2448 · gardesDS:2459 · estGardeDS:2460 · garderDS:2461 · joueursRepDS:2467 · repererDS:2476 · ouvertureDS:2488 · avancer:2502 · majJauges:2577 · resumeSemaine:2588 · resumeMois:2599 · decorEv:2616 · ev:2625 · lierH:2628 · ctxEvent:2634 · ecranEvent:2641 · carteEv:2662 · ficheProspect:2663 · P:2681 · evenementsDebut:2682 · evenements:2689 · evVenteCoach:2746 · evDecroche:2759 · evDiscours:2778 · evTournoi:2796 · evMiSaison:2809 · evCrise:2818 · renvoyer:2828 · evPromis:2839 · evBlessure:2848 · evJeune:2860 · evProlong:2871 · evPresse:2880 · evSupporters:2889 · evReval:2897 · evPrep:2906 · evStar:2914 · voirMontage:2928 · bilan:2971 · anneeDS:3041 · anFin:3042 · forceEffectif:3044 · jeuneCentre:3046 · saisonSuivante:3051 · signerAccordsEte:3122 · interSaisonHtml:3132 · moisDS:3146 · voirRappel:3147

## js/carriere.js (473 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle
- 289 · 21/12 : Mon compte : la partie, les sauvegardes, le compte Google, la confidentialité, supprimer le compte

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:38 · ecrireJ:39 · achats:50 · PAY:51 · SKU:52 · btq:53 · MO:55 · nivLg:56 · repNiv:60 · clubsNiv:61 · nivClub:67 · clubsVers:69 · genOffres:74 · mvA:95 · infoOffre:96 · carr:105 · ecrireC:107 · carrPerso:108 · offres:139 · finSaison:184 · chargerPrix:204 · btqHtml:209 · acheter:227 · restaurer:246 · brancherBoutique:261 · boutique:274 · ongletBoutique:287 · enLigne:291 · ouvrirWeb:292 · compte:294 · migrerCarriere:342 · unique:360 · labSaison:367 · choix:371 · connexionObligatoire:431 · PLUG:448 · allerVersGoogle:449

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

