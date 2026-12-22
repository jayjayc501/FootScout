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

## js/noms.js (77 lignes)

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

## js/recruteur.js (3861 lignes)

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
- 2060 · les écrans
- 2893 · Bureau : joueurs suivis, carrière, offres
- 2967 · 15/12 : l'onglet Club (22/12 : un seul terrain, une seule rangée d'onglets)
- 3036 · Réseau : un carnet de contacts
- 3265 · plusieurs saisons : ce que deviennent les joueurs
- 3387 · le monde du scout : la vraie division de ton club
- 3452 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:103 · fixerFenetres:106 · HIV:111 · sem:115 · periode:116 · H:118 · quand:119 · mv:120 · declin:123 · verite:124 · tranche:125 · feeder:133 · valeur:134 · genJoueur:138 · titreP:185 · cleDe:191 · eclairs:192 · hs:204 · calendrier:207 · coupeDe:223 · matchDe:229 · quotaS:268 · estEtr:273 · quotaPlein:274 · quotaTag:276 · jokerOuvert:278 · suivrePerso:281 · moisK:300 · actFaites:301 · preMercato:303 · actRest:306 · phaseSaison:307 · prochainMercatoJ:308 · debutMoisSuivant:311 · sauterMois:312 · prochainMatchJ:318 · sauterMatch:319 · lgDuClub:326 · matchClub:327 · joueursAdv:329 · liguesZone:335 · joueursRep:336 · ouvertureGardes:342 · estPerso:352 · persoDe:353 · mesSuivis:354 · retirerPerso:355 · genDemandes:360 · hiverAssure:383 · avanceDue:391 · demandesEte:392 · budgetSaison:397 · resteClub:402 · envDe:407 · envJ:417 · creerDossier:418 · absorberGardes:442 · ouvrirDossier:452 · etatNeuf:458 · focus:471 · genPiste:477 · aPriori:523 · tierOf:524 · remplir:590 · htier:591 · moralFx:595 · fourchette:596 · fourchetteHors:607 · ETV:618 · etH:619 · etA:620 · etT:621 · certi:622 · coul:623 · niveauFourchette:624 · statutTrait:632 · titrePers:710 · agentDe:724 · aParle:727 · pickV:756 · enjeuQ:773 · hashI:774 · interDe:777 · roleI:805 · photoI:806 · avaI:807 · connaissent:809 · signalReseau:813 · connusDe:816 · appeler:818 · garderContact:827 · profilDe:857 · questionsDossier:868 · ouverts:884 · evenementsDu:885 · semaineHtml:895 · finJour:906 · forceClub:910 · tierCtx:912 · probasMatch:914 · preparerMatch:924 · sequencesPiste:1003 · nmL:1020 · sigDe:1024 · pictoDe:1026 · pastille:1036 · picto:1050 · noterTrait:1051 · jt:1059 · wob:1060 · seg:1067 · curve:1068 · circ:1069 · el:1070 · encre:1071 · croix:1086 · fleche:1087 · angle:1088 · terrain:1091 · cage:1114 · annot:1121 · couleurPitch:1122 · couleurTier:1123 · dessiner:1129 · tirSurCage:1280 · famille:1293 · opa:1302 · bande:1303 · ligne:1308 · carteFamilles:1313 · brancherFamilles:1327 · caractere:1336 · repere:1345 · recoAttendue:1347 · conf:1353 · envoyerRapport:1354 · signature:1362 · credDe:1389 · finirSignature:1390 · argumentsNego:1411 · negoDS:1429 · jouerArg:1434 · planB:1448 · sixMois:1475 · newsDue:1487 · nouvelle:1489 · ligneNouvelle:1511 · momentsDe:1516 · jugement:1517 · valPalier:1556 · transmettre:1557 · deuxiemeAvis:1574 · envoyerFin:1584 · avis2Bulle:1593 · msgDS:1600 · rapportAuto:1617 · icon:1644 · dateDe:1647 · jourLong:1648 · zoneTxt:1650 · eur:1652 · titre:1653 · barsNiv:1655 · jPlus:1656 · dl:1657 · prochainMatchDe:1658 · virg:1667 · ini:1668 · lignesHtml:1669 · cap:1670 · jm:1671 · tagJ:1672 · H1:1673 · SH:1674 · tile:1675 · on:1676 · pctN:1677 · plur:1678 · posteNom:1679 · roleD:1681 · specScout:1692 · sauverScout:1699 · confirmerRecommencerScout:1709 · reprendreScout:1715 · lire:1733 · avec:1734 · nfDe:1735 · nObs:1736 · vuJouer:1737 · vuEnVrai:1738 · statutDe:1739 · peutActiver:1740 · activer:1741 · ecarter:1746 · courses:1753 · courseUrg:1768 · courseTag:1769 · confirmer:1770 · barre:1778 · foot:1797 · ecran:1804 · aller:1812 · retour:1813 · refaire:1814 · suite:1818 · sauter:1846 · debug:1858 · besoin:1873 · reperes:1875 · memePosteOuvert:1885 · prixTag:1886 · statsDe:1889 · nivMoi:1890 · lignesStats:1891 · allerRapport:1893 · cloturer:1902 · ligneCand:1911 · cartePiste:1922 · brancherPistes:1934 · joursHtml:1940 · adversaireDu:1949 · slotsXI:1960 · figurant:1967 · rechTxt:1973 · demandeAu:1974 · rangsXI:1975 · joueursClub:1982 · carteClub:1989 · fichePosteClub:1992 · joueursDuJour:2002 · sigNote:2012 · ligneNote:2013 · ligneMk:2015 · marquables:2016 · drapeau:2018 · paysDe:2019 · marqueur:2021 · bouger:2036 · resumeMatch:2044 · oeilOn:2063 · oeilSaison:2064 · btqHook:2066 · accueil:2070 · arrivees:2076 · coupes:2095 · bureau:2100 · aujourdhui:2119 · actions:2170 · contacts:2212 · demandes:2221 · mesSuivis:2236 · demande:2243 · comparer:2260 · vivier:2287 · rendus:2300 · pistes:2307 · fiche:2322 · avantMatch:2382 · match:2391 · visite:2487 · entretien:2531 · rapport:2644 · nego:2718 · decision:2732 · nouvelles:2747 · six:2756 · barrage:2767 · fete:2771 · finSaison:2776 · verite:2796 · bilan:2814 · accelere:2841 · reperer:2856 · ouverture:2868 · revue:2873 · suivis:2894 · archive:2909 · carriere:2924 · memoire:2931 · club:2968 · recrue:2990 · tempsForts:3005 · debuts:3010 · classements:3024 · reseau:3038 · contactJ:3053 · contactG:3064 · demJoueurs:3079 · appel:3088 · tuyau:3115 · info:3127 · ficheLegere:3131 · ouvrirDemande:3141 · allerStade:3145 · suivisListe:3150 · reseauDonnees:3162 · decisionDe:3180 · proches:3181 · tuyauxScout:3193 · donnerTuyau:3212 · rumeursScout:3235 · indicesHtml:3245 · carnet:3250 · niveauApres:3266 · coteApres:3272 · ieme:3273 · ouEst:3274 · majEffectif:3283 · revueCalc:3289 · statsRecrues:3332 · recrueSaison:3342 · nouvelleSaison:3365 · clubScout:3389 · FM:3390 · mondeAvance:3391 · rangClub:3392 · ficheClassement:3393 · finOuFete:3413 · mondeFinScout:3414 · blocMondeScout:3420 · moisS:3431 · voirRappel:3432 · appliquerMonde:3439 · niveauXI:3457 · forceScout:3458 · forcerClub:3459 · placeAttendue:3466 · objectifSaison:3471 · objTexte:3475 · mesRecrues:3477 · recrueDe:3489 · nivRecrue:3498 · arriveeRecrue:3500 · resSaison:3507 · semRes:3508 · semF:3509 · equipeScout:3516 · butO:3537 · nomCle:3539 · joueDans:3548 · noteEquipe:3565 · noteEquipeSaison:3566 · matchCarte:3568 · tempsForts:3573 · debutsDus:3582 · saisonRecrue:3595 · departsRecrues:3601 · clubNeuf:3624 · departTxt:3625 · resumeAccelere:3627 · remplirD:3645 · commencer:3646 · pc:3667 · classement:3669 · repRole:3675 · reponse:3681 · scene:3846 · repCarriere:3858

