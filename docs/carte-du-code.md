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

## js/ds.js (3279 lignes)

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
- 1376 · 3. le bureau : quatre onglets
- 1724 · fiches
- 1860 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2208 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2265 · le temps qui avance
- 2268 · sauvegarde de la partie
- 2580 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2736 · événements : les décisions qui pèsent
- 3044 · les extraits vidéo envoyés par les scouts
- 3089 · le bilan de fin de saison
- 3160 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:93 · virg:94 · zoneTxt:95 · mv:97 · pct:98 · avg:99 · ini:100 · avaJ:101 · nomc:102 · LIGNE:108 · fitRole:129 · roleVoulu:131 · fitJ:132 · fitCls:133 · fitTxt:134 · qualites:136 · phyFort:167 · construireSteps:183 · calDS:196 · fermeDS:198 · jourDS:200 · genJ:204 · extrasJ:219 · signatureJ:228 · ambTxt:242 · tierDS:243 · observer:248 · obsDe:267 · remontees:271 · trSur:276 · blocVu:277 · valeur:286 · kSalDe:289 · salBrut:290 · setNiv:291 · vu:292 · acadBase:299 · acadCout:300 · acadSuiv:301 · acadArrivees:302 · acadPepite:303 · acadEnt:304 · jeuneAcad:305 · entrerCentre:311 · ouvrirCentre:315 · espoirFlou:317 · espoir:318 · espoirIdx:319 · espoirChip:321 · derniereAnnee:322 · salPro:323 · monterPro:325 · preter:331 · eteCentre:336 · reserviste:347 · reprendreCentre:353 · nouvellePartie:370 · clubDS:418 · syncLigues:421 · nEq:422 · jDe:424 · calendrier:429 · genScouts:441 · precVue:453 · genCoach:463 · planDe:482 · genCoachs:492 · LGN:500 · planHtml:502 · enPlace:509 · dispo:512 · onzePour:516 · coachSys:535 · systemePour:536 · composer:545 · horsUE:562 · quotaInfo:563 · jouerCoupesDS:565 · coupesHtml:586 · ficheCoupe:587 · facteurs:593 · nivMatch:607 · equipeDS:608 · equipeAdv:613 · apresMatch:615 · jouerJournee:623 · dernierMatchDS:646 · tirage:651 · classement:652 · rang:653 · pourquoi:655 · rechType:673 · demTxt:674 · rechTete:676 · titulaireA:677 · genCandidat:678 · estimer:693 · horizonDe:712 · sonder:718 · agDe:724 · horizonA:725 · candidatDans:728 · genListe:733 · statsData:750 · rapportDe:751 · prochainMercato:764 · engageOffres:765 · deficitMax:767 · dispoT:768 · alerteDeficit:771 · prixCls:780 · prixBadge:781 · prixMot:782 · salF:784 · coutApres:785 · proba:786 · envieJ:793 · contreOffre:794 · mvt:802 · signer:803 · contratSigne:817 · vendre:824 · genOffres:837 · log:853 · tickMois:854 · verdictRecrue:890 · moisDepuis:901 · semDepuis:903 · niveauConnu:905 · niveauH:913 · integIdx:916 · integTxt:917 · bougerInteg:918 · noterBiais:934 · biaisVus:943 · climVal:955 · climIdx:956 · climCol:957 · photoClimat:958 · climatHtml:959 · budSal:965 · apresSal:967 · apresSalTxt:971 · barre:972 · budgetsHtml:973 · staffSal:989 · salJoueurs:990 · ratio:991 · projet:996 · mulPres:1007 · bougerPres:1008 · pIdx:1011 · ETV:1014 · starsH:1015 · pal:1016 · palR:1017 · palC:1018 · marge:1019 · estTxt:1020 · tForme:1030 · irrJ:1031 · ecartTxt:1034 · ecartC:1035 · placeTxt:1036 · on:1048 · teinterHaut:1050 · premiersOnglets:1052 · cadre:1053 · lierDans:1082 · modal:1088 · fermer:1098 · lienJ:1099 · lienC:1100 · lienS:1101 · connus:1103 · trouverJ:1104 · ouvrirJ:1105 · lier:1112 · ligneP:1120 · blocPoste:1131 · jauge:1141 · etoiles:1142 · ligneJ:1143 · tagsJ:1144 · accueil:1158 · president:1168 · posteFaible:1186 · ord:1190 · ordF:1191 · objTxt:1192 · pronostic:1194 · etatDesLieux:1203 · posteFaible:1220 · prioPres:1229 · exigence:1231 · soldeMercato:1232 · valEffectif:1233 · poolObjectifs:1234 · jeunesPro:1248 · etatObj:1262 · objIcone:1263 · poidsTag:1264 · bonusBudgetPris:1266 · objectifs:1270 · phCoach:1301 · bilanCoach:1303 · choixCoach:1314 · coutsProjet:1336 · budgetEcran:1339 · libSuite:1380 · hub:1384 · hub0:1404 · brancher:1426 · finsContrat:1447 · avisCoach:1448 · demandeProlo:1454 · ficheContrats:1455 · ctxPoste:1475 · aFaire:1481 · ongletClub:1500 · ficheBureau:1517 · ongletEffectif:1533 · onglets:1547 · nNeufs:1549 · carteDemande:1550 · courteListe:1560 · ongletRapports:1564 · ongletRecrut:1579 · listeCoach:1593 · carteRapport:1607 · mercatoHtml:1613 · plurDS:1625 · ongletJour:1627 · pretAcad:1638 · etatAcad:1639 · jeuneNeuf:1640 · acadNeuf:1641 · acadVu:1642 · acadBarre:1645 · acadHtml:1646 · ficheCentre:1656 · ficheJeune:1676 · ongletClubDS:1693 · ongletSaison:1707 · ficheJ:1725 · ficheScout:1764 · prixRech:1785 · prixMin:1786 · fourchTxt:1787 · fourch:1793 · nouvelleRecherche:1794 · repartir:1830 · rangVisite:1839 · quandRapport:1850 · hashC:1857 · nomAgent:1859 · nomPers:1862 · clubDe:1863 · phContact:1864 · normC:1868 · ajouterContact:1875 · chargerReseau:1876 · scoutC:1895 · contactsDS:1896 · enJeu:1898 · connaitDS:1905 · connusPar:1906 · appele:1907 · signalDS:1908 · connBtn:1910 · rumeur:1911 · tuyau:1914 · appelTuyauDS:1924 · ongletReseau:1941 · ficheContact:1954 · appelDS:1971 · demJoueursDS:1997 · ficheListe:2026 · ficheRapport:2061 · ficheCible:2137 · ficheCoach:2154 · ficheOffre:2174 · blocVraiNiveau:2192 · voirVerdict:2198 · nomMonde:2210 · ligneTransfert:2211 · ficheMonde:2212 · mondeFinSaison:2234 · blocMondeBilan:2242 · voirPourquoi:2256 · FS_SAVE:2273 · packG:2537 · unpackG:2542 · sauver:2553 · lireSauvegarde:2558 · effacerSauvegarde:2559 · reprendre:2560 · confirmerRecommencer:2565 · suite:2572 · gardesDS:2583 · estGardeDS:2584 · garderDS:2585 · joueursRepDS:2591 · repererDS:2600 · ouvertureDS:2612 · avancer:2626 · majJauges:2701 · resumeSemaine:2712 · resumeMois:2723 · decorEv:2740 · ev:2749 · lierH:2752 · ctxEvent:2758 · ecranEvent:2765 · carteEv:2786 · ficheProspect:2787 · P:2805 · evenements:2806 · evVenteCoach:2863 · evDecroche:2876 · evDiscours:2895 · evTournoi:2913 · evMiSaison:2926 · evCrise:2935 · renvoyer:2945 · evPromis:2956 · evBlessure:2965 · jeuneQuiPerce:2978 · evJeune:2979 · evProlong:2990 · evPresse:2999 · evSupporters:3008 · evReval:3016 · evPrep:3025 · evStar:3033 · voirMontage:3047 · bilan:3090 · anneeDS:3161 · anFin:3162 · forceEffectif:3164 · saisonSuivante:3165 · signerAccordsEte:3237 · interSaisonHtml:3247 · moisDS:3262 · voirRappel:3263

## js/carriere.js (480 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle
- 292 · 21/12 : Mon compte : la partie, les sauvegardes, le compte Google, la confidentialité, supprimer le compte

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:43 · ecrireJ:44 · PAY:55 · SKU:56 · btq:61 · reserver:62 · prendreReserve:63 · consommerDepart:65 · departCarriere:68 · MO:73 · nivLg:74 · repNiv:78 · clubsNiv:79 · nivClub:85 · rangDiv:88 · clubsVers:89 · genOffres:94 · mvA:118 · infoOffre:119 · carr:128 · ecrireC:130 · carrPerso:131 · offres:162 · finSaison:208 · chargerPrix:228 · btqHtml:233 · acheter:250 · brancherBoutique:269 · boutique:277 · ongletBoutique:290 · enLigne:294 · ouvrirWeb:295 · compte:297 · migrerCarriere:348 · unique:366 · labSaison:373 · choix:377 · connexionObligatoire:438 · PLUG:455 · allerVersGoogle:456

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

