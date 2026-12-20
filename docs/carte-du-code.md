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

## js/commun.js (516 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 63 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 94 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 324 · 15/12 : la vie du club, commune au recruteur et au DS
- 380 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)
- 439 · 20/12 (lot D) : le Club COMMUN au recruteur et au DS : la même barre d'onglets, le même onglet Club

## js/son.js (86 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision, bouton du haut. Fichiers dans son/.

Sections :
- 58 · le bouton du haut et son petit panneau

## js/recruteur.js (3839 lignes)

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
- 2850 · Bureau : joueurs suivis, carrière, offres
- 2924 · 15/12 : l'onglet Club : classement, objectif, dernier match (tes recrues en avant), tes recrues, équipe type,…
- 3014 · Réseau : un carnet de contacts
- 3243 · plusieurs saisons : ce que deviennent les joueurs
- 3365 · le monde du scout : la vraie division de ton club
- 3430 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:103 · fixerFenetres:106 · HIV:111 · sem:115 · periode:116 · H:118 · quand:119 · mv:120 · declin:123 · verite:124 · tranche:125 · feeder:133 · valeur:134 · genJoueur:138 · titreP:185 · cleDe:191 · eclairs:192 · hs:204 · calendrier:207 · coupeDe:223 · matchDe:229 · quotaS:268 · estEtr:273 · quotaPlein:274 · quotaTag:276 · jokerOuvert:278 · suivrePerso:281 · moisK:300 · actFaites:301 · preMercato:303 · actRest:306 · phaseSaison:307 · prochainMercatoJ:308 · debutMoisSuivant:311 · sauterMois:312 · prochainMatchJ:318 · sauterMatch:319 · lgDuClub:326 · matchClub:327 · joueursAdv:329 · liguesZone:335 · joueursRep:336 · ouvertureGardes:342 · estPerso:352 · persoDe:353 · mesSuivis:354 · retirerPerso:355 · genDemandes:360 · hiverAssure:383 · avanceDue:391 · demandesEte:392 · budgetSaison:397 · resteClub:402 · envDe:407 · envJ:417 · creerDossier:418 · absorberGardes:442 · ouvrirDossier:452 · etatNeuf:458 · focus:471 · genPiste:477 · aPriori:523 · tierOf:524 · remplir:590 · htier:591 · moralFx:595 · fourchette:596 · fourchetteHors:607 · ETV:618 · etH:619 · etA:620 · etT:621 · certi:622 · coul:623 · niveauFourchette:624 · statutTrait:632 · titrePers:710 · agentDe:724 · aParle:727 · pickV:756 · enjeuQ:773 · hashI:774 · interDe:777 · roleI:805 · photoI:806 · avaI:807 · connaissent:809 · signalReseau:813 · connusDe:816 · appeler:818 · garderContact:827 · profilDe:857 · questionsDossier:868 · ouverts:884 · evenementsDu:885 · semaineHtml:895 · finJour:906 · forceClub:910 · tierCtx:912 · probasMatch:914 · preparerMatch:924 · sequencesPiste:1003 · nmL:1020 · sigDe:1024 · pictoDe:1026 · pastille:1036 · picto:1050 · noterTrait:1051 · jt:1059 · wob:1060 · seg:1067 · curve:1068 · circ:1069 · el:1070 · encre:1071 · croix:1086 · fleche:1087 · angle:1088 · terrain:1091 · cage:1114 · annot:1121 · couleurPitch:1122 · couleurTier:1123 · dessiner:1129 · tirSurCage:1280 · famille:1293 · opa:1302 · bande:1303 · ligne:1308 · carteFamilles:1313 · brancherFamilles:1327 · caractere:1336 · repere:1345 · recoAttendue:1347 · conf:1353 · envoyerRapport:1354 · signature:1362 · credDe:1389 · finirSignature:1390 · argumentsNego:1411 · negoDS:1429 · jouerArg:1434 · planB:1448 · sixMois:1475 · newsDue:1487 · nouvelle:1489 · ligneNouvelle:1511 · momentsDe:1516 · jugement:1517 · valPalier:1556 · transmettre:1557 · deuxiemeAvis:1574 · envoyerFin:1584 · avis2Bulle:1593 · msgDS:1600 · rapportAuto:1617 · icon:1644 · dateDe:1647 · jourLong:1648 · zoneTxt:1650 · eur:1652 · titre:1653 · barsNiv:1655 · jPlus:1656 · dl:1657 · prochainMatchDe:1658 · virg:1667 · ini:1668 · lignesHtml:1669 · cap:1670 · jm:1671 · tagJ:1672 · H1:1673 · SH:1674 · tile:1675 · on:1676 · pctN:1677 · plur:1678 · posteNom:1679 · roleD:1681 · specScout:1692 · sauverScout:1699 · confirmerRecommencerScout:1709 · reprendreScout:1715 · lire:1733 · avec:1734 · nfDe:1735 · nObs:1736 · vuJouer:1737 · vuEnVrai:1738 · statutDe:1739 · peutActiver:1740 · activer:1741 · ecarter:1746 · courses:1753 · courseUrg:1768 · courseTag:1769 · confirmer:1770 · barre:1778 · foot:1797 · ecran:1804 · aller:1812 · retour:1813 · refaire:1814 · suite:1818 · sauter:1846 · debug:1858 · besoin:1873 · reperes:1875 · memePosteOuvert:1885 · prixTag:1886 · statsDe:1889 · nivMoi:1890 · lignesStats:1891 · allerRapport:1893 · cloturer:1902 · ligneCand:1911 · cartePiste:1922 · brancherPistes:1934 · joursHtml:1940 · adversaireDu:1949 · slotsXI:1960 · joueursDuJour:1967 · sigNote:1977 · ligneNote:1978 · ligneMk:1980 · marquables:1981 · drapeau:1983 · paysDe:1984 · abrClub:1985 · marqueur:1986 · bouger:1999 · resumeMatch:2007 · accueil:2025 · arrivees:2031 · coupes:2050 · bureau:2055 · aujourdhui:2077 · actions:2127 · contacts:2169 · demandes:2178 · mesSuivis:2193 · demande:2200 · comparer:2217 · vivier:2244 · rendus:2257 · pistes:2264 · fiche:2279 · avantMatch:2339 · match:2348 · visite:2444 · entretien:2488 · rapport:2601 · nego:2675 · decision:2689 · nouvelles:2704 · six:2713 · barrage:2724 · fete:2728 · finSaison:2733 · verite:2753 · bilan:2771 · accelere:2798 · reperer:2813 · ouverture:2825 · revue:2830 · suivis:2851 · archive:2866 · carriere:2881 · memoire:2888 · club:2925 · recrue:2948 · matchsSaison:2963 · tempsForts:2969 · debuts:2974 · effectif:2988 · classements:3002 · reseau:3016 · contactJ:3031 · contactG:3042 · demJoueurs:3057 · appel:3066 · tuyau:3093 · info:3105 · ficheLegere:3109 · ouvrirDemande:3119 · allerStade:3123 · suivisListe:3128 · reseauDonnees:3140 · decisionDe:3158 · proches:3159 · tuyauxScout:3171 · donnerTuyau:3190 · rumeursScout:3213 · indicesHtml:3223 · carnet:3228 · niveauApres:3244 · coteApres:3250 · ieme:3251 · ouEst:3252 · majEffectif:3261 · revueCalc:3267 · statsRecrues:3310 · recrueSaison:3320 · nouvelleSaison:3343 · clubScout:3367 · FM:3368 · mondeAvance:3369 · rangClub:3370 · ficheClassement:3371 · finOuFete:3391 · mondeFinScout:3392 · blocMondeScout:3398 · moisS:3409 · voirRappel:3410 · appliquerMonde:3417 · niveauXI:3435 · forceScout:3436 · forcerClub:3437 · placeAttendue:3444 · objectifSaison:3449 · objTexte:3453 · mesRecrues:3455 · recrueDe:3467 · nivRecrue:3476 · arriveeRecrue:3478 · resSaison:3485 · semRes:3486 · semF:3487 · equipeScout:3494 · butO:3515 · nomCle:3517 · joueDans:3526 · noteEquipe:3543 · noteEquipeSaison:3544 · matchCarte:3546 · tempsForts:3551 · debutsDus:3560 · saisonRecrue:3573 · departsRecrues:3579 · clubNeuf:3602 · departTxt:3603 · resumeAccelere:3605 · remplirD:3623 · commencer:3624 · pc:3645 · classement:3647 · repRole:3653 · reponse:3659 · scene:3824 · repCarriere:3836

