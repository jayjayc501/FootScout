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
| `js/noms.js` | Les noms propres dans la langue choisie (window.FS_PROPRES) : clubs, joueurs, championnats, dates, guillemets, %, posés à l'AFFICHAGE (listes : textes/noms-<langue>.js). Le jeu garde les noms d'origine. [data-brut] = jamais touché. |
| `js/retraduire.js` | Une partie reprise dans une autre langue (window.FS_RETRAD) : les textes déjà écrits dans la sauvegarde sont retrouvés dans textes/ et réécrits. |
| `js/clubs.js` | N'importe quel club du monde : profil d'un club tiré de monde.js, écran de choix du club (window.FS_CLUBS). |
| `js/portraits.js` | Banque de visages : FS_PORTRAITS (liste des fichiers), LOOK (visages par nationalité), FS_PHOTO, FS_IMG. |
| `js/histoire.js` | Histoire réelle des clubs (window.FS_HISTOIRE) : FABRIQUÉ par node outils/histoire.mjs depuis histoire/<pays>.json, ne pas modifier à la main. |
| `js/commun.js` | Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois. |
| `js/son.js` | Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision ; réglages dans Mon compte (carriere.js). Fichiers dans son/. |
| `js/recruteur.js` | Tout le rôle de recruteur (scout), dans UN bloc { } : ses const/let ne sortent pas du fichier. Écrans = méthodes de l'objet VUES (ecran('nom', …)). |
| `js/ds.js` | Tout le rôle de directeur sportif, dans UN bloc { } : ses const/let ne sortent pas du fichier. |
| `js/carriere.js` | Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier). |
| `js/transitions.js` | Transitions douces entre écrans (les deux rôles). |

Outils : `robots/` (robots testeurs, voir docs/robots-et-apk.md), `cloudflare/` (serveur, sauvegardes, connexion), `outils/carte.mjs` (cette carte).
Au déploiement, cloudflare/scripts/preparer.mjs et .github/workflows/apk.yml copient index.html, style.css, js/, monde.js, textes/… : un nouveau fichier à la racine doit y être ajouté.

## js/moteur.js (201 lignes)

Le moteur de match COMMUN (window.FS_MATCH) : le même pour tous les matchs (monde, recruteur, DS, coupes, barrages) : 6 tranches de 15 min, 4 lignes, styles qui se contrent, 5 changements, rotation, notes, joueur du mois. Chargé avant monde.js (et requis par monde.js dans Node).

Sections :
- 133 · jouer un match

## js/textes.js (51 lignes)

Moteur des textes : tt('clé', {variables}), tt.l (variantes), langue. Les textes eux-mêmes sont dans textes/fr.js.

Sections :
- 1 · les textes du jeu : tous dans textes/<langue>.js, jamais en dur dans le code

## js/noms.js (86 lignes)

Les noms propres dans la langue choisie (window.FS_PROPRES) : clubs, joueurs, championnats, dates, guillemets, %, posés à l'AFFICHAGE (listes : textes/noms-<langue>.js). Le jeu garde les noms d'origine. [data-brut] = jamais touché.

Sections :
- 1 · les noms propres dans la langue choisie (clubs, villes, joueurs, contacts, championnats, coupes)

## js/retraduire.js (132 lignes)

Une partie reprise dans une autre langue (window.FS_RETRAD) : les textes déjà écrits dans la sauvegarde sont retrouvés dans textes/ et réécrits.

Sections :
- 1 · reprendre une partie dans une autre langue

## js/clubs.js (152 lignes)

N'importe quel club du monde : profil d'un club tiré de monde.js, écran de choix du club (window.FS_CLUBS).

Sections :
- 1 · n'importe quel club du monde : son profil tiré des vrais chiffres (monde.js), et l'écran de choix

## js/portraits.js (55 lignes)

Banque de visages : FS_PORTRAITS (liste des fichiers), LOOK (visages par nationalité), FS_PHOTO, FS_IMG.

Sections :
- 1 · visages : une banque de portraits réalistes (générés par IA, personnes fictives), dans portraits/

## js/histoire.js (4 lignes)

