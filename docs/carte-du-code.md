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

## js/commun.js (732 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 88 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 119 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 221 · 24/12 (Jérome) : toucher un joueur, sur n'importe quel écran, ouvre SA fiche, toujours la même
- 492 · 15/12 : la vie du club, commune au recruteur et au DS
- 559 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)
- 622 · 20/12 (lot D) : le Club COMMUN au recruteur et au DS : la même barre d'onglets, le même onglet Club

## js/son.js (63 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision ; réglages dans Mon compte (carriere.js). Fichiers dans son/.

## js/recruteur.js (4044 lignes)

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
- 2134 · les écrans
- 3004 · Bureau : joueurs suivis, carrière, offres
- 3078 · 15/12 : l'onglet Club (22/12 : un seul terrain, une seule rangée d'onglets)
- 3142 · Réseau : un carnet de contacts
- 3375 · plusieurs saisons : ce que deviennent les joueurs
- 3498 · le monde du scout : la vraie division de ton club
- 3563 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:27 · chanceVu:28 · niveau:29 · fenetre:93 · fixerFenetres:96 · HIV:101 · sem:105 · periode:106 · H:108 · quand:109 · mv:110 · declin:113 · verite:114 · tranche:115 · feeder:123 · valeurNette:124 · valeur:125 · genJoueur:127 · titreP:183 · cleDe:189 · eclairs:190 · hs:202 · calendrier:205 · coupeDe:221 · matchDe:227 · quotaS:268 · estEtr:273 · quotaPlein:274 · quotaTag:276 · jokerOuvert:278 · suivrePerso:281 · moisK:300 · actFaites:301 · preMercato:303 · actRest:306 · phaseSaison:307 · prochainMercatoJ:308 · debutMoisSuivant:311 · sauterMois:312 · prochainMatchJ:318 · sauterMatch:319 · lgDuClub:326 · matchClub:327 · joueursAdv:329 · liguesZone:335 · joueursRep:336 · ouvertureGardes:342 · estPerso:352 · persoDe:353 · mesSuivis:354 · retirerPerso:355 · jDem:360 · genDemandes:361 · hiverAssure:385 · avanceDue:393 · demandesEte:394 · budgetSaison:399 · resteClub:404 · envDe:409 · envJ:419 · slotDe:421 · appliquerRaison:422 · absentXI:436 · raisonHtml:437 · creerDossier:438 · absorberGardes:463 · ouvrirDossier:473 · etatNeuf:479 · focus:492 · genPiste:498 · aPriori:544 · tierOf:545 · remplir:611 · htier:612 · moralFx:614 · fourchette:615 · fourchetteHors:626 · ETV:637 · etH:638 · etA:639 · etT:640 · certi:641 · coul:642 · niveauFourchette:643 · statutTrait:651 · offreDe:709 · clubVend:711 · confie:712 · envie:713 · estFragile:714 · ficheSecrete:739 · titrePers:745 · agentDe:759 · aParle:762 · pickV:790 · parleLangue:795 · lignesDe:796 · dire:797 · enjeuQ:819 · hashI:820 · interDe:823 · lieuDe:853 · roleI:854 · photoI:855 · avaI:856 · connaissent:858 · signalReseau:864 · dejaAppele:867 · connusDe:868 · appeler:870 · garderContact:879 · profilDe:894 · questionsDossier:905 · ouverts:921 · evenementsDu:922 · semaineHtml:932 · finJour:943 · forceClub:947 · tierCtx:949 · probasMatch:951 · preparerMatch:961 · sequencesPiste:1040 · nmL:1057 · sigDe:1061 · pictoDe:1063 · pastille:1073 · picto:1087 · noterTrait:1088 · jt:1096 · wob:1097 · seg:1104 · curve:1105 · circ:1106 · el:1107 · encre:1108 · croix:1123 · fleche:1124 · angle:1125 · terrain:1128 · cage:1151 · annot:1158 · couleurPitch:1159 · couleurTier:1160 · dessiner:1166 · tirSurCage:1317 · famille:1330 · opa:1339 · bande:1340 · ligne:1345 · carteFamilles:1350 · brancherFamilles:1364 · caractere:1373 · repere:1382 · recoAttendue:1384 · conf:1390 · envoyerRapport:1391 · signature:1399 · credDe:1426 · affaireAgent:1428 · finirSignature:1429 · argumentsNego:1450 · negoDS:1468 · jouerArg:1473 · planB:1487 · promis:1515 · bilanPromesses:1516 · sixMois:1525 · newsDue:1537 · ligneNouvelle:1539 · momentsDe:1543 · jugement:1544 · valPalier:1583 · transmettre:1584 · reponseDue:1598 · arriveeDe:1600 · arriveeTxt:1601 · promettreArrivee:1602 · arrivees:1607 · deuxiemeAvis:1616 · envoyerFin:1626 · avis2Bulle:1635 · msgDS:1642 · rapportAuto:1659 · icon:1686 · dateDe:1689 · jourLong:1690 · zoneTxt:1692 · eur:1694 · titre:1695 · barsNiv:1697 · jPlus:1698 · dl:1699 · prochainMatchDe:1700 · virg:1709 · ini:1710 · lignesHtml:1711 · cap:1712 · jm:1713 · tagJ:1714 · H1:1715 · SH:1716 · tile:1717 · on:1718 · pctN:1719 · plur:1720 · posteNom:1721 · roleD:1723 · specScout:1734 · sauverScout:1741 · confirmerRecommencerScout:1751 · reprendreScout:1757 · lire:1776 · avec:1777 · nfDe:1778 · nObs:1779 · vuJouer:1780 · vuEnVrai:1781 · statutDe:1782 · peutActiver:1783 · activer:1784 · ecarter:1789 · courses:1796 · courseUrg:1811 · courseTag:1812 · confirmer:1813 · barre:1821 · foot:1840 · ecran:1847 · aller:1855 · retour:1856 · refaire:1857 · suite:1861 · sauter:1889 · debug:1902 · besoin:1917 · reperes:1919 · cleJ:1923 · ouvrirJoueur:1924 · ficheLibre:1937 · memePosteOuvert:1951 · prixTag:1952 · statsDe:1955 · nivMoi:1956 · lignesStats:1957 · allerRapport:1959 · cloturer:1968 · ligneCand:1977 · cartePiste:1988 · brancherPistes:2000 · joursHtml:2006 · adversaireDu:2015 · sysClub:2025 · rangsClub:2026 · placesXI:2027 · postesClub:2028 · placeClub:2031 · slotsXI:2033 · figurant:2040 · rechTxt:2045 · demandeAu:2046 · rangsXI:2047 · joueursClub:2054 · ageClub:2061 · carteClub:2062 · fichePosteClub:2065 · joueursDuJour:2074 · sigNote:2084 · ligneNote:2085 · ligneMk:2087 · marquables:2088 · drapeau:2090 · paysDe:2091 · marqueur:2093 · bouger:2108 · resumeMatch:2116 · carteResume:2133 · oeilOn:2137 · oeilSaison:2138 · btqHook:2140 · accueil:2144 · arrivees:2150 · coupes:2169 · bureau:2174 · aujourdhui:2193 · actions:2246 · contacts:2288 · demandes:2297 · mesSuivis:2312 · demande:2319 · comparer:2336 · vivier:2363 · rendus:2376 · pistes:2383 · fiche:2398 · avantMatch:2458 · match:2467 · visite:2563 · entretien:2607 · rapport:2756 · nego:2830 · decision:2844 · nouvelles:2859 · six:2867 · barrage:2878 · fete:2882 · finSaison:2887 · verite:2907 · bilan:2925 · accelere:2952 · reperer:2967 · ouverture:2979 · revue:2984 · suivis:3005 · archive:3020 · carriere:3035 · memoire:3042 · club:3079 · recrue:3101 · tempsForts:3111 · debuts:3116 · classements:3130 · reseau:3144 · contactJ:3159 · contactG:3170 · demJoueurs:3183 · appel:3191 · tuyau:3220 · info:3232 · ficheLegere:3236 · ouvrirDemande:3246 · allerStade:3250 · suivisListe:3255 · reseauDonnees:3267 · decisionDe:3284 · proches:3285 · tuyauxScout:3297 · donnerTuyau:3316 · rumeursScout:3339 · indicesHtml:3349 · contactNom:3355 · contactDe:3356 · clientsDe:3358 · carnet:3359 · niveauApres:3376 · coteApres:3382 · ieme:3383 · ouEst:3384 · majEffectif:3393 · revueCalc:3399 · statsRecrues:3442 · recrueSaison:3453 · nouvelleSaison:3476 · clubScout:3500 · FM:3501 · mondeAvance:3502 · rangClub:3503 · ficheClassement:3504 · finOuFete:3524 · mondeFinScout:3525 · blocMondeScout:3531 · moisS:3542 · voirRappel:3543 · appliquerMonde:3550 · niveauXI:3568 · forceScout:3569 · forcerClub:3570 · placeAttendue:3577 · objectifSaison:3582 · objTexte:3586 · mesRecrues:3588 · recrueDe:3600 · nivRecrue:3609 · posteRec:3612 · arriveeRecrue:3613 · resSaison:3623 · semRes:3624 · semF:3625 · bancP:3636 · equipeScout:3645 · butO:3668 · nomCle:3670 · joueDans:3679 · noteEquipe:3696 · noteEquipeSaison:3697 · matchCarte:3699 · tempsForts:3704 · debutsDus:3713 · joueurDuClub:3727 · matchDuJoueur:3734 · saisonsRecrue:3741 · carteDe:3751 · depuisRecrue:3753 · saisonRecrue:3754 · departsRecrues:3760 · clubNeuf:3783 · departTxt:3784 · resumeAccelere:3786 · remplirD:3804 · commencer:3805 · pc:3828 · classement:3830 · motMoral:3841 · repRole:3842 · reponse:3844 · scene:4011 · repCarriere:4023 · rangerPartie:4028 · poserPartie:4029 · effOffre:4036