## js/ds.js (3278 lignes)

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
- 421 · le monde (monde.js) : les autres championnats jouent en même temps que nous
- 430 · calendrier aller-retour
- 441 · scouts
- 462 · entraîneurs
- 513 · l'équipe : composition, force, pourquoi
- 562 · 14/12 : calendrier par pays (monde.js) : coupes jouées dans le monde (tirages, tableaux, phase de ligue), quo…
- 672 · recrutement : rapports des scouts
- 763 · transferts
- 854 · le temps qui passe
- 947 · les jauges
- 1012 · affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées)
- 1159 · 1. accueil
- 1169 · 2. prise de fonction
- 1187 · les objectifs de la saison
- 1378 · 3. le bureau : quatre onglets
- 1723 · fiches
- 1859 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2207 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2264 · le temps qui avance
- 2267 · sauvegarde de la partie
- 2579 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2735 · événements : les décisions qui pèsent
- 3043 · les extraits vidéo envoyés par les scouts
- 3088 · le bilan de fin de saison
- 3159 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:93 · virg:94 · zoneTxt:95 · mv:97 · pct:98 · avg:99 · ini:100 · avaJ:101 · nomc:102 · LIGNE:108 · fitRole:129 · roleVoulu:131 · fitJ:132 · fitCls:133 · fitTxt:134 · qualites:136 · phyFort:169 · construireSteps:185 · calDS:198 · fermeDS:200 · jourDS:202 · genJ:206 · extrasJ:221 · signatureJ:230 · ambTxt:244 · tierDS:245 · observer:250 · obsDe:269 · remontees:273 · trSur:278 · blocVu:279 · valeur:288 · kSalDe:291 · salBrut:292 · setNiv:293 · vu:294 · acadBase:301 · acadCout:302 · acadSuiv:303 · acadArrivees:304 · acadPepite:305 · acadEnt:306 · jeuneAcad:307 · entrerCentre:313 · ouvrirCentre:317 · espoirFlou:319 · espoir:320 · espoirIdx:321 · espoirChip:323 · derniereAnnee:324 · salPro:325 · monterPro:327 · preter:333 · eteCentre:338 · reserviste:349 · reprendreCentre:355 · nouvellePartie:372 · clubDS:420 · syncLigues:423 · nEq:424 · jDe:426 · calendrier:431 · genScouts:443 · precVue:455 · genCoach:465 · planDe:484 · genCoachs:494 · LGN:502 · planHtml:504 · enPlace:511 · dispo:514 · onzePour:518 · coachSys:537 · systemePour:538 · composer:547 · horsUE:564 · quotaInfo:565 · jouerCoupesDS:567 · coupesHtml:588 · ficheCoupe:589 · facteurs:595 · nivMatch:609 · equipeDS:610 · equipeAdv:615 · apresMatch:617 · jouerJournee:625 · dernierMatchDS:648 · tirage:653 · classement:654 · rang:655 · pourquoi:657 · rechType:675 · demTxt:676 · rechTete:678 · titulaireA:679 · genCandidat:680 · estimer:695 · horizonDe:714 · sonder:720 · agDe:726 · horizonA:727 · candidatDans:730 · genListe:735 · statsData:752 · rapportDe:753 · prochainMercato:766 · engageOffres:767 · deficitMax:769 · dispoT:770 · alerteDeficit:773 · prixCls:782 · prixBadge:783 · prixMot:784 · salF:786 · coutApres:787 · proba:788 · envieJ:795 · contreOffre:796 · mvt:804 · signer:805 · contratSigne:819 · vendre:826 · genOffres:839 · log:855 · tickMois:856 · verdictRecrue:892 · moisDepuis:903 · semDepuis:905 · niveauConnu:907 · niveauH:915 · integIdx:918 · integTxt:919 · bougerInteg:920 · noterBiais:936 · biaisVus:945 · climVal:957 · climIdx:958 · climCol:959 · photoClimat:960 · climatHtml:961 · budSal:967 · apresSal:969 · apresSalTxt:973 · barre:974 · budgetsHtml:975 · staffSal:991 · salJoueurs:992 · ratio:993 · projet:998 · mulPres:1009 · bougerPres:1010 · pIdx:1013 · ETV:1016 · starsH:1017 · pal:1018 · palR:1019 · palC:1020 · marge:1021 · estTxt:1022 · tForme:1032 · irrJ:1033 · ecartTxt:1036 · ecartC:1037 · placeTxt:1038 · on:1050 · teinterHaut:1052 · premiersOnglets:1054 · cadre:1055 · lierDans:1083 · modal:1089 · fermer:1100 · lienJ:1101 · lienC:1102 · lienS:1103 · connus:1105 · trouverJ:1106 · ouvrirJ:1107 · lier:1114 · ligneP:1122 · blocPoste:1133 · jauge:1143 · etoiles:1144 · ligneJ:1145 · tagsJ:1146 · accueil:1160 · president:1170 · posteFaible:1188 · ord:1192 · ordF:1193 · objTxt:1194 · pronostic:1196 · etatDesLieux:1205 · posteFaible:1222 · prioPres:1231 · exigence:1233 · soldeMercato:1234 · valEffectif:1235 · poolObjectifs:1236 · jeunesPro:1250 · etatObj:1264 · objIcone:1265 · poidsTag:1266 · bonusBudgetPris:1268 · objectifs:1272 · phCoach:1303 · bilanCoach:1305 · choixCoach:1316 · coutsProjet:1338 · budgetEcran:1341 · libSuite:1382 · hub:1386 · hub0:1406 · brancher:1428 · finsContrat:1449 · avisCoach:1450 · demandeProlo:1456 · ficheContrats:1457 · ctxPoste:1477 · aFaire:1483 · ongletClub:1502 · ficheBureau:1519 · rangsOnze:1537 · ongletEquipe:1542 · fichePoste:1551 · onglets:1563 · nNeufs:1565 · carteDemande:1566 · courteListe:1576 · ongletRapports:1580 · ongletRecrut:1595 · carteRapport:1609 · mercatoHtml:1615 · plurDS:1627 · ongletJour:1629 · pretAcad:1640 · etatAcad:1641 · jeuneNeuf:1642 · acadNeuf:1643 · acadVu:1644 · acadBarre:1647 · acadHtml:1648 · ficheCentre:1658 · ficheJeune:1678 · ongletClubDS:1695 · ongletSaison:1706 · ficheJ:1724 · ficheScout:1763 · prixRech:1784 · prixMin:1785 · fourchTxt:1786 · fourch:1792 · nouvelleRecherche:1793 · repartir:1829 · rangVisite:1838 · quandRapport:1849 · hashC:1856 · nomAgent:1858 · nomPers:1861 · clubDe:1862 · phContact:1863 · normC:1867 · ajouterContact:1874 · chargerReseau:1875 · scoutC:1894 · contactsDS:1895 · enJeu:1897 · connaitDS:1904 · connusPar:1905 · appele:1906 · signalDS:1907 · connBtn:1909 · rumeur:1910 · tuyau:1913 · appelTuyauDS:1923 · ongletReseau:1940 · ficheContact:1953 · appelDS:1970 · demJoueursDS:1996 · ficheListe:2025 · ficheRapport:2060 · ficheCible:2136 · ficheCoach:2153 · ficheOffre:2173 · blocVraiNiveau:2191 · voirVerdict:2197 · nomMonde:2209 · ligneTransfert:2210 · ficheMonde:2211 · mondeFinSaison:2233 · blocMondeBilan:2241 · voirPourquoi:2255 · FS_SAVE:2272 · packG:2536 · unpackG:2541 · sauver:2552 · lireSauvegarde:2557 · effacerSauvegarde:2558 · reprendre:2559 · confirmerRecommencer:2564 · suite:2571 · gardesDS:2582 · estGardeDS:2583 · garderDS:2584 · joueursRepDS:2590 · repererDS:2599 · ouvertureDS:2611 · avancer:2625 · majJauges:2700 · resumeSemaine:2711 · resumeMois:2722 · decorEv:2739 · ev:2748 · lierH:2751 · ctxEvent:2757 · ecranEvent:2764 · carteEv:2785 · ficheProspect:2786 · P:2804 · evenements:2805 · evVenteCoach:2862 · evDecroche:2875 · evDiscours:2894 · evTournoi:2912 · evMiSaison:2925 · evCrise:2934 · renvoyer:2944 · evPromis:2955 · evBlessure:2964 · jeuneQuiPerce:2977 · evJeune:2978 · evProlong:2989 · evPresse:2998 · evSupporters:3007 · evReval:3015 · evPrep:3024 · evStar:3032 · voirMontage:3046 · bilan:3089 · anneeDS:3160 · anFin:3161 · forceEffectif:3163 · saisonSuivante:3164 · signerAccordsEte:3236 · interSaisonHtml:3246 · moisDS:3261 · voirRappel:3262

## js/carriere.js (497 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle
- 297 · 21/12 : Mon compte : la partie, les sauvegardes, le compte Google, la confidentialité, supprimer le compte

Fonctions (nom:ligne) : h:4 · LOGO:7 · nommer:10 · choixRole:18 · lireJ:51 · ecrireJ:52 · PAY:63 · SKU:64 · btq:69 · reserver:70 · prendreReserve:71 · consommerDepart:73 · departCarriere:76 · MO:80 · nivLg:81 · repNiv:85 · clubsNiv:86 · nivClub:92 · rangDiv:95 · clubsVers:96 · genOffres:101 · mvA:125 · infoOffre:126 · carr:136 · ecrireC:138 · carrPerso:139 · offres:167 · finSaison:213 · chargerPrix:233 · btqHtml:238 · acheter:255 · brancherBoutique:274 · boutique:282 · ongletBoutique:295 · enLigne:299 · ouvrirWeb:300 · fermerCompte:302 · compte:303 · liste:353 · migrerCarriere:366 · unique:384 · labSaison:391 · choix:395 · connexionObligatoire:455 · PLUG:472 · allerVersGoogle:473

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

