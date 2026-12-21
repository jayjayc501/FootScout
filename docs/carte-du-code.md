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

## js/commun.js (528 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 63 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 94 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 328 · 15/12 : la vie du club, commune au recruteur et au DS
- 385 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)
- 444 · 20/12 (lot D) : le Club COMMUN au recruteur et au DS : la même barre d'onglets, le même onglet Club

## js/son.js (86 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision, bouton du haut. Fichiers dans son/.

Sections :
- 58 · le bouton du haut et son petit panneau

## js/recruteur.js (3844 lignes)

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
- 2025 · les écrans
- 2855 · Bureau : joueurs suivis, carrière, offres
- 2929 · 15/12 : l'onglet Club : classement, objectif, dernier match (tes recrues en avant), tes recrues, équipe type,…
- 3019 · Réseau : un carnet de contacts
- 3248 · plusieurs saisons : ce que deviennent les joueurs
- 3370 · le monde du scout : la vraie division de ton club
- 3435 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:103 · fixerFenetres:106 · HIV:111 · sem:115 · periode:116 · H:118 · quand:119 · mv:120 · declin:123 · verite:124 · tranche:125 · feeder:133 · valeur:134 · genJoueur:138 · titreP:185 · cleDe:191 · eclairs:192 · hs:204 · calendrier:207 · coupeDe:223 · matchDe:229 · quotaS:268 · estEtr:273 · quotaPlein:274 · quotaTag:276 · jokerOuvert:278 · suivrePerso:281 · moisK:300 · actFaites:301 · preMercato:303 · actRest:306 · phaseSaison:307 · prochainMercatoJ:308 · debutMoisSuivant:311 · sauterMois:312 · prochainMatchJ:318 · sauterMatch:319 · lgDuClub:326 · matchClub:327 · joueursAdv:329 · liguesZone:335 · joueursRep:336 · ouvertureGardes:342 · estPerso:352 · persoDe:353 · mesSuivis:354 · retirerPerso:355 · genDemandes:360 · hiverAssure:383 · avanceDue:391 · demandesEte:392 · budgetSaison:397 · resteClub:402 · envDe:407 · envJ:417 · creerDossier:418 · absorberGardes:442 · ouvrirDossier:452 · etatNeuf:458 · focus:471 · genPiste:477 · aPriori:523 · tierOf:524 · remplir:590 · htier:591 · moralFx:595 · fourchette:596 · fourchetteHors:607 · ETV:618 · etH:619 · etA:620 · etT:621 · certi:622 · coul:623 · niveauFourchette:624 · statutTrait:632 · titrePers:710 · agentDe:724 · aParle:727 · pickV:756 · enjeuQ:773 · hashI:774 · interDe:777 · roleI:805 · photoI:806 · avaI:807 · connaissent:809 · signalReseau:813 · connusDe:816 · appeler:818 · garderContact:827 · profilDe:857 · questionsDossier:868 · ouverts:884 · evenementsDu:885 · semaineHtml:895 · finJour:906 · forceClub:910 · tierCtx:912 · probasMatch:914 · preparerMatch:924 · sequencesPiste:1003 · nmL:1020 · sigDe:1024 · pictoDe:1026 · pastille:1036 · picto:1050 · noterTrait:1051 · jt:1059 · wob:1060 · seg:1067 · curve:1068 · circ:1069 · el:1070 · encre:1071 · croix:1086 · fleche:1087 · angle:1088 · terrain:1091 · cage:1114 · annot:1121 · couleurPitch:1122 · couleurTier:1123 · dessiner:1129 · tirSurCage:1280 · famille:1293 · opa:1302 · bande:1303 · ligne:1308 · carteFamilles:1313 · brancherFamilles:1327 · caractere:1336 · repere:1345 · recoAttendue:1347 · conf:1353 · envoyerRapport:1354 · signature:1362 · credDe:1389 · finirSignature:1390 · argumentsNego:1411 · negoDS:1429 · jouerArg:1434 · planB:1448 · sixMois:1475 · newsDue:1487 · nouvelle:1489 · ligneNouvelle:1511 · momentsDe:1516 · jugement:1517 · valPalier:1556 · transmettre:1557 · deuxiemeAvis:1574 · envoyerFin:1584 · avis2Bulle:1593 · msgDS:1600 · rapportAuto:1617 · icon:1644 · dateDe:1647 · jourLong:1648 · zoneTxt:1650 · eur:1652 · titre:1653 · barsNiv:1655 · jPlus:1656 · dl:1657 · prochainMatchDe:1658 · virg:1667 · ini:1668 · lignesHtml:1669 · cap:1670 · jm:1671 · tagJ:1672 · H1:1673 · SH:1674 · tile:1675 · on:1676 · pctN:1677 · plur:1678 · posteNom:1679 · roleD:1681 · specScout:1692 · sauverScout:1699 · confirmerRecommencerScout:1709 · reprendreScout:1715 · lire:1733 · avec:1734 · nfDe:1735 · nObs:1736 · vuJouer:1737 · vuEnVrai:1738 · statutDe:1739 · peutActiver:1740 · activer:1741 · ecarter:1746 · courses:1753 · courseUrg:1768 · courseTag:1769 · confirmer:1770 · barre:1778 · foot:1797 · ecran:1804 · aller:1812 · retour:1813 · refaire:1814 · suite:1818 · sauter:1846 · debug:1858 · besoin:1873 · reperes:1875 · memePosteOuvert:1885 · prixTag:1886 · statsDe:1889 · nivMoi:1890 · lignesStats:1891 · allerRapport:1893 · cloturer:1902 · ligneCand:1911 · cartePiste:1922 · brancherPistes:1934 · joursHtml:1940 · adversaireDu:1949 · slotsXI:1960 · joueursDuJour:1967 · sigNote:1977 · ligneNote:1978 · ligneMk:1980 · marquables:1981 · drapeau:1983 · paysDe:1984 · abrClub:1985 · marqueur:1986 · bouger:2001 · resumeMatch:2009 · btqHook:2027 · accueil:2031 · arrivees:2037 · coupes:2056 · bureau:2061 · aujourdhui:2082 · actions:2132 · contacts:2174 · demandes:2183 · mesSuivis:2198 · demande:2205 · comparer:2222 · vivier:2249 · rendus:2262 · pistes:2269 · fiche:2284 · avantMatch:2344 · match:2353 · visite:2449 · entretien:2493 · rapport:2606 · nego:2680 · decision:2694 · nouvelles:2709 · six:2718 · barrage:2729 · fete:2733 · finSaison:2738 · verite:2758 · bilan:2776 · accelere:2803 · reperer:2818 · ouverture:2830 · revue:2835 · suivis:2856 · archive:2871 · carriere:2886 · memoire:2893 · club:2930 · recrue:2953 · matchsSaison:2968 · tempsForts:2974 · debuts:2979 · effectif:2993 · classements:3007 · reseau:3021 · contactJ:3036 · contactG:3047 · demJoueurs:3062 · appel:3071 · tuyau:3098 · info:3110 · ficheLegere:3114 · ouvrirDemande:3124 · allerStade:3128 · suivisListe:3133 · reseauDonnees:3145 · decisionDe:3163 · proches:3164 · tuyauxScout:3176 · donnerTuyau:3195 · rumeursScout:3218 · indicesHtml:3228 · carnet:3233 · niveauApres:3249 · coteApres:3255 · ieme:3256 · ouEst:3257 · majEffectif:3266 · revueCalc:3272 · statsRecrues:3315 · recrueSaison:3325 · nouvelleSaison:3348 · clubScout:3372 · FM:3373 · mondeAvance:3374 · rangClub:3375 · ficheClassement:3376 · finOuFete:3396 · mondeFinScout:3397 · blocMondeScout:3403 · moisS:3414 · voirRappel:3415 · appliquerMonde:3422 · niveauXI:3440 · forceScout:3441 · forcerClub:3442 · placeAttendue:3449 · objectifSaison:3454 · objTexte:3458 · mesRecrues:3460 · recrueDe:3472 · nivRecrue:3481 · arriveeRecrue:3483 · resSaison:3490 · semRes:3491 · semF:3492 · equipeScout:3499 · butO:3520 · nomCle:3522 · joueDans:3531 · noteEquipe:3548 · noteEquipeSaison:3549 · matchCarte:3551 · tempsForts:3556 · debutsDus:3565 · saisonRecrue:3578 · departsRecrues:3584 · clubNeuf:3607 · departTxt:3608 · resumeAccelere:3610 · remplirD:3628 · commencer:3629 · pc:3650 · classement:3652 · repRole:3658 · reponse:3664 · scene:3829 · repCarriere:3841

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
- 346 · le monde (monde.js) : les autres championnats jouent en même temps que nous
- 355 · calendrier aller-retour
- 366 · scouts
- 387 · entraîneurs
- 438 · l'équipe : composition, force, pourquoi
- 487 · 14/12 : calendrier par pays (monde.js) : coupes jouées dans le monde (tirages, tableaux, phase de ligue), quo…
- 597 · recrutement : rapports des scouts
- 688 · transferts
- 779 · le temps qui passe
- 872 · les jauges
- 937 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1083 · 1. accueil
- 1093 · 2. prise de fonction
- 1111 · les objectifs de la saison
- 1297 · 3. le bureau : quatre onglets
- 1600 · fiches
- 1741 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2089 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2146 · le temps qui avance
- 2149 · sauvegarde de la partie
- 2461 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2617 · événements : les décisions qui pèsent
- 2923 · les extraits vidéo envoyés par les scouts
- 2968 · le bilan de fin de saison
- 3038 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:93 · virg:94 · zoneTxt:95 · mv:97 · pct:98 · avg:99 · ini:100 · avaJ:101 · nomc:102 · LIGNE:108 · fitRole:129 · roleVoulu:131 · fitJ:132 · fitCls:133 · fitTxt:134 · qualites:136 · phyFort:167 · construireSteps:183 · calDS:196 · fermeDS:198 · jourDS:200 · genJ:204 · extrasJ:219 · signatureJ:228 · ambTxt:242 · tierDS:243 · observer:248 · obsDe:267 · remontees:271 · trSur:276 · blocVu:277 · valeur:286 · kSalDe:289 · salBrut:290 · setNiv:291 · vu:292 · nouvellePartie:294 · clubDS:345 · syncLigues:348 · nEq:349 · jDe:351 · calendrier:356 · genScouts:368 · precVue:380 · genCoach:390 · planDe:409 · genCoachs:419 · LGN:427 · planHtml:429 · enPlace:436 · dispo:439 · onzePour:443 · coachSys:462 · systemePour:463 · composer:472 · horsUE:489 · quotaInfo:490 · jouerCoupesDS:492 · coupesHtml:513 · ficheCoupe:514 · facteurs:520 · nivMatch:534 · equipeDS:535 · equipeAdv:540 · apresMatch:542 · jouerJournee:550 · dernierMatchDS:573 · tirage:578 · classement:579 · rang:580 · pourquoi:582 · rechType:600 · demTxt:601 · rechTete:603 · titulaireA:604 · genCandidat:605 · estimer:620 · horizonDe:639 · sonder:645 · agDe:651 · horizonA:652 · candidatDans:655 · genListe:660 · statsData:677 · rapportDe:678 · prochainMercato:691 · engageOffres:692 · deficitMax:694 · dispoT:695 · alerteDeficit:698 · prixCls:707 · prixBadge:708 · prixMot:709 · salF:711 · coutApres:712 · proba:713 · envieJ:720 · contreOffre:721 · mvt:729 · signer:730 · contratSigne:744 · vendre:751 · genOffres:764 · log:780 · tickMois:781 · verdictRecrue:817 · moisDepuis:828 · semDepuis:830 · niveauConnu:832 · niveauH:840 · integIdx:843 · integTxt:844 · bougerInteg:845 · noterBiais:861 · biaisVus:870 · climVal:882 · climIdx:883 · climCol:884 · photoClimat:885 · climatHtml:886 · budSal:892 · apresSal:894 · apresSalTxt:898 · barre:899 · budgetsHtml:900 · staffSal:916 · salJoueurs:917 · ratio:918 · projet:923 · mulPres:934 · bougerPres:935 · pIdx:938 · ETV:941 · starsH:942 · pal:943 · palR:944 · palC:945 · marge:946 · estTxt:947 · tForme:957 · irrJ:958 · ecartTxt:961 · ecartC:962 · placeTxt:963 · on:975 · teinterHaut:977 · premiersOnglets:979 · cadre:980 · lierDans:1009 · modal:1015 · fermer:1025 · lienJ:1026 · lienC:1027 · lienS:1028 · connus:1030 · trouverJ:1031 · ouvrirJ:1032 · lier:1038 · ligneP:1046 · blocPoste:1057 · jauge:1067 · etoiles:1068 · ligneJ:1069 · tagsJ:1070 · accueil:1084 · president:1094 · posteFaible:1112 · ord:1116 · ordF:1117 · objTxt:1118 · pronostic:1120 · etatDesLieux:1129 · posteFaible:1146 · prioPres:1155 · exigence:1157 · soldeMercato:1158 · valEffectif:1159 · poolObjectifs:1160 · jeunesPro:1174 · etatObj:1188 · objIcone:1189 · poidsTag:1190 · objectifs:1191 · phCoach:1222 · bilanCoach:1224 · choixCoach:1235 · coutsProjet:1257 · budgetEcran:1260 · libSuite:1301 · hub:1305 · hub0:1325 · brancher:1347 · finsContrat:1367 · avisCoach:1368 · demandeProlo:1374 · ficheContrats:1375 · ctxPoste:1395 · aFaire:1401 · ongletClub:1420 · ficheBureau:1437 · ongletEffectif:1453 · onglets:1467 · nNeufs:1469 · carteDemande:1470 · courteListe:1480 · ongletRapports:1484 · ongletRecrut:1499 · listeCoach:1513 · carteRapport:1527 · mercatoHtml:1533 · plurDS:1545 · ongletJour:1547 · jeunesAcad:1558 · pretAcad:1559 · etatAcad:1560 · acadNeuf:1561 · acadVu:1562 · acadHtml:1563 · ongletClubDS:1569 · ongletSaison:1583 · ficheJ:1601 · ficheScout:1645 · prixRech:1666 · prixMin:1667 · fourchTxt:1668 · fourch:1674 · nouvelleRecherche:1675 · repartir:1711 · rangVisite:1720 · quandRapport:1731 · hashC:1738 · nomAgent:1740 · nomPers:1743 · clubDe:1744 · phContact:1745 · normC:1749 · ajouterContact:1756 · chargerReseau:1757 · scoutC:1776 · contactsDS:1777 · enJeu:1779 · connaitDS:1786 · connusPar:1787 · appele:1788 · signalDS:1789 · connBtn:1791 · rumeur:1792 · tuyau:1795 · appelTuyauDS:1805 · ongletReseau:1822 · ficheContact:1835 · appelDS:1852 · demJoueursDS:1878 · ficheListe:1907 · ficheRapport:1942 · ficheCible:2018 · ficheCoach:2035 · ficheOffre:2055 · blocVraiNiveau:2073 · voirVerdict:2079 · nomMonde:2091 · ligneTransfert:2092 · ficheMonde:2093 · mondeFinSaison:2115 · blocMondeBilan:2123 · voirPourquoi:2137 · FS_SAVE:2154 · packG:2418 · unpackG:2423 · sauver:2434 · lireSauvegarde:2439 · effacerSauvegarde:2440 · reprendre:2441 · confirmerRecommencer:2446 · suite:2453 · gardesDS:2464 · estGardeDS:2465 · garderDS:2466 · joueursRepDS:2472 · repererDS:2481 · ouvertureDS:2493 · avancer:2507 · majJauges:2582 · resumeSemaine:2593 · resumeMois:2604 · decorEv:2621 · ev:2630 · lierH:2633 · ctxEvent:2639 · ecranEvent:2646 · carteEv:2667 · ficheProspect:2668 · P:2686 · evenements:2687 · evVenteCoach:2744 · evDecroche:2757 · evDiscours:2776 · evTournoi:2794 · evMiSaison:2807 · evCrise:2816 · renvoyer:2826 · evPromis:2837 · evBlessure:2846 · evJeune:2858 · evProlong:2869 · evPresse:2878 · evSupporters:2887 · evReval:2895 · evPrep:2904 · evStar:2912 · voirMontage:2926 · bilan:2969 · anneeDS:3039 · anFin:3040 · forceEffectif:3042 · jeuneCentre:3044 · saisonSuivante:3049 · signerAccordsEte:3120 · interSaisonHtml:3130 · moisDS:3144 · voirRappel:3145

## js/carriere.js (484 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle
- 296 · 21/12 : Mon compte : la partie, les sauvegardes, le compte Google, la confidentialité, supprimer le compte

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:43 · ecrireJ:44 · achats:55 · PAY:56 · SKU:57 · btq:58 · MO:60 · nivLg:61 · repNiv:65 · clubsNiv:66 · nivClub:72 · clubsVers:74 · genOffres:79 · mvA:102 · infoOffre:103 · carr:112 · ecrireC:114 · carrPerso:115 · offres:146 · finSaison:191 · chargerPrix:211 · btqHtml:216 · acheter:234 · restaurer:253 · brancherBoutique:268 · boutique:281 · ongletBoutique:294 · enLigne:298 · ouvrirWeb:299 · compte:301 · migrerCarriere:352 · unique:370 · labSaison:377 · choix:381 · connexionObligatoire:442 · PLUG:459 · allerVersGoogle:460

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

