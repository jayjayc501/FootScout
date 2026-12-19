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

## js/commun.js (431 lignes)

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

## js/recruteur.js (3829 lignes)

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
- 1001 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 1018 · un nom cliquable, partout : ouvre la fiche rapide
- 1056 · rendu
- 1340 · règles du rapport : l'attente vient de l'effectif au poste
- 1408 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1624 · rendu
- 1625 · interface V4 : icônes, dates, en-têtes, cartes
- 1657 · interface V6 Premium
- 1687 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1729 · candidats d'une demande
- 1774 · navigation
- 1867 · morceaux communs
- 2018 · les écrans
- 2841 · Bureau : joueurs suivis, carrière, offres
- 2915 · 15/12 : l'onglet Club : classement, objectif, dernier match (tes recrues en avant), tes recrues, équipe type,…
- 3005 · Réseau : un carnet de contacts
- 3234 · plusieurs saisons : ce que deviennent les joueurs
- 3356 · le monde du scout : la vraie division de ton club
- 3421 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:103 · fixerFenetres:106 · HIV:111 · sem:115 · periode:116 · H:118 · quand:119 · mv:120 · declin:123 · verite:124 · tranche:125 · feeder:133 · valeur:134 · genJoueur:138 · titreP:185 · cleDe:191 · eclairs:192 · hs:204 · calendrier:207 · coupeDe:223 · matchDe:229 · quotaS:268 · estEtr:273 · quotaPlein:274 · quotaTag:276 · jokerOuvert:278 · suivrePerso:281 · moisK:301 · actFaites:302 · preMercato:304 · actRest:305 · phaseSaison:306 · prochainMercatoJ:307 · debutMoisSuivant:310 · sauterMois:311 · prochainMatchJ:317 · sauterMatch:318 · lgDuClub:325 · matchClub:326 · joueursAdv:328 · liguesZone:334 · joueursRep:335 · ouvertureGardes:341 · estPerso:351 · persoDe:352 · mesSuivis:353 · retirerPerso:354 · genDemandes:359 · hiverAssure:382 · avanceDue:390 · demandesEte:391 · budgetSaison:396 · resteClub:401 · envDe:406 · envJ:416 · creerDossier:417 · absorberGardes:441 · ouvrirDossier:451 · etatNeuf:457 · focus:470 · genPiste:476 · aPriori:522 · tierOf:523 · remplir:589 · htier:590 · moralFx:594 · fourchette:595 · fourchetteHors:606 · ETV:617 · etH:618 · etA:619 · etT:620 · certi:621 · coul:622 · niveauFourchette:623 · statutTrait:631 · titrePers:709 · agentDe:723 · aParle:726 · pickV:755 · enjeuQ:772 · hashI:773 · interDe:776 · roleI:804 · photoI:805 · avaI:806 · connaissent:808 · signalReseau:812 · connusDe:815 · appeler:817 · garderContact:826 · profilDe:856 · questionsDossier:867 · ouverts:883 · evenementsDu:884 · semaineHtml:894 · finJour:905 · forceClub:909 · tierCtx:911 · probasMatch:913 · preparerMatch:923 · sequencesPiste:1002 · nmL:1019 · sigDe:1023 · pictoDe:1025 · pastille:1035 · picto:1049 · noterTrait:1050 · jt:1058 · wob:1059 · seg:1066 · curve:1067 · circ:1068 · el:1069 · encre:1070 · croix:1085 · fleche:1086 · angle:1087 · terrain:1090 · cage:1113 · annot:1120 · couleurPitch:1121 · couleurTier:1122 · dessiner:1128 · tirSurCage:1279 · famille:1292 · opa:1301 · bande:1302 · ligne:1307 · carteFamilles:1312 · brancherFamilles:1326 · caractere:1335 · repere:1344 · recoAttendue:1346 · conf:1352 · envoyerRapport:1353 · signature:1361 · credDe:1388 · finirSignature:1389 · argumentsNego:1410 · negoDS:1428 · jouerArg:1433 · planB:1447 · sixMois:1474 · newsDue:1486 · nouvelle:1488 · ligneNouvelle:1510 · momentsDe:1515 · jugement:1516 · valPalier:1555 · transmettre:1556 · deuxiemeAvis:1573 · envoyerFin:1583 · avis2Bulle:1592 · msgDS:1599 · rapportAuto:1614 · icon:1641 · dateDe:1644 · jourLong:1645 · zoneTxt:1647 · eur:1649 · titre:1650 · barsNiv:1652 · jPlus:1653 · dl:1654 · prochainMatchDe:1655 · virg:1664 · ini:1665 · lignesHtml:1666 · cap:1667 · jm:1668 · tagJ:1669 · H1:1670 · SH:1671 · tile:1672 · on:1673 · pctN:1674 · plur:1675 · posteNom:1676 · roleD:1678 · specScout:1689 · sauverScout:1696 · confirmerRecommencerScout:1706 · reprendreScout:1712 · lire:1730 · avec:1731 · nfDe:1732 · nObs:1733 · vuJouer:1734 · vuEnVrai:1735 · statutDe:1736 · peutActiver:1737 · activer:1738 · ecarter:1743 · courses:1750 · courseUrg:1765 · courseTag:1766 · confirmer:1767 · barre:1775 · foot:1792 · ecran:1799 · aller:1807 · retour:1808 · refaire:1809 · suite:1813 · sauter:1841 · debug:1853 · besoin:1868 · reperes:1870 · memePosteOuvert:1880 · prixTag:1881 · statsDe:1884 · nivMoi:1885 · lignesStats:1886 · allerRapport:1888 · cloturer:1897 · ligneCand:1906 · cartePiste:1917 · brancherPistes:1929 · joursHtml:1935 · adversaireDu:1944 · slotsXI:1955 · joueursDuJour:1962 · sigNote:1972 · ligneNote:1973 · ligneMk:1975 · marquables:1976 · drapeau:1978 · paysDe:1979 · abrClub:1980 · marqueur:1981 · bouger:1994 · resumeMatch:2002 · accueil:2020 · arrivees:2026 · coupes:2045 · bureau:2050 · aujourdhui:2072 · actions:2122 · contacts:2164 · demandes:2173 · mesSuivis:2188 · demande:2195 · comparer:2212 · vivier:2239 · rendus:2252 · pistes:2259 · fiche:2274 · avantMatch:2334 · match:2343 · visite:2439 · entretien:2483 · rapport:2596 · nego:2670 · decision:2684 · nouvelles:2699 · six:2708 · barrage:2719 · fete:2723 · finSaison:2728 · verite:2748 · bilan:2766 · accelere:2789 · reperer:2804 · ouverture:2816 · revue:2821 · suivis:2842 · archive:2857 · carriere:2872 · memoire:2879 · club:2916 · recrue:2939 · matchsSaison:2954 · tempsForts:2960 · debuts:2965 · effectif:2979 · classements:2993 · reseau:3007 · contactJ:3022 · contactG:3033 · demJoueurs:3048 · appel:3057 · tuyau:3084 · info:3096 · ficheLegere:3100 · ouvrirDemande:3110 · allerStade:3114 · suivisListe:3119 · reseauDonnees:3131 · decisionDe:3149 · proches:3150 · tuyauxScout:3162 · donnerTuyau:3181 · rumeursScout:3204 · indicesHtml:3214 · carnet:3219 · niveauApres:3235 · coteApres:3241 · ieme:3242 · ouEst:3243 · majEffectif:3252 · revueCalc:3258 · statsRecrues:3301 · recrueSaison:3311 · nouvelleSaison:3334 · clubScout:3358 · FM:3359 · mondeAvance:3360 · rangClub:3361 · ficheClassement:3362 · finOuFete:3382 · mondeFinScout:3383 · blocMondeScout:3389 · moisS:3400 · voirRappel:3401 · appliquerMonde:3408 · niveauXI:3426 · forceScout:3427 · forcerClub:3428 · placeAttendue:3435 · objectifSaison:3440 · objTexte:3444 · mesRecrues:3446 · recrueDe:3458 · nivRecrue:3467 · arriveeRecrue:3469 · resSaison:3476 · semRes:3477 · semF:3478 · equipeScout:3484 · butO:3505 · nomCle:3507 · joueDans:3516 · noteEquipe:3533 · noteEquipeSaison:3534 · matchCarte:3536 · tempsForts:3541 · debutsDus:3550 · saisonRecrue:3563 · departsRecrues:3569 · clubNeuf:3592 · departTxt:3593 · resumeAccelere:3595 · remplirD:3613 · commencer:3614 · pc:3635 · classement:3637 · repRole:3643 · reponse:3649 · scene:3814 · repCarriere:3826

