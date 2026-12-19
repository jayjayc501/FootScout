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

## js/portraits.js (55 lignes)

Banque de visages : FS_PORTRAITS (liste des fichiers), LOOK (visages par nationalité), FS_PHOTO, FS_IMG.

Sections :
- 1 · visages : une banque de portraits réalistes (générés par IA, personnes fictives), dans portraits/

## js/histoire.js (4 lignes)

Histoire réelle des clubs (window.FS_HISTOIRE) : FABRIQUÉ par node outils/histoire.mjs depuis histoire/<pays>.json, ne pas modifier à la main.

## js/commun.js (414 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 61 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 92 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 318 · 15/12 : la vie du club, commune au recruteur et au DS
- 374 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)

## js/son.js (86 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision, bouton du haut. Fichiers dans son/.

Sections :
- 58 · le bouton du haut et son petit panneau

## js/recruteur.js (3729 lignes)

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
- 3262 · le monde du scout : la vraie division de ton club
- 3325 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:103 · fixerFenetres:106 · HIV:111 · sem:115 · periode:116 · H:118 · quand:119 · mv:120 · declin:123 · verite:124 · tranche:125 · feeder:133 · valeur:134 · genJoueur:138 · titreP:185 · cleDe:191 · eclairs:192 · hs:204 · calendrier:207 · coupeDe:223 · matchDe:229 · quotaS:268 · estEtr:273 · quotaPlein:274 · quotaTag:276 · jokerOuvert:278 · suivrePerso:281 · moisK:299 · actFaites:300 · actRest:301 · phaseSaison:302 · prochainMercatoJ:303 · debutMoisSuivant:305 · sauterMois:306 · lgDuClub:312 · matchClub:313 · joueursAdv:315 · liguesZone:321 · joueursRep:322 · ouvertureGardes:328 · estPerso:338 · persoDe:339 · mesSuivis:340 · retirerPerso:341 · genDemandes:346 · avanceDue:368 · demandesEte:369 · budgetSaison:374 · resteClub:379 · envDe:384 · envJ:394 · creerDossier:395 · absorberGardes:419 · ouvrirDossier:429 · etatNeuf:435 · focus:448 · genPiste:454 · aPriori:500 · tierOf:501 · remplir:567 · htier:568 · moralFx:572 · fourchette:573 · fourchetteHors:584 · ETV:595 · etH:596 · etA:597 · etT:598 · certi:599 · coul:600 · niveauFourchette:601 · statutTrait:609 · titrePers:686 · agentDe:700 · aParle:703 · pickV:732 · enjeuQ:749 · hashI:750 · interDe:753 · roleI:781 · photoI:782 · avaI:783 · connaissent:785 · signalReseau:789 · connusDe:792 · appeler:794 · garderContact:803 · profilDe:833 · questionsDossier:844 · ouverts:860 · evenementsDu:861 · semaineHtml:871 · finJour:882 · forceClub:886 · tierCtx:888 · probasMatch:890 · preparerMatch:900 · sequencesPiste:971 · nmL:988 · sigDe:992 · pictoDe:994 · pastille:1004 · picto:1018 · noterTrait:1019 · jt:1027 · wob:1028 · seg:1035 · curve:1036 · circ:1037 · el:1038 · encre:1039 · croix:1054 · fleche:1055 · angle:1056 · terrain:1059 · cage:1082 · annot:1089 · couleurPitch:1090 · couleurTier:1091 · dessiner:1097 · tirSurCage:1248 · famille:1261 · opa:1270 · bande:1271 · ligne:1276 · carteFamilles:1281 · brancherFamilles:1295 · caractere:1304 · repere:1313 · recoAttendue:1315 · conf:1321 · envoyerRapport:1322 · signature:1330 · credDe:1357 · finirSignature:1358 · argumentsNego:1379 · negoDS:1397 · jouerArg:1402 · planB:1416 · sixMois:1443 · newsDue:1455 · nouvelle:1457 · ligneNouvelle:1479 · momentsDe:1484 · jugement:1485 · valPalier:1524 · transmettre:1525 · deuxiemeAvis:1542 · envoyerFin:1552 · avis2Bulle:1561 · msgDS:1568 · rapportAuto:1583 · icon:1610 · dateDe:1613 · jourLong:1614 · zoneTxt:1616 · eur:1618 · titre:1619 · barsNiv:1621 · jPlus:1622 · dl:1623 · prochainMatchDe:1624 · virg:1633 · ini:1634 · lignesHtml:1635 · cap:1636 · jm:1637 · tagJ:1638 · H1:1639 · SH:1640 · tile:1641 · on:1642 · pctN:1643 · plur:1644 · posteNom:1645 · roleD:1647 · specScout:1658 · sauverScout:1665 · confirmerRecommencerScout:1675 · reprendreScout:1681 · lire:1699 · avec:1700 · nfDe:1701 · nObs:1702 · vuJouer:1703 · vuEnVrai:1704 · statutDe:1705 · peutActiver:1706 · activer:1707 · ecarter:1712 · courses:1719 · courseUrg:1729 · courseTag:1730 · confirmer:1731 · barre:1739 · foot:1756 · ecran:1763 · aller:1771 · retour:1772 · refaire:1773 · suite:1777 · sauter:1804 · debug:1816 · besoin:1831 · reperes:1833 · memePosteOuvert:1843 · prixTag:1844 · statsDe:1847 · nivMoi:1848 · lignesStats:1849 · allerRapport:1851 · cloturer:1860 · ligneCand:1869 · cartePiste:1880 · brancherPistes:1892 · joursHtml:1898 · adversaireDu:1907 · slotsXI:1918 · joueursDuJour:1925 · sigNote:1935 · ligneNote:1936 · ligneMk:1938 · marquables:1939 · drapeau:1941 · paysDe:1942 · abrClub:1943 · marqueur:1944 · bouger:1957 · resumeMatch:1965 · accueil:1983 · arrivees:1989 · coupes:2008 · bureau:2013 · aujourdhui:2035 · actions:2081 · contacts:2123 · demandes:2131 · mesSuivis:2146 · demande:2153 · comparer:2170 · vivier:2193 · rendus:2206 · pistes:2213 · fiche:2228 · avantMatch:2288 · match:2297 · visite:2390 · entretien:2434 · rapport:2535 · nego:2605 · decision:2619 · nouvelles:2634 · six:2643 · barrage:2654 · finSaison:2658 · verite:2678 · bilan:2696 · accelere:2719 · reperer:2734 · ouverture:2746 · revue:2751 · suivis:2772 · archive:2787 · carriere:2802 · memoire:2809 · club:2846 · recrue:2868 · matchsSaison:2883 · tempsForts:2889 · debuts:2894 · effectif:2907 · reseau:2913 · contactJ:2928 · contactG:2939 · demJoueurs:2954 · appel:2963 · tuyau:2990 · info:3002 · ficheLegere:3006 · ouvrirDemande:3016 · allerStade:3020 · suivisListe:3025 · reseauDonnees:3037 · decisionDe:3055 · proches:3056 · tuyauxScout:3068 · donnerTuyau:3087 · rumeursScout:3110 · indicesHtml:3120 · carnet:3125 · niveauApres:3141 · coteApres:3147 · ieme:3148 · ouEst:3149 · majEffectif:3158 · revueCalc:3164 · statsRecrues:3207 · recrueSaison:3217 · nouvelleSaison:3240 · clubScout:3264 · FM:3265 · mondeAvance:3266 · rangClub:3267 · ficheClassement:3268 · mondeFinScout:3287 · blocMondeScout:3293 · moisS:3304 · voirRappel:3305 · appliquerMonde:3312 · niveauXI:3330 · forceScout:3331 · forcerClub:3332 · placeAttendue:3339 · objectifSaison:3344 · objTexte:3348 · mesRecrues:3350 · recrueDe:3362 · nivRecrue:3371 · arriveeRecrue:3373 · resSaison:3380 · semRes:3381 · semF:3382 · equipeScout:3388 · butO:3409 · nomCle:3411 · joueDans:3420 · noteEquipe:3437 · noteEquipeSaison:3438 · matchCarte:3440 · tempsForts:3445 · debutsDus:3454 · saisonRecrue:3467 · departsRecrues:3473 · clubNeuf:3496 · departTxt:3497 · resumeAccelere:3499 · remplirD:3517 · commencer:3518 · pc:3537 · classement:3539 · repRole:3545 · reponse:3551 · scene:3716

