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

## js/textes.js (51 lignes)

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

## js/commun.js (563 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 63 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 94 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 328 · 15/12 : la vie du club, commune au recruteur et au DS
- 395 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)
- 454 · 20/12 (lot D) : le Club COMMUN au recruteur et au DS : la même barre d'onglets, le même onglet Club

## js/son.js (86 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision, bouton du haut. Fichiers dans son/.

Sections :
- 58 · le bouton du haut et son petit panneau

## js/recruteur.js (3858 lignes)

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
- 2060 · les écrans
- 2890 · Bureau : joueurs suivis, carrière, offres
- 2964 · 15/12 : l'onglet Club (22/12 : un seul terrain, une seule rangée d'onglets)
- 3033 · Réseau : un carnet de contacts
- 3262 · plusieurs saisons : ce que deviennent les joueurs
- 3384 · le monde du scout : la vraie division de ton club
- 3449 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:103 · fixerFenetres:106 · HIV:111 · sem:115 · periode:116 · H:118 · quand:119 · mv:120 · declin:123 · verite:124 · tranche:125 · feeder:133 · valeur:134 · genJoueur:138 · titreP:185 · cleDe:191 · eclairs:192 · hs:204 · calendrier:207 · coupeDe:223 · matchDe:229 · quotaS:268 · estEtr:273 · quotaPlein:274 · quotaTag:276 · jokerOuvert:278 · suivrePerso:281 · moisK:300 · actFaites:301 · preMercato:303 · actRest:306 · phaseSaison:307 · prochainMercatoJ:308 · debutMoisSuivant:311 · sauterMois:312 · prochainMatchJ:318 · sauterMatch:319 · lgDuClub:326 · matchClub:327 · joueursAdv:329 · liguesZone:335 · joueursRep:336 · ouvertureGardes:342 · estPerso:352 · persoDe:353 · mesSuivis:354 · retirerPerso:355 · genDemandes:360 · hiverAssure:383 · avanceDue:391 · demandesEte:392 · budgetSaison:397 · resteClub:402 · envDe:407 · envJ:417 · creerDossier:418 · absorberGardes:442 · ouvrirDossier:452 · etatNeuf:458 · focus:471 · genPiste:477 · aPriori:523 · tierOf:524 · remplir:590 · htier:591 · moralFx:595 · fourchette:596 · fourchetteHors:607 · ETV:618 · etH:619 · etA:620 · etT:621 · certi:622 · coul:623 · niveauFourchette:624 · statutTrait:632 · titrePers:710 · agentDe:724 · aParle:727 · pickV:756 · enjeuQ:773 · hashI:774 · interDe:777 · roleI:805 · photoI:806 · avaI:807 · connaissent:809 · signalReseau:813 · connusDe:816 · appeler:818 · garderContact:827 · profilDe:857 · questionsDossier:868 · ouverts:884 · evenementsDu:885 · semaineHtml:895 · finJour:906 · forceClub:910 · tierCtx:912 · probasMatch:914 · preparerMatch:924 · sequencesPiste:1003 · nmL:1020 · sigDe:1024 · pictoDe:1026 · pastille:1036 · picto:1050 · noterTrait:1051 · jt:1059 · wob:1060 · seg:1067 · curve:1068 · circ:1069 · el:1070 · encre:1071 · croix:1086 · fleche:1087 · angle:1088 · terrain:1091 · cage:1114 · annot:1121 · couleurPitch:1122 · couleurTier:1123 · dessiner:1129 · tirSurCage:1280 · famille:1293 · opa:1302 · bande:1303 · ligne:1308 · carteFamilles:1313 · brancherFamilles:1327 · caractere:1336 · repere:1345 · recoAttendue:1347 · conf:1353 · envoyerRapport:1354 · signature:1362 · credDe:1389 · finirSignature:1390 · argumentsNego:1411 · negoDS:1429 · jouerArg:1434 · planB:1448 · sixMois:1475 · newsDue:1487 · nouvelle:1489 · ligneNouvelle:1511 · momentsDe:1516 · jugement:1517 · valPalier:1556 · transmettre:1557 · deuxiemeAvis:1574 · envoyerFin:1584 · avis2Bulle:1593 · msgDS:1600 · rapportAuto:1617 · icon:1644 · dateDe:1647 · jourLong:1648 · zoneTxt:1650 · eur:1652 · titre:1653 · barsNiv:1655 · jPlus:1656 · dl:1657 · prochainMatchDe:1658 · virg:1667 · ini:1668 · lignesHtml:1669 · cap:1670 · jm:1671 · tagJ:1672 · H1:1673 · SH:1674 · tile:1675 · on:1676 · pctN:1677 · plur:1678 · posteNom:1679 · roleD:1681 · specScout:1692 · sauverScout:1699 · confirmerRecommencerScout:1709 · reprendreScout:1715 · lire:1733 · avec:1734 · nfDe:1735 · nObs:1736 · vuJouer:1737 · vuEnVrai:1738 · statutDe:1739 · peutActiver:1740 · activer:1741 · ecarter:1746 · courses:1753 · courseUrg:1768 · courseTag:1769 · confirmer:1770 · barre:1778 · foot:1797 · ecran:1804 · aller:1812 · retour:1813 · refaire:1814 · suite:1818 · sauter:1846 · debug:1858 · besoin:1873 · reperes:1875 · memePosteOuvert:1885 · prixTag:1886 · statsDe:1889 · nivMoi:1890 · lignesStats:1891 · allerRapport:1893 · cloturer:1902 · ligneCand:1911 · cartePiste:1922 · brancherPistes:1934 · joursHtml:1940 · adversaireDu:1949 · slotsXI:1960 · figurant:1967 · rechTxt:1973 · demandeAu:1974 · rangsXI:1975 · joueursClub:1982 · carteClub:1989 · fichePosteClub:1992 · joueursDuJour:2002 · sigNote:2012 · ligneNote:2013 · ligneMk:2015 · marquables:2016 · drapeau:2018 · paysDe:2019 · abrClub:2020 · marqueur:2021 · bouger:2036 · resumeMatch:2044 · btqHook:2062 · accueil:2066 · arrivees:2072 · coupes:2091 · bureau:2096 · aujourdhui:2117 · actions:2167 · contacts:2209 · demandes:2218 · mesSuivis:2233 · demande:2240 · comparer:2257 · vivier:2284 · rendus:2297 · pistes:2304 · fiche:2319 · avantMatch:2379 · match:2388 · visite:2484 · entretien:2528 · rapport:2641 · nego:2715 · decision:2729 · nouvelles:2744 · six:2753 · barrage:2764 · fete:2768 · finSaison:2773 · verite:2793 · bilan:2811 · accelere:2838 · reperer:2853 · ouverture:2865 · revue:2870 · suivis:2891 · archive:2906 · carriere:2921 · memoire:2928 · club:2965 · recrue:2987 · tempsForts:3002 · debuts:3007 · classements:3021 · reseau:3035 · contactJ:3050 · contactG:3061 · demJoueurs:3076 · appel:3085 · tuyau:3112 · info:3124 · ficheLegere:3128 · ouvrirDemande:3138 · allerStade:3142 · suivisListe:3147 · reseauDonnees:3159 · decisionDe:3177 · proches:3178 · tuyauxScout:3190 · donnerTuyau:3209 · rumeursScout:3232 · indicesHtml:3242 · carnet:3247 · niveauApres:3263 · coteApres:3269 · ieme:3270 · ouEst:3271 · majEffectif:3280 · revueCalc:3286 · statsRecrues:3329 · recrueSaison:3339 · nouvelleSaison:3362 · clubScout:3386 · FM:3387 · mondeAvance:3388 · rangClub:3389 · ficheClassement:3390 · finOuFete:3410 · mondeFinScout:3411 · blocMondeScout:3417 · moisS:3428 · voirRappel:3429 · appliquerMonde:3436 · niveauXI:3454 · forceScout:3455 · forcerClub:3456 · placeAttendue:3463 · objectifSaison:3468 · objTexte:3472 · mesRecrues:3474 · recrueDe:3486 · nivRecrue:3495 · arriveeRecrue:3497 · resSaison:3504 · semRes:3505 · semF:3506 · equipeScout:3513 · butO:3534 · nomCle:3536 · joueDans:3545 · noteEquipe:3562 · noteEquipeSaison:3563 · matchCarte:3565 · tempsForts:3570 · debutsDus:3579 · saisonRecrue:3592 · departsRecrues:3598 · clubNeuf:3621 · departTxt:3622 · resumeAccelere:3624 · remplirD:3642 · commencer:3643 · pc:3664 · classement:3666 · repRole:3672 · reponse:3678 · scene:3843 · repCarriere:3855

