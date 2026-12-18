# Carte du code de Club Mercato

Fabriquée par `node outils/carte.mjs` : ne pas l'écrire à la main, la relancer après chaque lot.
But : savoir quel fichier, et quelles lignes, lire avant de toucher à quelque chose (lire `sed -n 'A,Bp' fichier`, pas tout le fichier).

## Les fichiers, dans l'ordre de chargement (index.html)

| Fichier | Rôle |
|---|---|
| `index.html` | La page : en-tête, zones #top #main #foot #nav #ov, et la liste des scripts. Plus aucun code. |
| `style.css` | Tout le style (un seul fichier, chargé dans <head>). |
| `textes/fr.js` | Tous les textes du jeu en français (clés → textes ; listes = variantes au hasard). |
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

## js/commun.js (378 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 61 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 92 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 309 · 15/12 : la vie du club, commune au recruteur et au DS
- 344 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)

## js/son.js (86 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision, bouton du haut. Fichiers dans son/.

Sections :
- 58 · le bouton du haut et son petit panneau

## js/recruteur.js (3631 lignes)

Tout le rôle de recruteur (scout), dans UN bloc { } : ses const/let ne sortent pas du fichier. Écrans = méthodes de l'objet VUES (ecran('nom', …)).

Sections :
- 2 · hasard
- 15 · règles (fiche V1)
- 25 · postes
- 42 · le monde : nationalités, championnats, clubs (joueurs inventés, clubs réels)
- 97 · le temps : 46 semaines, de S1 (début juillet) à S46 (mi-mai)
- 121 · âge : la question du rapport et la vérité
- 129 · génération des joueurs
- 185 · la pépite : le masque et le geste qui la trahit
- 198 · les matchs : un vrai calendrier par championnat
- 254 · les demandes du club : beaucoup au mercato, peu mais longues en saison
- 292 · 14/12 : hors mercato, la saison se joue mois par mois
- 458 · textes des notes
- 570 · affichage en étoiles : les notes sur 100 restent cachées
- 593 · entretiens : lieux, accroches, événements, signes, secrets
- 681 · les interlocuteurs d'un joueur : toujours lui, son entraîneur, son agent (presque toujours), puis trois proch…
- 791 · l'entretien change selon le joueur : sa situation, qui l'accompagne, ce qu'il cache
- 842 · la semaine, toujours affichée en haut
- 867 · simulation d'un match du joueur suivi
- 953 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 970 · un nom cliquable, partout : ouvre la fiche rapide
- 1008 · rendu
- 1292 · règles du rapport : l'attente vient de l'effectif au poste
- 1360 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1574 · rendu
- 1575 · interface V4 : icônes, dates, en-têtes, cartes
- 1608 · interface V6 Premium
- 1638 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1681 · candidats d'une demande
- 1721 · navigation
- 1808 · morceaux communs
- 1959 · les écrans
- 2738 · Bureau : joueurs suivis, carrière, offres
- 2812 · 15/12 : l'onglet Club : classement, objectif, dernier match (tes recrues en avant), tes recrues, équipe type,…
- 2878 · Réseau : un carnet de contacts
- 3107 · plusieurs saisons : ce que deviennent les joueurs
- 3202 · le monde du scout : la vraie division de ton club
- 3264 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:102 · fixerFenetres:105 · HIV:110 · sem:114 · periode:115 · H:117 · quand:118 · mv:119 · declin:122 · verite:123 · tranche:124 · feeder:132 · valeur:133 · genJoueur:137 · titreP:183 · cleDe:189 · eclairs:190 · hs:202 · calendrier:205 · coupeDe:221 · matchDe:227 · quotaS:266 · estEtr:271 · quotaPlein:272 · quotaLigne:273 · jokerOuvert:275 · suivrePerso:278 · moisK:296 · actFaites:297 · actRest:298 · phaseSaison:299 · prochainMercatoJ:300 · debutMoisSuivant:302 · sauterMois:303 · lgDuClub:309 · matchClub:310 · joueursAdv:312 · liguesZone:318 · joueursRep:319 · ouvertureGardes:325 · estPerso:335 · persoDe:336 · mesSuivis:337 · retirerPerso:338 · genDemandes:339 · budgetSaison:357 · resteClub:362 · envDe:367 · envJ:377 · creerDossier:378 · ouvrirDossier:406 · etatNeuf:412 · focus:425 · genPiste:431 · aPriori:477 · tierOf:478 · remplir:544 · htier:545 · moralFx:549 · fourchette:550 · fourchetteHors:561 · ETV:572 · etH:573 · etA:574 · etT:575 · certi:576 · coul:577 · niveauFourchette:578 · statutTrait:586 · titrePers:663 · agentDe:677 · aParle:680 · pickV:712 · enjeuQ:729 · hashI:730 · visageI:731 · interDe:738 · roleI:764 · photoI:765 · avaI:766 · connaissent:768 · signalReseau:772 · connusDe:775 · appeler:777 · garderContact:786 · profilDe:816 · questionsDossier:827 · ouverts:843 · evenementsDu:844 · semaineHtml:854 · finJour:865 · forceClub:869 · tierCtx:871 · probasMatch:873 · preparerMatch:883 · sequencesPiste:954 · nmL:971 · sigDe:975 · pictoDe:977 · pastille:987 · picto:1001 · noterTrait:1002 · jt:1010 · wob:1011 · seg:1018 · curve:1019 · circ:1020 · el:1021 · encre:1022 · croix:1037 · fleche:1038 · angle:1039 · terrain:1042 · cage:1065 · annot:1072 · couleurPitch:1073 · couleurTier:1074 · dessiner:1080 · tirSurCage:1231 · famille:1244 · opa:1253 · bande:1254 · ligne:1259 · carteFamilles:1264 · brancherFamilles:1278 · caractere:1287 · repere:1296 · recoAttendue:1298 · conf:1304 · envoyerRapport:1305 · signature:1313 · credDe:1340 · finirSignature:1341 · argumentsNego:1362 · negoDS:1380 · jouerArg:1385 · planB:1399 · sixMois:1426 · newsDue:1438 · nouvelle:1440 · ligneNouvelle:1462 · momentsDe:1467 · jugement:1468 · valPalier:1507 · transmettre:1508 · deuxiemeAvis:1525 · envoyerFin:1535 · avis2Bulle:1544 · msgDS:1551 · rapportAuto:1564 · icon:1591 · dateDe:1595 · jourLong:1596 · jourCourt:1597 · zoneTxt:1598 · eur:1600 · titre:1601 · barsNiv:1603 · jPlus:1604 · dl:1605 · prochainMatchDe:1606 · virg:1615 · ini:1616 · lignesHtml:1617 · cap:1618 · jm:1619 · tagJ:1620 · H1:1621 · SH:1622 · tile:1623 · on:1624 · pctN:1625 · plur:1626 · posteNom:1627 · roleD:1629 · specScout:1640 · sauverScout:1647 · confirmerRecommencerScout:1658 · reprendreScout:1664 · lire:1682 · avec:1683 · nfDe:1684 · nObs:1685 · vuJouer:1686 · vuEnVrai:1687 · statutDe:1688 · peutActiver:1689 · activer:1690 · ecarter:1695 · courses:1702 · courseUrg:1712 · courseTag:1713 · confirmer:1714 · barre:1722 · foot:1739 · ecran:1746 · aller:1754 · retour:1755 · refaire:1756 · suite:1760 · sauter:1782 · debug:1794 · besoin:1809 · reperes:1811 · memePosteOuvert:1821 · prixTag:1822 · statsDe:1825 · nivMoi:1826 · lignesStats:1827 · allerRapport:1829 · cloturer:1838 · ligneCand:1847 · cartePiste:1858 · brancherPistes:1870 · joursHtml:1876 · adversaireDu:1885 · slotsXI:1896 · joueursDuJour:1903 · sigNote:1913 · ligneNote:1914 · ligneMk:1916 · marquables:1917 · drapeau:1919 · paysDe:1920 · abrClub:1921 · marqueur:1922 · bouger:1935 · resumeMatch:1943 · accueil:1961 · arrivees:1967 · coupes:1986 · bureau:1991 · aujourdhui:2013 · actions:2058 · contacts:2100 · demandes:2108 · mesSuivis:2123 · demande:2130 · comparer:2147 · vivier:2170 · rendus:2183 · pistes:2190 · fiche:2205 · avantMatch:2268 · match:2277 · visite:2370 · entretien:2414 · rapport:2515 · nego:2583 · decision:2597 · nouvelles:2612 · six:2621 · finSaison:2632 · verite:2652 · bilan:2670 · accelere:2693 · reperer:2708 · ouverture:2720 · revue:2725 · suivis:2739 · archive:2754 · carriere:2769 · memoire:2776 · club:2813 · recrue:2835 · matchsSaison:2850 · tempsForts:2856 · debuts:2861 · effectif:2874 · reseau:2880 · contactJ:2895 · contactG:2906 · demJoueurs:2921 · appel:2930 · tuyau:2957 · info:2969 · ficheLegere:2973 · ouvrirDemande:2983 · allerStade:2987 · suivisListe:2992 · reseauDonnees:3004 · decisionDe:3022 · proches:3023 · tuyauxScout:3035 · donnerTuyau:3054 · rumeursScout:3077 · indicesHtml:3087 · carnet:3092 · niveauApres:3108 · coteApres:3114 · ieme:3115 · ouEst:3116 · majEffectif:3125 · revueCalc:3131 · recrueSaison:3172 · nouvelleSaison:3182 · clubScout:3204 · FM:3205 · mondeAvance:3206 · rangClub:3207 · ficheClassement:3208 · mondeFinScout:3226 · blocMondeScout:3232 · moisS:3243 · voirRappel:3244 · appliquerMonde:3251 · niveauXI:3269 · forceScout:3270 · forcerClub:3271 · placeAttendue:3277 · objectifSaison:3282 · objTexte:3286 · mesRecrues:3288 · recrueDe:3300 · nivRecrue:3309 · arriveeRecrue:3311 · resSaison:3318 · semRes:3319 · semF:3320 · joueDans:3324 · noteEquipe:3339 · noteEquipeSaison:3340 · matchCarte:3342 · tempsForts:3347 · debutsDus:3356 · saisonRecrue:3369 · departsRecrues:3375 · clubNeuf:3398 · departTxt:3399 · resumeAccelere:3401 · remplirD:3419 · commencer:3420 · pc:3439 · classement:3441 · repRole:3447 · reponse:3453 · scene:3618

