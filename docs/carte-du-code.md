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

## js/portraits.js (55 lignes)

Banque de visages : FS_PORTRAITS (liste des fichiers), LOOK (visages par nationalité), FS_PHOTO, FS_IMG.

Sections :
- 1 · visages : une banque de portraits réalistes (générés par IA, personnes fictives), dans portraits/

## js/histoire.js (4 lignes)

Histoire réelle des clubs (window.FS_HISTOIRE) : FABRIQUÉ par node outils/histoire.mjs depuis histoire/<pays>.json, ne pas modifier à la main.

## js/commun.js (396 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 61 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 92 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 318 · 15/12 : la vie du club, commune au recruteur et au DS
- 356 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)

## js/son.js (86 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision, bouton du haut. Fichiers dans son/.

Sections :
- 58 · le bouton du haut et son petit panneau

## js/recruteur.js (3666 lignes)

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
- 808 · l'entretien change selon le joueur : sa situation, qui l'accompagne, ce qu'il cache
- 859 · la semaine, toujours affichée en haut
- 884 · simulation d'un match du joueur suivi
- 970 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 987 · un nom cliquable, partout : ouvre la fiche rapide
- 1025 · rendu
- 1309 · règles du rapport : l'attente vient de l'effectif au poste
- 1377 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1593 · rendu
- 1594 · interface V4 : icônes, dates, en-têtes, cartes
- 1626 · interface V6 Premium
- 1656 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1698 · candidats d'une demande
- 1738 · navigation
- 1830 · morceaux communs
- 1981 · les écrans
- 2771 · Bureau : joueurs suivis, carrière, offres
- 2845 · 15/12 : l'onglet Club : classement, objectif, dernier match (tes recrues en avant), tes recrues, équipe type,…
- 2911 · Réseau : un carnet de contacts
- 3140 · plusieurs saisons : ce que deviennent les joueurs
- 3237 · le monde du scout : la vraie division de ton club
- 3299 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:103 · fixerFenetres:106 · HIV:111 · sem:115 · periode:116 · H:118 · quand:119 · mv:120 · declin:123 · verite:124 · tranche:125 · feeder:133 · valeur:134 · genJoueur:138 · titreP:185 · cleDe:191 · eclairs:192 · hs:204 · calendrier:207 · coupeDe:223 · matchDe:229 · quotaS:268 · estEtr:273 · quotaPlein:274 · quotaTag:276 · jokerOuvert:278 · suivrePerso:281 · moisK:299 · actFaites:300 · actRest:301 · phaseSaison:302 · prochainMercatoJ:303 · debutMoisSuivant:305 · sauterMois:306 · lgDuClub:312 · matchClub:313 · joueursAdv:315 · liguesZone:321 · joueursRep:322 · ouvertureGardes:328 · estPerso:338 · persoDe:339 · mesSuivis:340 · retirerPerso:341 · genDemandes:346 · avanceDue:368 · demandesEte:369 · budgetSaison:374 · resteClub:379 · envDe:384 · envJ:394 · creerDossier:395 · absorberGardes:419 · ouvrirDossier:429 · etatNeuf:435 · focus:448 · genPiste:454 · aPriori:500 · tierOf:501 · remplir:567 · htier:568 · moralFx:572 · fourchette:573 · fourchetteHors:584 · ETV:595 · etH:596 · etA:597 · etT:598 · certi:599 · coul:600 · niveauFourchette:601 · statutTrait:609 · titrePers:686 · agentDe:700 · aParle:703 · pickV:732 · enjeuQ:749 · hashI:750 · interDe:753 · roleI:781 · photoI:782 · avaI:783 · connaissent:785 · signalReseau:789 · connusDe:792 · appeler:794 · garderContact:803 · profilDe:833 · questionsDossier:844 · ouverts:860 · evenementsDu:861 · semaineHtml:871 · finJour:882 · forceClub:886 · tierCtx:888 · probasMatch:890 · preparerMatch:900 · sequencesPiste:971 · nmL:988 · sigDe:992 · pictoDe:994 · pastille:1004 · picto:1018 · noterTrait:1019 · jt:1027 · wob:1028 · seg:1035 · curve:1036 · circ:1037 · el:1038 · encre:1039 · croix:1054 · fleche:1055 · angle:1056 · terrain:1059 · cage:1082 · annot:1089 · couleurPitch:1090 · couleurTier:1091 · dessiner:1097 · tirSurCage:1248 · famille:1261 · opa:1270 · bande:1271 · ligne:1276 · carteFamilles:1281 · brancherFamilles:1295 · caractere:1304 · repere:1313 · recoAttendue:1315 · conf:1321 · envoyerRapport:1322 · signature:1330 · credDe:1357 · finirSignature:1358 · argumentsNego:1379 · negoDS:1397 · jouerArg:1402 · planB:1416 · sixMois:1443 · newsDue:1455 · nouvelle:1457 · ligneNouvelle:1479 · momentsDe:1484 · jugement:1485 · valPalier:1524 · transmettre:1525 · deuxiemeAvis:1542 · envoyerFin:1552 · avis2Bulle:1561 · msgDS:1568 · rapportAuto:1583 · icon:1610 · dateDe:1613 · jourLong:1614 · zoneTxt:1616 · eur:1618 · titre:1619 · barsNiv:1621 · jPlus:1622 · dl:1623 · prochainMatchDe:1624 · virg:1633 · ini:1634 · lignesHtml:1635 · cap:1636 · jm:1637 · tagJ:1638 · H1:1639 · SH:1640 · tile:1641 · on:1642 · pctN:1643 · plur:1644 · posteNom:1645 · roleD:1647 · specScout:1658 · sauverScout:1665 · confirmerRecommencerScout:1675 · reprendreScout:1681 · lire:1699 · avec:1700 · nfDe:1701 · nObs:1702 · vuJouer:1703 · vuEnVrai:1704 · statutDe:1705 · peutActiver:1706 · activer:1707 · ecarter:1712 · courses:1719 · courseUrg:1729 · courseTag:1730 · confirmer:1731 · barre:1739 · foot:1756 · ecran:1763 · aller:1771 · retour:1772 · refaire:1773 · suite:1777 · sauter:1804 · debug:1816 · besoin:1831 · reperes:1833 · memePosteOuvert:1843 · prixTag:1844 · statsDe:1847 · nivMoi:1848 · lignesStats:1849 · allerRapport:1851 · cloturer:1860 · ligneCand:1869 · cartePiste:1880 · brancherPistes:1892 · joursHtml:1898 · adversaireDu:1907 · slotsXI:1918 · joueursDuJour:1925 · sigNote:1935 · ligneNote:1936 · ligneMk:1938 · marquables:1939 · drapeau:1941 · paysDe:1942 · abrClub:1943 · marqueur:1944 · bouger:1957 · resumeMatch:1965 · accueil:1983 · arrivees:1989 · coupes:2008 · bureau:2013 · aujourdhui:2035 · actions:2081 · contacts:2123 · demandes:2131 · mesSuivis:2146 · demande:2153 · comparer:2170 · vivier:2193 · rendus:2206 · pistes:2213 · fiche:2228 · avantMatch:2288 · match:2297 · visite:2390 · entretien:2434 · rapport:2535 · nego:2605 · decision:2619 · nouvelles:2634 · six:2643 · barrage:2654 · finSaison:2658 · verite:2678 · bilan:2696 · accelere:2719 · reperer:2734 · ouverture:2746 · revue:2751 · suivis:2772 · archive:2787 · carriere:2802 · memoire:2809 · club:2846 · recrue:2868 · matchsSaison:2883 · tempsForts:2889 · debuts:2894 · effectif:2907 · reseau:2913 · contactJ:2928 · contactG:2939 · demJoueurs:2954 · appel:2963 · tuyau:2990 · info:3002 · ficheLegere:3006 · ouvrirDemande:3016 · allerStade:3020 · suivisListe:3025 · reseauDonnees:3037 · decisionDe:3055 · proches:3056 · tuyauxScout:3068 · donnerTuyau:3087 · rumeursScout:3110 · indicesHtml:3120 · carnet:3125 · niveauApres:3141 · coteApres:3147 · ieme:3148 · ouEst:3149 · majEffectif:3158 · revueCalc:3164 · recrueSaison:3205 · nouvelleSaison:3215 · clubScout:3239 · FM:3240 · mondeAvance:3241 · rangClub:3242 · ficheClassement:3243 · mondeFinScout:3261 · blocMondeScout:3267 · moisS:3278 · voirRappel:3279 · appliquerMonde:3286 · niveauXI:3304 · forceScout:3305 · forcerClub:3306 · placeAttendue:3312 · objectifSaison:3317 · objTexte:3321 · mesRecrues:3323 · recrueDe:3335 · nivRecrue:3344 · arriveeRecrue:3346 · resSaison:3353 · semRes:3354 · semF:3355 · joueDans:3359 · noteEquipe:3374 · noteEquipeSaison:3375 · matchCarte:3377 · tempsForts:3382 · debutsDus:3391 · saisonRecrue:3404 · departsRecrues:3410 · clubNeuf:3433 · departTxt:3434 · resumeAccelere:3436 · remplirD:3454 · commencer:3455 · pc:3474 · classement:3476 · repRole:3482 · reponse:3488 · scene:3653