Histoire réelle des clubs (window.FS_HISTOIRE) : FABRIQUÉ par node outils/histoire.mjs depuis histoire/<pays>.json, ne pas modifier à la main.

## js/commun.js (584 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 63 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 94 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 345 · 15/12 : la vie du club, commune au recruteur et au DS
- 412 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)
- 475 · 20/12 (lot D) : le Club COMMUN au recruteur et au DS : la même barre d'onglets, le même onglet Club

## js/son.js (63 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision ; réglages dans Mon compte (carriere.js). Fichiers dans son/.

## js/recruteur.js (3863 lignes)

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
- 504 · textes des notes
- 616 · affichage en étoiles : les notes sur 100 restent cachées
- 639 · entretiens : lieux, accroches, événements, signes, secrets
- 728 · les interlocuteurs d'un joueur : toujours lui, son entraîneur, son agent (presque toujours), puis trois proch…
- 832 · l'entretien change selon le joueur : sa situation, qui l'accompagne, ce qu'il cache
- 883 · la semaine, toujours affichée en haut
- 908 · simulation d'un match du joueur suivi
- 1002 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 1019 · un nom cliquable, partout : ouvre la fiche rapide
- 1057 · rendu
- 1341 · règles du rapport : l'attente vient de l'effectif au poste
- 1409 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1627 · rendu
- 1628 · interface V4 : icônes, dates, en-têtes, cartes
- 1660 · interface V6 Premium
- 1690 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1732 · candidats d'une demande
- 1777 · navigation
- 1872 · morceaux communs
- 2062 · les écrans
- 2895 · Bureau : joueurs suivis, carrière, offres
- 2969 · 15/12 : l'onglet Club (22/12 : un seul terrain, une seule rangée d'onglets)
- 3038 · Réseau : un carnet de contacts
- 3267 · plusieurs saisons : ce que deviennent les joueurs
- 3389 · le monde du scout : la vraie division de ton club
- 3454 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:103 · fixerFenetres:106 · HIV:111 · sem:115 · periode:116 · H:118 · quand:119 · mv:120 · declin:123 · verite:124 · tranche:125 · feeder:133 · valeur:134 · genJoueur:138 · titreP:185 · cleDe:191 · eclairs:192 · hs:204 · calendrier:207 · coupeDe:223 · matchDe:229 · quotaS:268 · estEtr:273 · quotaPlein:274 · quotaTag:276 · jokerOuvert:278 · suivrePerso:281 · moisK:300 · actFaites:301 · preMercato:303 · actRest:306 · phaseSaison:307 · prochainMercatoJ:308 · debutMoisSuivant:311 · sauterMois:312 · prochainMatchJ:318 · sauterMatch:319 · lgDuClub:326 · matchClub:327 · joueursAdv:329 · liguesZone:335 · joueursRep:336 · ouvertureGardes:342 · estPerso:352 · persoDe:353 · mesSuivis:354 · retirerPerso:355 · genDemandes:360 · hiverAssure:383 · avanceDue:391 · demandesEte:392 · budgetSaison:397 · resteClub:402 · envDe:407 · envJ:417 · creerDossier:418 · absorberGardes:442 · ouvrirDossier:452 · etatNeuf:458 · focus:471 · genPiste:477 · aPriori:523 · tierOf:524 · remplir:590 · htier:591 · moralFx:595 · fourchette:596 · fourchetteHors:607 · ETV:618 · etH:619 · etA:620 · etT:621 · certi:622 · coul:623 · niveauFourchette:624 · statutTrait:632 · titrePers:710 · agentDe:724 · aParle:727 · pickV:756 · enjeuQ:773 · hashI:774 · interDe:777 · roleI:805 · photoI:806 · avaI:807 · connaissent:809 · signalReseau:813 · connusDe:816 · appeler:818 · garderContact:827 · profilDe:857 · questionsDossier:868 · ouverts:884 · evenementsDu:885 · semaineHtml:895 · finJour:906 · forceClub:910 · tierCtx:912 · probasMatch:914 · preparerMatch:924 · sequencesPiste:1003 · nmL:1020 · sigDe:1024 · pictoDe:1026 · pastille:1036 · picto:1050 · noterTrait:1051 · jt:1059 · wob:1060 · seg:1067 · curve:1068 · circ:1069 · el:1070 · encre:1071 · croix:1086 · fleche:1087 · angle:1088 · terrain:1091 · cage:1114 · annot:1121 · couleurPitch:1122 · couleurTier:1123 · dessiner:1129 · tirSurCage:1280 · famille:1293 · opa:1302 · bande:1303 · ligne:1308 · carteFamilles:1313 · brancherFamilles:1327 · caractere:1336 · repere:1345 · recoAttendue:1347 · conf:1353 · envoyerRapport:1354 · signature:1362 · credDe:1389 · finirSignature:1390 · argumentsNego:1411 · negoDS:1429 · jouerArg:1434 · planB:1448 · sixMois:1475 · newsDue:1487 · nouvelle:1489 · ligneNouvelle:1511 · momentsDe:1516 · jugement:1517 · valPalier:1556 · transmettre:1557 · deuxiemeAvis:1574 · envoyerFin:1584 · avis2Bulle:1593 · msgDS:1600 · rapportAuto:1617 · icon:1644 · dateDe:1647 · jourLong:1648 · zoneTxt:1650 · eur:1652 · titre:1653 · barsNiv:1655 · jPlus:1656 · dl:1657 · prochainMatchDe:1658 · virg:1667 · ini:1668 · lignesHtml:1669 · cap:1670 · jm:1671 · tagJ:1672 · H1:1673 · SH:1674 · tile:1675 · on:1676 · pctN:1677 · plur:1678 · posteNom:1679 · roleD:1681 · specScout:1692 · sauverScout:1699 · confirmerRecommencerScout:1709 · reprendreScout:1715 · lire:1733 · avec:1734 · nfDe:1735 · nObs:1736 · vuJouer:1737 · vuEnVrai:1738 · statutDe:1739 · peutActiver:1740 · activer:1741 · ecarter:1746 · courses:1753 · courseUrg:1768 · courseTag:1769 · confirmer:1770 · barre:1778 · foot:1797 · ecran:1804 · aller:1812 · retour:1813 · refaire:1814 · suite:1818 · sauter:1846 · debug:1858 · besoin:1873 · reperes:1875 · memePosteOuvert:1885 · prixTag:1886 · statsDe:1889 · nivMoi:1890 · lignesStats:1891 · allerRapport:1893 · cloturer:1902 · ligneCand:1911 · cartePiste:1922 · brancherPistes:1934 · joursHtml:1940 · adversaireDu:1949 · slotsXI:1960 · figurant:1967 · rechTxt:1973 · demandeAu:1974 · rangsXI:1975 · joueursClub:1982 · carteClub:1989 · fichePosteClub:1992 · joueursDuJour:2002 · sigNote:2012 · ligneNote:2013 · ligneMk:2015 · marquables:2016 · drapeau:2018 · paysDe:2019 · marqueur:2021 · bouger:2036 · resumeMatch:2044 · carteResume:2061 · oeilOn:2065 · oeilSaison:2066 · btqHook:2068 · accueil:2072 · arrivees:2078 · coupes:2097 · bureau:2102 · aujourdhui:2121 · actions:2172 · contacts:2214 · demandes:2223 · mesSuivis:2238 · demande:2245 · comparer:2262 · vivier:2289 · rendus:2302 · pistes:2309 · fiche:2324 · avantMatch:2384 · match:2393 · visite:2489 · entretien:2533 · rapport:2646 · nego:2720 · decision:2734 · nouvelles:2749 · six:2758 · barrage:2769 · fete:2773 · finSaison:2778 · verite:2798 · bilan:2816 · accelere:2843 · reperer:2858 · ouverture:2870 · revue:2875 · suivis:2896 · archive:2911 · carriere:2926 · memoire:2933 · club:2970 · recrue:2992 · tempsForts:3007 · debuts:3012 · classements:3026 · reseau:3040 · contactJ:3055 · contactG:3066 · demJoueurs:3081 · appel:3090 · tuyau:3117 · info:3129 · ficheLegere:3133 · ouvrirDemande:3143 · allerStade:3147 · suivisListe:3152 · reseauDonnees:3164 · decisionDe:3182 · proches:3183 · tuyauxScout:3195 · donnerTuyau:3214 · rumeursScout:3237 · indicesHtml:3247 · carnet:3252 · niveauApres:3268 · coteApres:3274 · ieme:3275 · ouEst:3276 · majEffectif:3285 · revueCalc:3291 · statsRecrues:3334 · recrueSaison:3344 · nouvelleSaison:3367 · clubScout:3391 · FM:3392 · mondeAvance:3393 · rangClub:3394 · ficheClassement:3395 · finOuFete:3415 · mondeFinScout:3416 · blocMondeScout:3422 · moisS:3433 · voirRappel:3434 · appliquerMonde:3441 · niveauXI:3459 · forceScout:3460 · forcerClub:3461 · placeAttendue:3468 · objectifSaison:3473 · objTexte:3477 · mesRecrues:3479 · recrueDe:3491 · nivRecrue:3500 · arriveeRecrue:3502 · resSaison:3509 · semRes:3510 · semF:3511 · equipeScout:3518 · butO:3539 · nomCle:3541 · joueDans:3550 · noteEquipe:3567 · noteEquipeSaison:3568 · matchCarte:3570 · tempsForts:3575 · debutsDus:3584 · saisonRecrue:3597 · departsRecrues:3603 · clubNeuf:3626 · departTxt:3627 · resumeAccelere:3629 · remplirD:3647 · commencer:3648 · pc:3669 · classement:3671 · repRole:3677 · reponse:3683 · scene:3848 · repCarriere:3860

