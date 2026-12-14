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

## js/clubs.js (63 lignes)

N'importe quel club du monde : profil d'un club tiré de monde.js, écran de choix du club (window.FS_CLUBS).

Sections :
- 1 · n'importe quel club du monde : son profil tiré des vrais chiffres (monde.js), et l'écran de choix

## js/portraits.js (31 lignes)

Banque de visages : FS_PORTRAITS (liste des fichiers), LOOK (visages par nationalité), FS_PHOTO, FS_IMG.

Sections :
- 1 · visages : une banque de portraits réalistes (générés par IA, personnes fictives), dans portraits/

## js/commun.js (311 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 61 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 92 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…

## js/son.js (90 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision, bouton du haut. Fichiers dans son/.

Sections :
- 62 · le bouton du haut et son petit panneau

## js/recruteur.js (3365 lignes)

Tout le rôle de recruteur (scout), dans UN bloc { } : ses const/let ne sortent pas du fichier. Écrans = méthodes de l'objet VUES (ecran('nom', …)).

Sections :
- 2 · hasard
- 14 · règles (fiche V1)
- 24 · postes
- 41 · le monde : nationalités, championnats, clubs (joueurs inventés, clubs réels)
- 96 · le temps : 46 semaines, de S1 (début juillet) à S46 (mi-mai)
- 120 · âge : la question du rapport et la vérité
- 128 · génération des joueurs
- 184 · la pépite : le masque et le geste qui la trahit
- 197 · les matchs : un vrai calendrier par championnat
- 253 · les demandes du club : beaucoup au mercato, peu mais longues en saison
- 291 · 14/12 : hors mercato, la saison se joue mois par mois
- 452 · textes des notes
- 564 · affichage en étoiles : les notes sur 100 restent cachées
- 587 · entretiens : lieux, accroches, événements, signes, secrets
- 675 · les interlocuteurs d'un joueur : toujours lui, son entraîneur, son agent (presque toujours), puis trois proch…
- 785 · l'entretien change selon le joueur : sa situation, qui l'accompagne, ce qu'il cache
- 836 · la semaine, toujours affichée en haut
- 861 · simulation d'un match du joueur suivi
- 946 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 963 · un nom cliquable, partout : ouvre la fiche rapide
- 1001 · rendu
- 1285 · règles du rapport : l'attente vient de l'effectif au poste
- 1345 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1535 · rendu
- 1536 · interface V4 : icônes, dates, en-têtes, cartes
- 1569 · interface V6 Premium
- 1599 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1642 · candidats d'une demande
- 1682 · navigation
- 1766 · morceaux communs
- 1917 · les écrans
- 2687 · Bureau : joueurs suivis, carrière, offres
- 2764 · Réseau : un carnet de contacts
- 2993 · plusieurs saisons : ce que deviennent les joueurs
- 3084 · le monde du scout : la vraie division de ton club