## js/ds.js (3122 lignes)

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
- 588 · recrutement : rapports des scouts
- 679 · transferts
- 770 · le temps qui passe
- 863 · les jauges
- 928 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1072 · 1. accueil
- 1082 · 2. prise de fonction
- 1100 · les objectifs de la saison
- 1303 · 3. le bureau : quatre onglets
- 1563 · fiches
- 1701 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2049 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2106 · le temps qui avance
- 2109 · sauvegarde de la partie
- 2419 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2575 · événements : les décisions qui pèsent
- 2888 · les extraits vidéo envoyés par les scouts
- 2933 · le bilan de fin de saison
- 2999 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:93 · virg:94 · zoneTxt:95 · mv:97 · pct:98 · avg:99 · ini:100 · avaJ:101 · nomc:102 · LIGNE:108 · fitRole:129 · roleVoulu:131 · fitJ:132 · fitCls:133 · fitTxt:134 · qualites:136 · phyFort:167 · construireSteps:183 · calDS:196 · fermeDS:198 · jourDS:200 · genJ:204 · extrasJ:219 · signatureJ:228 · ambTxt:242 · tierDS:243 · observer:248 · obsDe:267 · remontees:271 · trSur:276 · blocVu:277 · valeur:286 · salBrut:289 · setNiv:290 · vu:291 · nouvellePartie:293 · clubDS:340 · syncLigues:343 · nEq:344 · jDe:346 · calendrier:351 · genScouts:363 · precVue:375 · genCoach:385 · planDe:404 · genCoachs:413 · LGN:421 · planHtml:423 · enPlace:430 · dispo:433 · onzePour:437 · coachSys:455 · systemePour:456 · composer:465 · horsUE:482 · quotaInfo:483 · jouerCoupesDS:485 · coupesHtml:506 · ficheCoupe:507 · facteurs:513 · nivMatch:527 · equipeDS:528 · equipeAdv:533 · apresMatch:535 · jouerJournee:543 · dernierMatchDS:564 · tirage:569 · classement:570 · rang:571 · pourquoi:573 · rechType:591 · demTxt:592 · rechTete:594 · titulaireA:595 · genCandidat:596 · estimer:611 · horizonDe:630 · sonder:636 · agDe:642 · horizonA:643 · candidatDans:646 · genListe:651 · statsData:668 · rapportDe:669 · prochainMercato:682 · engageOffres:683 · deficitMax:685 · dispoT:686 · alerteDeficit:689 · prixCls:698 · prixBadge:699 · prixMot:700 · salF:702 · coutApres:703 · proba:704 · envieJ:711 · contreOffre:712 · mvt:720 · signer:721 · contratSigne:735 · vendre:742 · genOffres:755 · log:771 · tickMois:772 · verdictRecrue:808 · moisDepuis:819 · semDepuis:821 · niveauConnu:823 · niveauH:831 · integIdx:834 · integTxt:835 · bougerInteg:836 · noterBiais:852 · biaisVus:861 · climVal:873 · climIdx:874 · climCol:875 · photoClimat:876 · climatHtml:877 · budSal:883 · apresSal:885 · apresSalTxt:889 · barre:890 · budgetsHtml:891 · staffSal:907 · salJoueurs:908 · ratio:909 · projet:914 · mulPres:925 · bougerPres:926 · pIdx:929 · ETV:932 · starsH:933 · pal:934 · palR:935 · palC:936 · marge:937 · estTxt:938 · tForme:948 · irrJ:949 · ecartTxt:951 · ecartC:952 · placeTxt:953 · on:965 · teinterHaut:967 · premiersOnglets:969 · cadre:970 · lierDans:998 · modal:1004 · fermer:1014 · lienJ:1015 · lienC:1016 · lienS:1017 · connus:1019 · trouverJ:1020 · ouvrirJ:1021 · lier:1027 · ligneP:1035 · blocPoste:1046 · jauge:1056 · etoiles:1057 · ligneJ:1058 · tagsJ:1059 · accueil:1073 · president:1083 · posteFaible:1101 · ord:1105 · objTxt:1106 · pronostic:1108 · etatDesLieux:1117 · posteFaible:1139 · prioPres:1148 · exigence:1150 · soldeMercato:1151 · valEffectif:1152 · poolObjectifs:1153 · jeunesPro:1167 · etatObj:1181 · objIcone:1182 · poidsTag:1183 · objectifs:1184 · phCoach:1226 · bilanCoach:1228 · choixCoach:1239 · coutsProjet:1261 · budgetEcran:1264 · libSuite:1307 · hub:1311 · hub0:1331 · brancher:1346 · finsContrat:1366 · avisCoach:1367 · demandeProlo:1373 · ficheContrats:1374 · ctxPoste:1394 · aFaire:1400 · ongletClub:1419 · ficheBureau:1437 · ongletEffectif:1453 · onglets:1467 · nNeufs:1469 · carteDemande:1470 · courteListe:1480 · ongletRapports:1484 · ongletRecrut:1499 · listeCoach:1513 · carteRapport:1527 · mercatoHtml:1533 · plurDS:1545 · ongletSaison:1546 · ficheJ:1564 · ficheScout:1608 · prixRech:1629 · prixMin:1630 · fourchTxt:1631 · fourch:1637 · nouvelleRecherche:1638 · repartir:1671 · rangVisite:1680 · quandRapport:1691 · hashC:1698 · nomAgent:1700 · nomPers:1703 · clubDe:1704 · phContact:1705 · normC:1709 · ajouterContact:1716 · chargerReseau:1717 · scoutC:1736 · contactsDS:1737 · enJeu:1739 · connaitDS:1746 · connusPar:1747 · appele:1748 · signalDS:1749 · connBtn:1751 · rumeur:1752 · tuyau:1755 · appelTuyauDS:1765 · ongletReseau:1782 · ficheContact:1795 · appelDS:1812 · demJoueursDS:1838 · ficheListe:1867 · ficheRapport:1902 · ficheCible:1978 · ficheCoach:1995 · ficheOffre:2015 · blocVraiNiveau:2033 · voirVerdict:2039 · nomMonde:2051 · ligneTransfert:2052 · ficheMonde:2053 · mondeFinSaison:2075 · blocMondeBilan:2083 · voirPourquoi:2097 · FS_SAVE:2114 · packG:2376 · unpackG:2381 · sauver:2392 · lireSauvegarde:2397 · effacerSauvegarde:2398 · reprendre:2399 · confirmerRecommencer:2404 · suite:2411 · gardesDS:2422 · estGardeDS:2423 · garderDS:2424 · joueursRepDS:2430 · repererDS:2439 · ouvertureDS:2451 · avancer:2465 · majJauges:2540 · resumeSemaine:2551 · resumeMois:2562 · decorEv:2579 · ev:2588 · lierH:2591 · ctxEvent:2597 · ecranEvent:2604 · carteEv:2625 · ficheProspect:2626 · P:2644 · evenementsDebut:2645 · evenements:2652 · evVenteCoach:2709 · evDecroche:2722 · evDiscours:2741 · evTournoi:2759 · evMiSaison:2772 · evCrise:2781 · renvoyer:2791 · evPromis:2802 · evBlessure:2811 · evJeune:2823 · evProlong:2834 · evPresse:2843 · evSupporters:2852 · evReval:2860 · evPrep:2869 · evStar:2877 · voirMontage:2891 · bilan:2934 · anneeDS:3000 · anFin:3001 · forceEffectif:3003 · jeuneCentre:3005 · saisonSuivante:3010 · signerAccordsEte:3081 · interSaisonHtml:3091 · moisDS:3105 · voirRappel:3106

## js/carriere.js (327 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:38 · ecrireJ:39 · btq:47 · MO:49 · divsPays:50 · palierRep:52 · clubsDuPalier:53 · genOffres:59 · mvA:73 · infoOffre:74 · carr:83 · ecrireC:85 · carrPerso:86 · offres:117 · finSaison:158 · boutique:168 · migrerCarriere:196 · unique:214 · labSaison:221 · choix:225 · connexionObligatoire:285 · PLUG:302 · allerVersGoogle:303

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

