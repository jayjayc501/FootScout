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

## js/moteur.js (230 lignes)

Le moteur de match COMMUN (window.FS_MATCH) : le même pour tous les matchs (monde, recruteur, DS, coupes, barrages) : 6 tranches de 15 min, 4 lignes, styles qui se contrent, 5 changements, rotation, notes, joueur du mois. Chargé avant monde.js (et requis par monde.js dans Node).

Sections :
- 162 · jouer un match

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

## js/commun.js (740 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 94 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 125 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 227 · 24/12 (Jérome) : toucher un joueur, sur n'importe quel écran, ouvre SA fiche, toujours la même
- 498 · 15/12 : la vie du club, commune au recruteur et au DS
- 565 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)
- 630 · 20/12 (lot D) : le Club COMMUN au recruteur et au DS : la même barre d'onglets, le même onglet Club

## js/son.js (63 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision ; réglages dans Mon compte (carriere.js). Fichiers dans son/.

## js/recruteur.js (4098 lignes)

Tout le rôle de recruteur (scout), dans UN bloc { } : ses const/let ne sortent pas du fichier. Écrans = méthodes de l'objet VUES (ecran('nom', …)).

Sections :
- 2 · hasard
- 15 · règles (fiche V1)
- 25 · postes
- 32 · le monde : nationalités, championnats, clubs (joueurs inventés, clubs réels)
- 88 · le temps : 46 semaines, de S1 (début juillet) à S46 (mi-mai)
- 112 · âge : la question du rapport et la vérité
- 120 · génération des joueurs
- 185 · la pépite : le masque et le geste qui la trahit
- 198 · les matchs : un vrai calendrier par championnat
- 254 · les demandes du club : beaucoup au mercato, peu mais longues en saison
- 295 · 14/12 : hors mercato, la saison se joue mois par mois
- 525 · textes des notes
- 635 · affichage en étoiles : les notes sur 100 restent cachées
- 658 · entretiens : lieux, accroches, événements, signes, secrets
- 763 · les interlocuteurs d'un joueur : toujours lui, son entraîneur, son agent (presque toujours), puis trois proch…
- 884 · l'entretien change selon le joueur : sa situation, qui l'accompagne, ce qu'il cache
- 920 · la semaine, toujours affichée en haut
- 945 · simulation d'un match du joueur suivi
- 1039 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 1056 · un nom cliquable, partout : ouvre la fiche rapide
- 1094 · rendu
- 1378 · règles du rapport : l'attente vient de l'effectif au poste
- 1448 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1669 · rendu
- 1670 · interface V4 : icônes, dates, en-têtes, cartes
- 1702 · interface V6 Premium
- 1732 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1775 · candidats d'une demande
- 1820 · navigation
- 1916 · morceaux communs
- 2186 · les écrans
- 3056 · Bureau : joueurs suivis, carrière, offres
- 3130 · 15/12 : l'onglet Club (22/12 : un seul terrain, une seule rangée d'onglets)
- 3194 · Réseau : un carnet de contacts
- 3427 · plusieurs saisons : ce que deviennent les joueurs
- 3552 · le monde du scout : la vraie division de ton club
- 3617 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:27 · chanceVu:28 · niveau:29 · fenetre:93 · fixerFenetres:96 · HIV:101 · sem:105 · periode:106 · H:108 · quand:109 · mv:110 · declin:113 · verite:114 · tranche:115 · feeder:123 · valeurNette:124 · valeur:125 · genJoueur:127 · titreP:183 · cleDe:189 · eclairs:190 · hs:202 · calendrier:205 · coupeDe:221 · matchDe:227 · quotaS:268 · estEtr:273 · quotaPlein:274 · quotaTag:276 · jokerOuvert:278 · suivrePerso:281 · moisK:300 · actFaites:301 · preMercato:303 · actRest:306 · phaseSaison:307 · prochainMercatoJ:308 · debutMoisSuivant:311 · sauterMois:312 · prochainMatchJ:318 · sauterMatch:319 · lgDuClub:326 · matchClub:327 · joueursAdv:329 · liguesZone:335 · joueursRep:336 · ouvertureGardes:342 · estPerso:352 · persoDe:353 · mesSuivis:354 · retirerPerso:355 · jDem:360 · genDemandes:361 · hiverAssure:385 · avanceDue:393 · demandesEte:394 · budgetSaison:399 · resteClub:404 · envDe:409 · envJ:419 · slotDe:421 · appliquerRaison:422 · absentXI:436 · raisonHtml:437 · creerDossier:438 · absorberGardes:463 · ouvrirDossier:473 · etatNeuf:479 · focus:492 · genPiste:498 · aPriori:544 · tierOf:545 · remplir:611 · htier:612 · moralFx:614 · fourchette:615 · fourchetteHors:626 · ETV:637 · etH:638 · etA:639 · etT:640 · certi:641 · coul:642 · niveauFourchette:643 · statutTrait:651 · offreDe:709 · clubVend:711 · confie:712 · envie:713 · estFragile:714 · ficheSecrete:739 · titrePers:745 · agentDe:759 · aParle:762 · pickV:790 · parleLangue:795 · lignesDe:796 · dire:797 · enjeuQ:819 · hashI:820 · interDe:823 · lieuDe:853 · roleI:854 · photoI:855 · avaI:856 · connaissent:858 · signalReseau:864 · dejaAppele:867 · connusDe:868 · appeler:870 · garderContact:879 · profilDe:894 · questionsDossier:905 · ouverts:921 · evenementsDu:922 · semaineHtml:932 · finJour:943 · forceClub:947 · tierCtx:949 · probasMatch:951 · preparerMatch:961 · sequencesPiste:1040 · nmL:1057 · sigDe:1061 · pictoDe:1063 · pastille:1073 · picto:1087 · noterTrait:1088 · jt:1096 · wob:1097 · seg:1104 · curve:1105 · circ:1106 · el:1107 · encre:1108 · croix:1123 · fleche:1124 · angle:1125 · terrain:1128 · cage:1151 · annot:1158 · couleurPitch:1159 · couleurTier:1160 · dessiner:1166 · tirSurCage:1317 · famille:1330 · opa:1339 · bande:1340 · ligne:1345 · carteFamilles:1350 · brancherFamilles:1364 · caractere:1373 · repere:1382 · recoAttendue:1384 · conf:1390 · envoyerRapport:1391 · signature:1399 · credDe:1426 · affaireAgent:1428 · finirSignature:1429 · argumentsNego:1450 · negoDS:1468 · jouerArg:1473 · planB:1487 · promis:1515 · bilanPromesses:1516 · sixMois:1525 · newsDue:1537 · ligneNouvelle:1539 · momentsDe:1543 · jugement:1544 · valPalier:1583 · transmettre:1584 · reponseDue:1598 · arriveeDe:1600 · arriveeTxt:1601 · promettreArrivee:1602 · arrivees:1607 · deuxiemeAvis:1616 · envoyerFin:1626 · avis2Bulle:1635 · msgDS:1642 · rapportAuto:1659 · icon:1686 · dateDe:1689 · jourLong:1690 · zoneTxt:1692 · eur:1694 · titre:1695 · barsNiv:1697 · jPlus:1698 · dl:1699 · prochainMatchDe:1700 · virg:1709 · ini:1710 · lignesHtml:1711 · cap:1712 · jm:1713 · tagJ:1714 · H1:1715 · SH:1716 · tile:1717 · on:1718 · pctN:1719 · plur:1720 · posteNom:1721 · roleD:1723 · specScout:1734 · sauverScout:1741 · confirmerRecommencerScout:1751 · reprendreScout:1757 · lire:1776 · avec:1777 · nfDe:1778 · nObs:1779 · vuJouer:1780 · vuEnVrai:1781 · statutDe:1782 · peutActiver:1783 · activer:1784 · ecarter:1789 · courses:1796 · courseUrg:1811 · courseTag:1812 · confirmer:1813 · barre:1821 · foot:1840 · ecran:1847 · aller:1855 · retour:1856 · refaire:1857 · suite:1861 · sauter:1889 · debug:1902 · besoin:1917 · reperes:1919 · cleJ:1923 · ouvrirJoueur:1924 · ficheLibre:1937 · memePosteOuvert:1951 · prixTag:1952 · statsDe:1955 · nivMoi:1956 · lignesStats:1957 · allerRapport:1959 · cloturer:1968 · ligneCand:1977 · cartePiste:1988 · brancherPistes:2000 · joursHtml:2006 · adversaireDu:2015 · sysClub:2025 · rangsClub:2026 · placesXI:2027 · postesClub:2028 · placeClub:2032 · coachClub:2035 · changerSysteme:2040 · changerCoach:2058 · departCoach:2077 · slotsXI:2085 · figurant:2092 · rechTxt:2097 · demandeAu:2098 · rangsXI:2099 · joueursClub:2106 · ageClub:2113 · carteClub:2114 · fichePosteClub:2117 · joueursDuJour:2126 · sigNote:2136 · ligneNote:2137 · ligneMk:2139 · marquables:2140 · drapeau:2142 · paysDe:2143 · marqueur:2145 · bouger:2160 · resumeMatch:2168 · carteResume:2185 · oeilOn:2189 · oeilSaison:2190 · btqHook:2192 · accueil:2196 · arrivees:2202 · coupes:2221 · bureau:2226 · aujourdhui:2245 · actions:2298 · contacts:2340 · demandes:2349 · mesSuivis:2364 · demande:2371 · comparer:2388 · vivier:2415 · rendus:2428 · pistes:2435 · fiche:2450 · avantMatch:2510 · match:2519 · visite:2615 · entretien:2659 · rapport:2808 · nego:2882 · decision:2896 · nouvelles:2911 · six:2919 · barrage:2930 · fete:2934 · finSaison:2939 · verite:2959 · bilan:2977 · accelere:3004 · reperer:3019 · ouverture:3031 · revue:3036 · suivis:3057 · archive:3072 · carriere:3087 · memoire:3094 · club:3131 · recrue:3153 · tempsForts:3163 · debuts:3168 · classements:3182 · reseau:3196 · contactJ:3211 · contactG:3222 · demJoueurs:3235 · appel:3243 · tuyau:3272 · info:3284 · ficheLegere:3288 · ouvrirDemande:3298 · allerStade:3302 · suivisListe:3307 · reseauDonnees:3319 · decisionDe:3336 · proches:3337 · tuyauxScout:3349 · donnerTuyau:3368 · rumeursScout:3391 · indicesHtml:3401 · contactNom:3407 · contactDe:3408 · clientsDe:3410 · carnet:3411 · niveauApres:3428 · coteApres:3434 · ieme:3435 · ouEst:3436 · majEffectif:3445 · revueCalc:3451 · statsRecrues:3494 · recrueSaison:3505 · nouvelleSaison:3528 · clubScout:3554 · FM:3555 · mondeAvance:3556 · rangClub:3557 · ficheClassement:3558 · finOuFete:3578 · mondeFinScout:3579 · blocMondeScout:3585 · moisS:3596 · voirRappel:3597 · appliquerMonde:3604 · niveauXI:3622 · forceScout:3623 · forcerClub:3624 · placeAttendue:3631 · objectifSaison:3636 · objTexte:3640 · mesRecrues:3642 · recrueDe:3654 · nivRecrue:3663 · posteRec:3666 · arriveeRecrue:3667 · resSaison:3677 · semRes:3678 · semF:3679 · bancP:3690 · equipeScout:3699 · butO:3722 · nomCle:3724 · joueDans:3733 · noteEquipe:3750 · noteEquipeSaison:3751 · matchCarte:3753 · tempsForts:3758 · debutsDus:3767 · joueurDuClub:3781 · matchDuJoueur:3788 · saisonsRecrue:3795 · carteDe:3805 · depuisRecrue:3807 · saisonRecrue:3808 · departsRecrues:3814 · clubNeuf:3837 · departTxt:3838 · resumeAccelere:3840 · remplirD:3858 · commencer:3859 · pc:3882 · classement:3884 · motMoral:3895 · repRole:3896 · reponse:3898 · scene:4065 · repCarriere:4077 · rangerPartie:4082 · poserPartie:4083 · effOffre:4090

