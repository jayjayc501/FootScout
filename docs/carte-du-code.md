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

## js/commun.js (425 lignes)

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

## js/recruteur.js (3781 lignes)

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
- 503 · textes des notes
- 615 · affichage en étoiles : les notes sur 100 restent cachées
- 638 · entretiens : lieux, accroches, événements, signes, secrets
- 727 · les interlocuteurs d'un joueur : toujours lui, son entraîneur, son agent (presque toujours), puis trois proch…
- 831 · l'entretien change selon le joueur : sa situation, qui l'accompagne, ce qu'il cache
- 882 · la semaine, toujours affichée en haut
- 907 · simulation d'un match du joueur suivi
- 993 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 1010 · un nom cliquable, partout : ouvre la fiche rapide
- 1048 · rendu
- 1332 · règles du rapport : l'attente vient de l'effectif au poste
- 1400 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1616 · rendu
- 1617 · interface V4 : icônes, dates, en-têtes, cartes
- 1649 · interface V6 Premium
- 1679 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1721 · candidats d'une demande
- 1766 · navigation
- 1859 · morceaux communs
- 2010 · les écrans
- 2821 · Bureau : joueurs suivis, carrière, offres
- 2895 · 15/12 : l'onglet Club : classement, objectif, dernier match (tes recrues en avant), tes recrues, équipe type,…
- 2961 · Réseau : un carnet de contacts
- 3190 · plusieurs saisons : ce que deviennent les joueurs
- 3312 · le monde du scout : la vraie division de ton club
- 3377 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:103 · fixerFenetres:106 · HIV:111 · sem:115 · periode:116 · H:118 · quand:119 · mv:120 · declin:123 · verite:124 · tranche:125 · feeder:133 · valeur:134 · genJoueur:138 · titreP:185 · cleDe:191 · eclairs:192 · hs:204 · calendrier:207 · coupeDe:223 · matchDe:229 · quotaS:268 · estEtr:273 · quotaPlein:274 · quotaTag:276 · jokerOuvert:278 · suivrePerso:281 · moisK:301 · actFaites:302 · preMercato:304 · actRest:305 · phaseSaison:306 · prochainMercatoJ:307 · debutMoisSuivant:310 · sauterMois:311 · prochainMatchJ:317 · sauterMatch:318 · lgDuClub:325 · matchClub:326 · joueursAdv:328 · liguesZone:334 · joueursRep:335 · ouvertureGardes:341 · estPerso:351 · persoDe:352 · mesSuivis:353 · retirerPerso:354 · genDemandes:359 · hiverAssure:382 · avanceDue:390 · demandesEte:391 · budgetSaison:396 · resteClub:401 · envDe:406 · envJ:416 · creerDossier:417 · absorberGardes:441 · ouvrirDossier:451 · etatNeuf:457 · focus:470 · genPiste:476 · aPriori:522 · tierOf:523 · remplir:589 · htier:590 · moralFx:594 · fourchette:595 · fourchetteHors:606 · ETV:617 · etH:618 · etA:619 · etT:620 · certi:621 · coul:622 · niveauFourchette:623 · statutTrait:631 · titrePers:709 · agentDe:723 · aParle:726 · pickV:755 · enjeuQ:772 · hashI:773 · interDe:776 · roleI:804 · photoI:805 · avaI:806 · connaissent:808 · signalReseau:812 · connusDe:815 · appeler:817 · garderContact:826 · profilDe:856 · questionsDossier:867 · ouverts:883 · evenementsDu:884 · semaineHtml:894 · finJour:905 · forceClub:909 · tierCtx:911 · probasMatch:913 · preparerMatch:923 · sequencesPiste:994 · nmL:1011 · sigDe:1015 · pictoDe:1017 · pastille:1027 · picto:1041 · noterTrait:1042 · jt:1050 · wob:1051 · seg:1058 · curve:1059 · circ:1060 · el:1061 · encre:1062 · croix:1077 · fleche:1078 · angle:1079 · terrain:1082 · cage:1105 · annot:1112 · couleurPitch:1113 · couleurTier:1114 · dessiner:1120 · tirSurCage:1271 · famille:1284 · opa:1293 · bande:1294 · ligne:1299 · carteFamilles:1304 · brancherFamilles:1318 · caractere:1327 · repere:1336 · recoAttendue:1338 · conf:1344 · envoyerRapport:1345 · signature:1353 · credDe:1380 · finirSignature:1381 · argumentsNego:1402 · negoDS:1420 · jouerArg:1425 · planB:1439 · sixMois:1466 · newsDue:1478 · nouvelle:1480 · ligneNouvelle:1502 · momentsDe:1507 · jugement:1508 · valPalier:1547 · transmettre:1548 · deuxiemeAvis:1565 · envoyerFin:1575 · avis2Bulle:1584 · msgDS:1591 · rapportAuto:1606 · icon:1633 · dateDe:1636 · jourLong:1637 · zoneTxt:1639 · eur:1641 · titre:1642 · barsNiv:1644 · jPlus:1645 · dl:1646 · prochainMatchDe:1647 · virg:1656 · ini:1657 · lignesHtml:1658 · cap:1659 · jm:1660 · tagJ:1661 · H1:1662 · SH:1663 · tile:1664 · on:1665 · pctN:1666 · plur:1667 · posteNom:1668 · roleD:1670 · specScout:1681 · sauverScout:1688 · confirmerRecommencerScout:1698 · reprendreScout:1704 · lire:1722 · avec:1723 · nfDe:1724 · nObs:1725 · vuJouer:1726 · vuEnVrai:1727 · statutDe:1728 · peutActiver:1729 · activer:1730 · ecarter:1735 · courses:1742 · courseUrg:1757 · courseTag:1758 · confirmer:1759 · barre:1767 · foot:1784 · ecran:1791 · aller:1799 · retour:1800 · refaire:1801 · suite:1805 · sauter:1833 · debug:1845 · besoin:1860 · reperes:1862 · memePosteOuvert:1872 · prixTag:1873 · statsDe:1876 · nivMoi:1877 · lignesStats:1878 · allerRapport:1880 · cloturer:1889 · ligneCand:1898 · cartePiste:1909 · brancherPistes:1921 · joursHtml:1927 · adversaireDu:1936 · slotsXI:1947 · joueursDuJour:1954 · sigNote:1964 · ligneNote:1965 · ligneMk:1967 · marquables:1968 · drapeau:1970 · paysDe:1971 · abrClub:1972 · marqueur:1973 · bouger:1986 · resumeMatch:1994 · accueil:2012 · arrivees:2018 · coupes:2037 · bureau:2042 · aujourdhui:2064 · actions:2114 · contacts:2156 · demandes:2164 · mesSuivis:2179 · demande:2186 · comparer:2203 · vivier:2226 · rendus:2239 · pistes:2246 · fiche:2261 · avantMatch:2321 · match:2330 · visite:2423 · entretien:2467 · rapport:2580 · nego:2650 · decision:2664 · nouvelles:2679 · six:2688 · barrage:2699 · fete:2703 · finSaison:2708 · verite:2728 · bilan:2746 · accelere:2769 · reperer:2784 · ouverture:2796 · revue:2801 · suivis:2822 · archive:2837 · carriere:2852 · memoire:2859 · club:2896 · recrue:2918 · matchsSaison:2933 · tempsForts:2939 · debuts:2944 · effectif:2957 · reseau:2963 · contactJ:2978 · contactG:2989 · demJoueurs:3004 · appel:3013 · tuyau:3040 · info:3052 · ficheLegere:3056 · ouvrirDemande:3066 · allerStade:3070 · suivisListe:3075 · reseauDonnees:3087 · decisionDe:3105 · proches:3106 · tuyauxScout:3118 · donnerTuyau:3137 · rumeursScout:3160 · indicesHtml:3170 · carnet:3175 · niveauApres:3191 · coteApres:3197 · ieme:3198 · ouEst:3199 · majEffectif:3208 · revueCalc:3214 · statsRecrues:3257 · recrueSaison:3267 · nouvelleSaison:3290 · clubScout:3314 · FM:3315 · mondeAvance:3316 · rangClub:3317 · ficheClassement:3318 · finOuFete:3338 · mondeFinScout:3339 · blocMondeScout:3345 · moisS:3356 · voirRappel:3357 · appliquerMonde:3364 · niveauXI:3382 · forceScout:3383 · forcerClub:3384 · placeAttendue:3391 · objectifSaison:3396 · objTexte:3400 · mesRecrues:3402 · recrueDe:3414 · nivRecrue:3423 · arriveeRecrue:3425 · resSaison:3432 · semRes:3433 · semF:3434 · equipeScout:3440 · butO:3461 · nomCle:3463 · joueDans:3472 · noteEquipe:3489 · noteEquipeSaison:3490 · matchCarte:3492 · tempsForts:3497 · debutsDus:3506 · saisonRecrue:3519 · departsRecrues:3525 · clubNeuf:3548 · departTxt:3549 · resumeAccelere:3551 · remplirD:3569 · commencer:3570 · pc:3589 · classement:3591 · repRole:3597 · reponse:3603 · scene:3768

