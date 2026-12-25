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

## js/textes.js (61 lignes)

Moteur des textes : tt('clé', {variables}), tt.l (variantes), langue. Les textes eux-mêmes sont dans textes/fr.js.

Sections :
- 1 · les textes du jeu : tous dans textes/<langue>.js, jamais en dur dans le code

## js/noms.js (86 lignes)

Les noms propres dans la langue choisie (window.FS_PROPRES) : clubs, joueurs, championnats, dates, guillemets, %, posés à l'AFFICHAGE (listes : textes/noms-<langue>.js). Le jeu garde les noms d'origine. [data-brut] = jamais touché.

Sections :
- 1 · les noms propres dans la langue choisie (clubs, villes, joueurs, contacts, championnats, coupes)

## js/retraduire.js (135 lignes)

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

## js/commun.js (845 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 100 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 131 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 233 · 24/12 (Jérome) : toucher un joueur, sur n'importe quel écran, ouvre SA fiche, toujours la même
- 513 · 15/12 : la vie du club, commune au recruteur et au DS
- 580 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)
- 645 · 20/12 (lot D) : le Club COMMUN au recruteur et au DS : la même barre d'onglets, le même onglet Club
- 756 · commun : la base des deux rôles (hasard, qualités, nationalités, championnats, clubs du départ, petits outils)

## js/son.js (63 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision ; réglages dans Mon compte (carriere.js). Fichiers dans son/.

## js/recruteur.js (4034 lignes)

Tout le rôle de recruteur (scout), dans UN bloc { } : ses const/let ne sortent pas du fichier. Écrans = méthodes de l'objet VUES (ecran('nom', …)).