## js/ds.js (3310 lignes)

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
- 666 · recrutement : rapports des scouts
- 767 · transferts
- 860 · le temps qui passe
- 952 · les jauges
- 1017 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1175 · 1. accueil
- 1185 · 2. prise de fonction
- 1203 · les objectifs de la saison
- 1394 · 3. le bureau : quatre onglets
- 1739 · fiches
- 1874 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2223 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2280 · le temps qui avance
- 2283 · sauvegarde de la partie
- 2595 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2751 · événements : les décisions qui pèsent
- 3059 · les extraits vidéo envoyés par les scouts
- 3104 · le bilan de fin de saison
- 3175 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:27 · chanceVu:28 · niveau:29 · eur:83 · virg:84 · zoneTxt:85 · mv:87 · pct:88 · avg:89 · ini:90 · avaJ:91 · nomc:92 · sysEffectif:99 · compo:100 · LIGNE:101 · fitRole:117 · roleVoulu:119 · fitJ:120 · fitCls:121 · fitTxt:122 · qualites:124 · phyFort:157 · construireSteps:173 · calDS:186 · fermeDS:188 · jourDS:190 · genJ:194 · extrasJ:209 · signatureJ:218 · ambTxt:232 · tierDS:233 · observer:238 · obsDe:257 · remontees:261 · trSur:266 · blocVu:267 · valeur:276 · kSalDe:279 · salBrut:280 · setNiv:281 · vu:282 · acadBase:289 · acadCout:290 · acadSuiv:291 · acadArrivees:292 · acadPepite:293 · acadEnt:294 · jeuneAcad:295 · entrerCentre:301 · ouvrirCentre:305 · espoirFlou:307 · espoir:308 · espoirIdx:309 · espoirChip:311 · derniereAnnee:312 · salPro:313 · monterPro:315 · preter:322 · eteCentre:327 · reserviste:338 · reprendreCentre:344 · nouvellePartie:361 · clubDS:409 · syncLigues:412 · nEq:413 · jDe:415 · calendrier:420 · genScouts:432 · precVue:444 · genCoach:454 · planDe:473 · majPlan:483 · genCoachs:485 · planHtml:488 · enPlace:496 · dispo:499 · onzePour:503 · coachSys:522 · systemePour:523 · composer:532 · horsUE:550 · quotaInfo:551 · jouerCoupesDS:553 · coupesHtml:573 · ficheCoupe:574 · facteurs:580 · nivMatch:594 · equipeDS:595 · recuperer:601 · equipeAdv:606 · apresMatch:608 · jouerJournee:616 · dernierMatchDS:642 · tirage:647 · classement:648 · rang:649 · pourquoi:651 · rechType:669 · demTxt:670 · rechTete:672 · titulaireA:673 · duMonde:675 · genCandidat:681 · estimer:699 · horizonDe:718 · sonder:724 · agDe:730 · horizonA:731 · candidatDans:734 · genListe:739 · statsData:756 · rapportDe:757 · prochainMercato:770 · engageOffres:771 · deficitMax:773 · dispoT:774 · alerteDeficit:777 · prixCls:786 · prixBadge:787 · prixMot:788 · salF:790 · coutApres:791 · proba:792 · envieJ:799 · contreOffre:800 · mvt:808 · signer:809 · affaireAgent:824 · contratSigne:825 · vendre:832 · genOffres:845 · log:861 · tickMois:862 · verdictRecrue:897 · moisDepuis:908 · semDepuis:910 · niveauConnu:912 · niveauH:920 · integIdx:923 · integTxt:924 · bougerInteg:925 · noterBiais:941 · biaisVus:950 · climVal:962 · climIdx:963 · climCol:964 · photoClimat:965 · climatHtml:966 · budSal:972 · apresSal:974 · apresSalTxt:978 · barre:979 · budgetsHtml:980 · staffSal:996 · salJoueurs:997 · ratio:998 · projet:1003 · mulPres:1014 · bougerPres:1015 · pIdx:1018 · ETV:1021 · starsH:1022 · pal:1023 · palR:1024 · palC:1025 · marge:1026 · estTxt:1027 · connuDS:1030 · saisonJ:1032 · estRecrue:1037 · depuisJ:1038 · tForme:1048 · irrJ:1049 · ecartTxt:1052 · ecartC:1053 · placeTxt:1054 · on:1066 · teinterHaut:1068 · premiersOnglets:1070 · cadre:1071 · lierDans:1099 · modal:1105 · fermer:1116 · lienJ:1117 · lienC:1118 · lienS:1119 · connus:1121 · trouverJ:1122 · ouvrirJ:1123 · lier:1130 · ligneP:1138 · blocPoste:1149 · jauge:1159 · etoiles:1160 · ligneJ:1161 · tagsJ:1162 · accueil:1176 · president:1186 · posteFaible:1204 · ord:1208 · ordF:1209 · objTxt:1210 · pronostic:1212 · etatDesLieux:1221 · posteFaible:1238 · prioPres:1247 · exigence:1249 · soldeMercato:1250 · valEffectif:1251 · poolObjectifs:1252 · jeunesPro:1266 · etatObj:1280 · objIcone:1281 · poidsTag:1282 · bonusBudgetPris:1284 · objectifs:1288 · phCoach:1319 · bilanCoach:1321 · choixCoach:1332 · coutsProjet:1354 · budgetEcran:1357 · libSuite:1398 · hub:1402 · hub0:1422 · brancher:1444 · finsContrat:1465 · avisCoach:1466 · demandeProlo:1472 · ficheContrats:1473 · ctxPoste:1493 · aFaire:1499 · ongletClub:1518 · ficheBureau:1535 · rangsOnze:1553 · ongletEquipe:1558 · fichePoste:1567 · onglets:1579 · nNeufs:1581 · carteDemande:1582 · courteListe:1592 · ongletRapports:1596 · ongletRecrut:1611 · carteRapport:1625 · mercatoHtml:1631 · plurDS:1643 · ongletJour:1645 · pretAcad:1656 · etatAcad:1657 · jeuneNeuf:1658 · acadNeuf:1659 · acadVu:1660 · acadBarre:1663 · acadHtml:1664 · ficheCentre:1674 · ficheJeune:1694 · ongletClubDS:1711 · ongletSaison:1722 · ficheJ:1740 · ficheScout:1779 · prixRech:1800 · prixMin:1801 · fourchTxt:1802 · fourch:1808 · nouvelleRecherche:1809 · repartir:1845 · rangVisite:1854 · quandRapport:1865 · hashC:1871 · nomAgent:1873 · nomPers:1876 · clubDe:1877 · phContact:1878 · normC:1882 · ancienAgent:1890 · contactAgent:1891 · ajouterContact:1892 · chargerReseau:1893 · scoutC:1912 · contactsDS:1913 · enJeu:1915 · connaitDS:1922 · connusPar:1923 · appele:1924 · signalDS:1925 · connBtn:1927 · rumeur:1928 · tuyau:1931 · appelTuyauDS:1941 · ongletReseau:1958 · clientsDS:1972 · ficheContact:1973 · appelDS:1986 · demJoueursDS:2012 · ficheListe:2041 · ficheRapport:2076 · ficheCible:2152 · ficheCoach:2169 · ficheOffre:2189 · blocVraiNiveau:2207 · voirVerdict:2213 · nomMonde:2225 · ligneTransfert:2226 · ficheMonde:2227 · mondeFinSaison:2249 · blocMondeBilan:2257 · voirPourquoi:2271 · FS_SAVE:2288 · packG:2552 · unpackG:2557 · sauver:2568 · lireSauvegarde:2573 · effacerSauvegarde:2574 · reprendre:2575 · confirmerRecommencer:2580 · suite:2587 · gardesDS:2598 · estGardeDS:2599 · garderDS:2600 · joueursRepDS:2606 · repererDS:2615 · ouvertureDS:2627 · avancer:2641 · majJauges:2716 · resumeSemaine:2727 · resumeMois:2738 · decorEv:2755 · ev:2764 · lierH:2767 · ctxEvent:2773 · ecranEvent:2780 · carteEv:2801 · ficheProspect:2802 · P:2820 · evenements:2821 · evVenteCoach:2878 · evDecroche:2891 · evDiscours:2910 · evTournoi:2928 · evMiSaison:2941 · evCrise:2950 · renvoyer:2960 · evPromis:2971 · evBlessure:2980 · jeuneQuiPerce:2993 · evJeune:2994 · evProlong:3005 · evPresse:3014 · evSupporters:3023 · evReval:3031 · evPrep:3040 · evStar:3048 · voirMontage:3062 · bilan:3105 · anneeDS:3176 · anFin:3177 · forceEffectif:3179 · saisonSuivante:3180 · signerAccordsEte:3254 · interSaisonHtml:3264 · moisDS:3279 · voirRappel:3280 · effOffre:3296

## js/carriere.js (538 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle
- 338 · 21/12 : Mon compte : la partie, les sauvegardes, le compte Google, la confidentialité, supprimer le compte

Fonctions (nom:ligne) : h:4 · LOGO:7 · nommer:10 · estAdmin:19 · nouvellePartie:20 · jeuCarriere:29 · choixRole:34 · lireJ:67 · ecrireJ:68 · PAY:79 · SKU:80 · btq:85 · reserver:86 · prendreReserve:87 · consommerDepart:89 · departCarriere:92 · MO:96 · nivLg:97 · repNiv:101 · clubsNiv:102 · nivClub:108 · rangDiv:111 · clubsVers:112 · genOffres:117 · mvA:147 · infoOffre:148 · carr:158 · ecrireC:160 · carrPerso:161 · offres:189 · finSaison:254 · chargerPrix:274 · btqHtml:279 · acheter:296 · brancherBoutique:315 · boutique:323 · ongletBoutique:336 · enLigne:340 · ouvrirWeb:341 · fermerCompte:343 · compte:344 · liste:395 · migrerCarriere:408 · unique:426 · labSaison:433 · choix:437 · connexionObligatoire:496 · PLUG:513 · allerVersGoogle:514

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

