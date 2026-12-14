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

## js/recruteur.js (3337 lignes)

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
- 770 · l'entretien change selon le joueur : sa situation, qui l'accompagne, ce qu'il cache
- 821 · la semaine, toujours affichée en haut
- 846 · simulation d'un match du joueur suivi
- 931 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 948 · un nom cliquable, partout : ouvre la fiche rapide
- 986 · rendu
- 1270 · règles du rapport : l'attente vient de l'effectif au poste
- 1330 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1520 · rendu
- 1521 · interface V4 : icônes, dates, en-têtes, cartes
- 1554 · interface V6 Premium
- 1584 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1627 · candidats d'une demande
- 1667 · navigation
- 1751 · morceaux communs
- 1902 · les écrans
- 2659 · Bureau : joueurs suivis, carrière, offres
- 2736 · Réseau : un carnet de contacts
- 2965 · plusieurs saisons : ce que deviennent les joueurs
- 3056 · le monde du scout : la vraie division de ton club

Fonctions (nom:ligne) : rnd:4 · gauss:5 · pick:6 · shuffle:7 · clamp:8 · esc:10 · w:34 · chanceVu:35 · niveau:36 · fenetre:101 · fixerFenetres:104 · HIV:109 · sem:113 · periode:114 · H:116 · quand:117 · mv:118 · declin:121 · verite:122 · tranche:123 · feeder:131 · valeur:132 · genJoueur:136 · titreP:182 · cleDe:188 · eclairs:189 · hs:201 · calendrier:204 · coupeDe:220 · matchDe:226 · quotaS:265 · estEtr:270 · quotaPlein:271 · quotaLigne:272 · jokerOuvert:274 · suivrePerso:277 · moisK:295 · actFaites:296 · actRest:297 · phaseSaison:298 · prochainMercatoJ:299 · debutMoisSuivant:301 · sauterMois:302 · lgDuClub:308 · matchClub:309 · joueursAdv:311 · liguesZone:317 · joueursRep:318 · ouvertureGardes:324 · estPerso:334 · persoDe:335 · mesSuivis:336 · retirerPerso:337 · genDemandes:338 · budgetSaison:356 · envDe:360 · envJ:371 · creerDossier:372 · ouvrirDossier:400 · etatNeuf:406 · focus:419 · genPiste:425 · aPriori:471 · tierOf:472 · remplir:538 · htier:539 · moralFx:543 · fourchette:544 · fourchetteHors:555 · ETV:566 · etH:567 · etA:568 · etT:569 · certi:570 · coul:571 · niveauFourchette:572 · statutTrait:580 · titrePers:657 · agentDe:671 · aParle:674 · pickV:706 · hashI:710 · visageI:711 · interDe:718 · roleI:743 · photoI:744 · avaI:745 · connaissent:747 · signalReseau:751 · connusDe:754 · appeler:756 · garderContact:765 · profilDe:795 · questionsDossier:806 · ouverts:822 · evenementsDu:823 · semaineHtml:833 · finJour:844 · forceClub:848 · tierCtx:850 · probasMatch:852 · preparerMatch:862 · sequencesPiste:932 · nmL:949 · sigDe:953 · pictoDe:955 · pastille:965 · picto:979 · noterTrait:980 · jt:988 · wob:989 · seg:996 · curve:997 · circ:998 · el:999 · encre:1000 · croix:1015 · fleche:1016 · angle:1017 · terrain:1020 · cage:1043 · annot:1050 · couleurPitch:1051 · couleurTier:1052 · dessiner:1058 · tirSurCage:1209 · famille:1222 · opa:1231 · bande:1232 · ligne:1237 · carteFamilles:1242 · brancherFamilles:1256 · caractere:1265 · repere:1274 · recoAttendue:1276 · conf:1280 · envoyerRapport:1281 · signature:1289 · credDe:1310 · finirSignature:1311 · argumentsNego:1332 · negoDS:1350 · jouerArg:1355 · planB:1369 · sixMois:1385 · newsDue:1397 · nouvelle:1399 · ligneNouvelle:1421 · momentsDe:1426 · jugement:1427 · valPalier:1461 · transmettre:1462 · deuxiemeAvis:1477 · envoyerFin:1484 · avis2Bulle:1493 · msgDS:1499 · rapportAuto:1510 · icon:1537 · dateDe:1541 · jourLong:1542 · jourCourt:1543 · zoneTxt:1544 · eur:1546 · titre:1547 · barsNiv:1549 · jPlus:1550 · dl:1551 · prochainMatchDe:1552 · virg:1561 · ini:1562 · lignesHtml:1563 · cap:1564 · jm:1565 · tagJ:1566 · H1:1567 · SH:1568 · tile:1569 · on:1570 · pctN:1571 · plur:1572 · posteNom:1573 · roleD:1575 · specScout:1586 · sauverScout:1593 · confirmerRecommencerScout:1604 · reprendreScout:1610 · lire:1628 · avec:1629 · nfDe:1630 · nObs:1631 · vuJouer:1632 · vuEnVrai:1633 · statutDe:1634 · peutActiver:1635 · activer:1636 · ecarter:1641 · courses:1648 · courseUrg:1658 · courseTag:1659 · confirmer:1660 · barre:1668 · foot:1685 · ecran:1692 · aller:1700 · retour:1701 · refaire:1702 · suite:1706 · sauter:1725 · debug:1737 · besoin:1752 · reperes:1754 · memePosteOuvert:1764 · prixTag:1765 · statsDe:1768 · nivMoi:1769 · lignesStats:1770 · allerRapport:1772 · cloturer:1780 · ligneCand:1789 · cartePiste:1799 · brancherPistes:1811 · joursHtml:1817 · adversaireDu:1826 · equipeType:1836 · joueursDuJour:1846 · sigNote:1856 · ligneNote:1857 · ligneMk:1859 · marquables:1860 · drapeau:1862 · paysDe:1863 · abrClub:1864 · marqueur:1865 · bouger:1878 · resumeMatch:1886 · accueil:1904 · arrivees:1910 · coupes:1929 · bureau:1934 · aujourdhui:1959 · actions:2002 · contacts:2042 · demandes:2050 · mesSuivis:2065 · demande:2072 · comparer:2086 · vivier:2109 · rendus:2122 · pistes:2129 · fiche:2144 · avantMatch:2207 · match:2216 · visite:2309 · entretien:2353 · rapport:2441 · nego:2507 · decision:2521 · nouvelles:2536 · six:2545 · finSaison:2553 · verite:2573 · bilan:2591 · accelere:2614 · reperer:2629 · ouverture:2641 · revue:2646 · suivis:2660 · archive:2675 · carriere:2690 · memoire:2697 · effectif:2732 · reseau:2738 · contactJ:2753 · contactG:2764 · demJoueurs:2779 · appel:2788 · tuyau:2815 · info:2827 · ficheLegere:2831 · ouvrirDemande:2841 · allerStade:2845 · suivisListe:2850 · reseauDonnees:2862 · decisionDe:2880 · proches:2881 · tuyauxScout:2893 · donnerTuyau:2912 · rumeursScout:2935 · indicesHtml:2945 · carnet:2950 · niveauApres:2966 · coteApres:2972 · ieme:2973 · ouEst:2974 · majEffectif:2983 · revueCalc:2989 · recrueSaison:3029 · nouvelleSaison:3039 · clubScout:3058 · FM:3059 · mondeAvance:3060 · rangClub:3061 · ficheClassement:3062 · mondeFinScout:3080 · blocMondeScout:3086 · appliquerMonde:3095 · resumeAccelere:3107 · remplirD:3125 · commencer:3126 · pc:3145 · classement:3147 · repRole:3153 · reponse:3159 · scene:3324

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