Fonctions (nom:ligne) : rnd:4 · gauss:5 · pick:6 · shuffle:7 · clamp:8 · esc:10 · w:34 · chanceVu:35 · niveau:36 · fenetre:101 · fixerFenetres:104 · HIV:109 · sem:113 · periode:114 · H:116 · quand:117 · mv:118 · declin:121 · verite:122 · tranche:123 · feeder:131 · valeur:132 · genJoueur:136 · titreP:182 · cleDe:188 · eclairs:189 · hs:201 · calendrier:204 · coupeDe:220 · matchDe:226 · quotaS:265 · estEtr:270 · quotaPlein:271 · quotaLigne:272 · jokerOuvert:274 · suivrePerso:277 · moisK:295 · actFaites:296 · actRest:297 · phaseSaison:298 · prochainMercatoJ:299 · debutMoisSuivant:301 · sauterMois:302 · lgDuClub:308 · matchClub:309 · joueursAdv:311 · liguesZone:317 · joueursRep:318 · ouvertureGardes:324 · estPerso:334 · persoDe:335 · mesSuivis:336 · retirerPerso:337 · genDemandes:338 · budgetSaison:356 · envDe:360 · envJ:371 · creerDossier:372 · ouvrirDossier:400 · etatNeuf:406 · focus:419 · genPiste:425 · aPriori:471 · tierOf:472 · remplir:538 · htier:539 · moralFx:543 · fourchette:544 · fourchetteHors:555 · ETV:566 · etH:567 · etA:568 · etT:569 · certi:570 · coul:571 · niveauFourchette:572 · statutTrait:580 · titrePers:657 · agentDe:671 · aParle:674 · pickV:706 · enjeuQ:723 · hashI:724 · visageI:725 · interDe:732 · roleI:758 · photoI:759 · avaI:760 · connaissent:762 · signalReseau:766 · connusDe:769 · appeler:771 · garderContact:780 · profilDe:810 · questionsDossier:821 · ouverts:837 · evenementsDu:838 · semaineHtml:848 · finJour:859 · forceClub:863 · tierCtx:865 · probasMatch:867 · preparerMatch:877 · sequencesPiste:947 · nmL:964 · sigDe:968 · pictoDe:970 · pastille:980 · picto:994 · noterTrait:995 · jt:1003 · wob:1004 · seg:1011 · curve:1012 · circ:1013 · el:1014 · encre:1015 · croix:1030 · fleche:1031 · angle:1032 · terrain:1035 · cage:1058 · annot:1065 · couleurPitch:1066 · couleurTier:1067 · dessiner:1073 · tirSurCage:1224 · famille:1237 · opa:1246 · bande:1247 · ligne:1252 · carteFamilles:1257 · brancherFamilles:1271 · caractere:1280 · repere:1289 · recoAttendue:1291 · conf:1295 · envoyerRapport:1296 · signature:1304 · credDe:1325 · finirSignature:1326 · argumentsNego:1347 · negoDS:1365 · jouerArg:1370 · planB:1384 · sixMois:1400 · newsDue:1412 · nouvelle:1414 · ligneNouvelle:1436 · momentsDe:1441 · jugement:1442 · valPalier:1476 · transmettre:1477 · deuxiemeAvis:1492 · envoyerFin:1499 · avis2Bulle:1508 · msgDS:1514 · rapportAuto:1525 · icon:1552 · dateDe:1556 · jourLong:1557 · jourCourt:1558 · zoneTxt:1559 · eur:1561 · titre:1562 · barsNiv:1564 · jPlus:1565 · dl:1566 · prochainMatchDe:1567 · virg:1576 · ini:1577 · lignesHtml:1578 · cap:1579 · jm:1580 · tagJ:1581 · H1:1582 · SH:1583 · tile:1584 · on:1585 · pctN:1586 · plur:1587 · posteNom:1588 · roleD:1590 · specScout:1601 · sauverScout:1608 · confirmerRecommencerScout:1619 · reprendreScout:1625 · lire:1643 · avec:1644 · nfDe:1645 · nObs:1646 · vuJouer:1647 · vuEnVrai:1648 · statutDe:1649 · peutActiver:1650 · activer:1651 · ecarter:1656 · courses:1663 · courseUrg:1673 · courseTag:1674 · confirmer:1675 · barre:1683 · foot:1700 · ecran:1707 · aller:1715 · retour:1716 · refaire:1717 · suite:1721 · sauter:1740 · debug:1752 · besoin:1767 · reperes:1769 · memePosteOuvert:1779 · prixTag:1780 · statsDe:1783 · nivMoi:1784 · lignesStats:1785 · allerRapport:1787 · cloturer:1795 · ligneCand:1804 · cartePiste:1814 · brancherPistes:1826 · joursHtml:1832 · adversaireDu:1841 · equipeType:1851 · joueursDuJour:1861 · sigNote:1871 · ligneNote:1872 · ligneMk:1874 · marquables:1875 · drapeau:1877 · paysDe:1878 · abrClub:1879 · marqueur:1880 · bouger:1893 · resumeMatch:1901 · accueil:1919 · arrivees:1925 · coupes:1944 · bureau:1949 · aujourdhui:1974 · actions:2017 · contacts:2057 · demandes:2065 · mesSuivis:2080 · demande:2087 · comparer:2101 · vivier:2124 · rendus:2137 · pistes:2144 · fiche:2159 · avantMatch:2222 · match:2231 · visite:2324 · entretien:2368 · rapport:2469 · nego:2535 · decision:2549 · nouvelles:2564 · six:2573 · finSaison:2581 · verite:2601 · bilan:2619 · accelere:2642 · reperer:2657 · ouverture:2669 · revue:2674 · suivis:2688 · archive:2703 · carriere:2718 · memoire:2725 · effectif:2760 · reseau:2766 · contactJ:2781 · contactG:2792 · demJoueurs:2807 · appel:2816 · tuyau:2843 · info:2855 · ficheLegere:2859 · ouvrirDemande:2869 · allerStade:2873 · suivisListe:2878 · reseauDonnees:2890 · decisionDe:2908 · proches:2909 · tuyauxScout:2921 · donnerTuyau:2940 · rumeursScout:2963 · indicesHtml:2973 · carnet:2978 · niveauApres:2994 · coteApres:3000 · ieme:3001 · ouEst:3002 · majEffectif:3011 · revueCalc:3017 · recrueSaison:3057 · nouvelleSaison:3067 · clubScout:3086 · FM:3087 · mondeAvance:3088 · rangClub:3089 · ficheClassement:3090 · mondeFinScout:3108 · blocMondeScout:3114 · appliquerMonde:3123 · resumeAccelere:3135 · remplirD:3153 · commencer:3154 · pc:3173 · classement:3175 · repRole:3181 · reponse:3187 · scene:3352