## js/ds.js (3161 lignes)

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
- 1596 · fiches
- 1734 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2082 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2139 · le temps qui avance
- 2142 · sauvegarde de la partie
- 2454 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2610 · événements : les décisions qui pèsent
- 2923 · les extraits vidéo envoyés par les scouts
- 2968 · le bilan de fin de saison
- 3038 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:93 · virg:94 · zoneTxt:95 · mv:97 · pct:98 · avg:99 · ini:100 · avaJ:101 · nomc:102 · LIGNE:108 · fitRole:129 · roleVoulu:131 · fitJ:132 · fitCls:133 · fitTxt:134 · qualites:136 · phyFort:167 · construireSteps:183 · calDS:196 · fermeDS:198 · jourDS:200 · genJ:204 · extrasJ:219 · signatureJ:228 · ambTxt:242 · tierDS:243 · observer:248 · obsDe:267 · remontees:271 · trSur:276 · blocVu:277 · valeur:286 · salBrut:289 · setNiv:290 · vu:291 · nouvellePartie:293 · clubDS:342 · syncLigues:345 · nEq:346 · jDe:348 · calendrier:353 · genScouts:365 · precVue:377 · genCoach:387 · planDe:406 · genCoachs:415 · LGN:423 · planHtml:425 · enPlace:432 · dispo:435 · onzePour:439 · coachSys:458 · systemePour:459 · composer:468 · horsUE:485 · quotaInfo:486 · jouerCoupesDS:488 · coupesHtml:509 · ficheCoupe:510 · facteurs:516 · nivMatch:530 · equipeDS:531 · equipeAdv:536 · apresMatch:538 · jouerJournee:546 · dernierMatchDS:569 · tirage:574 · classement:575 · rang:576 · pourquoi:578 · rechType:596 · demTxt:597 · rechTete:599 · titulaireA:600 · genCandidat:601 · estimer:616 · horizonDe:635 · sonder:641 · agDe:647 · horizonA:648 · candidatDans:651 · genListe:656 · statsData:673 · rapportDe:674 · prochainMercato:687 · engageOffres:688 · deficitMax:690 · dispoT:691 · alerteDeficit:694 · prixCls:703 · prixBadge:704 · prixMot:705 · salF:707 · coutApres:708 · proba:709 · envieJ:716 · contreOffre:717 · mvt:725 · signer:726 · contratSigne:740 · vendre:747 · genOffres:760 · log:776 · tickMois:777 · verdictRecrue:813 · moisDepuis:824 · semDepuis:826 · niveauConnu:828 · niveauH:836 · integIdx:839 · integTxt:840 · bougerInteg:841 · noterBiais:857 · biaisVus:866 · climVal:878 · climIdx:879 · climCol:880 · photoClimat:881 · climatHtml:882 · budSal:888 · apresSal:890 · apresSalTxt:894 · barre:895 · budgetsHtml:896 · staffSal:912 · salJoueurs:913 · ratio:914 · projet:919 · mulPres:930 · bougerPres:931 · pIdx:934 · ETV:937 · starsH:938 · pal:939 · palR:940 · palC:941 · marge:942 · estTxt:943 · tForme:953 · irrJ:954 · ecartTxt:957 · ecartC:958 · placeTxt:959 · on:971 · teinterHaut:973 · premiersOnglets:975 · cadre:976 · lierDans:1005 · modal:1011 · fermer:1021 · lienJ:1022 · lienC:1023 · lienS:1024 · connus:1026 · trouverJ:1027 · ouvrirJ:1028 · lier:1034 · ligneP:1042 · blocPoste:1053 · jauge:1063 · etoiles:1064 · ligneJ:1065 · tagsJ:1066 · accueil:1080 · president:1090 · posteFaible:1108 · ord:1112 · objTxt:1113 · pronostic:1115 · etatDesLieux:1124 · posteFaible:1146 · prioPres:1155 · exigence:1157 · soldeMercato:1158 · valEffectif:1159 · poolObjectifs:1160 · jeunesPro:1174 · etatObj:1188 · objIcone:1189 · poidsTag:1190 · objectifs:1191 · phCoach:1233 · bilanCoach:1235 · choixCoach:1246 · coutsProjet:1268 · budgetEcran:1271 · libSuite:1314 · hub:1318 · hub0:1338 · brancher:1356 · finsContrat:1376 · avisCoach:1377 · demandeProlo:1383 · ficheContrats:1384 · ctxPoste:1404 · aFaire:1410 · ongletClub:1429 · ficheBureau:1446 · ongletEffectif:1462 · onglets:1476 · nNeufs:1478 · carteDemande:1479 · courteListe:1489 · ongletRapports:1493 · ongletRecrut:1508 · listeCoach:1522 · carteRapport:1536 · mercatoHtml:1542 · plurDS:1554 · ongletJour:1556 · ongletClubDS:1565 · ongletSaison:1579 · ficheJ:1597 · ficheScout:1641 · prixRech:1662 · prixMin:1663 · fourchTxt:1664 · fourch:1670 · nouvelleRecherche:1671 · repartir:1704 · rangVisite:1713 · quandRapport:1724 · hashC:1731 · nomAgent:1733 · nomPers:1736 · clubDe:1737 · phContact:1738 · normC:1742 · ajouterContact:1749 · chargerReseau:1750 · scoutC:1769 · contactsDS:1770 · enJeu:1772 · connaitDS:1779 · connusPar:1780 · appele:1781 · signalDS:1782 · connBtn:1784 · rumeur:1785 · tuyau:1788 · appelTuyauDS:1798 · ongletReseau:1815 · ficheContact:1828 · appelDS:1845 · demJoueursDS:1871 · ficheListe:1900 · ficheRapport:1935 · ficheCible:2011 · ficheCoach:2028 · ficheOffre:2048 · blocVraiNiveau:2066 · voirVerdict:2072 · nomMonde:2084 · ligneTransfert:2085 · ficheMonde:2086 · mondeFinSaison:2108 · blocMondeBilan:2116 · voirPourquoi:2130 · FS_SAVE:2147 · packG:2411 · unpackG:2416 · sauver:2427 · lireSauvegarde:2432 · effacerSauvegarde:2433 · reprendre:2434 · confirmerRecommencer:2439 · suite:2446 · gardesDS:2457 · estGardeDS:2458 · garderDS:2459 · joueursRepDS:2465 · repererDS:2474 · ouvertureDS:2486 · avancer:2500 · majJauges:2575 · resumeSemaine:2586 · resumeMois:2597 · decorEv:2614 · ev:2623 · lierH:2626 · ctxEvent:2632 · ecranEvent:2639 · carteEv:2660 · ficheProspect:2661 · P:2679 · evenementsDebut:2680 · evenements:2687 · evVenteCoach:2744 · evDecroche:2757 · evDiscours:2776 · evTournoi:2794 · evMiSaison:2807 · evCrise:2816 · renvoyer:2826 · evPromis:2837 · evBlessure:2846 · evJeune:2858 · evProlong:2869 · evPresse:2878 · evSupporters:2887 · evReval:2895 · evPrep:2904 · evStar:2912 · voirMontage:2926 · bilan:2969 · anneeDS:3039 · anFin:3040 · forceEffectif:3042 · jeuneCentre:3044 · saisonSuivante:3049 · signerAccordsEte:3120 · interSaisonHtml:3130 · moisDS:3144 · voirRappel:3145

## js/carriere.js (355 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:38 · ecrireJ:39 · btq:47 · MO:49 · nivLg:50 · repNiv:54 · clubsNiv:55 · nivClub:61 · clubsVers:63 · genOffres:68 · mvA:89 · infoOffre:90 · carr:99 · ecrireC:101 · carrPerso:102 · offres:133 · finSaison:178 · boutique:196 · migrerCarriere:224 · unique:242 · labSaison:249 · choix:253 · connexionObligatoire:313 · PLUG:330 · allerVersGoogle:331

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

