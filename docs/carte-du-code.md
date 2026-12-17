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

## js/clubs.js (71 lignes)

N'importe quel club du monde : profil d'un club tiré de monde.js, écran de choix du club (window.FS_CLUBS).

Sections :
- 1 · n'importe quel club du monde : son profil tiré des vrais chiffres (monde.js), et l'écran de choix

## js/portraits.js (31 lignes)

Banque de visages : FS_PORTRAITS (liste des fichiers), LOOK (visages par nationalité), FS_PHOTO, FS_IMG.

Sections :
- 1 · visages : une banque de portraits réalistes (générés par IA, personnes fictives), dans portraits/

## js/commun.js (346 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 61 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 92 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 309 · 15/12 : la vie du club, commune au recruteur et au DS

## js/son.js (86 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision, bouton du haut. Fichiers dans son/.

Sections :
- 58 · le bouton du haut et son petit panneau

## js/recruteur.js (3617 lignes)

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
- 2735 · Bureau : joueurs suivis, carrière, offres
- 2809 · 15/12 : l'onglet Club : classement, objectif, dernier match (tes recrues en avant), tes recrues, équipe type,…
- 2875 · Réseau : un carnet de contacts
- 3104 · plusieurs saisons : ce que deviennent les joueurs
- 3199 · le monde du scout : la vraie division de ton club
- 3250 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:102 · fixerFenetres:105 · HIV:110 · sem:114 · periode:115 · H:117 · quand:118 · mv:119 · declin:122 · verite:123 · tranche:124 · feeder:132 · valeur:133 · genJoueur:137 · titreP:183 · cleDe:189 · eclairs:190 · hs:202 · calendrier:205 · coupeDe:221 · matchDe:227 · quotaS:266 · estEtr:271 · quotaPlein:272 · quotaLigne:273 · jokerOuvert:275 · suivrePerso:278 · moisK:296 · actFaites:297 · actRest:298 · phaseSaison:299 · prochainMercatoJ:300 · debutMoisSuivant:302 · sauterMois:303 · lgDuClub:309 · matchClub:310 · joueursAdv:312 · liguesZone:318 · joueursRep:319 · ouvertureGardes:325 · estPerso:335 · persoDe:336 · mesSuivis:337 · retirerPerso:338 · genDemandes:339 · budgetSaison:357 · resteClub:362 · envDe:367 · envJ:377 · creerDossier:378 · ouvrirDossier:406 · etatNeuf:412 · focus:425 · genPiste:431 · aPriori:477 · tierOf:478 · remplir:544 · htier:545 · moralFx:549 · fourchette:550 · fourchetteHors:561 · ETV:572 · etH:573 · etA:574 · etT:575 · certi:576 · coul:577 · niveauFourchette:578 · statutTrait:586 · titrePers:663 · agentDe:677 · aParle:680 · pickV:712 · enjeuQ:729 · hashI:730 · visageI:731 · interDe:738 · roleI:764 · photoI:765 · avaI:766 · connaissent:768 · signalReseau:772 · connusDe:775 · appeler:777 · garderContact:786 · profilDe:816 · questionsDossier:827 · ouverts:843 · evenementsDu:844 · semaineHtml:854 · finJour:865 · forceClub:869 · tierCtx:871 · probasMatch:873 · preparerMatch:883 · sequencesPiste:954 · nmL:971 · sigDe:975 · pictoDe:977 · pastille:987 · picto:1001 · noterTrait:1002 · jt:1010 · wob:1011 · seg:1018 · curve:1019 · circ:1020 · el:1021 · encre:1022 · croix:1037 · fleche:1038 · angle:1039 · terrain:1042 · cage:1065 · annot:1072 · couleurPitch:1073 · couleurTier:1074 · dessiner:1080 · tirSurCage:1231 · famille:1244 · opa:1253 · bande:1254 · ligne:1259 · carteFamilles:1264 · brancherFamilles:1278 · caractere:1287 · repere:1296 · recoAttendue:1298 · conf:1304 · envoyerRapport:1305 · signature:1313 · credDe:1340 · finirSignature:1341 · argumentsNego:1362 · negoDS:1380 · jouerArg:1385 · planB:1399 · sixMois:1426 · newsDue:1438 · nouvelle:1440 · ligneNouvelle:1462 · momentsDe:1467 · jugement:1468 · valPalier:1507 · transmettre:1508 · deuxiemeAvis:1525 · envoyerFin:1535 · avis2Bulle:1544 · msgDS:1551 · rapportAuto:1564 · icon:1591 · dateDe:1595 · jourLong:1596 · jourCourt:1597 · zoneTxt:1598 · eur:1600 · titre:1601 · barsNiv:1603 · jPlus:1604 · dl:1605 · prochainMatchDe:1606 · virg:1615 · ini:1616 · lignesHtml:1617 · cap:1618 · jm:1619 · tagJ:1620 · H1:1621 · SH:1622 · tile:1623 · on:1624 · pctN:1625 · plur:1626 · posteNom:1627 · roleD:1629 · specScout:1640 · sauverScout:1647 · confirmerRecommencerScout:1658 · reprendreScout:1664 · lire:1682 · avec:1683 · nfDe:1684 · nObs:1685 · vuJouer:1686 · vuEnVrai:1687 · statutDe:1688 · peutActiver:1689 · activer:1690 · ecarter:1695 · courses:1702 · courseUrg:1712 · courseTag:1713 · confirmer:1714 · barre:1722 · foot:1739 · ecran:1746 · aller:1754 · retour:1755 · refaire:1756 · suite:1760 · sauter:1782 · debug:1794 · besoin:1809 · reperes:1811 · memePosteOuvert:1821 · prixTag:1822 · statsDe:1825 · nivMoi:1826 · lignesStats:1827 · allerRapport:1829 · cloturer:1838 · ligneCand:1847 · cartePiste:1858 · brancherPistes:1870 · joursHtml:1876 · adversaireDu:1885 · slotsXI:1896 · joueursDuJour:1903 · sigNote:1913 · ligneNote:1914 · ligneMk:1916 · marquables:1917 · drapeau:1919 · paysDe:1920 · abrClub:1921 · marqueur:1922 · bouger:1935 · resumeMatch:1943 · accueil:1961 · arrivees:1967 · coupes:1986 · bureau:1991 · aujourdhui:2013 · actions:2056 · contacts:2098 · demandes:2106 · mesSuivis:2121 · demande:2128 · comparer:2145 · vivier:2168 · rendus:2181 · pistes:2188 · fiche:2203 · avantMatch:2266 · match:2275 · visite:2368 · entretien:2412 · rapport:2513 · nego:2580 · decision:2594 · nouvelles:2609 · six:2618 · finSaison:2629 · verite:2649 · bilan:2667 · accelere:2690 · reperer:2705 · ouverture:2717 · revue:2722 · suivis:2736 · archive:2751 · carriere:2766 · memoire:2773 · club:2810 · recrue:2832 · matchsSaison:2847 · tempsForts:2853 · debuts:2858 · effectif:2871 · reseau:2877 · contactJ:2892 · contactG:2903 · demJoueurs:2918 · appel:2927 · tuyau:2954 · info:2966 · ficheLegere:2970 · ouvrirDemande:2980 · allerStade:2984 · suivisListe:2989 · reseauDonnees:3001 · decisionDe:3019 · proches:3020 · tuyauxScout:3032 · donnerTuyau:3051 · rumeursScout:3074 · indicesHtml:3084 · carnet:3089 · niveauApres:3105 · coteApres:3111 · ieme:3112 · ouEst:3113 · majEffectif:3122 · revueCalc:3128 · recrueSaison:3169 · nouvelleSaison:3179 · clubScout:3201 · FM:3202 · mondeAvance:3203 · rangClub:3204 · ficheClassement:3205 · mondeFinScout:3223 · blocMondeScout:3229 · appliquerMonde:3239 · niveauXI:3255 · forceScout:3256 · forcerClub:3257 · placeAttendue:3263 · objectifSaison:3268 · objTexte:3272 · mesRecrues:3274 · recrueDe:3286 · nivRecrue:3295 · arriveeRecrue:3297 · resSaison:3304 · semRes:3305 · semF:3306 · joueDans:3310 · noteEquipe:3325 · noteEquipeSaison:3326 · matchCarte:3328 · tempsForts:3333 · debutsDus:3342 · saisonRecrue:3355 · departsRecrues:3361 · clubNeuf:3384 · departTxt:3385 · resumeAccelere:3387 · remplirD:3405 · commencer:3406 · pc:3425 · classement:3427 · repRole:3433 · reponse:3439 · scene:3604

