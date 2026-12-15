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

## js/commun.js (343 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 61 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 92 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 309 · 15/12 : la vie du club, commune au recruteur et au DS

## js/son.js (90 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision, bouton du haut. Fichiers dans son/.

Sections :
- 62 · le bouton du haut et son petit panneau

## js/recruteur.js (3540 lignes)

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
- 947 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 964 · un nom cliquable, partout : ouvre la fiche rapide
- 1002 · rendu
- 1286 · règles du rapport : l'attente vient de l'effectif au poste
- 1346 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1536 · rendu
- 1537 · interface V4 : icônes, dates, en-têtes, cartes
- 1570 · interface V6 Premium
- 1600 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1643 · candidats d'une demande
- 1683 · navigation
- 1770 · morceaux communs
- 1919 · les écrans
- 2686 · Bureau : joueurs suivis, carrière, offres
- 2759 · 15/12 : l'onglet Club : classement, objectif, dernier match (tes recrues en avant), tes recrues, équipe type,…
- 2809 · Réseau : un carnet de contacts
- 3038 · plusieurs saisons : ce que deviennent les joueurs
- 3133 · le monde du scout : la vraie division de ton club
- 3184 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:4 · gauss:5 · pick:6 · shuffle:7 · clamp:8 · esc:10 · w:34 · chanceVu:35 · niveau:36 · fenetre:101 · fixerFenetres:104 · HIV:109 · sem:113 · periode:114 · H:116 · quand:117 · mv:118 · declin:121 · verite:122 · tranche:123 · feeder:131 · valeur:132 · genJoueur:136 · titreP:182 · cleDe:188 · eclairs:189 · hs:201 · calendrier:204 · coupeDe:220 · matchDe:226 · quotaS:265 · estEtr:270 · quotaPlein:271 · quotaLigne:272 · jokerOuvert:274 · suivrePerso:277 · moisK:295 · actFaites:296 · actRest:297 · phaseSaison:298 · prochainMercatoJ:299 · debutMoisSuivant:301 · sauterMois:302 · lgDuClub:308 · matchClub:309 · joueursAdv:311 · liguesZone:317 · joueursRep:318 · ouvertureGardes:324 · estPerso:334 · persoDe:335 · mesSuivis:336 · retirerPerso:337 · genDemandes:338 · budgetSaison:356 · envDe:360 · envJ:371 · creerDossier:372 · ouvrirDossier:400 · etatNeuf:406 · focus:419 · genPiste:425 · aPriori:471 · tierOf:472 · remplir:538 · htier:539 · moralFx:543 · fourchette:544 · fourchetteHors:555 · ETV:566 · etH:567 · etA:568 · etT:569 · certi:570 · coul:571 · niveauFourchette:572 · statutTrait:580 · titrePers:657 · agentDe:671 · aParle:674 · pickV:706 · enjeuQ:723 · hashI:724 · visageI:725 · interDe:732 · roleI:758 · photoI:759 · avaI:760 · connaissent:762 · signalReseau:766 · connusDe:769 · appeler:771 · garderContact:780 · profilDe:810 · questionsDossier:821 · ouverts:837 · evenementsDu:838 · semaineHtml:848 · finJour:859 · forceClub:863 · tierCtx:865 · probasMatch:867 · preparerMatch:877 · sequencesPiste:948 · nmL:965 · sigDe:969 · pictoDe:971 · pastille:981 · picto:995 · noterTrait:996 · jt:1004 · wob:1005 · seg:1012 · curve:1013 · circ:1014 · el:1015 · encre:1016 · croix:1031 · fleche:1032 · angle:1033 · terrain:1036 · cage:1059 · annot:1066 · couleurPitch:1067 · couleurTier:1068 · dessiner:1074 · tirSurCage:1225 · famille:1238 · opa:1247 · bande:1248 · ligne:1253 · carteFamilles:1258 · brancherFamilles:1272 · caractere:1281 · repere:1290 · recoAttendue:1292 · conf:1296 · envoyerRapport:1297 · signature:1305 · credDe:1326 · finirSignature:1327 · argumentsNego:1348 · negoDS:1366 · jouerArg:1371 · planB:1385 · sixMois:1401 · newsDue:1413 · nouvelle:1415 · ligneNouvelle:1437 · momentsDe:1442 · jugement:1443 · valPalier:1477 · transmettre:1478 · deuxiemeAvis:1493 · envoyerFin:1500 · avis2Bulle:1509 · msgDS:1515 · rapportAuto:1526 · icon:1553 · dateDe:1557 · jourLong:1558 · jourCourt:1559 · zoneTxt:1560 · eur:1562 · titre:1563 · barsNiv:1565 · jPlus:1566 · dl:1567 · prochainMatchDe:1568 · virg:1577 · ini:1578 · lignesHtml:1579 · cap:1580 · jm:1581 · tagJ:1582 · H1:1583 · SH:1584 · tile:1585 · on:1586 · pctN:1587 · plur:1588 · posteNom:1589 · roleD:1591 · specScout:1602 · sauverScout:1609 · confirmerRecommencerScout:1620 · reprendreScout:1626 · lire:1644 · avec:1645 · nfDe:1646 · nObs:1647 · vuJouer:1648 · vuEnVrai:1649 · statutDe:1650 · peutActiver:1651 · activer:1652 · ecarter:1657 · courses:1664 · courseUrg:1674 · courseTag:1675 · confirmer:1676 · barre:1684 · foot:1701 · ecran:1708 · aller:1716 · retour:1717 · refaire:1718 · suite:1722 · sauter:1744 · debug:1756 · besoin:1771 · reperes:1773 · memePosteOuvert:1783 · prixTag:1784 · statsDe:1787 · nivMoi:1788 · lignesStats:1789 · allerRapport:1791 · cloturer:1799 · ligneCand:1808 · cartePiste:1818 · brancherPistes:1830 · joursHtml:1836 · adversaireDu:1845 · slotsXI:1856 · joueursDuJour:1863 · sigNote:1873 · ligneNote:1874 · ligneMk:1876 · marquables:1877 · drapeau:1879 · paysDe:1880 · abrClub:1881 · marqueur:1882 · bouger:1895 · resumeMatch:1903 · accueil:1921 · arrivees:1927 · coupes:1946 · bureau:1951 · aujourdhui:1973 · actions:2016 · contacts:2056 · demandes:2064 · mesSuivis:2079 · demande:2086 · comparer:2100 · vivier:2123 · rendus:2136 · pistes:2143 · fiche:2158 · avantMatch:2221 · match:2230 · visite:2323 · entretien:2367 · rapport:2468 · nego:2534 · decision:2548 · nouvelles:2563 · six:2572 · finSaison:2580 · verite:2600 · bilan:2618 · accelere:2641 · reperer:2656 · ouverture:2668 · revue:2673 · suivis:2687 · archive:2702 · carriere:2717 · memoire:2724 · club:2760 · matchsSaison:2781 · tempsForts:2787 · debuts:2792 · effectif:2805 · reseau:2811 · contactJ:2826 · contactG:2837 · demJoueurs:2852 · appel:2861 · tuyau:2888 · info:2900 · ficheLegere:2904 · ouvrirDemande:2914 · allerStade:2918 · suivisListe:2923 · reseauDonnees:2935 · decisionDe:2953 · proches:2954 · tuyauxScout:2966 · donnerTuyau:2985 · rumeursScout:3008 · indicesHtml:3018 · carnet:3023 · niveauApres:3039 · coteApres:3045 · ieme:3046 · ouEst:3047 · majEffectif:3056 · revueCalc:3062 · recrueSaison:3103 · nouvelleSaison:3113 · clubScout:3135 · FM:3136 · mondeAvance:3137 · rangClub:3138 · ficheClassement:3139 · mondeFinScout:3157 · blocMondeScout:3163 · appliquerMonde:3173 · niveauXI:3189 · forceScout:3190 · forcerClub:3191 · placeAttendue:3197 · objectifSaison:3202 · objTexte:3206 · mesRecrues:3208 · nivRecrue:3218 · arriveeRecrue:3220 · resSaison:3227 · semRes:3228 · semF:3229 · joueDans:3233 · noteEquipe:3248 · noteEquipeSaison:3249 · matchCarte:3251 · tempsForts:3256 · debutsDus:3265 · saisonRecrue:3278 · departsRecrues:3284 · clubNeuf:3307 · departTxt:3308 · resumeAccelere:3310 · remplirD:3328 · commencer:3329 · pc:3348 · classement:3350 · repRole:3356 · reponse:3362 · scene:3527