## js/ds.js (3026 lignes)

Tout le rôle de directeur sportif, dans UN bloc { } : ses const/let ne sortent pas du fichier.

Sections :
- 2 · hasard
- 14 · règles (fiche V1)
- 24 · postes
- 41 · le monde : nationalités, championnats, clubs (joueurs inventés, clubs réels)
- 108 · le jeu : l'entraîneur apporte un système, des principes et un profil voulu à chaque poste
- 142 · les clubs vus du bureau du DS
- 150 · le président : un profil caché
- 157 · les scouts : des notes cachées, comme un joueur
- 175 · le calendrier : 8 semaines d'été, 4 mois, 4 semaines d'hiver, 3 mois, bilan
- 200 · joueurs
- 338 · le monde (monde.js) : les autres championnats jouent en même temps que nous
- 347 · calendrier aller-retour
- 358 · scouts
- 379 · entraîneurs
- 416 · l'équipe : composition, force, pourquoi
- 438 · 14/12 : calendrier par pays (monde.js) : coupes jouées dans le monde (tirages, tableaux, phase de ligue), quo…
- 529 · recrutement : rapports des scouts
- 618 · transferts
- 709 · le temps qui passe
- 802 · les jauges
- 867 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1007 · 1. accueil
- 1017 · 2. prise de fonction
- 1035 · les objectifs de la saison
- 1226 · 3. le bureau : quatre onglets
- 1484 · fiches
- 1622 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 1969 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2025 · le temps qui avance
- 2028 · sauvegarde de la partie
- 2336 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2493 · événements : les décisions qui pèsent
- 2806 · les extraits vidéo envoyés par les scouts
- 2851 · le bilan de fin de saison
- 2913 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:4 · gauss:5 · pick:6 · shuffle:7 · clamp:8 · esc:10 · w:34 · chanceVu:35 · niveau:36 · eur:91 · virg:92 · zoneTxt:93 · mv:95 · pct:96 · avg:97 · ini:98 · avaJ:99 · nomc:100 · LIGNE:106 · fitRole:127 · roleVoulu:129 · fitJ:130 · fitCls:131 · fitTxt:132 · qualites:134 · phyFort:165 · construireSteps:181 · calDS:194 · fermeDS:196 · jourDS:198 · genJ:202 · extrasJ:216 · signatureJ:225 · ambTxt:239 · tierDS:240 · observer:245 · obsDe:264 · remontees:268 · trSur:273 · blocVu:274 · valeur:283 · salBrut:286 · setNiv:287 · vu:288 · nouvellePartie:290 · clubDS:337 · syncLigues:340 · nEq:341 · jDe:343 · calendrier:348 · genScouts:360 · precVue:372 · genCoach:382 · genCoachs:397 · LGN:405 · planHtml:407 · enPlace:414 · dispo:417 · composer:418 · horsUE:440 · quotaInfo:441 · jouerCoupesDS:443 · coupesHtml:462 · ficheCoupe:463 · facteurs:469 · lamBut:481 · poisson:482 · jouerJournee:483 · tirage:504 · statsMatch:505 · classement:511 · rang:512 · pourquoi:514 · rechType:532 · demTxt:533 · rechTete:535 · titulaireA:536 · genCandidat:537 · estimer:550 · horizonDe:569 · sonder:575 · agDe:581 · horizonA:582 · candidatDans:585 · genListe:590 · statsData:607 · rapportDe:608 · prochainMercato:621 · engageOffres:622 · deficitMax:624 · dispoT:625 · alerteDeficit:628 · prixCls:637 · prixBadge:638 · prixMot:639 · salF:641 · coutApres:642 · proba:643 · envieJ:650 · contreOffre:651 · mvt:659 · signer:660 · contratSigne:674 · vendre:681 · genOffres:694 · log:710 · tickMois:711 · verdictRecrue:747 · moisDepuis:758 · semDepuis:760 · niveauConnu:762 · niveauH:770 · integIdx:773 · integTxt:774 · bougerInteg:775 · noterBiais:791 · biaisVus:800 · climVal:812 · climIdx:813 · climCol:814 · photoClimat:815 · climatHtml:816 · budSal:822 · apresSal:824 · apresSalTxt:828 · barre:829 · budgetsHtml:830 · staffSal:846 · salJoueurs:847 · ratio:848 · projet:853 · mulPres:864 · bougerPres:865 · pIdx:868 · ETV:871 · starsH:872 · pal:873 · palR:874 · palC:875 · marge:876 · estTxt:877 · ecartTxt:886 · ecartC:887 · placeTxt:888 · on:900 · teinterHaut:902 · premiersOnglets:904 · cadre:905 · lierDans:933 · modal:939 · fermer:949 · lienJ:950 · lienC:951 · lienS:952 · connus:954 · trouverJ:955 · ouvrirJ:956 · lier:962 · ligneP:970 · blocPoste:981 · jauge:991 · etoiles:992 · ligneJ:993 · tagsJ:994 · accueil:1008 · president:1018 · posteFaible:1036 · ord:1040 · objTxt:1041 · pronostic:1043 · etatDesLieux:1052 · posteFaible:1074 · prioPres:1083 · poolObjectifs:1084 · jeunesPro:1095 · etatObj:1104 · objIcone:1105 · poidsTag:1106 · objectifs:1107 · phCoach:1149 · bilanCoach:1151 · choixCoach:1162 · coutsProjet:1184 · budgetEcran:1187 · libSuite:1230 · hub:1234 · hub0:1254 · brancher:1269 · finsContrat:1289 · avisCoach:1290 · demandeProlo:1296 · ficheContrats:1297 · ctxPoste:1317 · aFaire:1323 · ongletClub:1341 · ficheBureau:1359 · ongletEffectif:1375 · onglets:1389 · nNeufs:1391 · carteDemande:1392 · courteListe:1402 · ongletRapports:1406 · ongletRecrut:1421 · listeCoach:1435 · carteRapport:1449 · mercatoHtml:1455 · plurDS:1467 · ongletSaison:1468 · ficheJ:1485 · ficheScout:1529 · prixRech:1550 · prixMin:1551 · fourchTxt:1552 · fourch:1558 · nouvelleRecherche:1559 · repartir:1592 · rangVisite:1601 · quandRapport:1612 · hashC:1619 · nomAgent:1621 · nomPers:1624 · clubDe:1625 · phContact:1626 · normC:1630 · ajouterContact:1637 · chargerReseau:1638 · scoutC:1657 · contactsDS:1658 · enJeu:1660 · connaitDS:1667 · connusPar:1668 · appele:1669 · signalDS:1670 · connBtn:1672 · rumeur:1673 · tuyau:1676 · appelTuyauDS:1686 · ongletReseau:1703 · ficheContact:1716 · appelDS:1733 · demJoueursDS:1759 · ficheListe:1788 · ficheRapport:1823 · ficheCible:1898 · ficheCoach:1915 · ficheOffre:1935 · blocVraiNiveau:1953 · voirVerdict:1959 · nomMonde:1971 · ligneTransfert:1972 · ficheMonde:1973 · mondeFinSaison:1994 · blocMondeBilan:2002 · voirPourquoi:2016 · FS_SAVE:2033 · packG:2295 · unpackG:2300 · sauver:2308 · lireSauvegarde:2314 · effacerSauvegarde:2315 · reprendre:2316 · confirmerRecommencer:2321 · suite:2328 · gardesDS:2339 · estGardeDS:2340 · garderDS:2341 · joueursRepDS:2347 · repererDS:2356 · ouvertureDS:2368 · avancer:2382 · majJauges:2457 · resumeSemaine:2468 · resumeMois:2479 · decorEv:2497 · ev:2506 · lierH:2509 · ctxEvent:2515 · ecranEvent:2522 · carteEv:2543 · ficheProspect:2544 · P:2562 · evenementsDebut:2563 · evenements:2570 · evVenteCoach:2627 · evDecroche:2640 · evDiscours:2659 · evTournoi:2677 · evMiSaison:2690 · evCrise:2699 · renvoyer:2709 · evPromis:2720 · evBlessure:2729 · evJeune:2741 · evProlong:2752 · evPresse:2761 · evSupporters:2770 · evReval:2778 · evPrep:2787 · evStar:2795 · voirMontage:2809 · bilan:2852 · anneeDS:2914 · anFin:2915 · forceEffectif:2917 · jeuneCentre:2919 · saisonSuivante:2924 · signerAccordsEte:2995 · interSaisonHtml:3005

## js/carriere.js (320 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:38 · ecrireJ:39 · btq:47 · MO:49 · divsPays:50 · palierRep:52 · clubsDuPalier:53 · genOffres:59 · mvA:73 · infoOffre:74 · carr:83 · ecrireC:85 · carrPerso:86 · offres:117 · finSaison:156 · boutique:165 · migrerCarriere:193 · unique:211 · choix:217 · connexionObligatoire:278 · PLUG:295 · allerVersGoogle:296

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

