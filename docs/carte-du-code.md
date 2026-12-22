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

## js/commun.js (549 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 63 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 94 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…
- 345 · 15/12 : la vie du club, commune au recruteur et au DS
- 402 · 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS)
- 465 · 20/12 (lot D) : le Club COMMUN au recruteur et au DS : la même barre d'onglets, le même onglet Club

## js/son.js (63 lignes)

Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision ; réglages dans Mon compte (carriere.js). Fichiers dans son/.

## js/recruteur.js (3847 lignes)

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
- 2025 · les écrans
- 2858 · Bureau : joueurs suivis, carrière, offres
- 2932 · 15/12 : l'onglet Club : classement, objectif, dernier match (tes recrues en avant), tes recrues, équipe type,…
- 3022 · Réseau : un carnet de contacts
- 3251 · plusieurs saisons : ce que deviennent les joueurs
- 3373 · le monde du scout : la vraie division de ton club
- 3438 · 15/12 : ton club (onglet Club)

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · fenetre:103 · fixerFenetres:106 · HIV:111 · sem:115 · periode:116 · H:118 · quand:119 · mv:120 · declin:123 · verite:124 · tranche:125 · feeder:133 · valeur:134 · genJoueur:138 · titreP:185 · cleDe:191 · eclairs:192 · hs:204 · calendrier:207 · coupeDe:223 · matchDe:229 · quotaS:268 · estEtr:273 · quotaPlein:274 · quotaTag:276 · jokerOuvert:278 · suivrePerso:281 · moisK:300 · actFaites:301 · preMercato:303 · actRest:306 · phaseSaison:307 · prochainMercatoJ:308 · debutMoisSuivant:311 · sauterMois:312 · prochainMatchJ:318 · sauterMatch:319 · lgDuClub:326 · matchClub:327 · joueursAdv:329 · liguesZone:335 · joueursRep:336 · ouvertureGardes:342 · estPerso:352 · persoDe:353 · mesSuivis:354 · retirerPerso:355 · genDemandes:360 · hiverAssure:383 · avanceDue:391 · demandesEte:392 · budgetSaison:397 · resteClub:402 · envDe:407 · envJ:417 · creerDossier:418 · absorberGardes:442 · ouvrirDossier:452 · etatNeuf:458 · focus:471 · genPiste:477 · aPriori:523 · tierOf:524 · remplir:590 · htier:591 · moralFx:595 · fourchette:596 · fourchetteHors:607 · ETV:618 · etH:619 · etA:620 · etT:621 · certi:622 · coul:623 · niveauFourchette:624 · statutTrait:632 · titrePers:710 · agentDe:724 · aParle:727 · pickV:756 · enjeuQ:773 · hashI:774 · interDe:777 · roleI:805 · photoI:806 · avaI:807 · connaissent:809 · signalReseau:813 · connusDe:816 · appeler:818 · garderContact:827 · profilDe:857 · questionsDossier:868 · ouverts:884 · evenementsDu:885 · semaineHtml:895 · finJour:906 · forceClub:910 · tierCtx:912 · probasMatch:914 · preparerMatch:924 · sequencesPiste:1003 · nmL:1020 · sigDe:1024 · pictoDe:1026 · pastille:1036 · picto:1050 · noterTrait:1051 · jt:1059 · wob:1060 · seg:1067 · curve:1068 · circ:1069 · el:1070 · encre:1071 · croix:1086 · fleche:1087 · angle:1088 · terrain:1091 · cage:1114 · annot:1121 · couleurPitch:1122 · couleurTier:1123 · dessiner:1129 · tirSurCage:1280 · famille:1293 · opa:1302 · bande:1303 · ligne:1308 · carteFamilles:1313 · brancherFamilles:1327 · caractere:1336 · repere:1345 · recoAttendue:1347 · conf:1353 · envoyerRapport:1354 · signature:1362 · credDe:1389 · finirSignature:1390 · argumentsNego:1411 · negoDS:1429 · jouerArg:1434 · planB:1448 · sixMois:1475 · newsDue:1487 · nouvelle:1489 · ligneNouvelle:1511 · momentsDe:1516 · jugement:1517 · valPalier:1556 · transmettre:1557 · deuxiemeAvis:1574 · envoyerFin:1584 · avis2Bulle:1593 · msgDS:1600 · rapportAuto:1617 · icon:1644 · dateDe:1647 · jourLong:1648 · zoneTxt:1650 · eur:1652 · titre:1653 · barsNiv:1655 · jPlus:1656 · dl:1657 · prochainMatchDe:1658 · virg:1667 · ini:1668 · lignesHtml:1669 · cap:1670 · jm:1671 · tagJ:1672 · H1:1673 · SH:1674 · tile:1675 · on:1676 · pctN:1677 · plur:1678 · posteNom:1679 · roleD:1681 · specScout:1692 · sauverScout:1699 · confirmerRecommencerScout:1709 · reprendreScout:1715 · lire:1733 · avec:1734 · nfDe:1735 · nObs:1736 · vuJouer:1737 · vuEnVrai:1738 · statutDe:1739 · peutActiver:1740 · activer:1741 · ecarter:1746 · courses:1753 · courseUrg:1768 · courseTag:1769 · confirmer:1770 · barre:1778 · foot:1797 · ecran:1804 · aller:1812 · retour:1813 · refaire:1814 · suite:1818 · sauter:1846 · debug:1858 · besoin:1873 · reperes:1875 · memePosteOuvert:1885 · prixTag:1886 · statsDe:1889 · nivMoi:1890 · lignesStats:1891 · allerRapport:1893 · cloturer:1902 · ligneCand:1911 · cartePiste:1922 · brancherPistes:1934 · joursHtml:1940 · adversaireDu:1949 · slotsXI:1960 · joueursDuJour:1967 · sigNote:1977 · ligneNote:1978 · ligneMk:1980 · marquables:1981 · drapeau:1983 · paysDe:1984 · marqueur:1986 · bouger:2001 · resumeMatch:2009 · oeilOn:2028 · oeilSaison:2029 · btqHook:2031 · accueil:2035 · arrivees:2041 · coupes:2060 · bureau:2065 · aujourdhui:2084 · actions:2135 · contacts:2177 · demandes:2186 · mesSuivis:2201 · demande:2208 · comparer:2225 · vivier:2252 · rendus:2265 · pistes:2272 · fiche:2287 · avantMatch:2347 · match:2356 · visite:2452 · entretien:2496 · rapport:2609 · nego:2683 · decision:2697 · nouvelles:2712 · six:2721 · barrage:2732 · fete:2736 · finSaison:2741 · verite:2761 · bilan:2779 · accelere:2806 · reperer:2821 · ouverture:2833 · revue:2838 · suivis:2859 · archive:2874 · carriere:2889 · memoire:2896 · club:2933 · recrue:2956 · matchsSaison:2971 · tempsForts:2977 · debuts:2982 · effectif:2996 · classements:3010 · reseau:3024 · contactJ:3039 · contactG:3050 · demJoueurs:3065 · appel:3074 · tuyau:3101 · info:3113 · ficheLegere:3117 · ouvrirDemande:3127 · allerStade:3131 · suivisListe:3136 · reseauDonnees:3148 · decisionDe:3166 · proches:3167 · tuyauxScout:3179 · donnerTuyau:3198 · rumeursScout:3221 · indicesHtml:3231 · carnet:3236 · niveauApres:3252 · coteApres:3258 · ieme:3259 · ouEst:3260 · majEffectif:3269 · revueCalc:3275 · statsRecrues:3318 · recrueSaison:3328 · nouvelleSaison:3351 · clubScout:3375 · FM:3376 · mondeAvance:3377 · rangClub:3378 · ficheClassement:3379 · finOuFete:3399 · mondeFinScout:3400 · blocMondeScout:3406 · moisS:3417 · voirRappel:3418 · appliquerMonde:3425 · niveauXI:3443 · forceScout:3444 · forcerClub:3445 · placeAttendue:3452 · objectifSaison:3457 · objTexte:3461 · mesRecrues:3463 · recrueDe:3475 · nivRecrue:3484 · arriveeRecrue:3486 · resSaison:3493 · semRes:3494 · semF:3495 · equipeScout:3502 · butO:3523 · nomCle:3525 · joueDans:3534 · noteEquipe:3551 · noteEquipeSaison:3552 · matchCarte:3554 · tempsForts:3559 · debutsDus:3568 · saisonRecrue:3581 · departsRecrues:3587 · clubNeuf:3610 · departTxt:3611 · resumeAccelere:3613 · remplirD:3631 · commencer:3632 · pc:3653 · classement:3655 · repRole:3661 · reponse:3667 · scene:3832 · repCarriere:3844

