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

## js/moteur.js (203 lignes)

Le moteur de match COMMUN (window.FS_MATCH) : le même pour tous les matchs (monde, recruteur, DS, coupes, barrages) : 6 tranches de 15 min, 4 lignes, styles qui se contrent, 5 changements, rotation, notes, joueur du mois. Chargé avant monde.js (et requis par monde.js dans Node).

Sections :
- 135 · jouer un match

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

## js/commun.js (643 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 63 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 94 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 404 · 15/12 : la vie du club, commune au recruteur et au DS
- 471 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)
- 534 · 20/12 (lot D) : le Club COMMUN au recruteur et au DS : la même barre d'onglets, le même onglet Club

## js/son.js (63 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision ; réglages dans Mon compte (carriere.js). Fichiers dans son/.

## js/recruteur.js (3927 lignes)

Tout le rôle de recruteur (scout), dans UN bloc { } : ses const/let ne sortent pas du fichier. Écrans = méthodes de l'objet VUES (ecran('nom', …)).

Sections :
- 2 · hasard
- 15 · règles (fiche V1)
- 25 · postes
- 42 · le monde : nationalités, championnats, clubs (joueurs inventés, clubs réels)
- 98 · le temps : 46 semaines, de S1 (début juillet) à S46 (mi-mai)
- 122 · âge : la question du rapport et la vérité
- 130 · génération des joueurs
- 193 · la pépite : le masque et le geste qui la trahit
- 206 · les matchs : un vrai calendrier par championnat
- 262 · les demandes du club : beaucoup au mercato, peu mais longues en saison
- 301 · 14/12 : hors mercato, la saison se joue mois par mois
- 510 · textes des notes
- 620 · affichage en étoiles : les notes sur 100 restent cachées
- 643 · entretiens : lieux, accroches, événements, signes, secrets
- 729 · les interlocuteurs d'un joueur : toujours lui, son entraîneur, son agent (presque toujours), puis trois proch…
- 842 · l'entretien change selon le joueur : sa situation, qui l'accompagne, ce qu'il cache
- 878 · la semaine, toujours affichée en haut
- 903 · simulation d'un match du joueur suivi
- 997 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 1014 · un nom cliquable, partout : ouvre la fiche rapide
- 1052 · rendu
- 1336 · règles du rapport : l'attente vient de l'effectif au poste
- 1404 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1648 · rendu
- 1649 · interface V4 : icônes, dates, en-têtes, cartes
- 1681 · interface V6 Premium
- 1711 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1753 · candidats d'une demande
- 1798 · navigation
- 1894 · morceaux communs
- 2084 · les écrans
- 2953 · Bureau : joueurs suivis, carrière, offres
- 3027 · 15/12 : l'onglet Club (22/12 : un seul terrain, une seule rangée d'onglets)
- 3096 · Réseau : un carnet de contacts
- 3321 · plusieurs saisons : ce que deviennent les joueurs
- 3443 · le monde du scout : la vraie division de ton club
- 3508 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:103 · fixerFenetres:106 · HIV:111 · sem:115 · periode:116 · H:118 · quand:119 · mv:120 · declin:123 · verite:124 · tranche:125 · feeder:133 · valeur:134 · genJoueur:138 · titreP:191 · cleDe:197 · eclairs:198 · hs:210 · calendrier:213 · coupeDe:229 · matchDe:235 · quotaS:274 · estEtr:279 · quotaPlein:280 · quotaTag:282 · jokerOuvert:284 · suivrePerso:287 · moisK:306 · actFaites:307 · preMercato:309 · actRest:312 · phaseSaison:313 · prochainMercatoJ:314 · debutMoisSuivant:317 · sauterMois:318 · prochainMatchJ:324 · sauterMatch:325 · lgDuClub:332 · matchClub:333 · joueursAdv:335 · liguesZone:341 · joueursRep:342 · ouvertureGardes:348 · estPerso:358 · persoDe:359 · mesSuivis:360 · retirerPerso:361 · genDemandes:366 · hiverAssure:389 · avanceDue:397 · demandesEte:398 · budgetSaison:403 · resteClub:408 · envDe:413 · envJ:423 · creerDossier:424 · absorberGardes:448 · ouvrirDossier:458 · etatNeuf:464 · focus:477 · genPiste:483 · aPriori:529 · tierOf:530 · remplir:596 · htier:597 · moralFx:599 · fourchette:600 · fourchetteHors:611 · ETV:622 · etH:623 · etA:624 · etT:625 · certi:626 · coul:627 · niveauFourchette:628 · statutTrait:636 · titrePers:711 · agentDe:725 · aParle:728 · pickV:757 · dire:760 · enjeuQ:782 · hashI:783 · interDe:786 · roleI:814 · photoI:815 · avaI:816 · connaissent:818 · signalReseau:822 · dejaAppele:825 · connusDe:826 · appeler:828 · garderContact:837 · profilDe:852 · questionsDossier:863 · ouverts:879 · evenementsDu:880 · semaineHtml:890 · finJour:901 · forceClub:905 · tierCtx:907 · probasMatch:909 · preparerMatch:919 · sequencesPiste:998 · nmL:1015 · sigDe:1019 · pictoDe:1021 · pastille:1031 · picto:1045 · noterTrait:1046 · jt:1054 · wob:1055 · seg:1062 · curve:1063 · circ:1064 · el:1065 · encre:1066 · croix:1081 · fleche:1082 · angle:1083 · terrain:1086 · cage:1109 · annot:1116 · couleurPitch:1117 · couleurTier:1118 · dessiner:1124 · tirSurCage:1275 · famille:1288 · opa:1297 · bande:1298 · ligne:1303 · carteFamilles:1308 · brancherFamilles:1322 · caractere:1331 · repere:1340 · recoAttendue:1342 · conf:1348 · envoyerRapport:1349 · signature:1357 · credDe:1384 · finirSignature:1385 · argumentsNego:1406 · negoDS:1424 · jouerArg:1429 · planB:1443 · promis:1471 · bilanPromesses:1472 · sixMois:1481 · newsDue:1493 · nouvelle:1495 · ligneNouvelle:1517 · momentsDe:1522 · jugement:1523 · valPalier:1562 · transmettre:1563 · reponseDue:1577 · arriveeDe:1579 · arriveeTxt:1580 · promettreArrivee:1581 · arrivees:1586 · deuxiemeAvis:1595 · envoyerFin:1605 · avis2Bulle:1614 · msgDS:1621 · rapportAuto:1638 · icon:1665 · dateDe:1668 · jourLong:1669 · zoneTxt:1671 · eur:1673 · titre:1674 · barsNiv:1676 · jPlus:1677 · dl:1678 · prochainMatchDe:1679 · virg:1688 · ini:1689 · lignesHtml:1690 · cap:1691 · jm:1692 · tagJ:1693 · H1:1694 · SH:1695 · tile:1696 · on:1697 · pctN:1698 · plur:1699 · posteNom:1700 · roleD:1702 · specScout:1713 · sauverScout:1720 · confirmerRecommencerScout:1730 · reprendreScout:1736 · lire:1754 · avec:1755 · nfDe:1756 · nObs:1757 · vuJouer:1758 · vuEnVrai:1759 · statutDe:1760 · peutActiver:1761 · activer:1762 · ecarter:1767 · courses:1774 · courseUrg:1789 · courseTag:1790 · confirmer:1791 · barre:1799 · foot:1818 · ecran:1825 · aller:1833 · retour:1834 · refaire:1835 · suite:1839 · sauter:1867 · debug:1880 · besoin:1895 · reperes:1897 · memePosteOuvert:1907 · prixTag:1908 · statsDe:1911 · nivMoi:1912 · lignesStats:1913 · allerRapport:1915 · cloturer:1924 · ligneCand:1933 · cartePiste:1944 · brancherPistes:1956 · joursHtml:1962 · adversaireDu:1971 · slotsXI:1982 · figurant:1989 · rechTxt:1995 · demandeAu:1996 · rangsXI:1997 · joueursClub:2004 · carteClub:2011 · fichePosteClub:2014 · joueursDuJour:2024 · sigNote:2034 · ligneNote:2035 · ligneMk:2037 · marquables:2038 · drapeau:2040 · paysDe:2041 · marqueur:2043 · bouger:2058 · resumeMatch:2066 · carteResume:2083 · oeilOn:2087 · oeilSaison:2088 · btqHook:2090 · accueil:2094 · arrivees:2100 · coupes:2119 · bureau:2124 · aujourdhui:2143 · actions:2195 · contacts:2237 · demandes:2246 · mesSuivis:2261 · demande:2268 · comparer:2285 · vivier:2312 · rendus:2325 · pistes:2332 · fiche:2347 · avantMatch:2407 · match:2416 · visite:2512 · entretien:2556 · rapport:2704 · nego:2778 · decision:2792 · nouvelles:2807 · six:2816 · barrage:2827 · fete:2831 · finSaison:2836 · verite:2856 · bilan:2874 · accelere:2901 · reperer:2916 · ouverture:2928 · revue:2933 · suivis:2954 · archive:2969 · carriere:2984 · memoire:2991 · club:3028 · recrue:3050 · tempsForts:3065 · debuts:3070 · classements:3084 · reseau:3098 · contactJ:3113 · contactG:3124 · demJoueurs:3137 · appel:3145 · tuyau:3172 · info:3184 · ficheLegere:3188 · ouvrirDemande:3198 · allerStade:3202 · suivisListe:3207 · reseauDonnees:3219 · decisionDe:3236 · proches:3237 · tuyauxScout:3249 · donnerTuyau:3268 · rumeursScout:3291 · indicesHtml:3301 · carnet:3306 · niveauApres:3322 · coteApres:3328 · ieme:3329 · ouEst:3330 · majEffectif:3339 · revueCalc:3345 · statsRecrues:3388 · recrueSaison:3398 · nouvelleSaison:3421 · clubScout:3445 · FM:3446 · mondeAvance:3447 · rangClub:3448 · ficheClassement:3449 · finOuFete:3469 · mondeFinScout:3470 · blocMondeScout:3476 · moisS:3487 · voirRappel:3488 · appliquerMonde:3495 · niveauXI:3513 · forceScout:3514 · forcerClub:3515 · placeAttendue:3522 · objectifSaison:3527 · objTexte:3531 · mesRecrues:3533 · recrueDe:3545 · nivRecrue:3554 · posteRec:3557 · arriveeRecrue:3558 · resSaison:3568 · semRes:3569 · semF:3570 · equipeScout:3582 · butO:3603 · nomCle:3605 · joueDans:3614 · noteEquipe:3631 · noteEquipeSaison:3632 · matchCarte:3634 · tempsForts:3639 · debutsDus:3648 · saisonRecrue:3661 · departsRecrues:3667 · clubNeuf:3690 · departTxt:3691 · resumeAccelere:3693 · remplirD:3711 · commencer:3712 · pc:3733 · classement:3735 · repRole:3744 · reponse:3746 · scene:3912 · repCarriere:3924