## js/ds.js (3077 lignes)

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
- 419 · l'équipe : composition, force, pourquoi
- 441 · 14/12 : calendrier par pays (monde.js) : coupes jouées dans le monde (tirages, tableaux, phase de ligue), quo…
- 544 · recrutement : rapports des scouts
- 635 · transferts
- 726 · le temps qui passe
- 819 · les jauges
- 884 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1028 · 1. accueil
- 1038 · 2. prise de fonction
- 1056 · les objectifs de la saison
- 1259 · 3. le bureau : quatre onglets
- 1519 · fiches
- 1657 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2005 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2061 · le temps qui avance
- 2064 · sauvegarde de la partie
- 2374 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2530 · événements : les décisions qui pèsent
- 2843 · les extraits vidéo envoyés par les scouts
- 2888 · le bilan de fin de saison
- 2954 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:93 · virg:94 · zoneTxt:95 · mv:97 · pct:98 · avg:99 · ini:100 · avaJ:101 · nomc:102 · LIGNE:108 · fitRole:129 · roleVoulu:131 · fitJ:132 · fitCls:133 · fitTxt:134 · qualites:136 · phyFort:167 · construireSteps:183 · calDS:196 · fermeDS:198 · jourDS:200 · genJ:204 · extrasJ:219 · signatureJ:228 · ambTxt:242 · tierDS:243 · observer:248 · obsDe:267 · remontees:271 · trSur:276 · blocVu:277 · valeur:286 · salBrut:289 · setNiv:290 · vu:291 · nouvellePartie:293 · clubDS:340 · syncLigues:343 · nEq:344 · jDe:346 · calendrier:351 · genScouts:363 · precVue:375 · genCoach:385 · genCoachs:400 · LGN:408 · planHtml:410 · enPlace:417 · dispo:420 · composer:421 · horsUE:443 · quotaInfo:444 · jouerCoupesDS:446 · coupesHtml:465 · ficheCoupe:466 · facteurs:472 · lamBut:484 · poisson:485 · jouerJournee:486 · notesDuMatch:507 · dernierMatchDS:513 · tirage:519 · statsMatch:520 · classement:526 · rang:527 · pourquoi:529 · rechType:547 · demTxt:548 · rechTete:550 · titulaireA:551 · genCandidat:552 · estimer:567 · horizonDe:586 · sonder:592 · agDe:598 · horizonA:599 · candidatDans:602 · genListe:607 · statsData:624 · rapportDe:625 · prochainMercato:638 · engageOffres:639 · deficitMax:641 · dispoT:642 · alerteDeficit:645 · prixCls:654 · prixBadge:655 · prixMot:656 · salF:658 · coutApres:659 · proba:660 · envieJ:667 · contreOffre:668 · mvt:676 · signer:677 · contratSigne:691 · vendre:698 · genOffres:711 · log:727 · tickMois:728 · verdictRecrue:764 · moisDepuis:775 · semDepuis:777 · niveauConnu:779 · niveauH:787 · integIdx:790 · integTxt:791 · bougerInteg:792 · noterBiais:808 · biaisVus:817 · climVal:829 · climIdx:830 · climCol:831 · photoClimat:832 · climatHtml:833 · budSal:839 · apresSal:841 · apresSalTxt:845 · barre:846 · budgetsHtml:847 · staffSal:863 · salJoueurs:864 · ratio:865 · projet:870 · mulPres:881 · bougerPres:882 · pIdx:885 · ETV:888 · starsH:889 · pal:890 · palR:891 · palC:892 · marge:893 · estTxt:894 · tForme:904 · irrJ:905 · ecartTxt:907 · ecartC:908 · placeTxt:909 · on:921 · teinterHaut:923 · premiersOnglets:925 · cadre:926 · lierDans:954 · modal:960 · fermer:970 · lienJ:971 · lienC:972 · lienS:973 · connus:975 · trouverJ:976 · ouvrirJ:977 · lier:983 · ligneP:991 · blocPoste:1002 · jauge:1012 · etoiles:1013 · ligneJ:1014 · tagsJ:1015 · accueil:1029 · president:1039 · posteFaible:1057 · ord:1061 · objTxt:1062 · pronostic:1064 · etatDesLieux:1073 · posteFaible:1095 · prioPres:1104 · exigence:1106 · soldeMercato:1107 · valEffectif:1108 · poolObjectifs:1109 · jeunesPro:1123 · etatObj:1137 · objIcone:1138 · poidsTag:1139 · objectifs:1140 · phCoach:1182 · bilanCoach:1184 · choixCoach:1195 · coutsProjet:1217 · budgetEcran:1220 · libSuite:1263 · hub:1267 · hub0:1287 · brancher:1302 · finsContrat:1322 · avisCoach:1323 · demandeProlo:1329 · ficheContrats:1330 · ctxPoste:1350 · aFaire:1356 · ongletClub:1375 · ficheBureau:1393 · ongletEffectif:1409 · onglets:1423 · nNeufs:1425 · carteDemande:1426 · courteListe:1436 · ongletRapports:1440 · ongletRecrut:1455 · listeCoach:1469 · carteRapport:1483 · mercatoHtml:1489 · plurDS:1501 · ongletSaison:1502 · ficheJ:1520 · ficheScout:1564 · prixRech:1585 · prixMin:1586 · fourchTxt:1587 · fourch:1593 · nouvelleRecherche:1594 · repartir:1627 · rangVisite:1636 · quandRapport:1647 · hashC:1654 · nomAgent:1656 · nomPers:1659 · clubDe:1660 · phContact:1661 · normC:1665 · ajouterContact:1672 · chargerReseau:1673 · scoutC:1692 · contactsDS:1693 · enJeu:1695 · connaitDS:1702 · connusPar:1703 · appele:1704 · signalDS:1705 · connBtn:1707 · rumeur:1708 · tuyau:1711 · appelTuyauDS:1721 · ongletReseau:1738 · ficheContact:1751 · appelDS:1768 · demJoueursDS:1794 · ficheListe:1823 · ficheRapport:1858 · ficheCible:1934 · ficheCoach:1951 · ficheOffre:1971 · blocVraiNiveau:1989 · voirVerdict:1995 · nomMonde:2007 · ligneTransfert:2008 · ficheMonde:2009 · mondeFinSaison:2030 · blocMondeBilan:2038 · voirPourquoi:2052 · FS_SAVE:2069 · packG:2331 · unpackG:2336 · sauver:2347 · lireSauvegarde:2352 · effacerSauvegarde:2353 · reprendre:2354 · confirmerRecommencer:2359 · suite:2366 · gardesDS:2377 · estGardeDS:2378 · garderDS:2379 · joueursRepDS:2385 · repererDS:2394 · ouvertureDS:2406 · avancer:2420 · majJauges:2495 · resumeSemaine:2506 · resumeMois:2517 · decorEv:2534 · ev:2543 · lierH:2546 · ctxEvent:2552 · ecranEvent:2559 · carteEv:2580 · ficheProspect:2581 · P:2599 · evenementsDebut:2600 · evenements:2607 · evVenteCoach:2664 · evDecroche:2677 · evDiscours:2696 · evTournoi:2714 · evMiSaison:2727 · evCrise:2736 · renvoyer:2746 · evPromis:2757 · evBlessure:2766 · evJeune:2778 · evProlong:2789 · evPresse:2798 · evSupporters:2807 · evReval:2815 · evPrep:2824 · evStar:2832 · voirMontage:2846 · bilan:2889 · anneeDS:2955 · anFin:2956 · forceEffectif:2958 · jeuneCentre:2960 · saisonSuivante:2965 · signerAccordsEte:3036 · interSaisonHtml:3046 · moisDS:3060 · voirRappel:3061

## js/carriere.js (327 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:38 · ecrireJ:39 · btq:47 · MO:49 · divsPays:50 · palierRep:52 · clubsDuPalier:53 · genOffres:59 · mvA:73 · infoOffre:74 · carr:83 · ecrireC:85 · carrPerso:86 · offres:117 · finSaison:158 · boutique:168 · migrerCarriere:196 · unique:214 · labSaison:221 · choix:225 · connexionObligatoire:285 · PLUG:302 · allerVersGoogle:303

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

