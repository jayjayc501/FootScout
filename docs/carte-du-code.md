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

## js/ds.js (3023 lignes)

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
- 708 · le temps qui passe
- 801 · les jauges
- 866 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1006 · 1. accueil
- 1016 · 2. prise de fonction
- 1034 · les objectifs de la saison
- 1225 · 3. le bureau : quatre onglets
- 1483 · fiches
- 1621 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 1966 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2022 · le temps qui avance
- 2025 · sauvegarde de la partie
- 2333 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2490 · événements : les décisions qui pèsent
- 2803 · les extraits vidéo envoyés par les scouts
- 2848 · le bilan de fin de saison
- 2910 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:4 · gauss:5 · pick:6 · shuffle:7 · clamp:8 · esc:10 · w:34 · chanceVu:35 · niveau:36 · eur:91 · virg:92 · zoneTxt:93 · mv:95 · pct:96 · avg:97 · ini:98 · avaJ:99 · nomc:100 · LIGNE:106 · fitRole:127 · roleVoulu:129 · fitJ:130 · fitCls:131 · fitTxt:132 · qualites:134 · phyFort:165 · construireSteps:181 · calDS:194 · fermeDS:196 · jourDS:198 · genJ:202 · extrasJ:216 · signatureJ:225 · ambTxt:239 · tierDS:240 · observer:245 · obsDe:264 · remontees:268 · trSur:273 · blocVu:274 · valeur:283 · salBrut:286 · setNiv:287 · vu:288 · nouvellePartie:290 · clubDS:337 · syncLigues:340 · nEq:341 · jDe:343 · calendrier:348 · genScouts:360 · precVue:372 · genCoach:382 · genCoachs:397 · LGN:405 · planHtml:407 · enPlace:414 · dispo:417 · composer:418 · horsUE:440 · quotaInfo:441 · jouerCoupesDS:443 · coupesHtml:462 · ficheCoupe:463 · facteurs:469 · lamBut:481 · poisson:482 · jouerJournee:483 · tirage:504 · statsMatch:505 · classement:511 · rang:512 · pourquoi:514 · rechType:532 · demTxt:533 · rechTete:535 · titulaireA:536 · genCandidat:537 · estimer:550 · horizonDe:569 · sonder:575 · agDe:581 · horizonA:582 · candidatDans:585 · genListe:590 · statsData:607 · rapportDe:608 · prochainMercato:621 · engageOffres:622 · deficitMax:624 · dispoT:625 · alerteDeficit:628 · prixCls:637 · prixBadge:638 · prixMot:639 · salF:641 · coutApres:642 · proba:643 · envieJ:650 · contreOffre:651 · mvt:659 · signer:660 · contratSigne:674 · vendre:680 · genOffres:693 · log:709 · tickMois:710 · verdictRecrue:746 · moisDepuis:757 · semDepuis:759 · niveauConnu:761 · niveauH:769 · integIdx:772 · integTxt:773 · bougerInteg:774 · noterBiais:790 · biaisVus:799 · climVal:811 · climIdx:812 · climCol:813 · photoClimat:814 · climatHtml:815 · budSal:821 · apresSal:823 · apresSalTxt:827 · barre:828 · budgetsHtml:829 · staffSal:845 · salJoueurs:846 · ratio:847 · projet:852 · mulPres:863 · bougerPres:864 · pIdx:867 · ETV:870 · starsH:871 · pal:872 · palR:873 · palC:874 · marge:875 · estTxt:876 · ecartTxt:885 · ecartC:886 · placeTxt:887 · on:899 · teinterHaut:901 · premiersOnglets:903 · cadre:904 · lierDans:932 · modal:938 · fermer:948 · lienJ:949 · lienC:950 · lienS:951 · connus:953 · trouverJ:954 · ouvrirJ:955 · lier:961 · ligneP:969 · blocPoste:980 · jauge:990 · etoiles:991 · ligneJ:992 · tagsJ:993 · accueil:1007 · president:1017 · posteFaible:1035 · ord:1039 · objTxt:1040 · pronostic:1042 · etatDesLieux:1051 · posteFaible:1073 · prioPres:1082 · poolObjectifs:1083 · jeunesPro:1094 · etatObj:1103 · objIcone:1104 · poidsTag:1105 · objectifs:1106 · phCoach:1148 · bilanCoach:1150 · choixCoach:1161 · coutsProjet:1183 · budgetEcran:1186 · libSuite:1229 · hub:1233 · hub0:1253 · brancher:1268 · finsContrat:1288 · avisCoach:1289 · demandeProlo:1295 · ficheContrats:1296 · ctxPoste:1316 · aFaire:1322 · ongletClub:1340 · ficheBureau:1358 · ongletEffectif:1374 · onglets:1388 · nNeufs:1390 · carteDemande:1391 · courteListe:1401 · ongletRapports:1405 · ongletRecrut:1420 · listeCoach:1434 · carteRapport:1448 · mercatoHtml:1454 · plurDS:1466 · ongletSaison:1467 · ficheJ:1484 · ficheScout:1528 · prixRech:1549 · prixMin:1550 · fourchTxt:1551 · fourch:1557 · nouvelleRecherche:1558 · repartir:1591 · rangVisite:1600 · quandRapport:1611 · hashC:1618 · nomAgent:1620 · nomPers:1623 · clubDe:1624 · phContact:1625 · normC:1629 · ajouterContact:1636 · chargerReseau:1637 · scoutC:1656 · contactsDS:1657 · enJeu:1659 · connaitDS:1666 · connusPar:1667 · appele:1668 · signalDS:1669 · connBtn:1671 · rumeur:1672 · tuyau:1675 · appelTuyauDS:1685 · ongletReseau:1701 · ficheContact:1714 · appelDS:1731 · demJoueursDS:1756 · ficheListe:1785 · ficheRapport:1820 · ficheCible:1895 · ficheCoach:1912 · ficheOffre:1932 · blocVraiNiveau:1950 · voirVerdict:1956 · nomMonde:1968 · ligneTransfert:1969 · ficheMonde:1970 · mondeFinSaison:1991 · blocMondeBilan:1999 · voirPourquoi:2013 · FS_SAVE:2030 · packG:2292 · unpackG:2297 · sauver:2305 · lireSauvegarde:2311 · effacerSauvegarde:2312 · reprendre:2313 · confirmerRecommencer:2318 · suite:2325 · gardesDS:2336 · estGardeDS:2337 · garderDS:2338 · joueursRepDS:2344 · repererDS:2353 · ouvertureDS:2365 · avancer:2379 · majJauges:2454 · resumeSemaine:2465 · resumeMois:2476 · decorEv:2494 · ev:2503 · lierH:2506 · ctxEvent:2512 · ecranEvent:2519 · carteEv:2540 · ficheProspect:2541 · P:2559 · evenementsDebut:2560 · evenements:2567 · evVenteCoach:2624 · evDecroche:2637 · evDiscours:2656 · evTournoi:2674 · evMiSaison:2687 · evCrise:2696 · renvoyer:2706 · evPromis:2717 · evBlessure:2726 · evJeune:2738 · evProlong:2749 · evPresse:2758 · evSupporters:2767 · evReval:2775 · evPrep:2784 · evStar:2792 · voirMontage:2806 · bilan:2849 · anneeDS:2911 · anFin:2912 · forceEffectif:2914 · jeuneCentre:2916 · saisonSuivante:2921 · signerAccordsEte:2992 · interSaisonHtml:3002

## js/carriere.js (318 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:37 · ecrireJ:38 · btq:46 · MO:48 · divsPays:49 · palierRep:51 · clubsDuPalier:52 · genOffres:58 · mvA:72 · infoOffre:73 · carr:82 · ecrireC:84 · carrPerso:85 · offres:116 · finSaison:155 · boutique:163 · migrerCarriere:191 · unique:209 · choix:215 · connexionObligatoire:276 · PLUG:293 · allerVersGoogle:294

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