## js/ds.js (3308 lignes)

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
- 496 · l'équipe : composition, force, pourquoi
- 546 · 14/12 : calendrier par pays (monde.js) : coupes jouées dans le monde (tirages, tableaux, phase de ligue), quo…
- 664 · recrutement : rapports des scouts
- 765 · transferts
- 858 · le temps qui passe
- 950 · les jauges
- 1015 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1173 · 1. accueil
- 1183 · 2. prise de fonction
- 1201 · les objectifs de la saison
- 1392 · 3. le bureau : quatre onglets
- 1737 · fiches
- 1872 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2221 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2278 · le temps qui avance
- 2281 · sauvegarde de la partie
- 2593 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2749 · événements : les décisions qui pèsent
- 3057 · les extraits vidéo envoyés par les scouts
- 3102 · le bilan de fin de saison
- 3173 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:27 · chanceVu:28 · niveau:29 · eur:83 · virg:84 · zoneTxt:85 · mv:87 · pct:88 · avg:89 · ini:90 · avaJ:91 · nomc:92 · sysEffectif:99 · compo:100 · LIGNE:101 · fitRole:117 · roleVoulu:119 · fitJ:120 · fitCls:121 · fitTxt:122 · qualites:124 · phyFort:157 · construireSteps:173 · calDS:186 · fermeDS:188 · jourDS:190 · genJ:194 · extrasJ:209 · signatureJ:218 · ambTxt:232 · tierDS:233 · observer:238 · obsDe:257 · remontees:261 · trSur:266 · blocVu:267 · valeur:276 · kSalDe:279 · salBrut:280 · setNiv:281 · vu:282 · acadBase:289 · acadCout:290 · acadSuiv:291 · acadArrivees:292 · acadPepite:293 · acadEnt:294 · jeuneAcad:295 · entrerCentre:301 · ouvrirCentre:305 · espoirFlou:307 · espoir:308 · espoirIdx:309 · espoirChip:311 · derniereAnnee:312 · salPro:313 · monterPro:315 · preter:322 · eteCentre:327 · reserviste:338 · reprendreCentre:344 · nouvellePartie:361 · clubDS:409 · syncLigues:412 · nEq:413 · jDe:415 · calendrier:420 · genScouts:432 · precVue:444 · genCoach:452 · planDe:471 · majPlan:481 · genCoachs:483 · planHtml:486 · enPlace:494 · dispo:497 · onzePour:501 · coachSys:520 · systemePour:521 · composer:530 · horsUE:548 · quotaInfo:549 · jouerCoupesDS:551 · coupesHtml:571 · ficheCoupe:572 · facteurs:578 · nivMatch:592 · equipeDS:593 · recuperer:599 · equipeAdv:604 · apresMatch:606 · jouerJournee:614 · dernierMatchDS:640 · tirage:645 · classement:646 · rang:647 · pourquoi:649 · rechType:667 · demTxt:668 · rechTete:670 · titulaireA:671 · duMonde:673 · genCandidat:679 · estimer:697 · horizonDe:716 · sonder:722 · agDe:728 · horizonA:729 · candidatDans:732 · genListe:737 · statsData:754 · rapportDe:755 · prochainMercato:768 · engageOffres:769 · deficitMax:771 · dispoT:772 · alerteDeficit:775 · prixCls:784 · prixBadge:785 · prixMot:786 · salF:788 · coutApres:789 · proba:790 · envieJ:797 · contreOffre:798 · mvt:806 · signer:807 · affaireAgent:822 · contratSigne:823 · vendre:830 · genOffres:843 · log:859 · tickMois:860 · verdictRecrue:895 · moisDepuis:906 · semDepuis:908 · niveauConnu:910 · niveauH:918 · integIdx:921 · integTxt:922 · bougerInteg:923 · noterBiais:939 · biaisVus:948 · climVal:960 · climIdx:961 · climCol:962 · photoClimat:963 · climatHtml:964 · budSal:970 · apresSal:972 · apresSalTxt:976 · barre:977 · budgetsHtml:978 · staffSal:994 · salJoueurs:995 · ratio:996 · projet:1001 · mulPres:1012 · bougerPres:1013 · pIdx:1016 · ETV:1019 · starsH:1020 · pal:1021 · palR:1022 · palC:1023 · marge:1024 · estTxt:1025 · connuDS:1028 · saisonJ:1030 · estRecrue:1035 · depuisJ:1036 · tForme:1046 · irrJ:1047 · ecartTxt:1050 · ecartC:1051 · placeTxt:1052 · on:1064 · teinterHaut:1066 · premiersOnglets:1068 · cadre:1069 · lierDans:1097 · modal:1103 · fermer:1114 · lienJ:1115 · lienC:1116 · lienS:1117 · connus:1119 · trouverJ:1120 · ouvrirJ:1121 · lier:1128 · ligneP:1136 · blocPoste:1147 · jauge:1157 · etoiles:1158 · ligneJ:1159 · tagsJ:1160 · accueil:1174 · president:1184 · posteFaible:1202 · ord:1206 · ordF:1207 · objTxt:1208 · pronostic:1210 · etatDesLieux:1219 · posteFaible:1236 · prioPres:1245 · exigence:1247 · soldeMercato:1248 · valEffectif:1249 · poolObjectifs:1250 · jeunesPro:1264 · etatObj:1278 · objIcone:1279 · poidsTag:1280 · bonusBudgetPris:1282 · objectifs:1286 · phCoach:1317 · bilanCoach:1319 · choixCoach:1330 · coutsProjet:1352 · budgetEcran:1355 · libSuite:1396 · hub:1400 · hub0:1420 · brancher:1442 · finsContrat:1463 · avisCoach:1464 · demandeProlo:1470 · ficheContrats:1471 · ctxPoste:1491 · aFaire:1497 · ongletClub:1516 · ficheBureau:1533 · rangsOnze:1551 · ongletEquipe:1556 · fichePoste:1565 · onglets:1577 · nNeufs:1579 · carteDemande:1580 · courteListe:1590 · ongletRapports:1594 · ongletRecrut:1609 · carteRapport:1623 · mercatoHtml:1629 · plurDS:1641 · ongletJour:1643 · pretAcad:1654 · etatAcad:1655 · jeuneNeuf:1656 · acadNeuf:1657 · acadVu:1658 · acadBarre:1661 · acadHtml:1662 · ficheCentre:1672 · ficheJeune:1692 · ongletClubDS:1709 · ongletSaison:1720 · ficheJ:1738 · ficheScout:1777 · prixRech:1798 · prixMin:1799 · fourchTxt:1800 · fourch:1806 · nouvelleRecherche:1807 · repartir:1843 · rangVisite:1852 · quandRapport:1863 · hashC:1869 · nomAgent:1871 · nomPers:1874 · clubDe:1875 · phContact:1876 · normC:1880 · ancienAgent:1888 · contactAgent:1889 · ajouterContact:1890 · chargerReseau:1891 · scoutC:1910 · contactsDS:1911 · enJeu:1913 · connaitDS:1920 · connusPar:1921 · appele:1922 · signalDS:1923 · connBtn:1925 · rumeur:1926 · tuyau:1929 · appelTuyauDS:1939 · ongletReseau:1956 · clientsDS:1970 · ficheContact:1971 · appelDS:1984 · demJoueursDS:2010 · ficheListe:2039 · ficheRapport:2074 · ficheCible:2150 · ficheCoach:2167 · ficheOffre:2187 · blocVraiNiveau:2205 · voirVerdict:2211 · nomMonde:2223 · ligneTransfert:2224 · ficheMonde:2225 · mondeFinSaison:2247 · blocMondeBilan:2255 · voirPourquoi:2269 · FS_SAVE:2286 · packG:2550 · unpackG:2555 · sauver:2566 · lireSauvegarde:2571 · effacerSauvegarde:2572 · reprendre:2573 · confirmerRecommencer:2578 · suite:2585 · gardesDS:2596 · estGardeDS:2597 · garderDS:2598 · joueursRepDS:2604 · repererDS:2613 · ouvertureDS:2625 · avancer:2639 · majJauges:2714 · resumeSemaine:2725 · resumeMois:2736 · decorEv:2753 · ev:2762 · lierH:2765 · ctxEvent:2771 · ecranEvent:2778 · carteEv:2799 · ficheProspect:2800 · P:2818 · evenements:2819 · evVenteCoach:2876 · evDecroche:2889 · evDiscours:2908 · evTournoi:2926 · evMiSaison:2939 · evCrise:2948 · renvoyer:2958 · evPromis:2969 · evBlessure:2978 · jeuneQuiPerce:2991 · evJeune:2992 · evProlong:3003 · evPresse:3012 · evSupporters:3021 · evReval:3029 · evPrep:3038 · evStar:3046 · voirMontage:3060 · bilan:3103 · anneeDS:3174 · anFin:3175 · forceEffectif:3177 · saisonSuivante:3178 · signerAccordsEte:3252 · interSaisonHtml:3262 · moisDS:3277 · voirRappel:3278 · effOffre:3294

## js/carriere.js (538 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle
- 338 · 21/12 : Mon compte : la partie, les sauvegardes, le compte Google, la confidentialité, supprimer le compte

Fonctions (nom:ligne) : h:4 · LOGO:7 · nommer:10 · estAdmin:19 · nouvellePartie:20 · jeuCarriere:29 · choixRole:34 · lireJ:67 · ecrireJ:68 · PAY:79 · SKU:80 · btq:85 · reserver:86 · prendreReserve:87 · consommerDepart:89 · departCarriere:92 · MO:96 · nivLg:97 · repNiv:101 · clubsNiv:102 · nivClub:108 · rangDiv:111 · clubsVers:112 · genOffres:117 · mvA:147 · infoOffre:148 · carr:158 · ecrireC:160 · carrPerso:161 · offres:189 · finSaison:254 · chargerPrix:274 · btqHtml:279 · acheter:296 · brancherBoutique:315 · boutique:323 · ongletBoutique:336 · enLigne:340 · ouvrirWeb:341 · fermerCompte:343 · compte:344 · liste:395 · migrerCarriere:408 · unique:426 · labSaison:433 · choix:437 · connexionObligatoire:496 · PLUG:513 · allerVersGoogle:514

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

