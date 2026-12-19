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

## js/recruteur.js (3767 lignes)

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
- 501 · textes des notes
- 613 · affichage en étoiles : les notes sur 100 restent cachées
- 636 · entretiens : lieux, accroches, événements, signes, secrets
- 725 · les interlocuteurs d'un joueur : toujours lui, son entraîneur, son agent (presque toujours), puis trois proch…
- 829 · l'entretien change selon le joueur : sa situation, qui l'accompagne, ce qu'il cache
- 880 · la semaine, toujours affichée en haut
- 905 · simulation d'un match du joueur suivi
- 991 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 1008 · un nom cliquable, partout : ouvre la fiche rapide
- 1046 · rendu
- 1330 · règles du rapport : l'attente vient de l'effectif au poste
- 1398 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1614 · rendu
- 1615 · interface V4 : icônes, dates, en-têtes, cartes
- 1647 · interface V6 Premium
- 1677 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1719 · candidats d'une demande
- 1759 · navigation
- 1852 · morceaux communs
- 2003 · les écrans
- 2809 · Bureau : joueurs suivis, carrière, offres
- 2883 · 15/12 : l'onglet Club : classement, objectif, dernier match (tes recrues en avant), tes recrues, équipe type,…
- 2949 · Réseau : un carnet de contacts
- 3178 · plusieurs saisons : ce que deviennent les joueurs
- 3300 · le monde du scout : la vraie division de ton club
- 3363 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:103 · fixerFenetres:106 · HIV:111 · sem:115 · periode:116 · H:118 · quand:119 · mv:120 · declin:123 · verite:124 · tranche:125 · feeder:133 · valeur:134 · genJoueur:138 · titreP:185 · cleDe:191 · eclairs:192 · hs:204 · calendrier:207 · coupeDe:223 · matchDe:229 · quotaS:268 · estEtr:273 · quotaPlein:274 · quotaTag:276 · jokerOuvert:278 · suivrePerso:281 · moisK:301 · actFaites:302 · actRest:303 · phaseSaison:304 · prochainMercatoJ:305 · debutMoisSuivant:308 · sauterMois:309 · prochainMatchJ:315 · sauterMatch:316 · lgDuClub:323 · matchClub:324 · joueursAdv:326 · liguesZone:332 · joueursRep:333 · ouvertureGardes:339 · estPerso:349 · persoDe:350 · mesSuivis:351 · retirerPerso:352 · genDemandes:357 · hiverAssure:380 · avanceDue:388 · demandesEte:389 · budgetSaison:394 · resteClub:399 · envDe:404 · envJ:414 · creerDossier:415 · absorberGardes:439 · ouvrirDossier:449 · etatNeuf:455 · focus:468 · genPiste:474 · aPriori:520 · tierOf:521 · remplir:587 · htier:588 · moralFx:592 · fourchette:593 · fourchetteHors:604 · ETV:615 · etH:616 · etA:617 · etT:618 · certi:619 · coul:620 · niveauFourchette:621 · statutTrait:629 · titrePers:707 · agentDe:721 · aParle:724 · pickV:753 · enjeuQ:770 · hashI:771 · interDe:774 · roleI:802 · photoI:803 · avaI:804 · connaissent:806 · signalReseau:810 · connusDe:813 · appeler:815 · garderContact:824 · profilDe:854 · questionsDossier:865 · ouverts:881 · evenementsDu:882 · semaineHtml:892 · finJour:903 · forceClub:907 · tierCtx:909 · probasMatch:911 · preparerMatch:921 · sequencesPiste:992 · nmL:1009 · sigDe:1013 · pictoDe:1015 · pastille:1025 · picto:1039 · noterTrait:1040 · jt:1048 · wob:1049 · seg:1056 · curve:1057 · circ:1058 · el:1059 · encre:1060 · croix:1075 · fleche:1076 · angle:1077 · terrain:1080 · cage:1103 · annot:1110 · couleurPitch:1111 · couleurTier:1112 · dessiner:1118 · tirSurCage:1269 · famille:1282 · opa:1291 · bande:1292 · ligne:1297 · carteFamilles:1302 · brancherFamilles:1316 · caractere:1325 · repere:1334 · recoAttendue:1336 · conf:1342 · envoyerRapport:1343 · signature:1351 · credDe:1378 · finirSignature:1379 · argumentsNego:1400 · negoDS:1418 · jouerArg:1423 · planB:1437 · sixMois:1464 · newsDue:1476 · nouvelle:1478 · ligneNouvelle:1500 · momentsDe:1505 · jugement:1506 · valPalier:1545 · transmettre:1546 · deuxiemeAvis:1563 · envoyerFin:1573 · avis2Bulle:1582 · msgDS:1589 · rapportAuto:1604 · icon:1631 · dateDe:1634 · jourLong:1635 · zoneTxt:1637 · eur:1639 · titre:1640 · barsNiv:1642 · jPlus:1643 · dl:1644 · prochainMatchDe:1645 · virg:1654 · ini:1655 · lignesHtml:1656 · cap:1657 · jm:1658 · tagJ:1659 · H1:1660 · SH:1661 · tile:1662 · on:1663 · pctN:1664 · plur:1665 · posteNom:1666 · roleD:1668 · specScout:1679 · sauverScout:1686 · confirmerRecommencerScout:1696 · reprendreScout:1702 · lire:1720 · avec:1721 · nfDe:1722 · nObs:1723 · vuJouer:1724 · vuEnVrai:1725 · statutDe:1726 · peutActiver:1727 · activer:1728 · ecarter:1733 · courses:1740 · courseUrg:1750 · courseTag:1751 · confirmer:1752 · barre:1760 · foot:1777 · ecran:1784 · aller:1792 · retour:1793 · refaire:1794 · suite:1798 · sauter:1826 · debug:1838 · besoin:1853 · reperes:1855 · memePosteOuvert:1865 · prixTag:1866 · statsDe:1869 · nivMoi:1870 · lignesStats:1871 · allerRapport:1873 · cloturer:1882 · ligneCand:1891 · cartePiste:1902 · brancherPistes:1914 · joursHtml:1920 · adversaireDu:1929 · slotsXI:1940 · joueursDuJour:1947 · sigNote:1957 · ligneNote:1958 · ligneMk:1960 · marquables:1961 · drapeau:1963 · paysDe:1964 · abrClub:1965 · marqueur:1966 · bouger:1979 · resumeMatch:1987 · accueil:2005 · arrivees:2011 · coupes:2030 · bureau:2035 · aujourdhui:2057 · actions:2107 · contacts:2149 · demandes:2157 · mesSuivis:2172 · demande:2179 · comparer:2196 · vivier:2219 · rendus:2232 · pistes:2239 · fiche:2254 · avantMatch:2314 · match:2323 · visite:2416 · entretien:2460 · rapport:2573 · nego:2643 · decision:2657 · nouvelles:2672 · six:2681 · barrage:2692 · finSaison:2696 · verite:2716 · bilan:2734 · accelere:2757 · reperer:2772 · ouverture:2784 · revue:2789 · suivis:2810 · archive:2825 · carriere:2840 · memoire:2847 · club:2884 · recrue:2906 · matchsSaison:2921 · tempsForts:2927 · debuts:2932 · effectif:2945 · reseau:2951 · contactJ:2966 · contactG:2977 · demJoueurs:2992 · appel:3001 · tuyau:3028 · info:3040 · ficheLegere:3044 · ouvrirDemande:3054 · allerStade:3058 · suivisListe:3063 · reseauDonnees:3075 · decisionDe:3093 · proches:3094 · tuyauxScout:3106 · donnerTuyau:3125 · rumeursScout:3148 · indicesHtml:3158 · carnet:3163 · niveauApres:3179 · coteApres:3185 · ieme:3186 · ouEst:3187 · majEffectif:3196 · revueCalc:3202 · statsRecrues:3245 · recrueSaison:3255 · nouvelleSaison:3278 · clubScout:3302 · FM:3303 · mondeAvance:3304 · rangClub:3305 · ficheClassement:3306 · mondeFinScout:3325 · blocMondeScout:3331 · moisS:3342 · voirRappel:3343 · appliquerMonde:3350 · niveauXI:3368 · forceScout:3369 · forcerClub:3370 · placeAttendue:3377 · objectifSaison:3382 · objTexte:3386 · mesRecrues:3388 · recrueDe:3400 · nivRecrue:3409 · arriveeRecrue:3411 · resSaison:3418 · semRes:3419 · semF:3420 · equipeScout:3426 · butO:3447 · nomCle:3449 · joueDans:3458 · noteEquipe:3475 · noteEquipeSaison:3476 · matchCarte:3478 · tempsForts:3483 · debutsDus:3492 · saisonRecrue:3505 · departsRecrues:3511 · clubNeuf:3534 · departTxt:3535 · resumeAccelere:3537 · remplirD:3555 · commencer:3556 · pc:3575 · classement:3577 · repRole:3583 · reponse:3589 · scene:3754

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