## js/ds.js (3045 lignes)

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
- 1243 · 3. le bureau : quatre onglets
- 1501 · fiches
- 1639 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 1986 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2042 · le temps qui avance
- 2045 · sauvegarde de la partie
- 2356 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2512 · événements : les décisions qui pèsent
- 2825 · les extraits vidéo envoyés par les scouts
- 2870 · le bilan de fin de saison
- 2932 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:92 · virg:93 · zoneTxt:94 · mv:96 · pct:97 · avg:98 · ini:99 · avaJ:100 · nomc:101 · LIGNE:107 · fitRole:128 · roleVoulu:130 · fitJ:131 · fitCls:132 · fitTxt:133 · qualites:135 · phyFort:166 · construireSteps:182 · calDS:195 · fermeDS:197 · jourDS:199 · genJ:203 · extrasJ:217 · signatureJ:226 · ambTxt:240 · tierDS:241 · observer:246 · obsDe:265 · remontees:269 · trSur:274 · blocVu:275 · valeur:284 · salBrut:287 · setNiv:288 · vu:289 · nouvellePartie:291 · clubDS:338 · syncLigues:341 · nEq:342 · jDe:344 · calendrier:349 · genScouts:361 · precVue:373 · genCoach:383 · genCoachs:398 · LGN:406 · planHtml:408 · enPlace:415 · dispo:418 · composer:419 · horsUE:441 · quotaInfo:442 · jouerCoupesDS:444 · coupesHtml:463 · ficheCoupe:464 · facteurs:470 · lamBut:482 · poisson:483 · jouerJournee:484 · notesDuMatch:505 · dernierMatchDS:511 · tirage:517 · statsMatch:518 · classement:524 · rang:525 · pourquoi:527 · rechType:545 · demTxt:546 · rechTete:548 · titulaireA:549 · genCandidat:550 · estimer:563 · horizonDe:582 · sonder:588 · agDe:594 · horizonA:595 · candidatDans:598 · genListe:603 · statsData:620 · rapportDe:621 · prochainMercato:634 · engageOffres:635 · deficitMax:637 · dispoT:638 · alerteDeficit:641 · prixCls:650 · prixBadge:651 · prixMot:652 · salF:654 · coutApres:655 · proba:656 · envieJ:663 · contreOffre:664 · mvt:672 · signer:673 · contratSigne:687 · vendre:694 · genOffres:707 · log:723 · tickMois:724 · verdictRecrue:760 · moisDepuis:771 · semDepuis:773 · niveauConnu:775 · niveauH:783 · integIdx:786 · integTxt:787 · bougerInteg:788 · noterBiais:804 · biaisVus:813 · climVal:825 · climIdx:826 · climCol:827 · photoClimat:828 · climatHtml:829 · budSal:835 · apresSal:837 · apresSalTxt:841 · barre:842 · budgetsHtml:843 · staffSal:859 · salJoueurs:860 · ratio:861 · projet:866 · mulPres:877 · bougerPres:878 · pIdx:881 · ETV:884 · starsH:885 · pal:886 · palR:887 · palC:888 · marge:889 · estTxt:890 · tForme:900 · irrJ:901 · ecartTxt:903 · ecartC:904 · placeTxt:905 · on:917 · teinterHaut:919 · premiersOnglets:921 · cadre:922 · lierDans:950 · modal:956 · fermer:966 · lienJ:967 · lienC:968 · lienS:969 · connus:971 · trouverJ:972 · ouvrirJ:973 · lier:979 · ligneP:987 · blocPoste:998 · jauge:1008 · etoiles:1009 · ligneJ:1010 · tagsJ:1011 · accueil:1025 · president:1035 · posteFaible:1053 · ord:1057 · objTxt:1058 · pronostic:1060 · etatDesLieux:1069 · posteFaible:1091 · prioPres:1100 · poolObjectifs:1101 · jeunesPro:1112 · etatObj:1121 · objIcone:1122 · poidsTag:1123 · objectifs:1124 · phCoach:1166 · bilanCoach:1168 · choixCoach:1179 · coutsProjet:1201 · budgetEcran:1204 · libSuite:1247 · hub:1251 · hub0:1271 · brancher:1286 · finsContrat:1306 · avisCoach:1307 · demandeProlo:1313 · ficheContrats:1314 · ctxPoste:1334 · aFaire:1340 · ongletClub:1358 · ficheBureau:1376 · ongletEffectif:1392 · onglets:1406 · nNeufs:1408 · carteDemande:1409 · courteListe:1419 · ongletRapports:1423 · ongletRecrut:1438 · listeCoach:1452 · carteRapport:1466 · mercatoHtml:1472 · plurDS:1484 · ongletSaison:1485 · ficheJ:1502 · ficheScout:1546 · prixRech:1567 · prixMin:1568 · fourchTxt:1569 · fourch:1575 · nouvelleRecherche:1576 · repartir:1609 · rangVisite:1618 · quandRapport:1629 · hashC:1636 · nomAgent:1638 · nomPers:1641 · clubDe:1642 · phContact:1643 · normC:1647 · ajouterContact:1654 · chargerReseau:1655 · scoutC:1674 · contactsDS:1675 · enJeu:1677 · connaitDS:1684 · connusPar:1685 · appele:1686 · signalDS:1687 · connBtn:1689 · rumeur:1690 · tuyau:1693 · appelTuyauDS:1703 · ongletReseau:1720 · ficheContact:1733 · appelDS:1750 · demJoueursDS:1776 · ficheListe:1805 · ficheRapport:1840 · ficheCible:1915 · ficheCoach:1932 · ficheOffre:1952 · blocVraiNiveau:1970 · voirVerdict:1976 · nomMonde:1988 · ligneTransfert:1989 · ficheMonde:1990 · mondeFinSaison:2011 · blocMondeBilan:2019 · voirPourquoi:2033 · FS_SAVE:2050 · packG:2312 · unpackG:2317 · sauver:2328 · lireSauvegarde:2334 · effacerSauvegarde:2335 · reprendre:2336 · confirmerRecommencer:2341 · suite:2348 · gardesDS:2359 · estGardeDS:2360 · garderDS:2361 · joueursRepDS:2367 · repererDS:2376 · ouvertureDS:2388 · avancer:2402 · majJauges:2477 · resumeSemaine:2488 · resumeMois:2499 · decorEv:2516 · ev:2525 · lierH:2528 · ctxEvent:2534 · ecranEvent:2541 · carteEv:2562 · ficheProspect:2563 · P:2581 · evenementsDebut:2582 · evenements:2589 · evVenteCoach:2646 · evDecroche:2659 · evDiscours:2678 · evTournoi:2696 · evMiSaison:2709 · evCrise:2718 · renvoyer:2728 · evPromis:2739 · evBlessure:2748 · evJeune:2760 · evProlong:2771 · evPresse:2780 · evSupporters:2789 · evReval:2797 · evPrep:2806 · evStar:2814 · voirMontage:2828 · bilan:2871 · anneeDS:2933 · anFin:2934 · forceEffectif:2936 · jeuneCentre:2938 · saisonSuivante:2943 · signerAccordsEte:3014 · interSaisonHtml:3024

## js/carriere.js (323 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:38 · ecrireJ:39 · btq:47 · MO:49 · divsPays:50 · palierRep:52 · clubsDuPalier:53 · genOffres:59 · mvA:73 · infoOffre:74 · carr:83 · ecrireC:85 · carrPerso:86 · offres:117 · finSaison:158 · boutique:168 · migrerCarriere:196 · unique:214 · choix:220 · connexionObligatoire:281 · PLUG:298 · allerVersGoogle:299

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