Sections :
- 15 · le temps : 46 semaines, de S1 (début juillet) à S46 (mi-mai)
- 43 · âge : la question du rapport et la vérité
- 52 · génération des joueurs
- 118 · la pépite : le masque et le geste qui la trahit
- 131 · les matchs : un vrai calendrier par championnat
- 187 · les demandes du club : beaucoup au mercato, peu mais longues en saison
- 228 · 14/12 : hors mercato, la saison se joue mois par mois
- 459 · textes des notes
- 573 · affichage en étoiles : les notes sur 100 restent cachées
- 596 · entretiens : lieux, accroches, événements, signes, secrets
- 701 · les interlocuteurs d'un joueur : toujours lui, son entraîneur, son agent (presque toujours), puis trois proch…
- 822 · l'entretien change selon le joueur : sa situation, qui l'accompagne, ce qu'il cache
- 858 · la semaine, toujours affichée en haut
- 883 · simulation d'un match du joueur suivi
- 977 · voir une piste : en vrai ou en séquences, sans fourchette donnée
- 994 · un nom cliquable, partout : ouvre la fiche rapide
- 1032 · rendu
- 1316 · règles du rapport : l'attente vient de l'effectif au poste
- 1386 · l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu
- 1607 · rendu
- 1608 · interface V4 : icônes, dates, en-têtes, cartes
- 1638 · interface V6 Premium
- 1664 · sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS)
- 1707 · candidats d'une demande
- 1752 · navigation
- 1848 · morceaux communs
- 2118 · les écrans
- 2988 · Bureau : joueurs suivis, carrière, offres
- 3062 · 15/12 : l'onglet Club (22/12 : un seul terrain, une seule rangée d'onglets)
- 3126 · Réseau : un carnet de contacts
- 3359 · plusieurs saisons : ce que deviennent les joueurs
- 3484 · le monde du scout : la vraie division de ton club
- 3549 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : fenetre:20 · jour0:23 · joff:24 · longS:25 · jourCarr:26 · fixerFenetres:27 · HIV:33 · sem:37 · periode:38 · H:40 · quand:41 · declinS:44 · declin:45 · verite:46 · tranche:47 · feeder:55 · genJoueur:58 · titreP:116 · cleDe:122 · eclairs:123 · hs:135 · calendrier:138 · coupeDe:154 · matchDe:160 · quotaS:201 · estEtr:206 · quotaPlein:207 · quotaTag:209 · jokerOuvert:211 · suivrePerso:214 · moisK:233 · actFaites:234 · preMercato:236 · actRest:239 · phaseSaison:240 · prochainMercatoJ:241 · debutMoisSuivant:244 · sauterMois:245 · prochainMatchJ:251 · sauterMatch:252 · lgDuClub:259 · matchClub:260 · joueursAdv:262 · liguesZone:268 · joueursRep:269 · ouvertureGardes:275 · estPerso:286 · persoDe:287 · mesSuivis:288 · retirerPerso:289 · jDem:294 · genDemandes:295 · hiverAssure:319 · avanceDue:327 · demandesEte:328 · budgetSaison:333 · resteClub:338 · envDe:343 · envJ:353 · slotDe:355 · appliquerRaison:356 · absentXI:370 · raisonHtml:371 · creerDossier:372 · absorberGardes:397 · ouvrirDossier:407 · etatNeuf:413 · focus:426 · genPiste:432 · coteK:479 · prixK:481 · aPriori:482 · tierOf:483 · remplir:549 · htier:550 · moralFx:552 · fourchette:553 · fourchetteHors:564 · etH:576 · etA:577 · etT:578 · certi:579 · coul:580 · niveauFourchette:581 · statutTrait:589 · offreDe:647 · clubVend:649 · confie:650 · envie:651 · estFragile:652 · ficheSecrete:677 · titrePers:683 · agentDe:697 · aParle:700 · pickV:728 · parleLangue:733 · lignesDe:734 · dire:735 · enjeuQ:757 · hashI:758 · interDe:761 · lieuDe:791 · roleI:792 · photoI:793 · avaI:794 · connaissent:796 · signalReseau:802 · dejaAppele:805 · connusDe:806 · appeler:808 · garderContact:817 · profilDe:832 · questionsDossier:843 · ouverts:859 · evenementsDu:860 · semaineHtml:870 · finJour:881 · forceClub:885 · tierCtx:887 · probasMatch:889 · preparerMatch:899 · sequencesPiste:978 · nmL:995 · sigDe:999 · pictoDe:1001 · pastille:1011 · picto:1025 · noterTrait:1026 · jt:1034 · wob:1035 · seg:1042 · curve:1043 · circ:1044 · el:1045 · encre:1046 · croix:1061 · fleche:1062 · angle:1063 · terrain:1066 · cage:1089 · annot:1096 · couleurPitch:1097 · couleurTier:1098 · dessiner:1104 · tirSurCage:1255 · famille:1268 · opa:1277 · bande:1278 · ligne:1283 · carteFamilles:1288 · brancherFamilles:1302 · caractere:1311 · repere:1320 · recoAttendue:1322 · conf:1328 · envoyerRapport:1329 · signature:1337 · credDe:1364 · affaireAgent:1366 · finirSignature:1367 · argumentsNego:1388 · negoDS:1406 · jouerArg:1411 · planB:1425 · promis:1453 · bilanPromesses:1454 · sixMois:1463 · newsDue:1475 · ligneNouvelle:1477 · momentsDe:1481 · jugement:1482 · valPalier:1521 · transmettre:1522 · reponseDue:1536 · arriveeDe:1538 · arriveeTxt:1539 · promettreArrivee:1540 · arrivees:1545 · deuxiemeAvis:1554 · envoyerFin:1564 · avis2Bulle:1573 · msgDS:1580 · rapportAuto:1597 · icon:1624 · dateDe:1627 · jourLong:1628 · zoneTxt:1630 · titre:1631 · barsNiv:1633 · jPlus:1634 · dl:1635 · prochainMatchDe:1636 · lignesHtml:1644 · cap:1645 · jm:1646 · tagJ:1647 · H1:1648 · SH:1649 · tile:1650 · pctN:1651 · plur:1652 · posteNom:1653 · roleD:1655 · specScout:1666 · sauverScout:1673 · confirmerRecommencerScout:1683 · reprendreScout:1689 · lire:1708 · avec:1709 · nfDe:1710 · nObs:1711 · vuJouer:1712 · vuEnVrai:1713 · statutDe:1714 · peutActiver:1715 · activer:1716 · ecarter:1721 · courses:1728 · courseUrg:1743 · courseTag:1744 · confirmer:1745 · barre:1753 · foot:1772 · ecran:1779 · aller:1787 · retour:1788 · refaire:1789 · suite:1793 · sauter:1821 · debug:1834 · besoin:1849 · reperes:1851 · cleJ:1855 · ouvrirJoueur:1856 · ficheLibre:1869 · memePosteOuvert:1883 · prixTag:1884 · statsDe:1887 · nivMoi:1888 · lignesStats:1889 · allerRapport:1891 · cloturer:1900 · ligneCand:1909 · cartePiste:1920 · brancherPistes:1932 · joursHtml:1938 · adversaireDu:1947 · sysClub:1957 · rangsClub:1958 · placesXI:1959 · postesClub:1960 · placeClub:1964 · coachClub:1967 · changerSysteme:1972 · changerCoach:1990 · departCoach:2009 · slotsXI:2017 · figurant:2024 · rechTxt:2029 · demandeAu:2030 · rangsXI:2031 · joueursClub:2038 · ageClub:2045 · carteClub:2046 · fichePosteClub:2049 · joueursDuJour:2058 · sigNote:2068 · ligneNote:2069 · ligneMk:2071 · marquables:2072 · drapeau:2074 · paysDe:2075 · marqueur:2077 · bouger:2092 · resumeMatch:2100 · carteResume:2117 · oeilOn:2121 · oeilSaison:2122 · btqHook:2124 · accueil:2128 · arrivees:2134 · coupes:2153 · bureau:2158 · aujourdhui:2177 · actions:2230 · contacts:2272 · demandes:2281 · mesSuivis:2296 · demande:2303 · comparer:2320 · vivier:2347 · rendus:2360 · pistes:2367 · fiche:2382 · avantMatch:2442 · match:2451 · visite:2547 · entretien:2591 · rapport:2740 · nego:2814 · decision:2828 · nouvelles:2843 · six:2851 · barrage:2862 · fete:2866 · finSaison:2871 · verite:2891 · bilan:2909 · accelere:2936 · reperer:2951 · ouverture:2963 · revue:2968 · suivis:2989 · archive:3004 · carriere:3019 · memoire:3026 · club:3063 · recrue:3085 · tempsForts:3095 · debuts:3100 · classements:3114 · reseau:3128 · contactJ:3143 · contactG:3154 · demJoueurs:3167 · appel:3175 · tuyau:3204 · info:3216 · ficheLegere:3220 · ouvrirDemande:3230 · allerStade:3234 · suivisListe:3239 · reseauDonnees:3251 · decisionDe:3268 · proches:3269 · tuyauxScout:3281 · donnerTuyau:3300 · rumeursScout:3323 · indicesHtml:3333 · contactNom:3339 · contactDe:3340 · clientsDe:3342 · carnet:3343 · niveauApres:3360 · coteApres:3366 · ieme:3367 · ouEst:3368 · majEffectif:3377 · revueCalc:3383 · statsRecrues:3426 · recrueSaison:3437 · nouvelleSaison:3460 · clubScout:3486 · FM:3487 · mondeAvance:3488 · rangClub:3489 · ficheClassement:3490 · finOuFete:3510 · mondeFinScout:3511 · blocMondeScout:3517 · moisS:3528 · voirRappel:3529 · appliquerMonde:3536 · niveauXI:3554 · forceScout:3555 · forcerClub:3556 · placeAttendue:3563 · objectifSaison:3568 · objTexte:3572 · mesRecrues:3574 · recrueDe:3586 · nivRecrue:3595 · posteRec:3598 · arriveeRecrue:3599 · resSaison:3610 · semRes:3611 · semF:3612 · bancP:3623 · equipeScout:3632 · butO:3655 · nomCle:3657 · joueDans:3666 · noteEquipe:3683 · noteEquipeSaison:3684 · matchCarte:3686 · tempsForts:3691 · debutsDus:3700 · joueurDuClub:3714 · matchDuJoueur:3721 · saisonsRecrue:3728 · carteDe:3738 · depuisRecrue:3740 · saisonRecrue:3741 · departsRecrues:3747 · clubNeuf:3770 · departTxt:3771 · resumeAccelere:3773 · remplirD:3791 · commencer:3792 · pc:3815 · classement:3817 · motMoral:3828 · repRole:3829 · reponse:3831 · scene:3998 · repCarriere:4010 · rangerPartie:4015 · poserPartie:4016 · adieuScout:4024 · effOffre:4026