## js/ds.js (3277 lignes)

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
- 767 · transferts
- 858 · le temps qui passe
- 951 · les jauges
- 1016 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1163 · 1. accueil
- 1173 · 2. prise de fonction
- 1191 · les objectifs de la saison
- 1382 · 3. le bureau : quatre onglets
- 1727 · fiches
- 1863 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2206 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2263 · le temps qui avance
- 2266 · sauvegarde de la partie
- 2578 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2734 · événements : les décisions qui pèsent
- 3042 · les extraits vidéo envoyés par les scouts
- 3087 · le bilan de fin de saison
- 3158 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:93 · virg:94 · zoneTxt:95 · mv:97 · pct:98 · avg:99 · ini:100 · avaJ:101 · nomc:102 · LIGNE:108 · fitRole:129 · roleVoulu:131 · fitJ:132 · fitCls:133 · fitTxt:134 · qualites:136 · phyFort:169 · construireSteps:185 · calDS:198 · fermeDS:200 · jourDS:202 · genJ:206 · extrasJ:221 · signatureJ:230 · ambTxt:244 · tierDS:245 · observer:250 · obsDe:269 · remontees:273 · trSur:278 · blocVu:279 · valeur:288 · kSalDe:291 · salBrut:292 · setNiv:293 · vu:294 · acadBase:301 · acadCout:302 · acadSuiv:303 · acadArrivees:304 · acadPepite:305 · acadEnt:306 · jeuneAcad:307 · entrerCentre:313 · ouvrirCentre:317 · espoirFlou:319 · espoir:320 · espoirIdx:321 · espoirChip:323 · derniereAnnee:324 · salPro:325 · monterPro:327 · preter:334 · eteCentre:339 · reserviste:350 · reprendreCentre:356 · nouvellePartie:373 · clubDS:421 · syncLigues:424 · nEq:425 · jDe:427 · calendrier:432 · genScouts:444 · precVue:456 · genCoach:466 · planDe:485 · genCoachs:495 · LGN:503 · planHtml:505 · enPlace:512 · dispo:515 · onzePour:519 · coachSys:538 · systemePour:539 · composer:548 · horsUE:565 · quotaInfo:566 · jouerCoupesDS:568 · coupesHtml:589 · ficheCoupe:590 · facteurs:596 · nivMatch:610 · equipeDS:611 · equipeAdv:616 · apresMatch:618 · jouerJournee:626 · dernierMatchDS:649 · tirage:654 · classement:655 · rang:656 · pourquoi:658 · rechType:676 · demTxt:677 · rechTete:679 · titulaireA:680 · genCandidat:681 · estimer:699 · horizonDe:718 · sonder:724 · agDe:730 · horizonA:731 · candidatDans:734 · genListe:739 · statsData:756 · rapportDe:757 · prochainMercato:770 · engageOffres:771 · deficitMax:773 · dispoT:774 · alerteDeficit:777 · prixCls:786 · prixBadge:787 · prixMot:788 · salF:790 · coutApres:791 · proba:792 · envieJ:799 · contreOffre:800 · mvt:808 · signer:809 · contratSigne:823 · vendre:830 · genOffres:843 · log:859 · tickMois:860 · verdictRecrue:896 · moisDepuis:907 · semDepuis:909 · niveauConnu:911 · niveauH:919 · integIdx:922 · integTxt:923 · bougerInteg:924 · noterBiais:940 · biaisVus:949 · climVal:961 · climIdx:962 · climCol:963 · photoClimat:964 · climatHtml:965 · budSal:971 · apresSal:973 · apresSalTxt:977 · barre:978 · budgetsHtml:979 · staffSal:995 · salJoueurs:996 · ratio:997 · projet:1002 · mulPres:1013 · bougerPres:1014 · pIdx:1017 · ETV:1020 · starsH:1021 · pal:1022 · palR:1023 · palC:1024 · marge:1025 · estTxt:1026 · tForme:1036 · irrJ:1037 · ecartTxt:1040 · ecartC:1041 · placeTxt:1042 · on:1054 · teinterHaut:1056 · premiersOnglets:1058 · cadre:1059 · lierDans:1087 · modal:1093 · fermer:1104 · lienJ:1105 · lienC:1106 · lienS:1107 · connus:1109 · trouverJ:1110 · ouvrirJ:1111 · lier:1118 · ligneP:1126 · blocPoste:1137 · jauge:1147 · etoiles:1148 · ligneJ:1149 · tagsJ:1150 · accueil:1164 · president:1174 · posteFaible:1192 · ord:1196 · ordF:1197 · objTxt:1198 · pronostic:1200 · etatDesLieux:1209 · posteFaible:1226 · prioPres:1235 · exigence:1237 · soldeMercato:1238 · valEffectif:1239 · poolObjectifs:1240 · jeunesPro:1254 · etatObj:1268 · objIcone:1269 · poidsTag:1270 · bonusBudgetPris:1272 · objectifs:1276 · phCoach:1307 · bilanCoach:1309 · choixCoach:1320 · coutsProjet:1342 · budgetEcran:1345 · libSuite:1386 · hub:1390 · hub0:1410 · brancher:1432 · finsContrat:1453 · avisCoach:1454 · demandeProlo:1460 · ficheContrats:1461 · ctxPoste:1481 · aFaire:1487 · ongletClub:1506 · ficheBureau:1523 · rangsOnze:1541 · ongletEquipe:1546 · fichePoste:1555 · onglets:1567 · nNeufs:1569 · carteDemande:1570 · courteListe:1580 · ongletRapports:1584 · ongletRecrut:1599 · carteRapport:1613 · mercatoHtml:1619 · plurDS:1631 · ongletJour:1633 · pretAcad:1644 · etatAcad:1645 · jeuneNeuf:1646 · acadNeuf:1647 · acadVu:1648 · acadBarre:1651 · acadHtml:1652 · ficheCentre:1662 · ficheJeune:1682 · ongletClubDS:1699 · ongletSaison:1710 · ficheJ:1728 · ficheScout:1767 · prixRech:1788 · prixMin:1789 · fourchTxt:1790 · fourch:1796 · nouvelleRecherche:1797 · repartir:1833 · rangVisite:1842 · quandRapport:1853 · hashC:1860 · nomAgent:1862 · nomPers:1865 · clubDe:1866 · phContact:1867 · normC:1871 · ajouterContact:1878 · chargerReseau:1879 · scoutC:1898 · contactsDS:1899 · enJeu:1901 · connaitDS:1908 · connusPar:1909 · appele:1910 · signalDS:1911 · connBtn:1913 · rumeur:1914 · tuyau:1917 · appelTuyauDS:1927 · ongletReseau:1944 · ficheContact:1957 · appelDS:1970 · demJoueursDS:1996 · ficheListe:2024 · ficheRapport:2059 · ficheCible:2135 · ficheCoach:2152 · ficheOffre:2172 · blocVraiNiveau:2190 · voirVerdict:2196 · nomMonde:2208 · ligneTransfert:2209 · ficheMonde:2210 · mondeFinSaison:2232 · blocMondeBilan:2240 · voirPourquoi:2254 · FS_SAVE:2271 · packG:2535 · unpackG:2540 · sauver:2551 · lireSauvegarde:2556 · effacerSauvegarde:2557 · reprendre:2558 · confirmerRecommencer:2563 · suite:2570 · gardesDS:2581 · estGardeDS:2582 · garderDS:2583 · joueursRepDS:2589 · repererDS:2598 · ouvertureDS:2610 · avancer:2624 · majJauges:2699 · resumeSemaine:2710 · resumeMois:2721 · decorEv:2738 · ev:2747 · lierH:2750 · ctxEvent:2756 · ecranEvent:2763 · carteEv:2784 · ficheProspect:2785 · P:2803 · evenements:2804 · evVenteCoach:2861 · evDecroche:2874 · evDiscours:2893 · evTournoi:2911 · evMiSaison:2924 · evCrise:2933 · renvoyer:2943 · evPromis:2954 · evBlessure:2963 · jeuneQuiPerce:2976 · evJeune:2977 · evProlong:2988 · evPresse:2997 · evSupporters:3006 · evReval:3014 · evPrep:3023 · evStar:3031 · voirMontage:3045 · bilan:3088 · anneeDS:3159 · anFin:3160 · forceEffectif:3162 · saisonSuivante:3163 · signerAccordsEte:3235 · interSaisonHtml:3245 · moisDS:3260 · voirRappel:3261

## js/carriere.js (519 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle
- 319 · 21/12 : Mon compte : la partie, les sauvegardes, le compte Google, la confidentialité, supprimer le compte

Fonctions (nom:ligne) : h:4 · LOGO:7 · nommer:10 · estAdmin:19 · nouvellePartie:20 · jeuCarriere:29 · choixRole:34 · lireJ:67 · ecrireJ:68 · PAY:79 · SKU:80 · btq:85 · reserver:86 · prendreReserve:87 · consommerDepart:89 · departCarriere:92 · MO:96 · nivLg:97 · repNiv:101 · clubsNiv:102 · nivClub:108 · rangDiv:111 · clubsVers:112 · genOffres:117 · mvA:147 · infoOffre:148 · carr:158 · ecrireC:160 · carrPerso:161 · offres:189 · finSaison:235 · chargerPrix:255 · btqHtml:260 · acheter:277 · brancherBoutique:296 · boutique:304 · ongletBoutique:317 · enLigne:321 · ouvrirWeb:322 · fermerCompte:324 · compte:325 · liste:376 · migrerCarriere:389 · unique:407 · labSaison:414 · choix:418 · connexionObligatoire:477 · PLUG:494 · allerVersGoogle:495

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

