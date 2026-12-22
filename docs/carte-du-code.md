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

## js/recruteur.js (3849 lignes)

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
- 2860 · Bureau : joueurs suivis, carrière, offres
- 2934 · 15/12 : l'onglet Club : classement, objectif, dernier match (tes recrues en avant), tes recrues, équipe type,…
- 3024 · Réseau : un carnet de contacts
- 3253 · plusieurs saisons : ce que deviennent les joueurs
- 3375 · le monde du scout : la vraie division de ton club
- 3440 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:103 · fixerFenetres:106 · HIV:111 · sem:115 · periode:116 · H:118 · quand:119 · mv:120 · declin:123 · verite:124 · tranche:125 · feeder:133 · valeur:134 · genJoueur:138 · titreP:185 · cleDe:191 · eclairs:192 · hs:204 · calendrier:207 · coupeDe:223 · matchDe:229 · quotaS:268 · estEtr:273 · quotaPlein:274 · quotaTag:276 · jokerOuvert:278 · suivrePerso:281 · moisK:300 · actFaites:301 · preMercato:303 · actRest:306 · phaseSaison:307 · prochainMercatoJ:308 · debutMoisSuivant:311 · sauterMois:312 · prochainMatchJ:318 · sauterMatch:319 · lgDuClub:326 · matchClub:327 · joueursAdv:329 · liguesZone:335 · joueursRep:336 · ouvertureGardes:342 · estPerso:352 · persoDe:353 · mesSuivis:354 · retirerPerso:355 · genDemandes:360 · hiverAssure:383 · avanceDue:391 · demandesEte:392 · budgetSaison:397 · resteClub:402 · envDe:407 · envJ:417 · creerDossier:418 · absorberGardes:442 · ouvrirDossier:452 · etatNeuf:458 · focus:471 · genPiste:477 · aPriori:523 · tierOf:524 · remplir:590 · htier:591 · moralFx:595 · fourchette:596 · fourchetteHors:607 · ETV:618 · etH:619 · etA:620 · etT:621 · certi:622 · coul:623 · niveauFourchette:624 · statutTrait:632 · titrePers:710 · agentDe:724 · aParle:727 · pickV:756 · enjeuQ:773 · hashI:774 · interDe:777 · roleI:805 · photoI:806 · avaI:807 · connaissent:809 · signalReseau:813 · connusDe:816 · appeler:818 · garderContact:827 · profilDe:857 · questionsDossier:868 · ouverts:884 · evenementsDu:885 · semaineHtml:895 · finJour:906 · forceClub:910 · tierCtx:912 · probasMatch:914 · preparerMatch:924 · sequencesPiste:1003 · nmL:1020 · sigDe:1024 · pictoDe:1026 · pastille:1036 · picto:1050 · noterTrait:1051 · jt:1059 · wob:1060 · seg:1067 · curve:1068 · circ:1069 · el:1070 · encre:1071 · croix:1086 · fleche:1087 · angle:1088 · terrain:1091 · cage:1114 · annot:1121 · couleurPitch:1122 · couleurTier:1123 · dessiner:1129 · tirSurCage:1280 · famille:1293 · opa:1302 · bande:1303 · ligne:1308 · carteFamilles:1313 · brancherFamilles:1327 · caractere:1336 · repere:1345 · recoAttendue:1347 · conf:1353 · envoyerRapport:1354 · signature:1362 · credDe:1389 · finirSignature:1390 · argumentsNego:1411 · negoDS:1429 · jouerArg:1434 · planB:1448 · sixMois:1475 · newsDue:1487 · nouvelle:1489 · ligneNouvelle:1511 · momentsDe:1516 · jugement:1517 · valPalier:1556 · transmettre:1557 · deuxiemeAvis:1574 · envoyerFin:1584 · avis2Bulle:1593 · msgDS:1600 · rapportAuto:1617 · icon:1644 · dateDe:1647 · jourLong:1648 · zoneTxt:1650 · eur:1652 · titre:1653 · barsNiv:1655 · jPlus:1656 · dl:1657 · prochainMatchDe:1658 · virg:1667 · ini:1668 · lignesHtml:1669 · cap:1670 · jm:1671 · tagJ:1672 · H1:1673 · SH:1674 · tile:1675 · on:1676 · pctN:1677 · plur:1678 · posteNom:1679 · roleD:1681 · specScout:1692 · sauverScout:1699 · confirmerRecommencerScout:1709 · reprendreScout:1715 · lire:1733 · avec:1734 · nfDe:1735 · nObs:1736 · vuJouer:1737 · vuEnVrai:1738 · statutDe:1739 · peutActiver:1740 · activer:1741 · ecarter:1746 · courses:1753 · courseUrg:1768 · courseTag:1769 · confirmer:1770 · barre:1778 · foot:1797 · ecran:1804 · aller:1812 · retour:1813 · refaire:1814 · suite:1818 · sauter:1846 · debug:1858 · besoin:1873 · reperes:1875 · memePosteOuvert:1885 · prixTag:1886 · statsDe:1889 · nivMoi:1890 · lignesStats:1891 · allerRapport:1893 · cloturer:1902 · ligneCand:1911 · cartePiste:1922 · brancherPistes:1934 · joursHtml:1940 · adversaireDu:1949 · slotsXI:1960 · joueursDuJour:1967 · sigNote:1977 · ligneNote:1978 · ligneMk:1980 · marquables:1981 · drapeau:1983 · paysDe:1984 · abrClub:1985 · marqueur:1986 · bouger:2001 · resumeMatch:2009 · oeilOn:2028 · oeilSaison:2029 · btqHook:2031 · accueil:2035 · arrivees:2041 · coupes:2060 · bureau:2065 · aujourdhui:2086 · actions:2137 · contacts:2179 · demandes:2188 · mesSuivis:2203 · demande:2210 · comparer:2227 · vivier:2254 · rendus:2267 · pistes:2274 · fiche:2289 · avantMatch:2349 · match:2358 · visite:2454 · entretien:2498 · rapport:2611 · nego:2685 · decision:2699 · nouvelles:2714 · six:2723 · barrage:2734 · fete:2738 · finSaison:2743 · verite:2763 · bilan:2781 · accelere:2808 · reperer:2823 · ouverture:2835 · revue:2840 · suivis:2861 · archive:2876 · carriere:2891 · memoire:2898 · club:2935 · recrue:2958 · matchsSaison:2973 · tempsForts:2979 · debuts:2984 · effectif:2998 · classements:3012 · reseau:3026 · contactJ:3041 · contactG:3052 · demJoueurs:3067 · appel:3076 · tuyau:3103 · info:3115 · ficheLegere:3119 · ouvrirDemande:3129 · allerStade:3133 · suivisListe:3138 · reseauDonnees:3150 · decisionDe:3168 · proches:3169 · tuyauxScout:3181 · donnerTuyau:3200 · rumeursScout:3223 · indicesHtml:3233 · carnet:3238 · niveauApres:3254 · coteApres:3260 · ieme:3261 · ouEst:3262 · majEffectif:3271 · revueCalc:3277 · statsRecrues:3320 · recrueSaison:3330 · nouvelleSaison:3353 · clubScout:3377 · FM:3378 · mondeAvance:3379 · rangClub:3380 · ficheClassement:3381 · finOuFete:3401 · mondeFinScout:3402 · blocMondeScout:3408 · moisS:3419 · voirRappel:3420 · appliquerMonde:3427 · niveauXI:3445 · forceScout:3446 · forcerClub:3447 · placeAttendue:3454 · objectifSaison:3459 · objTexte:3463 · mesRecrues:3465 · recrueDe:3477 · nivRecrue:3486 · arriveeRecrue:3488 · resSaison:3495 · semRes:3496 · semF:3497 · equipeScout:3504 · butO:3525 · nomCle:3527 · joueDans:3536 · noteEquipe:3553 · noteEquipeSaison:3554 · matchCarte:3556 · tempsForts:3561 · debutsDus:3570 · saisonRecrue:3583 · departsRecrues:3589 · clubNeuf:3612 · departTxt:3613 · resumeAccelere:3615 · remplirD:3633 · commencer:3634 · pc:3655 · classement:3657 · repRole:3663 · reponse:3669 · scene:3834 · repCarriere:3846