## js/ds.js (3280 lignes)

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
- 1725 · fiches
- 1861 · Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît »)
- 2209 · le monde : les autres championnats, le palmarès, les transferts ailleurs
- 2266 · le temps qui avance
- 2269 · sauvegarde de la partie
- 2581 · 14/12 : hors mercato, comme le recruteur (même code commun FS_COM)
- 2737 · événements : les décisions qui pèsent
- 3045 · les extraits vidéo envoyés par les scouts
- 3090 · le bilan de fin de saison
- 3161 · la saison suivante : le même club, un an plus tard

Fonctions (nom:ligne) : rnd:5 · gauss:6 · pick:7 · shuffle:8 · clamp:9 · esc:11 · w:35 · chanceVu:36 · niveau:37 · eur:93 · virg:94 · zoneTxt:95 · mv:97 · pct:98 · avg:99 · ini:100 · avaJ:101 · nomc:102 · LIGNE:108 · fitRole:129 · roleVoulu:131 · fitJ:132 · fitCls:133 · fitTxt:134 · qualites:136 · phyFort:169 · construireSteps:185 · calDS:198 · fermeDS:200 · jourDS:202 · genJ:206 · extrasJ:221 · signatureJ:230 · ambTxt:244 · tierDS:245 · observer:250 · obsDe:269 · remontees:273 · trSur:278 · blocVu:279 · valeur:288 · kSalDe:291 · salBrut:292 · setNiv:293 · vu:294 · acadBase:301 · acadCout:302 · acadSuiv:303 · acadArrivees:304 · acadPepite:305 · acadEnt:306 · jeuneAcad:307 · entrerCentre:313 · ouvrirCentre:317 · espoirFlou:319 · espoir:320 · espoirIdx:321 · espoirChip:323 · derniereAnnee:324 · salPro:325 · monterPro:327 · preter:333 · eteCentre:338 · reserviste:349 · reprendreCentre:355 · nouvellePartie:372 · clubDS:420 · syncLigues:423 · nEq:424 · jDe:426 · calendrier:431 · genScouts:443 · precVue:455 · genCoach:465 · planDe:484 · genCoachs:494 · LGN:502 · planHtml:504 · enPlace:511 · dispo:514 · onzePour:518 · coachSys:537 · systemePour:538 · composer:547 · horsUE:564 · quotaInfo:565 · jouerCoupesDS:567 · coupesHtml:588 · ficheCoupe:589 · facteurs:595 · nivMatch:609 · equipeDS:610 · equipeAdv:615 · apresMatch:617 · jouerJournee:625 · dernierMatchDS:648 · tirage:653 · classement:654 · rang:655 · pourquoi:657 · rechType:675 · demTxt:676 · rechTete:678 · titulaireA:679 · genCandidat:680 · estimer:695 · horizonDe:714 · sonder:720 · agDe:726 · horizonA:727 · candidatDans:730 · genListe:735 · statsData:752 · rapportDe:753 · prochainMercato:766 · engageOffres:767 · deficitMax:769 · dispoT:770 · alerteDeficit:773 · prixCls:782 · prixBadge:783 · prixMot:784 · salF:786 · coutApres:787 · proba:788 · envieJ:795 · contreOffre:796 · mvt:804 · signer:805 · contratSigne:819 · vendre:826 · genOffres:839 · log:855 · tickMois:856 · verdictRecrue:892 · moisDepuis:903 · semDepuis:905 · niveauConnu:907 · niveauH:915 · integIdx:918 · integTxt:919 · bougerInteg:920 · noterBiais:936 · biaisVus:945 · climVal:957 · climIdx:958 · climCol:959 · photoClimat:960 · climatHtml:961 · budSal:967 · apresSal:969 · apresSalTxt:973 · barre:974 · budgetsHtml:975 · staffSal:991 · salJoueurs:992 · ratio:993 · projet:998 · mulPres:1009 · bougerPres:1010 · pIdx:1013 · ETV:1016 · starsH:1017 · pal:1018 · palR:1019 · palC:1020 · marge:1021 · estTxt:1022 · tForme:1032 · irrJ:1033 · ecartTxt:1036 · ecartC:1037 · placeTxt:1038 · on:1050 · teinterHaut:1052 · premiersOnglets:1054 · cadre:1055 · lierDans:1083 · modal:1089 · fermer:1100 · lienJ:1101 · lienC:1102 · lienS:1103 · connus:1105 · trouverJ:1106 · ouvrirJ:1107 · lier:1114 · ligneP:1122 · blocPoste:1133 · jauge:1143 · etoiles:1144 · ligneJ:1145 · tagsJ:1146 · accueil:1160 · president:1170 · posteFaible:1188 · ord:1192 · ordF:1193 · objTxt:1194 · pronostic:1196 · etatDesLieux:1205 · posteFaible:1222 · prioPres:1231 · exigence:1233 · soldeMercato:1234 · valEffectif:1235 · poolObjectifs:1236 · jeunesPro:1250 · etatObj:1264 · objIcone:1265 · poidsTag:1266 · bonusBudgetPris:1268 · objectifs:1272 · phCoach:1303 · bilanCoach:1305 · choixCoach:1316 · coutsProjet:1338 · budgetEcran:1341 · libSuite:1382 · hub:1386 · hub0:1406 · brancher:1428 · finsContrat:1448 · avisCoach:1449 · demandeProlo:1455 · ficheContrats:1456 · ctxPoste:1476 · aFaire:1482 · ongletClub:1501 · ficheBureau:1518 · ongletEffectif:1534 · onglets:1548 · nNeufs:1550 · carteDemande:1551 · courteListe:1561 · ongletRapports:1565 · ongletRecrut:1580 · listeCoach:1594 · carteRapport:1608 · mercatoHtml:1614 · plurDS:1626 · ongletJour:1628 · pretAcad:1639 · etatAcad:1640 · jeuneNeuf:1641 · acadNeuf:1642 · acadVu:1643 · acadBarre:1646 · acadHtml:1647 · ficheCentre:1657 · ficheJeune:1677 · ongletClubDS:1694 · ongletSaison:1708 · ficheJ:1726 · ficheScout:1765 · prixRech:1786 · prixMin:1787 · fourchTxt:1788 · fourch:1794 · nouvelleRecherche:1795 · repartir:1831 · rangVisite:1840 · quandRapport:1851 · hashC:1858 · nomAgent:1860 · nomPers:1863 · clubDe:1864 · phContact:1865 · normC:1869 · ajouterContact:1876 · chargerReseau:1877 · scoutC:1896 · contactsDS:1897 · enJeu:1899 · connaitDS:1906 · connusPar:1907 · appele:1908 · signalDS:1909 · connBtn:1911 · rumeur:1912 · tuyau:1915 · appelTuyauDS:1925 · ongletReseau:1942 · ficheContact:1955 · appelDS:1972 · demJoueursDS:1998 · ficheListe:2027 · ficheRapport:2062 · ficheCible:2138 · ficheCoach:2155 · ficheOffre:2175 · blocVraiNiveau:2193 · voirVerdict:2199 · nomMonde:2211 · ligneTransfert:2212 · ficheMonde:2213 · mondeFinSaison:2235 · blocMondeBilan:2243 · voirPourquoi:2257 · FS_SAVE:2274 · packG:2538 · unpackG:2543 · sauver:2554 · lireSauvegarde:2559 · effacerSauvegarde:2560 · reprendre:2561 · confirmerRecommencer:2566 · suite:2573 · gardesDS:2584 · estGardeDS:2585 · garderDS:2586 · joueursRepDS:2592 · repererDS:2601 · ouvertureDS:2613 · avancer:2627 · majJauges:2702 · resumeSemaine:2713 · resumeMois:2724 · decorEv:2741 · ev:2750 · lierH:2753 · ctxEvent:2759 · ecranEvent:2766 · carteEv:2787 · ficheProspect:2788 · P:2806 · evenements:2807 · evVenteCoach:2864 · evDecroche:2877 · evDiscours:2896 · evTournoi:2914 · evMiSaison:2927 · evCrise:2936 · renvoyer:2946 · evPromis:2957 · evBlessure:2966 · jeuneQuiPerce:2979 · evJeune:2980 · evProlong:2991 · evPresse:3000 · evSupporters:3009 · evReval:3017 · evPrep:3026 · evStar:3034 · voirMontage:3048 · bilan:3091 · anneeDS:3162 · anFin:3163 · forceEffectif:3165 · saisonSuivante:3166 · signerAccordsEte:3238 · interSaisonHtml:3248 · moisDS:3263 · voirRappel:3264

## js/carriere.js (493 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle
- 293 · 21/12 : Mon compte : la partie, les sauvegardes, le compte Google, la confidentialité, supprimer le compte

Fonctions (nom:ligne) : h:4 · LOGO:7 · nommer:10 · choixRole:18 · lireJ:51 · ecrireJ:52 · PAY:63 · SKU:64 · btq:69 · reserver:70 · prendreReserve:71 · consommerDepart:73 · repDepart:75 · MO:76 · nivLg:77 · repNiv:81 · clubsNiv:82 · nivClub:88 · rangDiv:91 · clubsVers:92 · genOffres:97 · mvA:121 · infoOffre:122 · carr:132 · ecrireC:134 · carrPerso:135 · offres:163 · finSaison:209 · chargerPrix:229 · btqHtml:234 · acheter:251 · brancherBoutique:270 · boutique:278 · ongletBoutique:291 · enLigne:295 · ouvrirWeb:296 · fermerCompte:298 · compte:299 · liste:349 · migrerCarriere:362 · unique:380 · labSaison:387 · choix:391 · connexionObligatoire:451 · PLUG:468 · allerVersGoogle:469

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