## js/ds.js (3266 lignes)

Tout le rôle de directeur sportif, dans UN bloc { } : ses const/let ne sortent pas du fichier.

Sections :
- 25 · le jeu : l'entraîneur apporte un système, des principes et un profil voulu à chaque poste
- 56 · les clubs vus du bureau du DS
- 64 · le président : un profil caché
- 71 · les scouts : des notes cachées, comme un joueur
- 89 · le calendrier : 8 semaines d'été, 4 mois, 4 semaines d'hiver, 3 mois, bilan
- 128 · joueurs
- 220 · le centre de formation (22/12)
- 346 · le monde (monde.js) : les autres championnats jouent en même temps que nous
- 355 · calendrier aller-retour
- 366 · scouts
- 387 · entraîneurs
- 432 · l'équipe : composition, force, pourquoi
- 482 · 14/12 : calendrier par pays (monde.js) : coupes jouées dans le monde (tirages, tableaux, phase de ligue), quo…
- 600 · recrutement : rapports des scouts
- 701 · transferts
- 809 · le temps qui passe
- 900 · les jauges
- 965 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1121 · 1. accueil
- 1131 · 2. prise de fonction
- 1149 · les objectifs de la saison
- 1340 · 3. le bureau : quatre onglets
- 1684 · fiches
- 1819 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2171 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2229 · le temps qui avance
- 2232 · sauvegarde de la partie
- 2544 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2701 · événements : les décisions qui pèsent
- 3009 · les extraits vidéo envoyés par les scouts
- 3054 · le bilan de fin de saison
- 3125 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : zoneTxt:10 · pct:11 · avg:12 · avaJ:13 · nomc:14 · sysEffectif:21 · compo:22 · LIGNE:23 · fitRole:39 · roleVoulu:41 · fitJ:42 · fitCls:43 · fitTxt:44 · qualites:46 · phyFort:79 · etapesV1:95 · etapesV2:106 · construireSteps:115 · calDS:122 · fermeDS:124 · jourDS:126 · genJ:130 · extrasJ:145 · signatureJ:154 · ambTxt:168 · tierDS:169 · observer:174 · obsDe:193 · remontees:197 · trSur:202 · blocVu:203 · valeur:212 · kSalDe:215 · salBrut:216 · setNiv:217 · vu:218 · acadBase:225 · acadCout:226 · acadSuiv:227 · acadArrivees:228 · acadPepite:229 · acadEnt:230 · jeuneAcad:231 · entrerCentre:237 · ouvrirCentre:241 · espoirFlou:243 · espoir:244 · espoirIdx:245 · espoirChip:247 · derniereAnnee:248 · salPro:249 · monterPro:251 · preter:258 · eteCentre:263 · reserviste:274 · reprendreCentre:280 · nouvellePartie:297 · clubDS:345 · syncLigues:348 · nEq:349 · jDe:351 · calendrier:356 · genScouts:368 · precVue:380 · genCoach:388 · planDe:407 · majPlan:417 · genCoachs:419 · planHtml:422 · enPlace:430 · dispo:433 · onzePour:437 · coachSys:456 · systemePour:457 · composer:466 · horsUE:484 · quotaInfo:485 · jouerCoupesDS:487 · coupesHtml:507 · ficheCoupe:508 · facteurs:514 · nivMatch:528 · equipeDS:529 · recuperer:535 · equipeAdv:540 · apresMatch:542 · jouerJournee:550 · dernierMatchDS:576 · tirage:581 · classement:582 · rang:583 · pourquoi:585 · rechType:603 · demTxt:604 · rechTete:606 · titulaireA:607 · duMonde:609 · genCandidat:615 · estimer:633 · horizonDe:652 · sonder:658 · agDe:664 · horizonA:665 · candidatDans:668 · genListe:673 · statsData:690 · rapportDe:691 · prochainMercato:704 · engageOffres:705 · deficitMax:707 · dispoT:708 · promettreVente:712 · jugerVente:713 · alerteDeficit:718 · prixCls:727 · prixBadge:728 · prixMot:729 · salF:731 · coutApres:732 · apresJanvier:734 · proba:735 · envieJ:742 · contreOffre:743 · mvt:751 · signer:752 · affaireAgent:767 · contratSigne:768 · vendre:775 · acheteurPour:789 · genOffres:795 · log:810 · tickMois:811 · verdictRecrue:846 · moisDepuis:857 · semDepuis:858 · niveauConnu:860 · niveauH:868 · integIdx:871 · integTxt:872 · bougerInteg:873 · noterBiais:889 · biaisVus:898 · climVal:910 · climIdx:911 · climCol:912 · photoClimat:913 · climatHtml:914 · budSal:920 · apresSal:922 · apresSalTxt:926 · barre:927 · budgetsHtml:928 · staffSal:944 · salJoueurs:945 · ratio:946 · projet:951 · mulPres:962 · bougerPres:963 · pIdx:966 · ETV:969 · starsH:970 · pal:971 · palR:972 · palC:973 · marge:974 · estTxt:975 · connuDS:978 · saisonJ:980 · estRecrue:985 · depuisJ:986 · tForme:996 · irrJ:997 · ecartTxt:1000 · ecartC:1001 · placeTxt:1002 · teinterHaut:1014 · premiersOnglets:1016 · cadre:1017 · lierDans:1045 · modal:1051 · fermer:1062 · lienJ:1063 · lienC:1064 · lienS:1065 · connus:1067 · trouverJ:1068 · ouvrirJ:1069 · lier:1076 · ligneP:1084 · blocPoste:1095 · jauge:1105 · etoiles:1106 · ligneJ:1107 · tagsJ:1108 · accueil:1122 · president:1132 · posteFaible:1150 · ord:1154 · ordF:1155 · objTxt:1156 · pronostic:1158 · etatDesLieux:1167 · posteFaible:1184 · prioPres:1193 · exigence:1195 · soldeMercato:1196 · valEffectif:1197 · poolObjectifs:1198 · jeunesPro:1212 · etatObj:1226 · objIcone:1227 · poidsTag:1228 · bonusBudgetPris:1230 · objectifs:1234 · phCoach:1265 · bilanCoach:1267 · choixCoach:1278 · coutsProjet:1300 · budgetEcran:1303 · libSuite:1344 · hub:1348 · hub0:1368 · brancher:1390 · finsContrat:1411 · avisCoach:1412 · demandeProlo:1418 · ficheContrats:1419 · ctxPoste:1439 · aFaire:1445 · ongletClub:1464 · ficheBureau:1481 · rangsOnze:1499 · ongletEquipe:1504 · fichePoste:1513 · onglets:1525 · nNeufs:1527 · carteDemande:1528 · courteListe:1538 · ongletRapports:1542 · ongletRecrut:1557 · carteRapport:1571 · mercatoHtml:1577 · ongletJour:1590 · pretAcad:1601 · etatAcad:1602 · jeuneNeuf:1603 · acadNeuf:1604 · acadVu:1605 · acadBarre:1608 · acadHtml:1609 · ficheCentre:1619 · ficheJeune:1639 · ongletClubDS:1656 · ongletSaison:1667 · ficheJ:1685 · ficheScout:1724 · prixRech:1745 · prixMin:1746 · fourchTxt:1747 · fourch:1753 · nouvelleRecherche:1754 · repartir:1790 · rangVisite:1799 · quandRapport:1810 · hashC:1816 · nomAgent:1818 · nomPers:1821 · clubDe:1822 · phContact:1823 · normC:1827 · ancienAgent:1835 · contactAgent:1836 · ajouterContact:1837 · chargerReseau:1838 · scoutC:1857 · contactsDS:1858 · enJeu:1860 · connaitDS:1867 · connusPar:1868 · appele:1869 · signalDS:1870 · connBtn:1872 · rumeur:1873 · tuyau:1876 · appelTuyauDS:1886 · ongletReseau:1903 · clientsDS:1917 · ficheContact:1918 · appelDS:1931 · demJoueursDS:1957 · ficheListe:1986 · ficheRapport:2021 · ficheCible:2100 · ficheCoach:2117 · ficheOffre:2137 · blocVraiNiveau:2155 · voirVerdict:2161 · nomMonde:2173 · ligneTransfert:2174 · ficheMonde:2175 · mondeFinSaison:2198 · blocMondeBilan:2206 · voirPourquoi:2220 · FS_SAVE:2237 · packG:2501 · unpackG:2506 · sauver:2517 · lireSauvegarde:2522 · effacerSauvegarde:2523 · reprendre:2524 · confirmerRecommencer:2529 · suite:2536 · gardesDS:2547 · estGardeDS:2548 · garderDS:2549 · joueursRepDS:2555 · repererDS:2564 · ouvertureDS:2576 · avancer:2590 · majJauges:2666 · resumeSemaine:2677 · resumeMois:2688 · decorEv:2705 · ev:2714 · lierH:2717 · ctxEvent:2723 · ecranEvent:2730 · carteEv:2751 · ficheProspect:2752 · P:2770 · evenements:2771 · evVenteCoach:2828 · evDecroche:2841 · evDiscours:2860 · evTournoi:2878 · evMiSaison:2891 · evCrise:2900 · renvoyer:2910 · evPromis:2921 · evBlessure:2930 · jeuneQuiPerce:2943 · evJeune:2944 · evProlong:2955 · evPresse:2964 · evSupporters:2973 · evReval:2981 · evPrep:2990 · evStar:2998 · voirMontage:3012 · bilan:3055 · anneeDS:3126 · anFin:3127 · forceEffectif:3129 · saisonSuivante:3130 · signerAccordsEte:3205 · interSaisonHtml:3217 · moisDS:3232 · voirRappel:3233 · adieuDS:3250 · effOffre:3252

## js/carriere.js (551 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle
- 351 · 21/12 : Mon compte : la partie, les sauvegardes, le compte Google, la confidentialité, supprimer le compte

Fonctions (nom:ligne) : h:4 · LOGO:7 · nommer:10 · estAdmin:19 · nouvellePartie:20 · jeuCarriere:29 · choixRole:34 · lireJ:67 · ecrireJ:68 · PAY:79 · SKU:80 · btq:85 · reserver:86 · prendreReserve:87 · consommerDepart:89 · departCarriere:92 · MO:96 · nivLg:97 · repNiv:101 · clubsNiv:102 · nivClub:108 · rangDiv:111 · clubsVers:112 · genOffres:117 · mvA:147 · infoOffre:148 · carr:158 · ecrireC:160 · carrPerso:161 · offres:189 · saisonsAu:263 · finSaison:267 · chargerPrix:287 · btqHtml:292 · acheter:309 · brancherBoutique:328 · boutique:336 · ongletBoutique:349 · enLigne:353 · ouvrirWeb:354 · fermerCompte:356 · compte:357 · liste:408 · migrerCarriere:421 · unique:439 · labSaison:446 · choix:450 · connexionObligatoire:509 · PLUG:526 · allerVersGoogle:527

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