## js/ds.js (3279 lignes)

Tout le rôle de directeur sportif, dans UN bloc { } : ses const/let ne sortent pas du fichier.

Sections :
- 2 · hasard
- 15 · règles (fiche V1)
- 25 · postes
- 42 · le monde : nationalités, championnats, clubs (joueurs inventés, clubs réels)
- 110 · le jeu : l'entraîneur apporte un système, des principes et un profil voulu à chaque poste
- 146 · les clubs vus du bureau du DS
- 154 · le président : un profil caché
- 161 · les scouts : des notes cachées, comme un joueur
- 179 · le calendrier : 8 semaines d'été, 4 mois, 4 semaines d'hiver, 3 mois, bilan
- 204 · joueurs
- 296 · le centre de formation (22/12)
- 422 · le monde (monde.js) : les autres championnats jouent en même temps que nous
- 431 · calendrier aller-retour
- 442 · scouts
- 463 · entraîneurs
- 514 · l'équipe : composition, force, pourquoi
- 563 · 14/12 : calendrier par pays (monde.js) : coupes jouées dans le monde (tirages, tableaux, phase de ligue), quo…
- 673 · recrutement : rapports des scouts
- 764 · transferts
- 855 · le temps qui passe
- 948 · les jauges
- 1013 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1160 · 1. accueil
- 1170 · 2. prise de fonction
- 1188 · les objectifs de la saison
- 1379 · 3. le bureau : quatre onglets
- 1724 · fiches
- 1860 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2208 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2265 · le temps qui avance
- 2268 · sauvegarde de la partie
- 2580 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2736 · événements : les décisions qui pèsent
- 3044 · les extraits vidéo envoyés par les scouts
- 3089 · le bilan de fin de saison
- 3160 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:93 · virg:94 · zoneTxt:95 · mv:97 · pct:98 · avg:99 · ini:100 · avaJ:101 · nomc:102 · LIGNE:108 · fitRole:129 · roleVoulu:131 · fitJ:132 · fitCls:133 · fitTxt:134 · qualites:136 · phyFort:169 · construireSteps:185 · calDS:198 · fermeDS:200 · jourDS:202 · genJ:206 · extrasJ:221 · signatureJ:230 · ambTxt:244 · tierDS:245 · observer:250 · obsDe:269 · remontees:273 · trSur:278 · blocVu:279 · valeur:288 · kSalDe:291 · salBrut:292 · setNiv:293 · vu:294 · acadBase:301 · acadCout:302 · acadSuiv:303 · acadArrivees:304 · acadPepite:305 · acadEnt:306 · jeuneAcad:307 · entrerCentre:313 · ouvrirCentre:317 · espoirFlou:319 · espoir:320 · espoirIdx:321 · espoirChip:323 · derniereAnnee:324 · salPro:325 · monterPro:327 · preter:334 · eteCentre:339 · reserviste:350 · reprendreCentre:356 · nouvellePartie:373 · clubDS:421 · syncLigues:424 · nEq:425 · jDe:427 · calendrier:432 · genScouts:444 · precVue:456 · genCoach:466 · planDe:485 · genCoachs:495 · LGN:503 · planHtml:505 · enPlace:512 · dispo:515 · onzePour:519 · coachSys:538 · systemePour:539 · composer:548 · horsUE:565 · quotaInfo:566 · jouerCoupesDS:568 · coupesHtml:589 · ficheCoupe:590 · facteurs:596 · nivMatch:610 · equipeDS:611 · equipeAdv:616 · apresMatch:618 · jouerJournee:626 · dernierMatchDS:649 · tirage:654 · classement:655 · rang:656 · pourquoi:658 · rechType:676 · demTxt:677 · rechTete:679 · titulaireA:680 · genCandidat:681 · estimer:696 · horizonDe:715 · sonder:721 · agDe:727 · horizonA:728 · candidatDans:731 · genListe:736 · statsData:753 · rapportDe:754 · prochainMercato:767 · engageOffres:768 · deficitMax:770 · dispoT:771 · alerteDeficit:774 · prixCls:783 · prixBadge:784 · prixMot:785 · salF:787 · coutApres:788 · proba:789 · envieJ:796 · contreOffre:797 · mvt:805 · signer:806 · contratSigne:820 · vendre:827 · genOffres:840 · log:856 · tickMois:857 · verdictRecrue:893 · moisDepuis:904 · semDepuis:906 · niveauConnu:908 · niveauH:916 · integIdx:919 · integTxt:920 · bougerInteg:921 · noterBiais:937 · biaisVus:946 · climVal:958 · climIdx:959 · climCol:960 · photoClimat:961 · climatHtml:962 · budSal:968 · apresSal:970 · apresSalTxt:974 · barre:975 · budgetsHtml:976 · staffSal:992 · salJoueurs:993 · ratio:994 · projet:999 · mulPres:1010 · bougerPres:1011 · pIdx:1014 · ETV:1017 · starsH:1018 · pal:1019 · palR:1020 · palC:1021 · marge:1022 · estTxt:1023 · tForme:1033 · irrJ:1034 · ecartTxt:1037 · ecartC:1038 · placeTxt:1039 · on:1051 · teinterHaut:1053 · premiersOnglets:1055 · cadre:1056 · lierDans:1084 · modal:1090 · fermer:1101 · lienJ:1102 · lienC:1103 · lienS:1104 · connus:1106 · trouverJ:1107 · ouvrirJ:1108 · lier:1115 · ligneP:1123 · blocPoste:1134 · jauge:1144 · etoiles:1145 · ligneJ:1146 · tagsJ:1147 · accueil:1161 · president:1171 · posteFaible:1189 · ord:1193 · ordF:1194 · objTxt:1195 · pronostic:1197 · etatDesLieux:1206 · posteFaible:1223 · prioPres:1232 · exigence:1234 · soldeMercato:1235 · valEffectif:1236 · poolObjectifs:1237 · jeunesPro:1251 · etatObj:1265 · objIcone:1266 · poidsTag:1267 · bonusBudgetPris:1269 · objectifs:1273 · phCoach:1304 · bilanCoach:1306 · choixCoach:1317 · coutsProjet:1339 · budgetEcran:1342 · libSuite:1383 · hub:1387 · hub0:1407 · brancher:1429 · finsContrat:1450 · avisCoach:1451 · demandeProlo:1457 · ficheContrats:1458 · ctxPoste:1478 · aFaire:1484 · ongletClub:1503 · ficheBureau:1520 · rangsOnze:1538 · ongletEquipe:1543 · fichePoste:1552 · onglets:1564 · nNeufs:1566 · carteDemande:1567 · courteListe:1577 · ongletRapports:1581 · ongletRecrut:1596 · carteRapport:1610 · mercatoHtml:1616 · plurDS:1628 · ongletJour:1630 · pretAcad:1641 · etatAcad:1642 · jeuneNeuf:1643 · acadNeuf:1644 · acadVu:1645 · acadBarre:1648 · acadHtml:1649 · ficheCentre:1659 · ficheJeune:1679 · ongletClubDS:1696 · ongletSaison:1707 · ficheJ:1725 · ficheScout:1764 · prixRech:1785 · prixMin:1786 · fourchTxt:1787 · fourch:1793 · nouvelleRecherche:1794 · repartir:1830 · rangVisite:1839 · quandRapport:1850 · hashC:1857 · nomAgent:1859 · nomPers:1862 · clubDe:1863 · phContact:1864 · normC:1868 · ajouterContact:1875 · chargerReseau:1876 · scoutC:1895 · contactsDS:1896 · enJeu:1898 · connaitDS:1905 · connusPar:1906 · appele:1907 · signalDS:1908 · connBtn:1910 · rumeur:1911 · tuyau:1914 · appelTuyauDS:1924 · ongletReseau:1941 · ficheContact:1954 · appelDS:1971 · demJoueursDS:1997 · ficheListe:2026 · ficheRapport:2061 · ficheCible:2137 · ficheCoach:2154 · ficheOffre:2174 · blocVraiNiveau:2192 · voirVerdict:2198 · nomMonde:2210 · ligneTransfert:2211 · ficheMonde:2212 · mondeFinSaison:2234 · blocMondeBilan:2242 · voirPourquoi:2256 · FS_SAVE:2273 · packG:2537 · unpackG:2542 · sauver:2553 · lireSauvegarde:2558 · effacerSauvegarde:2559 · reprendre:2560 · confirmerRecommencer:2565 · suite:2572 · gardesDS:2583 · estGardeDS:2584 · garderDS:2585 · joueursRepDS:2591 · repererDS:2600 · ouvertureDS:2612 · avancer:2626 · majJauges:2701 · resumeSemaine:2712 · resumeMois:2723 · decorEv:2740 · ev:2749 · lierH:2752 · ctxEvent:2758 · ecranEvent:2765 · carteEv:2786 · ficheProspect:2787 · P:2805 · evenements:2806 · evVenteCoach:2863 · evDecroche:2876 · evDiscours:2895 · evTournoi:2913 · evMiSaison:2926 · evCrise:2935 · renvoyer:2945 · evPromis:2956 · evBlessure:2965 · jeuneQuiPerce:2978 · evJeune:2979 · evProlong:2990 · evPresse:2999 · evSupporters:3008 · evReval:3016 · evPrep:3025 · evStar:3033 · voirMontage:3047 · bilan:3090 · anneeDS:3161 · anFin:3162 · forceEffectif:3164 · saisonSuivante:3165 · signerAccordsEte:3237 · interSaisonHtml:3247 · moisDS:3262 · voirRappel:3263

## js/carriere.js (513 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle
- 313 · 21/12 : Mon compte : la partie, les sauvegardes, le compte Google, la confidentialité, supprimer le compte

Fonctions (nom:ligne) : h:4 · LOGO:7 · nommer:10 · estAdmin:19 · nouvellePartie:20 · jeuCarriere:29 · choixRole:34 · lireJ:67 · ecrireJ:68 · PAY:79 · SKU:80 · btq:85 · reserver:86 · prendreReserve:87 · consommerDepart:89 · departCarriere:92 · MO:96 · nivLg:97 · repNiv:101 · clubsNiv:102 · nivClub:108 · rangDiv:111 · clubsVers:112 · genOffres:117 · mvA:141 · infoOffre:142 · carr:152 · ecrireC:154 · carrPerso:155 · offres:183 · finSaison:229 · chargerPrix:249 · btqHtml:254 · acheter:271 · brancherBoutique:290 · boutique:298 · ongletBoutique:311 · enLigne:315 · ouvrirWeb:316 · fermerCompte:318 · compte:319 · liste:370 · migrerCarriere:383 · unique:401 · labSaison:408 · choix:412 · connexionObligatoire:471 · PLUG:488 · allerVersGoogle:489

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