## js/ds.js (3124 lignes)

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
- 3001 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:93 · virg:94 · zoneTxt:95 · mv:97 · pct:98 · avg:99 · ini:100 · avaJ:101 · nomc:102 · LIGNE:108 · fitRole:129 · roleVoulu:131 · fitJ:132 · fitCls:133 · fitTxt:134 · qualites:136 · phyFort:167 · construireSteps:183 · calDS:196 · fermeDS:198 · jourDS:200 · genJ:204 · extrasJ:219 · signatureJ:228 · ambTxt:242 · tierDS:243 · observer:248 · obsDe:267 · remontees:271 · trSur:276 · blocVu:277 · valeur:286 · salBrut:289 · setNiv:290 · vu:291 · nouvellePartie:293 · clubDS:340 · syncLigues:343 · nEq:344 · jDe:346 · calendrier:351 · genScouts:363 · precVue:375 · genCoach:385 · planDe:404 · genCoachs:413 · LGN:421 · planHtml:423 · enPlace:430 · dispo:433 · onzePour:437 · coachSys:455 · systemePour:456 · composer:465 · horsUE:482 · quotaInfo:483 · jouerCoupesDS:485 · coupesHtml:506 · ficheCoupe:507 · facteurs:513 · nivMatch:527 · equipeDS:528 · equipeAdv:533 · apresMatch:535 · jouerJournee:543 · dernierMatchDS:564 · tirage:569 · classement:570 · rang:571 · pourquoi:573 · rechType:591 · demTxt:592 · rechTete:594 · titulaireA:595 · genCandidat:596 · estimer:611 · horizonDe:630 · sonder:636 · agDe:642 · horizonA:643 · candidatDans:646 · genListe:651 · statsData:668 · rapportDe:669 · prochainMercato:682 · engageOffres:683 · deficitMax:685 · dispoT:686 · alerteDeficit:689 · prixCls:698 · prixBadge:699 · prixMot:700 · salF:702 · coutApres:703 · proba:704 · envieJ:711 · contreOffre:712 · mvt:720 · signer:721 · contratSigne:735 · vendre:742 · genOffres:755 · log:771 · tickMois:772 · verdictRecrue:808 · moisDepuis:819 · semDepuis:821 · niveauConnu:823 · niveauH:831 · integIdx:834 · integTxt:835 · bougerInteg:836 · noterBiais:852 · biaisVus:861 · climVal:873 · climIdx:874 · climCol:875 · photoClimat:876 · climatHtml:877 · budSal:883 · apresSal:885 · apresSalTxt:889 · barre:890 · budgetsHtml:891 · staffSal:907 · salJoueurs:908 · ratio:909 · projet:914 · mulPres:925 · bougerPres:926 · pIdx:929 · ETV:932 · starsH:933 · pal:934 · palR:935 · palC:936 · marge:937 · estTxt:938 · tForme:948 · irrJ:949 · ecartTxt:951 · ecartC:952 · placeTxt:953 · on:965 · teinterHaut:967 · premiersOnglets:969 · cadre:970 · lierDans:998 · modal:1004 · fermer:1014 · lienJ:1015 · lienC:1016 · lienS:1017 · connus:1019 · trouverJ:1020 · ouvrirJ:1021 · lier:1027 · ligneP:1035 · blocPoste:1046 · jauge:1056 · etoiles:1057 · ligneJ:1058 · tagsJ:1059 · accueil:1073 · president:1083 · posteFaible:1101 · ord:1105 · objTxt:1106 · pronostic:1108 · etatDesLieux:1117 · posteFaible:1139 · prioPres:1148 · exigence:1150 · soldeMercato:1151 · valEffectif:1152 · poolObjectifs:1153 · jeunesPro:1167 · etatObj:1181 · objIcone:1182 · poidsTag:1183 · objectifs:1184 · phCoach:1226 · bilanCoach:1228 · choixCoach:1239 · coutsProjet:1261 · budgetEcran:1264 · libSuite:1307 · hub:1311 · hub0:1331 · brancher:1346 · finsContrat:1366 · avisCoach:1367 · demandeProlo:1373 · ficheContrats:1374 · ctxPoste:1394 · aFaire:1400 · ongletClub:1419 · ficheBureau:1437 · ongletEffectif:1453 · onglets:1467 · nNeufs:1469 · carteDemande:1470 · courteListe:1480 · ongletRapports:1484 · ongletRecrut:1499 · listeCoach:1513 · carteRapport:1527 · mercatoHtml:1533 · plurDS:1545 · ongletSaison:1546 · ficheJ:1564 · ficheScout:1608 · prixRech:1629 · prixMin:1630 · fourchTxt:1631 · fourch:1637 · nouvelleRecherche:1638 · repartir:1671 · rangVisite:1680 · quandRapport:1691 · hashC:1698 · nomAgent:1700 · nomPers:1703 · clubDe:1704 · phContact:1705 · normC:1709 · ajouterContact:1716 · chargerReseau:1717 · scoutC:1736 · contactsDS:1737 · enJeu:1739 · connaitDS:1746 · connusPar:1747 · appele:1748 · signalDS:1749 · connBtn:1751 · rumeur:1752 · tuyau:1755 · appelTuyauDS:1765 · ongletReseau:1782 · ficheContact:1795 · appelDS:1812 · demJoueursDS:1838 · ficheListe:1867 · ficheRapport:1902 · ficheCible:1978 · ficheCoach:1995 · ficheOffre:2015 · blocVraiNiveau:2033 · voirVerdict:2039 · nomMonde:2051 · ligneTransfert:2052 · ficheMonde:2053 · mondeFinSaison:2075 · blocMondeBilan:2083 · voirPourquoi:2097 · FS_SAVE:2114 · packG:2376 · unpackG:2381 · sauver:2392 · lireSauvegarde:2397 · effacerSauvegarde:2398 · reprendre:2399 · confirmerRecommencer:2404 · suite:2411 · gardesDS:2422 · estGardeDS:2423 · garderDS:2424 · joueursRepDS:2430 · repererDS:2439 · ouvertureDS:2451 · avancer:2465 · majJauges:2540 · resumeSemaine:2551 · resumeMois:2562 · decorEv:2579 · ev:2588 · lierH:2591 · ctxEvent:2597 · ecranEvent:2604 · carteEv:2625 · ficheProspect:2626 · P:2644 · evenementsDebut:2645 · evenements:2652 · evVenteCoach:2709 · evDecroche:2722 · evDiscours:2741 · evTournoi:2759 · evMiSaison:2772 · evCrise:2781 · renvoyer:2791 · evPromis:2802 · evBlessure:2811 · evJeune:2823 · evProlong:2834 · evPresse:2843 · evSupporters:2852 · evReval:2860 · evPrep:2869 · evStar:2877 · voirMontage:2891 · bilan:2934 · anneeDS:3002 · anFin:3003 · forceEffectif:3005 · jeuneCentre:3007 · saisonSuivante:3012 · signerAccordsEte:3083 · interSaisonHtml:3093 · moisDS:3107 · voirRappel:3108

## js/carriere.js (327 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:38 · ecrireJ:39 · btq:47 · MO:49 · divsPays:50 · palierRep:52 · clubsDuPalier:53 · genOffres:59 · mvA:73 · infoOffre:74 · carr:83 · ecrireC:85 · carrPerso:86 · offres:117 · finSaison:158 · boutique:168 · migrerCarriere:196 · unique:214 · labSaison:221 · choix:225 · connexionObligatoire:285 · PLUG:302 · allerVersGoogle:303

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