## js/ds.js (3126 lignes)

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
- 482 · 14/12 : calendrier par pays (monde.js) : coupes jouées dans le monde (tirages, tableaux, phase de ligue), quo…
- 590 · recrutement : rapports des scouts
- 681 · transferts
- 772 · le temps qui passe
- 865 · les jauges
- 930 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1074 · 1. accueil
- 1084 · 2. prise de fonction
- 1102 · les objectifs de la saison
- 1305 · 3. le bureau : quatre onglets
- 1565 · fiches
- 1703 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2051 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2108 · le temps qui avance
- 2111 · sauvegarde de la partie
- 2421 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2577 · événements : les décisions qui pèsent
- 2890 · les extraits vidéo envoyés par les scouts
- 2935 · le bilan de fin de saison
- 3003 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:93 · virg:94 · zoneTxt:95 · mv:97 · pct:98 · avg:99 · ini:100 · avaJ:101 · nomc:102 · LIGNE:108 · fitRole:129 · roleVoulu:131 · fitJ:132 · fitCls:133 · fitTxt:134 · qualites:136 · phyFort:167 · construireSteps:183 · calDS:196 · fermeDS:198 · jourDS:200 · genJ:204 · extrasJ:219 · signatureJ:228 · ambTxt:242 · tierDS:243 · observer:248 · obsDe:267 · remontees:271 · trSur:276 · blocVu:277 · valeur:286 · salBrut:289 · setNiv:290 · vu:291 · nouvellePartie:293 · clubDS:342 · syncLigues:345 · nEq:346 · jDe:348 · calendrier:353 · genScouts:365 · precVue:377 · genCoach:387 · planDe:406 · genCoachs:415 · LGN:423 · planHtml:425 · enPlace:432 · dispo:435 · onzePour:439 · coachSys:457 · systemePour:458 · composer:467 · horsUE:484 · quotaInfo:485 · jouerCoupesDS:487 · coupesHtml:508 · ficheCoupe:509 · facteurs:515 · nivMatch:529 · equipeDS:530 · equipeAdv:535 · apresMatch:537 · jouerJournee:545 · dernierMatchDS:566 · tirage:571 · classement:572 · rang:573 · pourquoi:575 · rechType:593 · demTxt:594 · rechTete:596 · titulaireA:597 · genCandidat:598 · estimer:613 · horizonDe:632 · sonder:638 · agDe:644 · horizonA:645 · candidatDans:648 · genListe:653 · statsData:670 · rapportDe:671 · prochainMercato:684 · engageOffres:685 · deficitMax:687 · dispoT:688 · alerteDeficit:691 · prixCls:700 · prixBadge:701 · prixMot:702 · salF:704 · coutApres:705 · proba:706 · envieJ:713 · contreOffre:714 · mvt:722 · signer:723 · contratSigne:737 · vendre:744 · genOffres:757 · log:773 · tickMois:774 · verdictRecrue:810 · moisDepuis:821 · semDepuis:823 · niveauConnu:825 · niveauH:833 · integIdx:836 · integTxt:837 · bougerInteg:838 · noterBiais:854 · biaisVus:863 · climVal:875 · climIdx:876 · climCol:877 · photoClimat:878 · climatHtml:879 · budSal:885 · apresSal:887 · apresSalTxt:891 · barre:892 · budgetsHtml:893 · staffSal:909 · salJoueurs:910 · ratio:911 · projet:916 · mulPres:927 · bougerPres:928 · pIdx:931 · ETV:934 · starsH:935 · pal:936 · palR:937 · palC:938 · marge:939 · estTxt:940 · tForme:950 · irrJ:951 · ecartTxt:953 · ecartC:954 · placeTxt:955 · on:967 · teinterHaut:969 · premiersOnglets:971 · cadre:972 · lierDans:1000 · modal:1006 · fermer:1016 · lienJ:1017 · lienC:1018 · lienS:1019 · connus:1021 · trouverJ:1022 · ouvrirJ:1023 · lier:1029 · ligneP:1037 · blocPoste:1048 · jauge:1058 · etoiles:1059 · ligneJ:1060 · tagsJ:1061 · accueil:1075 · president:1085 · posteFaible:1103 · ord:1107 · objTxt:1108 · pronostic:1110 · etatDesLieux:1119 · posteFaible:1141 · prioPres:1150 · exigence:1152 · soldeMercato:1153 · valEffectif:1154 · poolObjectifs:1155 · jeunesPro:1169 · etatObj:1183 · objIcone:1184 · poidsTag:1185 · objectifs:1186 · phCoach:1228 · bilanCoach:1230 · choixCoach:1241 · coutsProjet:1263 · budgetEcran:1266 · libSuite:1309 · hub:1313 · hub0:1333 · brancher:1348 · finsContrat:1368 · avisCoach:1369 · demandeProlo:1375 · ficheContrats:1376 · ctxPoste:1396 · aFaire:1402 · ongletClub:1421 · ficheBureau:1439 · ongletEffectif:1455 · onglets:1469 · nNeufs:1471 · carteDemande:1472 · courteListe:1482 · ongletRapports:1486 · ongletRecrut:1501 · listeCoach:1515 · carteRapport:1529 · mercatoHtml:1535 · plurDS:1547 · ongletSaison:1548 · ficheJ:1566 · ficheScout:1610 · prixRech:1631 · prixMin:1632 · fourchTxt:1633 · fourch:1639 · nouvelleRecherche:1640 · repartir:1673 · rangVisite:1682 · quandRapport:1693 · hashC:1700 · nomAgent:1702 · nomPers:1705 · clubDe:1706 · phContact:1707 · normC:1711 · ajouterContact:1718 · chargerReseau:1719 · scoutC:1738 · contactsDS:1739 · enJeu:1741 · connaitDS:1748 · connusPar:1749 · appele:1750 · signalDS:1751 · connBtn:1753 · rumeur:1754 · tuyau:1757 · appelTuyauDS:1767 · ongletReseau:1784 · ficheContact:1797 · appelDS:1814 · demJoueursDS:1840 · ficheListe:1869 · ficheRapport:1904 · ficheCible:1980 · ficheCoach:1997 · ficheOffre:2017 · blocVraiNiveau:2035 · voirVerdict:2041 · nomMonde:2053 · ligneTransfert:2054 · ficheMonde:2055 · mondeFinSaison:2077 · blocMondeBilan:2085 · voirPourquoi:2099 · FS_SAVE:2116 · packG:2378 · unpackG:2383 · sauver:2394 · lireSauvegarde:2399 · effacerSauvegarde:2400 · reprendre:2401 · confirmerRecommencer:2406 · suite:2413 · gardesDS:2424 · estGardeDS:2425 · garderDS:2426 · joueursRepDS:2432 · repererDS:2441 · ouvertureDS:2453 · avancer:2467 · majJauges:2542 · resumeSemaine:2553 · resumeMois:2564 · decorEv:2581 · ev:2590 · lierH:2593 · ctxEvent:2599 · ecranEvent:2606 · carteEv:2627 · ficheProspect:2628 · P:2646 · evenementsDebut:2647 · evenements:2654 · evVenteCoach:2711 · evDecroche:2724 · evDiscours:2743 · evTournoi:2761 · evMiSaison:2774 · evCrise:2783 · renvoyer:2793 · evPromis:2804 · evBlessure:2813 · evJeune:2825 · evProlong:2836 · evPresse:2845 · evSupporters:2854 · evReval:2862 · evPrep:2871 · evStar:2879 · voirMontage:2893 · bilan:2936 · anneeDS:3004 · anFin:3005 · forceEffectif:3007 · jeuneCentre:3009 · saisonSuivante:3014 · signerAccordsEte:3085 · interSaisonHtml:3095 · moisDS:3109 · voirRappel:3110

## js/carriere.js (345 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:38 · ecrireJ:39 · btq:47 · MO:49 · divsPays:50 · palierRep:52 · palierLg:54 · nivLg:55 · clubsDuPalier:56 · genOffres:64 · mvA:81 · infoOffre:82 · carr:91 · ecrireC:93 · carrPerso:94 · offres:125 · finSaison:168 · boutique:186 · migrerCarriere:214 · unique:232 · labSaison:239 · choix:243 · connexionObligatoire:303 · PLUG:320 · allerVersGoogle:321

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