## js/ds.js (3166 lignes)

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
- 1302 · 3. le bureau : quatre onglets
- 1605 · fiches
- 1746 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2094 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2151 · le temps qui avance
- 2154 · sauvegarde de la partie
- 2466 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2622 · événements : les décisions qui pèsent
- 2928 · les extraits vidéo envoyés par les scouts
- 2973 · le bilan de fin de saison
- 3043 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:93 · virg:94 · zoneTxt:95 · mv:97 · pct:98 · avg:99 · ini:100 · avaJ:101 · nomc:102 · LIGNE:108 · fitRole:129 · roleVoulu:131 · fitJ:132 · fitCls:133 · fitTxt:134 · qualites:136 · phyFort:167 · construireSteps:183 · calDS:196 · fermeDS:198 · jourDS:200 · genJ:204 · extrasJ:219 · signatureJ:228 · ambTxt:242 · tierDS:243 · observer:248 · obsDe:267 · remontees:271 · trSur:276 · blocVu:277 · valeur:286 · kSalDe:289 · salBrut:290 · setNiv:291 · vu:292 · nouvellePartie:294 · clubDS:345 · syncLigues:348 · nEq:349 · jDe:351 · calendrier:356 · genScouts:368 · precVue:380 · genCoach:390 · planDe:409 · genCoachs:419 · LGN:427 · planHtml:429 · enPlace:436 · dispo:439 · onzePour:443 · coachSys:462 · systemePour:463 · composer:472 · horsUE:489 · quotaInfo:490 · jouerCoupesDS:492 · coupesHtml:513 · ficheCoupe:514 · facteurs:520 · nivMatch:534 · equipeDS:535 · equipeAdv:540 · apresMatch:542 · jouerJournee:550 · dernierMatchDS:573 · tirage:578 · classement:579 · rang:580 · pourquoi:582 · rechType:600 · demTxt:601 · rechTete:603 · titulaireA:604 · genCandidat:605 · estimer:620 · horizonDe:639 · sonder:645 · agDe:651 · horizonA:652 · candidatDans:655 · genListe:660 · statsData:677 · rapportDe:678 · prochainMercato:691 · engageOffres:692 · deficitMax:694 · dispoT:695 · alerteDeficit:698 · prixCls:707 · prixBadge:708 · prixMot:709 · salF:711 · coutApres:712 · proba:713 · envieJ:720 · contreOffre:721 · mvt:729 · signer:730 · contratSigne:744 · vendre:751 · genOffres:764 · log:780 · tickMois:781 · verdictRecrue:817 · moisDepuis:828 · semDepuis:830 · niveauConnu:832 · niveauH:840 · integIdx:843 · integTxt:844 · bougerInteg:845 · noterBiais:861 · biaisVus:870 · climVal:882 · climIdx:883 · climCol:884 · photoClimat:885 · climatHtml:886 · budSal:892 · apresSal:894 · apresSalTxt:898 · barre:899 · budgetsHtml:900 · staffSal:916 · salJoueurs:917 · ratio:918 · projet:923 · mulPres:934 · bougerPres:935 · pIdx:938 · ETV:941 · starsH:942 · pal:943 · palR:944 · palC:945 · marge:946 · estTxt:947 · tForme:957 · irrJ:958 · ecartTxt:961 · ecartC:962 · placeTxt:963 · on:975 · teinterHaut:977 · premiersOnglets:979 · cadre:980 · lierDans:1009 · modal:1015 · fermer:1025 · lienJ:1026 · lienC:1027 · lienS:1028 · connus:1030 · trouverJ:1031 · ouvrirJ:1032 · lier:1038 · ligneP:1046 · blocPoste:1057 · jauge:1067 · etoiles:1068 · ligneJ:1069 · tagsJ:1070 · accueil:1084 · president:1094 · posteFaible:1112 · ord:1116 · ordF:1117 · objTxt:1118 · pronostic:1120 · etatDesLieux:1129 · posteFaible:1146 · prioPres:1155 · exigence:1157 · soldeMercato:1158 · valEffectif:1159 · poolObjectifs:1160 · jeunesPro:1174 · etatObj:1188 · objIcone:1189 · poidsTag:1190 · bonusBudgetPris:1192 · objectifs:1196 · phCoach:1227 · bilanCoach:1229 · choixCoach:1240 · coutsProjet:1262 · budgetEcran:1265 · libSuite:1306 · hub:1310 · hub0:1330 · brancher:1352 · finsContrat:1372 · avisCoach:1373 · demandeProlo:1379 · ficheContrats:1380 · ctxPoste:1400 · aFaire:1406 · ongletClub:1425 · ficheBureau:1442 · ongletEffectif:1458 · onglets:1472 · nNeufs:1474 · carteDemande:1475 · courteListe:1485 · ongletRapports:1489 · ongletRecrut:1504 · listeCoach:1518 · carteRapport:1532 · mercatoHtml:1538 · plurDS:1550 · ongletJour:1552 · jeunesAcad:1563 · pretAcad:1564 · etatAcad:1565 · acadNeuf:1566 · acadVu:1567 · acadHtml:1568 · ongletClubDS:1574 · ongletSaison:1588 · ficheJ:1606 · ficheScout:1650 · prixRech:1671 · prixMin:1672 · fourchTxt:1673 · fourch:1679 · nouvelleRecherche:1680 · repartir:1716 · rangVisite:1725 · quandRapport:1736 · hashC:1743 · nomAgent:1745 · nomPers:1748 · clubDe:1749 · phContact:1750 · normC:1754 · ajouterContact:1761 · chargerReseau:1762 · scoutC:1781 · contactsDS:1782 · enJeu:1784 · connaitDS:1791 · connusPar:1792 · appele:1793 · signalDS:1794 · connBtn:1796 · rumeur:1797 · tuyau:1800 · appelTuyauDS:1810 · ongletReseau:1827 · ficheContact:1840 · appelDS:1857 · demJoueursDS:1883 · ficheListe:1912 · ficheRapport:1947 · ficheCible:2023 · ficheCoach:2040 · ficheOffre:2060 · blocVraiNiveau:2078 · voirVerdict:2084 · nomMonde:2096 · ligneTransfert:2097 · ficheMonde:2098 · mondeFinSaison:2120 · blocMondeBilan:2128 · voirPourquoi:2142 · FS_SAVE:2159 · packG:2423 · unpackG:2428 · sauver:2439 · lireSauvegarde:2444 · effacerSauvegarde:2445 · reprendre:2446 · confirmerRecommencer:2451 · suite:2458 · gardesDS:2469 · estGardeDS:2470 · garderDS:2471 · joueursRepDS:2477 · repererDS:2486 · ouvertureDS:2498 · avancer:2512 · majJauges:2587 · resumeSemaine:2598 · resumeMois:2609 · decorEv:2626 · ev:2635 · lierH:2638 · ctxEvent:2644 · ecranEvent:2651 · carteEv:2672 · ficheProspect:2673 · P:2691 · evenements:2692 · evVenteCoach:2749 · evDecroche:2762 · evDiscours:2781 · evTournoi:2799 · evMiSaison:2812 · evCrise:2821 · renvoyer:2831 · evPromis:2842 · evBlessure:2851 · evJeune:2863 · evProlong:2874 · evPresse:2883 · evSupporters:2892 · evReval:2900 · evPrep:2909 · evStar:2917 · voirMontage:2931 · bilan:2974 · anneeDS:3044 · anFin:3045 · forceEffectif:3047 · jeuneCentre:3049 · saisonSuivante:3054 · signerAccordsEte:3125 · interSaisonHtml:3135 · moisDS:3149 · voirRappel:3150

## js/carriere.js (476 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle
- 288 · 21/12 : Mon compte : la partie, les sauvegardes, le compte Google, la confidentialité, supprimer le compte

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:43 · ecrireJ:44 · PAY:55 · SKU:56 · btq:61 · reserver:62 · prendreReserve:63 · consommerDepart:65 · repDepart:67 · MO:69 · nivLg:70 · repNiv:74 · clubsNiv:75 · nivClub:81 · rangDiv:84 · clubsVers:85 · genOffres:90 · mvA:114 · infoOffre:115 · carr:124 · ecrireC:126 · carrPerso:127 · offres:158 · finSaison:204 · chargerPrix:224 · btqHtml:229 · acheter:246 · brancherBoutique:265 · boutique:273 · ongletBoutique:286 · enLigne:290 · ouvrirWeb:291 · compte:293 · migrerCarriere:344 · unique:362 · labSaison:369 · choix:373 · connexionObligatoire:434 · PLUG:451 · allerVersGoogle:452

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

