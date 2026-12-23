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

## js/moteur.js (208 lignes)

Le moteur de match COMMUN (window.FS_MATCH) : le même pour tous les matchs (monde, recruteur, DS, coupes, barrages) : 6 tranches de 15 min, 4 lignes, styles qui se contrent, 5 changements, rotation, notes, joueur du mois. Chargé avant monde.js (et requis par monde.js dans Node).

Sections :
- 140 · jouer un match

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

## js/commun.js (668 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 88 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 119 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 429 · 15/12 : la vie du club, commune au recruteur et au DS
- 496 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)
- 559 · 20/12 (lot D) : le Club COMMUN au recruteur et au DS : la même barre d'onglets, le même onglet Club

## js/son.js (63 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision ; réglages dans Mon compte (carriere.js). Fichiers dans son/.

## js/recruteur.js (3925 lignes)

Tout le rôle de recruteur (scout), dans UN bloc { } : ses const/let ne sortent pas du fichier. Écrans = méthodes de l'objet VUES (ecran('nom', …)).

Sections :
- 2 · hasard
- 15 · règles (fiche V1)
- 25 · postes
- 32 · le monde : nationalités, championnats, clubs (joueurs inventés, clubs réels)
- 88 · le temps : 46 semaines, de S1 (début juillet) à S46 (mi-mai)
- 112 · âge : la question du rapport et la vérité
- 120 · génération des joueurs
- 183 · la pépite : le masque et le geste qui la trahit
- 196 · les matchs : un vrai calendrier par championnat
- 252 · les demandes du club : beaucoup au mercato, peu mais longues en saison
- 291 · 14/12 : hors mercato, la saison se joue mois par mois
- 500 · textes des notes
- 610 · affichage en étoiles : les notes sur 100 restent cachées
- 633 · entretiens : lieux, accroches, événements, signes, secrets
- 719 · les interlocuteurs d'un joueur : toujours lui, son entraîneur, son agent (presque toujours), puis trois proch…
- 832 · l'entretien change selon le joueur : sa situation, qui l'accompagne, ce qu'il cache
- 868 · la semaine, toujours affichée en haut
- 893 · simulation d'un match du joueur suivi
- 987 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 1004 · un nom cliquable, partout : ouvre la fiche rapide
- 1042 · rendu
- 1326 · règles du rapport : l'attente vient de l'effectif au poste
- 1394 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1638 · rendu
- 1639 · interface V4 : icônes, dates, en-têtes, cartes
- 1671 · interface V6 Premium
- 1701 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1744 · candidats d'une demande
- 1789 · navigation
- 1885 · morceaux communs
- 2081 · les écrans
- 2950 · Bureau : joueurs suivis, carrière, offres
- 3024 · 15/12 : l'onglet Club (22/12 : un seul terrain, une seule rangée d'onglets)
- 3093 · Réseau : un carnet de contacts
- 3318 · plusieurs saisons : ce que deviennent les joueurs
- 3440 · le monde du scout : la vraie division de ton club
- 3505 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:27 · chanceVu:28 · niveau:29 · fenetre:93 · fixerFenetres:96 · HIV:101 · sem:105 · periode:106 · H:108 · quand:109 · mv:110 · declin:113 · verite:114 · tranche:115 · feeder:123 · valeur:124 · genJoueur:128 · titreP:181 · cleDe:187 · eclairs:188 · hs:200 · calendrier:203 · coupeDe:219 · matchDe:225 · quotaS:264 · estEtr:269 · quotaPlein:270 · quotaTag:272 · jokerOuvert:274 · suivrePerso:277 · moisK:296 · actFaites:297 · preMercato:299 · actRest:302 · phaseSaison:303 · prochainMercatoJ:304 · debutMoisSuivant:307 · sauterMois:308 · prochainMatchJ:314 · sauterMatch:315 · lgDuClub:322 · matchClub:323 · joueursAdv:325 · liguesZone:331 · joueursRep:332 · ouvertureGardes:338 · estPerso:348 · persoDe:349 · mesSuivis:350 · retirerPerso:351 · genDemandes:356 · hiverAssure:379 · avanceDue:387 · demandesEte:388 · budgetSaison:393 · resteClub:398 · envDe:403 · envJ:413 · creerDossier:414 · absorberGardes:438 · ouvrirDossier:448 · etatNeuf:454 · focus:467 · genPiste:473 · aPriori:519 · tierOf:520 · remplir:586 · htier:587 · moralFx:589 · fourchette:590 · fourchetteHors:601 · ETV:612 · etH:613 · etA:614 · etT:615 · certi:616 · coul:617 · niveauFourchette:618 · statutTrait:626 · titrePers:701 · agentDe:715 · aParle:718 · pickV:747 · dire:750 · enjeuQ:772 · hashI:773 · interDe:776 · roleI:804 · photoI:805 · avaI:806 · connaissent:808 · signalReseau:812 · dejaAppele:815 · connusDe:816 · appeler:818 · garderContact:827 · profilDe:842 · questionsDossier:853 · ouverts:869 · evenementsDu:870 · semaineHtml:880 · finJour:891 · forceClub:895 · tierCtx:897 · probasMatch:899 · preparerMatch:909 · sequencesPiste:988 · nmL:1005 · sigDe:1009 · pictoDe:1011 · pastille:1021 · picto:1035 · noterTrait:1036 · jt:1044 · wob:1045 · seg:1052 · curve:1053 · circ:1054 · el:1055 · encre:1056 · croix:1071 · fleche:1072 · angle:1073 · terrain:1076 · cage:1099 · annot:1106 · couleurPitch:1107 · couleurTier:1108 · dessiner:1114 · tirSurCage:1265 · famille:1278 · opa:1287 · bande:1288 · ligne:1293 · carteFamilles:1298 · brancherFamilles:1312 · caractere:1321 · repere:1330 · recoAttendue:1332 · conf:1338 · envoyerRapport:1339 · signature:1347 · credDe:1374 · finirSignature:1375 · argumentsNego:1396 · negoDS:1414 · jouerArg:1419 · planB:1433 · promis:1461 · bilanPromesses:1462 · sixMois:1471 · newsDue:1483 · nouvelle:1485 · ligneNouvelle:1507 · momentsDe:1512 · jugement:1513 · valPalier:1552 · transmettre:1553 · reponseDue:1567 · arriveeDe:1569 · arriveeTxt:1570 · promettreArrivee:1571 · arrivees:1576 · deuxiemeAvis:1585 · envoyerFin:1595 · avis2Bulle:1604 · msgDS:1611 · rapportAuto:1628 · icon:1655 · dateDe:1658 · jourLong:1659 · zoneTxt:1661 · eur:1663 · titre:1664 · barsNiv:1666 · jPlus:1667 · dl:1668 · prochainMatchDe:1669 · virg:1678 · ini:1679 · lignesHtml:1680 · cap:1681 · jm:1682 · tagJ:1683 · H1:1684 · SH:1685 · tile:1686 · on:1687 · pctN:1688 · plur:1689 · posteNom:1690 · roleD:1692 · specScout:1703 · sauverScout:1710 · confirmerRecommencerScout:1720 · reprendreScout:1726 · lire:1745 · avec:1746 · nfDe:1747 · nObs:1748 · vuJouer:1749 · vuEnVrai:1750 · statutDe:1751 · peutActiver:1752 · activer:1753 · ecarter:1758 · courses:1765 · courseUrg:1780 · courseTag:1781 · confirmer:1782 · barre:1790 · foot:1809 · ecran:1816 · aller:1824 · retour:1825 · refaire:1826 · suite:1830 · sauter:1858 · debug:1871 · besoin:1886 · reperes:1888 · memePosteOuvert:1898 · prixTag:1899 · statsDe:1902 · nivMoi:1903 · lignesStats:1904 · allerRapport:1906 · cloturer:1915 · ligneCand:1924 · cartePiste:1935 · brancherPistes:1947 · joursHtml:1953 · adversaireDu:1962 · sysClub:1972 · rangsClub:1973 · placesXI:1974 · postesClub:1975 · placeClub:1978 · slotsXI:1980 · figurant:1987 · rechTxt:1992 · demandeAu:1993 · rangsXI:1994 · joueursClub:2001 · carteClub:2008 · fichePosteClub:2011 · joueursDuJour:2021 · sigNote:2031 · ligneNote:2032 · ligneMk:2034 · marquables:2035 · drapeau:2037 · paysDe:2038 · marqueur:2040 · bouger:2055 · resumeMatch:2063 · carteResume:2080 · oeilOn:2084 · oeilSaison:2085 · btqHook:2087 · accueil:2091 · arrivees:2097 · coupes:2116 · bureau:2121 · aujourdhui:2140 · actions:2192 · contacts:2234 · demandes:2243 · mesSuivis:2258 · demande:2265 · comparer:2282 · vivier:2309 · rendus:2322 · pistes:2329 · fiche:2344 · avantMatch:2404 · match:2413 · visite:2509 · entretien:2553 · rapport:2701 · nego:2775 · decision:2789 · nouvelles:2804 · six:2813 · barrage:2824 · fete:2828 · finSaison:2833 · verite:2853 · bilan:2871 · accelere:2898 · reperer:2913 · ouverture:2925 · revue:2930 · suivis:2951 · archive:2966 · carriere:2981 · memoire:2988 · club:3025 · recrue:3047 · tempsForts:3062 · debuts:3067 · classements:3081 · reseau:3095 · contactJ:3110 · contactG:3121 · demJoueurs:3134 · appel:3142 · tuyau:3169 · info:3181 · ficheLegere:3185 · ouvrirDemande:3195 · allerStade:3199 · suivisListe:3204 · reseauDonnees:3216 · decisionDe:3233 · proches:3234 · tuyauxScout:3246 · donnerTuyau:3265 · rumeursScout:3288 · indicesHtml:3298 · carnet:3303 · niveauApres:3319 · coteApres:3325 · ieme:3326 · ouEst:3327 · majEffectif:3336 · revueCalc:3342 · statsRecrues:3385 · recrueSaison:3395 · nouvelleSaison:3418 · clubScout:3442 · FM:3443 · mondeAvance:3444 · rangClub:3445 · ficheClassement:3446 · finOuFete:3466 · mondeFinScout:3467 · blocMondeScout:3473 · moisS:3484 · voirRappel:3485 · appliquerMonde:3492 · niveauXI:3510 · forceScout:3511 · forcerClub:3512 · placeAttendue:3519 · objectifSaison:3524 · objTexte:3528 · mesRecrues:3530 · recrueDe:3542 · nivRecrue:3551 · posteRec:3554 · arriveeRecrue:3555 · resSaison:3565 · semRes:3566 · semF:3567 · bancP:3578 · equipeScout:3579 · butO:3600 · nomCle:3602 · joueDans:3611 · noteEquipe:3628 · noteEquipeSaison:3629 · matchCarte:3631 · tempsForts:3636 · debutsDus:3645 · saisonRecrue:3658 · departsRecrues:3664 · clubNeuf:3687 · departTxt:3688 · resumeAccelere:3690 · remplirD:3708 · commencer:3709 · pc:3731 · classement:3733 · repRole:3742 · reponse:3744 · scene:3910 · repCarriere:3922