## js/ds.js (3041 lignes)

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
- 541 · recrutement : rapports des scouts
- 630 · transferts
- 721 · le temps qui passe
- 814 · les jauges
- 879 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1023 · 1. accueil
- 1033 · 2. prise de fonction
- 1051 · les objectifs de la saison
- 1242 · 3. le bureau : quatre onglets
- 1500 · fiches
- 1638 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 1985 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2041 · le temps qui avance
- 2044 · sauvegarde de la partie
- 2352 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2508 · événements : les décisions qui pèsent
- 2821 · les extraits vidéo envoyés par les scouts
- 2866 · le bilan de fin de saison
- 2928 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:4 · gauss:5 · pick:6 · shuffle:7 · clamp:8 · esc:10 · w:34 · chanceVu:35 · niveau:36 · eur:91 · virg:92 · zoneTxt:93 · mv:95 · pct:96 · avg:97 · ini:98 · avaJ:99 · nomc:100 · LIGNE:106 · fitRole:127 · roleVoulu:129 · fitJ:130 · fitCls:131 · fitTxt:132 · qualites:134 · phyFort:165 · construireSteps:181 · calDS:194 · fermeDS:196 · jourDS:198 · genJ:202 · extrasJ:216 · signatureJ:225 · ambTxt:239 · tierDS:240 · observer:245 · obsDe:264 · remontees:268 · trSur:273 · blocVu:274 · valeur:283 · salBrut:286 · setNiv:287 · vu:288 · nouvellePartie:290 · clubDS:337 · syncLigues:340 · nEq:341 · jDe:343 · calendrier:348 · genScouts:360 · precVue:372 · genCoach:382 · genCoachs:397 · LGN:405 · planHtml:407 · enPlace:414 · dispo:417 · composer:418 · horsUE:440 · quotaInfo:441 · jouerCoupesDS:443 · coupesHtml:462 · ficheCoupe:463 · facteurs:469 · lamBut:481 · poisson:482 · jouerJournee:483 · notesDuMatch:504 · dernierMatchDS:510 · tirage:516 · statsMatch:517 · classement:523 · rang:524 · pourquoi:526 · rechType:544 · demTxt:545 · rechTete:547 · titulaireA:548 · genCandidat:549 · estimer:562 · horizonDe:581 · sonder:587 · agDe:593 · horizonA:594 · candidatDans:597 · genListe:602 · statsData:619 · rapportDe:620 · prochainMercato:633 · engageOffres:634 · deficitMax:636 · dispoT:637 · alerteDeficit:640 · prixCls:649 · prixBadge:650 · prixMot:651 · salF:653 · coutApres:654 · proba:655 · envieJ:662 · contreOffre:663 · mvt:671 · signer:672 · contratSigne:686 · vendre:693 · genOffres:706 · log:722 · tickMois:723 · verdictRecrue:759 · moisDepuis:770 · semDepuis:772 · niveauConnu:774 · niveauH:782 · integIdx:785 · integTxt:786 · bougerInteg:787 · noterBiais:803 · biaisVus:812 · climVal:824 · climIdx:825 · climCol:826 · photoClimat:827 · climatHtml:828 · budSal:834 · apresSal:836 · apresSalTxt:840 · barre:841 · budgetsHtml:842 · staffSal:858 · salJoueurs:859 · ratio:860 · projet:865 · mulPres:876 · bougerPres:877 · pIdx:880 · ETV:883 · starsH:884 · pal:885 · palR:886 · palC:887 · marge:888 · estTxt:889 · tForme:899 · irrJ:900 · ecartTxt:902 · ecartC:903 · placeTxt:904 · on:916 · teinterHaut:918 · premiersOnglets:920 · cadre:921 · lierDans:949 · modal:955 · fermer:965 · lienJ:966 · lienC:967 · lienS:968 · connus:970 · trouverJ:971 · ouvrirJ:972 · lier:978 · ligneP:986 · blocPoste:997 · jauge:1007 · etoiles:1008 · ligneJ:1009 · tagsJ:1010 · accueil:1024 · president:1034 · posteFaible:1052 · ord:1056 · objTxt:1057 · pronostic:1059 · etatDesLieux:1068 · posteFaible:1090 · prioPres:1099 · poolObjectifs:1100 · jeunesPro:1111 · etatObj:1120 · objIcone:1121 · poidsTag:1122 · objectifs:1123 · phCoach:1165 · bilanCoach:1167 · choixCoach:1178 · coutsProjet:1200 · budgetEcran:1203 · libSuite:1246 · hub:1250 · hub0:1270 · brancher:1285 · finsContrat:1305 · avisCoach:1306 · demandeProlo:1312 · ficheContrats:1313 · ctxPoste:1333 · aFaire:1339 · ongletClub:1357 · ficheBureau:1375 · ongletEffectif:1391 · onglets:1405 · nNeufs:1407 · carteDemande:1408 · courteListe:1418 · ongletRapports:1422 · ongletRecrut:1437 · listeCoach:1451 · carteRapport:1465 · mercatoHtml:1471 · plurDS:1483 · ongletSaison:1484 · ficheJ:1501 · ficheScout:1545 · prixRech:1566 · prixMin:1567 · fourchTxt:1568 · fourch:1574 · nouvelleRecherche:1575 · repartir:1608 · rangVisite:1617 · quandRapport:1628 · hashC:1635 · nomAgent:1637 · nomPers:1640 · clubDe:1641 · phContact:1642 · normC:1646 · ajouterContact:1653 · chargerReseau:1654 · scoutC:1673 · contactsDS:1674 · enJeu:1676 · connaitDS:1683 · connusPar:1684 · appele:1685 · signalDS:1686 · connBtn:1688 · rumeur:1689 · tuyau:1692 · appelTuyauDS:1702 · ongletReseau:1719 · ficheContact:1732 · appelDS:1749 · demJoueursDS:1775 · ficheListe:1804 · ficheRapport:1839 · ficheCible:1914 · ficheCoach:1931 · ficheOffre:1951 · blocVraiNiveau:1969 · voirVerdict:1975 · nomMonde:1987 · ligneTransfert:1988 · ficheMonde:1989 · mondeFinSaison:2010 · blocMondeBilan:2018 · voirPourquoi:2032 · FS_SAVE:2049 · packG:2311 · unpackG:2316 · sauver:2324 · lireSauvegarde:2330 · effacerSauvegarde:2331 · reprendre:2332 · confirmerRecommencer:2337 · suite:2344 · gardesDS:2355 · estGardeDS:2356 · garderDS:2357 · joueursRepDS:2363 · repererDS:2372 · ouvertureDS:2384 · avancer:2398 · majJauges:2473 · resumeSemaine:2484 · resumeMois:2495 · decorEv:2512 · ev:2521 · lierH:2524 · ctxEvent:2530 · ecranEvent:2537 · carteEv:2558 · ficheProspect:2559 · P:2577 · evenementsDebut:2578 · evenements:2585 · evVenteCoach:2642 · evDecroche:2655 · evDiscours:2674 · evTournoi:2692 · evMiSaison:2705 · evCrise:2714 · renvoyer:2724 · evPromis:2735 · evBlessure:2744 · evJeune:2756 · evProlong:2767 · evPresse:2776 · evSupporters:2785 · evReval:2793 · evPrep:2802 · evStar:2810 · voirMontage:2824 · bilan:2867 · anneeDS:2929 · anFin:2930 · forceEffectif:2932 · jeuneCentre:2934 · saisonSuivante:2939 · signerAccordsEte:3010 · interSaisonHtml:3020

## js/carriere.js (323 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:38 · ecrireJ:39 · btq:47 · MO:49 · divsPays:50 · palierRep:52 · clubsDuPalier:53 · genOffres:59 · mvA:73 · infoOffre:74 · carr:83 · ecrireC:85 · carrPerso:86 · offres:117 · finSaison:158 · boutique:168 · migrerCarriere:196 · unique:214 · choix:220 · connexionObligatoire:281 · PLUG:298 · allerVersGoogle:299

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