## js/ds.js (3272 lignes)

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
- 294 · le centre de formation (22/12)
- 419 · le monde (monde.js) : les autres championnats jouent en même temps que nous
- 428 · calendrier aller-retour
- 439 · scouts
- 460 · entraîneurs
- 511 · l'équipe : composition, force, pourquoi
- 560 · 14/12 : calendrier par pays (monde.js) : coupes jouées dans le monde (tirages, tableaux, phase de ligue), quo…
- 670 · recrutement : rapports des scouts
- 761 · transferts
- 852 · le temps qui passe
- 945 · les jauges
- 1010 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1157 · 1. accueil
- 1167 · 2. prise de fonction
- 1185 · les objectifs de la saison
- 1371 · 3. le bureau : quatre onglets
- 1717 · fiches
- 1853 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2201 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2258 · le temps qui avance
- 2261 · sauvegarde de la partie
- 2573 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2729 · événements : les décisions qui pèsent
- 3037 · les extraits vidéo envoyés par les scouts
- 3082 · le bilan de fin de saison
- 3153 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:93 · virg:94 · zoneTxt:95 · mv:97 · pct:98 · avg:99 · ini:100 · avaJ:101 · nomc:102 · LIGNE:108 · fitRole:129 · roleVoulu:131 · fitJ:132 · fitCls:133 · fitTxt:134 · qualites:136 · phyFort:167 · construireSteps:183 · calDS:196 · fermeDS:198 · jourDS:200 · genJ:204 · extrasJ:219 · signatureJ:228 · ambTxt:242 · tierDS:243 · observer:248 · obsDe:267 · remontees:271 · trSur:276 · blocVu:277 · valeur:286 · kSalDe:289 · salBrut:290 · setNiv:291 · vu:292 · acadBase:299 · acadCout:300 · acadSuiv:301 · acadArrivees:302 · acadPepite:303 · acadEnt:304 · jeuneAcad:305 · entrerCentre:311 · ouvrirCentre:315 · espoirFlou:317 · espoir:318 · espoirIdx:319 · espoirChip:321 · derniereAnnee:322 · salPro:323 · monterPro:325 · preter:331 · eteCentre:336 · reserviste:347 · reprendreCentre:353 · nouvellePartie:370 · clubDS:418 · syncLigues:421 · nEq:422 · jDe:424 · calendrier:429 · genScouts:441 · precVue:453 · genCoach:463 · planDe:482 · genCoachs:492 · LGN:500 · planHtml:502 · enPlace:509 · dispo:512 · onzePour:516 · coachSys:535 · systemePour:536 · composer:545 · horsUE:562 · quotaInfo:563 · jouerCoupesDS:565 · coupesHtml:586 · ficheCoupe:587 · facteurs:593 · nivMatch:607 · equipeDS:608 · equipeAdv:613 · apresMatch:615 · jouerJournee:623 · dernierMatchDS:646 · tirage:651 · classement:652 · rang:653 · pourquoi:655 · rechType:673 · demTxt:674 · rechTete:676 · titulaireA:677 · genCandidat:678 · estimer:693 · horizonDe:712 · sonder:718 · agDe:724 · horizonA:725 · candidatDans:728 · genListe:733 · statsData:750 · rapportDe:751 · prochainMercato:764 · engageOffres:765 · deficitMax:767 · dispoT:768 · alerteDeficit:771 · prixCls:780 · prixBadge:781 · prixMot:782 · salF:784 · coutApres:785 · proba:786 · envieJ:793 · contreOffre:794 · mvt:802 · signer:803 · contratSigne:817 · vendre:824 · genOffres:837 · log:853 · tickMois:854 · verdictRecrue:890 · moisDepuis:901 · semDepuis:903 · niveauConnu:905 · niveauH:913 · integIdx:916 · integTxt:917 · bougerInteg:918 · noterBiais:934 · biaisVus:943 · climVal:955 · climIdx:956 · climCol:957 · photoClimat:958 · climatHtml:959 · budSal:965 · apresSal:967 · apresSalTxt:971 · barre:972 · budgetsHtml:973 · staffSal:989 · salJoueurs:990 · ratio:991 · projet:996 · mulPres:1007 · bougerPres:1008 · pIdx:1011 · ETV:1014 · starsH:1015 · pal:1016 · palR:1017 · palC:1018 · marge:1019 · estTxt:1020 · tForme:1030 · irrJ:1031 · ecartTxt:1034 · ecartC:1035 · placeTxt:1036 · on:1048 · teinterHaut:1050 · premiersOnglets:1052 · cadre:1053 · lierDans:1082 · modal:1088 · fermer:1098 · lienJ:1099 · lienC:1100 · lienS:1101 · connus:1103 · trouverJ:1104 · ouvrirJ:1105 · lier:1112 · ligneP:1120 · blocPoste:1131 · jauge:1141 · etoiles:1142 · ligneJ:1143 · tagsJ:1144 · accueil:1158 · president:1168 · posteFaible:1186 · ord:1190 · ordF:1191 · objTxt:1192 · pronostic:1194 · etatDesLieux:1203 · posteFaible:1220 · prioPres:1229 · exigence:1231 · soldeMercato:1232 · valEffectif:1233 · poolObjectifs:1234 · jeunesPro:1248 · etatObj:1262 · objIcone:1263 · poidsTag:1264 · objectifs:1265 · phCoach:1296 · bilanCoach:1298 · choixCoach:1309 · coutsProjet:1331 · budgetEcran:1334 · libSuite:1375 · hub:1379 · hub0:1399 · brancher:1421 · finsContrat:1443 · avisCoach:1444 · demandeProlo:1450 · ficheContrats:1451 · ctxPoste:1471 · aFaire:1477 · ongletClub:1496 · ficheBureau:1513 · rangsOnze:1531 · ongletEquipe:1536 · fichePoste:1545 · onglets:1557 · nNeufs:1559 · carteDemande:1560 · courteListe:1570 · ongletRapports:1574 · ongletRecrut:1589 · carteRapport:1603 · mercatoHtml:1609 · plurDS:1621 · ongletJour:1623 · pretAcad:1634 · etatAcad:1635 · jeuneNeuf:1636 · acadNeuf:1637 · acadVu:1638 · acadBarre:1641 · acadHtml:1642 · ficheCentre:1652 · ficheJeune:1672 · ongletClubDS:1689 · ongletSaison:1700 · ficheJ:1718 · ficheScout:1757 · prixRech:1778 · prixMin:1779 · fourchTxt:1780 · fourch:1786 · nouvelleRecherche:1787 · repartir:1823 · rangVisite:1832 · quandRapport:1843 · hashC:1850 · nomAgent:1852 · nomPers:1855 · clubDe:1856 · phContact:1857 · normC:1861 · ajouterContact:1868 · chargerReseau:1869 · scoutC:1888 · contactsDS:1889 · enJeu:1891 · connaitDS:1898 · connusPar:1899 · appele:1900 · signalDS:1901 · connBtn:1903 · rumeur:1904 · tuyau:1907 · appelTuyauDS:1917 · ongletReseau:1934 · ficheContact:1947 · appelDS:1964 · demJoueursDS:1990 · ficheListe:2019 · ficheRapport:2054 · ficheCible:2130 · ficheCoach:2147 · ficheOffre:2167 · blocVraiNiveau:2185 · voirVerdict:2191 · nomMonde:2203 · ligneTransfert:2204 · ficheMonde:2205 · mondeFinSaison:2227 · blocMondeBilan:2235 · voirPourquoi:2249 · FS_SAVE:2266 · packG:2530 · unpackG:2535 · sauver:2546 · lireSauvegarde:2551 · effacerSauvegarde:2552 · reprendre:2553 · confirmerRecommencer:2558 · suite:2565 · gardesDS:2576 · estGardeDS:2577 · garderDS:2578 · joueursRepDS:2584 · repererDS:2593 · ouvertureDS:2605 · avancer:2619 · majJauges:2694 · resumeSemaine:2705 · resumeMois:2716 · decorEv:2733 · ev:2742 · lierH:2745 · ctxEvent:2751 · ecranEvent:2758 · carteEv:2779 · ficheProspect:2780 · P:2798 · evenements:2799 · evVenteCoach:2856 · evDecroche:2869 · evDiscours:2888 · evTournoi:2906 · evMiSaison:2919 · evCrise:2928 · renvoyer:2938 · evPromis:2949 · evBlessure:2958 · jeuneQuiPerce:2971 · evJeune:2972 · evProlong:2983 · evPresse:2992 · evSupporters:3001 · evReval:3009 · evPrep:3018 · evStar:3026 · voirMontage:3040 · bilan:3083 · anneeDS:3154 · anFin:3155 · forceEffectif:3157 · saisonSuivante:3158 · signerAccordsEte:3230 · interSaisonHtml:3240 · moisDS:3255 · voirRappel:3256

## js/carriere.js (484 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle
- 296 · 21/12 : Mon compte : la partie, les sauvegardes, le compte Google, la confidentialité, supprimer le compte

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:43 · ecrireJ:44 · achats:55 · PAY:56 · SKU:57 · btq:58 · MO:60 · nivLg:61 · repNiv:65 · clubsNiv:66 · nivClub:72 · clubsVers:74 · genOffres:79 · mvA:102 · infoOffre:103 · carr:112 · ecrireC:114 · carrPerso:115 · offres:146 · finSaison:191 · chargerPrix:211 · btqHtml:216 · acheter:234 · restaurer:253 · brancherBoutique:268 · boutique:281 · ongletBoutique:294 · enLigne:298 · ouvrirWeb:299 · compte:301 · migrerCarriere:352 · unique:370 · labSaison:377 · choix:381 · connexionObligatoire:442 · PLUG:459 · allerVersGoogle:460

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