## js/ds.js (3262 lignes)

Tout le rôle de directeur sportif, dans UN bloc { } : ses const/let ne sortent pas du fichier.

Sections :
- 2 · hasard
- 15 · règles (fiche V1)
- 25 · postes
- 32 · le monde : nationalités, championnats, clubs (joueurs inventés, clubs réels)
- 103 · le jeu : l'entraîneur apporte un système, des principes et un profil voulu à chaque poste
- 134 · les clubs vus du bureau du DS
- 142 · le président : un profil caché
- 149 · les scouts : des notes cachées, comme un joueur
- 167 · le calendrier : 8 semaines d'été, 4 mois, 4 semaines d'hiver, 3 mois, bilan
- 192 · joueurs
- 284 · le centre de formation (22/12)
- 410 · le monde (monde.js) : les autres championnats jouent en même temps que nous
- 419 · calendrier aller-retour
- 430 · scouts
- 451 · entraîneurs
- 498 · l'équipe : composition, force, pourquoi
- 548 · 14/12 : calendrier par pays (monde.js) : coupes jouées dans le monde (tirages, tableaux, phase de ligue), quo…
- 658 · recrutement : rapports des scouts
- 752 · transferts
- 843 · le temps qui passe
- 936 · les jauges
- 1001 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1148 · 1. accueil
- 1158 · 2. prise de fonction
- 1176 · les objectifs de la saison
- 1367 · 3. le bureau : quatre onglets
- 1712 · fiches
- 1848 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2191 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2248 · le temps qui avance
- 2251 · sauvegarde de la partie
- 2563 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2719 · événements : les décisions qui pèsent
- 3027 · les extraits vidéo envoyés par les scouts
- 3072 · le bilan de fin de saison
- 3143 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:27 · chanceVu:28 · niveau:29 · eur:83 · virg:84 · zoneTxt:85 · mv:87 · pct:88 · avg:89 · ini:90 · avaJ:91 · nomc:92 · sysEffectif:99 · compo:100 · LIGNE:101 · fitRole:117 · roleVoulu:119 · fitJ:120 · fitCls:121 · fitTxt:122 · qualites:124 · phyFort:157 · construireSteps:173 · calDS:186 · fermeDS:188 · jourDS:190 · genJ:194 · extrasJ:209 · signatureJ:218 · ambTxt:232 · tierDS:233 · observer:238 · obsDe:257 · remontees:261 · trSur:266 · blocVu:267 · valeur:276 · kSalDe:279 · salBrut:280 · setNiv:281 · vu:282 · acadBase:289 · acadCout:290 · acadSuiv:291 · acadArrivees:292 · acadPepite:293 · acadEnt:294 · jeuneAcad:295 · entrerCentre:301 · ouvrirCentre:305 · espoirFlou:307 · espoir:308 · espoirIdx:309 · espoirChip:311 · derniereAnnee:312 · salPro:313 · monterPro:315 · preter:322 · eteCentre:327 · reserviste:338 · reprendreCentre:344 · nouvellePartie:361 · clubDS:409 · syncLigues:412 · nEq:413 · jDe:415 · calendrier:420 · genScouts:432 · precVue:444 · genCoach:454 · planDe:473 · majPlan:483 · genCoachs:485 · planHtml:488 · enPlace:496 · dispo:499 · onzePour:503 · coachSys:522 · systemePour:523 · composer:532 · horsUE:550 · quotaInfo:551 · jouerCoupesDS:553 · coupesHtml:574 · ficheCoupe:575 · facteurs:581 · nivMatch:595 · equipeDS:596 · equipeAdv:601 · apresMatch:603 · jouerJournee:611 · dernierMatchDS:634 · tirage:639 · classement:640 · rang:641 · pourquoi:643 · rechType:661 · demTxt:662 · rechTete:664 · titulaireA:665 · genCandidat:666 · estimer:684 · horizonDe:703 · sonder:709 · agDe:715 · horizonA:716 · candidatDans:719 · genListe:724 · statsData:741 · rapportDe:742 · prochainMercato:755 · engageOffres:756 · deficitMax:758 · dispoT:759 · alerteDeficit:762 · prixCls:771 · prixBadge:772 · prixMot:773 · salF:775 · coutApres:776 · proba:777 · envieJ:784 · contreOffre:785 · mvt:793 · signer:794 · contratSigne:808 · vendre:815 · genOffres:828 · log:844 · tickMois:845 · verdictRecrue:881 · moisDepuis:892 · semDepuis:894 · niveauConnu:896 · niveauH:904 · integIdx:907 · integTxt:908 · bougerInteg:909 · noterBiais:925 · biaisVus:934 · climVal:946 · climIdx:947 · climCol:948 · photoClimat:949 · climatHtml:950 · budSal:956 · apresSal:958 · apresSalTxt:962 · barre:963 · budgetsHtml:964 · staffSal:980 · salJoueurs:981 · ratio:982 · projet:987 · mulPres:998 · bougerPres:999 · pIdx:1002 · ETV:1005 · starsH:1006 · pal:1007 · palR:1008 · palC:1009 · marge:1010 · estTxt:1011 · tForme:1021 · irrJ:1022 · ecartTxt:1025 · ecartC:1026 · placeTxt:1027 · on:1039 · teinterHaut:1041 · premiersOnglets:1043 · cadre:1044 · lierDans:1072 · modal:1078 · fermer:1089 · lienJ:1090 · lienC:1091 · lienS:1092 · connus:1094 · trouverJ:1095 · ouvrirJ:1096 · lier:1103 · ligneP:1111 · blocPoste:1122 · jauge:1132 · etoiles:1133 · ligneJ:1134 · tagsJ:1135 · accueil:1149 · president:1159 · posteFaible:1177 · ord:1181 · ordF:1182 · objTxt:1183 · pronostic:1185 · etatDesLieux:1194 · posteFaible:1211 · prioPres:1220 · exigence:1222 · soldeMercato:1223 · valEffectif:1224 · poolObjectifs:1225 · jeunesPro:1239 · etatObj:1253 · objIcone:1254 · poidsTag:1255 · bonusBudgetPris:1257 · objectifs:1261 · phCoach:1292 · bilanCoach:1294 · choixCoach:1305 · coutsProjet:1327 · budgetEcran:1330 · libSuite:1371 · hub:1375 · hub0:1395 · brancher:1417 · finsContrat:1438 · avisCoach:1439 · demandeProlo:1445 · ficheContrats:1446 · ctxPoste:1466 · aFaire:1472 · ongletClub:1491 · ficheBureau:1508 · rangsOnze:1526 · ongletEquipe:1531 · fichePoste:1540 · onglets:1552 · nNeufs:1554 · carteDemande:1555 · courteListe:1565 · ongletRapports:1569 · ongletRecrut:1584 · carteRapport:1598 · mercatoHtml:1604 · plurDS:1616 · ongletJour:1618 · pretAcad:1629 · etatAcad:1630 · jeuneNeuf:1631 · acadNeuf:1632 · acadVu:1633 · acadBarre:1636 · acadHtml:1637 · ficheCentre:1647 · ficheJeune:1667 · ongletClubDS:1684 · ongletSaison:1695 · ficheJ:1713 · ficheScout:1752 · prixRech:1773 · prixMin:1774 · fourchTxt:1775 · fourch:1781 · nouvelleRecherche:1782 · repartir:1818 · rangVisite:1827 · quandRapport:1838 · hashC:1845 · nomAgent:1847 · nomPers:1850 · clubDe:1851 · phContact:1852 · normC:1856 · ajouterContact:1863 · chargerReseau:1864 · scoutC:1883 · contactsDS:1884 · enJeu:1886 · connaitDS:1893 · connusPar:1894 · appele:1895 · signalDS:1896 · connBtn:1898 · rumeur:1899 · tuyau:1902 · appelTuyauDS:1912 · ongletReseau:1929 · ficheContact:1942 · appelDS:1955 · demJoueursDS:1981 · ficheListe:2009 · ficheRapport:2044 · ficheCible:2120 · ficheCoach:2137 · ficheOffre:2157 · blocVraiNiveau:2175 · voirVerdict:2181 · nomMonde:2193 · ligneTransfert:2194 · ficheMonde:2195 · mondeFinSaison:2217 · blocMondeBilan:2225 · voirPourquoi:2239 · FS_SAVE:2256 · packG:2520 · unpackG:2525 · sauver:2536 · lireSauvegarde:2541 · effacerSauvegarde:2542 · reprendre:2543 · confirmerRecommencer:2548 · suite:2555 · gardesDS:2566 · estGardeDS:2567 · garderDS:2568 · joueursRepDS:2574 · repererDS:2583 · ouvertureDS:2595 · avancer:2609 · majJauges:2684 · resumeSemaine:2695 · resumeMois:2706 · decorEv:2723 · ev:2732 · lierH:2735 · ctxEvent:2741 · ecranEvent:2748 · carteEv:2769 · ficheProspect:2770 · P:2788 · evenements:2789 · evVenteCoach:2846 · evDecroche:2859 · evDiscours:2878 · evTournoi:2896 · evMiSaison:2909 · evCrise:2918 · renvoyer:2928 · evPromis:2939 · evBlessure:2948 · jeuneQuiPerce:2961 · evJeune:2962 · evProlong:2973 · evPresse:2982 · evSupporters:2991 · evReval:2999 · evPrep:3008 · evStar:3016 · voirMontage:3030 · bilan:3073 · anneeDS:3144 · anFin:3145 · forceEffectif:3147 · saisonSuivante:3148 · signerAccordsEte:3220 · interSaisonHtml:3230 · moisDS:3245 · voirRappel:3246

## js/carriere.js (519 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle
- 319 · 21/12 : Mon compte : la partie, les sauvegardes, le compte Google, la confidentialité, supprimer le compte

Fonctions (nom:ligne) : h:4 · LOGO:7 · nommer:10 · estAdmin:19 · nouvellePartie:20 · jeuCarriere:29 · choixRole:34 · lireJ:67 · ecrireJ:68 · PAY:79 · SKU:80 · btq:85 · reserver:86 · prendreReserve:87 · consommerDepart:89 · departCarriere:92 · MO:96 · nivLg:97 · repNiv:101 · clubsNiv:102 · nivClub:108 · rangDiv:111 · clubsVers:112 · genOffres:117 · mvA:147 · infoOffre:148 · carr:158 · ecrireC:160 · carrPerso:161 · offres:189 · finSaison:235 · chargerPrix:255 · btqHtml:260 · acheter:277 · brancherBoutique:296 · boutique:304 · ongletBoutique:317 · enLigne:321 · ouvrirWeb:322 · fermerCompte:324 · compte:325 · liste:376 · migrerCarriere:389 · unique:407 · labSaison:414 · choix:418 · connexionObligatoire:477 · PLUG:494 · allerVersGoogle:495

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