## js/ds.js (3070 lignes)

Tout le rôle de directeur sportif, dans UN bloc { } : ses const/let ne sortent pas du fichier.

Sections :
- 2 · hasard
- 15 · règles (fiche V1)
- 25 · postes
- 42 · le monde : nationalités, championnats, clubs (joueurs inventés, clubs réels)
- 109 · le jeu : l'entraîneur apporte un système, des principes et un profil voulu à chaque poste
- 143 · les clubs vus du bureau du DS
- 151 · le président : un profil caché
- 158 · les scouts : des notes cachées, comme un joueur
- 176 · le calendrier : 8 semaines d'été, 4 mois, 4 semaines d'hiver, 3 mois, bilan
- 201 · joueurs
- 339 · le monde (monde.js) : les autres championnats jouent en même temps que nous
- 348 · calendrier aller-retour
- 359 · scouts
- 380 · entraîneurs
- 417 · l'équipe : composition, force, pourquoi
- 439 · 14/12 : calendrier par pays (monde.js) : coupes jouées dans le monde (tirages, tableaux, phase de ligue), quo…
- 542 · recrutement : rapports des scouts
- 631 · transferts
- 722 · le temps qui passe
- 815 · les jauges
- 880 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1024 · 1. accueil
- 1034 · 2. prise de fonction
- 1052 · les objectifs de la saison
- 1255 · 3. le bureau : quatre onglets
- 1514 · fiches
- 1652 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2000 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2056 · le temps qui avance
- 2059 · sauvegarde de la partie
- 2370 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2526 · événements : les décisions qui pèsent
- 2839 · les extraits vidéo envoyés par les scouts
- 2884 · le bilan de fin de saison
- 2947 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:92 · virg:93 · zoneTxt:94 · mv:96 · pct:97 · avg:98 · ini:99 · avaJ:100 · nomc:101 · LIGNE:107 · fitRole:128 · roleVoulu:130 · fitJ:131 · fitCls:132 · fitTxt:133 · qualites:135 · phyFort:166 · construireSteps:182 · calDS:195 · fermeDS:197 · jourDS:199 · genJ:203 · extrasJ:217 · signatureJ:226 · ambTxt:240 · tierDS:241 · observer:246 · obsDe:265 · remontees:269 · trSur:274 · blocVu:275 · valeur:284 · salBrut:287 · setNiv:288 · vu:289 · nouvellePartie:291 · clubDS:338 · syncLigues:341 · nEq:342 · jDe:344 · calendrier:349 · genScouts:361 · precVue:373 · genCoach:383 · genCoachs:398 · LGN:406 · planHtml:408 · enPlace:415 · dispo:418 · composer:419 · horsUE:441 · quotaInfo:442 · jouerCoupesDS:444 · coupesHtml:463 · ficheCoupe:464 · facteurs:470 · lamBut:482 · poisson:483 · jouerJournee:484 · notesDuMatch:505 · dernierMatchDS:511 · tirage:517 · statsMatch:518 · classement:524 · rang:525 · pourquoi:527 · rechType:545 · demTxt:546 · rechTete:548 · titulaireA:549 · genCandidat:550 · estimer:563 · horizonDe:582 · sonder:588 · agDe:594 · horizonA:595 · candidatDans:598 · genListe:603 · statsData:620 · rapportDe:621 · prochainMercato:634 · engageOffres:635 · deficitMax:637 · dispoT:638 · alerteDeficit:641 · prixCls:650 · prixBadge:651 · prixMot:652 · salF:654 · coutApres:655 · proba:656 · envieJ:663 · contreOffre:664 · mvt:672 · signer:673 · contratSigne:687 · vendre:694 · genOffres:707 · log:723 · tickMois:724 · verdictRecrue:760 · moisDepuis:771 · semDepuis:773 · niveauConnu:775 · niveauH:783 · integIdx:786 · integTxt:787 · bougerInteg:788 · noterBiais:804 · biaisVus:813 · climVal:825 · climIdx:826 · climCol:827 · photoClimat:828 · climatHtml:829 · budSal:835 · apresSal:837 · apresSalTxt:841 · barre:842 · budgetsHtml:843 · staffSal:859 · salJoueurs:860 · ratio:861 · projet:866 · mulPres:877 · bougerPres:878 · pIdx:881 · ETV:884 · starsH:885 · pal:886 · palR:887 · palC:888 · marge:889 · estTxt:890 · tForme:900 · irrJ:901 · ecartTxt:903 · ecartC:904 · placeTxt:905 · on:917 · teinterHaut:919 · premiersOnglets:921 · cadre:922 · lierDans:950 · modal:956 · fermer:966 · lienJ:967 · lienC:968 · lienS:969 · connus:971 · trouverJ:972 · ouvrirJ:973 · lier:979 · ligneP:987 · blocPoste:998 · jauge:1008 · etoiles:1009 · ligneJ:1010 · tagsJ:1011 · accueil:1025 · president:1035 · posteFaible:1053 · ord:1057 · objTxt:1058 · pronostic:1060 · etatDesLieux:1069 · posteFaible:1091 · prioPres:1100 · exigence:1102 · soldeMercato:1103 · valEffectif:1104 · poolObjectifs:1105 · jeunesPro:1119 · etatObj:1133 · objIcone:1134 · poidsTag:1135 · objectifs:1136 · phCoach:1178 · bilanCoach:1180 · choixCoach:1191 · coutsProjet:1213 · budgetEcran:1216 · libSuite:1259 · hub:1263 · hub0:1283 · brancher:1298 · finsContrat:1318 · avisCoach:1319 · demandeProlo:1325 · ficheContrats:1326 · ctxPoste:1346 · aFaire:1352 · ongletClub:1371 · ficheBureau:1389 · ongletEffectif:1405 · onglets:1419 · nNeufs:1421 · carteDemande:1422 · courteListe:1432 · ongletRapports:1436 · ongletRecrut:1451 · listeCoach:1465 · carteRapport:1479 · mercatoHtml:1485 · plurDS:1497 · ongletSaison:1498 · ficheJ:1515 · ficheScout:1559 · prixRech:1580 · prixMin:1581 · fourchTxt:1582 · fourch:1588 · nouvelleRecherche:1589 · repartir:1622 · rangVisite:1631 · quandRapport:1642 · hashC:1649 · nomAgent:1651 · nomPers:1654 · clubDe:1655 · phContact:1656 · normC:1660 · ajouterContact:1667 · chargerReseau:1668 · scoutC:1687 · contactsDS:1688 · enJeu:1690 · connaitDS:1697 · connusPar:1698 · appele:1699 · signalDS:1700 · connBtn:1702 · rumeur:1703 · tuyau:1706 · appelTuyauDS:1716 · ongletReseau:1733 · ficheContact:1746 · appelDS:1763 · demJoueursDS:1789 · ficheListe:1818 · ficheRapport:1853 · ficheCible:1929 · ficheCoach:1946 · ficheOffre:1966 · blocVraiNiveau:1984 · voirVerdict:1990 · nomMonde:2002 · ligneTransfert:2003 · ficheMonde:2004 · mondeFinSaison:2025 · blocMondeBilan:2033 · voirPourquoi:2047 · FS_SAVE:2064 · packG:2326 · unpackG:2331 · sauver:2342 · lireSauvegarde:2348 · effacerSauvegarde:2349 · reprendre:2350 · confirmerRecommencer:2355 · suite:2362 · gardesDS:2373 · estGardeDS:2374 · garderDS:2375 · joueursRepDS:2381 · repererDS:2390 · ouvertureDS:2402 · avancer:2416 · majJauges:2491 · resumeSemaine:2502 · resumeMois:2513 · decorEv:2530 · ev:2539 · lierH:2542 · ctxEvent:2548 · ecranEvent:2555 · carteEv:2576 · ficheProspect:2577 · P:2595 · evenementsDebut:2596 · evenements:2603 · evVenteCoach:2660 · evDecroche:2673 · evDiscours:2692 · evTournoi:2710 · evMiSaison:2723 · evCrise:2732 · renvoyer:2742 · evPromis:2753 · evBlessure:2762 · evJeune:2774 · evProlong:2785 · evPresse:2794 · evSupporters:2803 · evReval:2811 · evPrep:2820 · evStar:2828 · voirMontage:2842 · bilan:2885 · anneeDS:2948 · anFin:2949 · forceEffectif:2951 · jeuneCentre:2953 · saisonSuivante:2958 · signerAccordsEte:3029 · interSaisonHtml:3039 · moisDS:3053 · voirRappel:3054

## js/carriere.js (323 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:38 · ecrireJ:39 · btq:47 · MO:49 · divsPays:50 · palierRep:52 · clubsDuPalier:53 · genOffres:59 · mvA:73 · infoOffre:74 · carr:83 · ecrireC:85 · carrPerso:86 · offres:117 · finSaison:158 · boutique:168 · migrerCarriere:196 · unique:214 · choix:220 · connexionObligatoire:281 · PLUG:298 · allerVersGoogle:299

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

