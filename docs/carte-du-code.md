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

Fonctions (nom:ligne) : L:6 · voulue:7 · langue:8 · regles:9 · D:10 · remplir:11 · manque:17 · GROUPE:20 · parVoix:21 · tt:22

## js/clubs.js (63 lignes)

N'importe quel club du monde : profil d'un club tiré de monde.js, écran de choix du club (window.FS_CLUBS).

Sections :
- 1 · n'importe quel club du monde : son profil tiré des vrais chiffres (monde.js), et l'écran de choix

Fonctions (nom:ligne) : M:3 · h:4 · esc:5 · r1:6 · MOTS:7 · court:8 · PAYS_NOM:9 · COUL:11 · parent:12 · couleurs:13 · clair:14 · MODELES_TXT:15 · voisins:17 · tousClubs:39 · ecusson:60

## js/portraits.js (31 lignes)

Banque de visages : FS_PORTRAITS (liste des fichiers), LOOK (visages par nationalité), FS_PHOTO, FS_IMG.

Sections :
- 1 · visages : une banque de portraits réalistes (générés par IA, personnes fictives), dans portraits/

Fonctions (nom:ligne) : LOOK:7 · h:12 · usage:13

## js/commun.js (311 lignes)

Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.

Sections :
- 1 · commun scout + DS : un seul code pour ce que les deux rôles affichent pareil
- 61 · les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous…
- 92 · pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque val…

Fonctions (nom:ligne) : R:4 · virg:5 · esc:6 · mv:7 · ROLES:9 · profil:19 · profilData:21 · prix:51 · txtStats:53 · lignesStats:54 · panelStats:56 · ROLE_VISE:58 · roleTxt:59 · roleTag:60 · METAUX:65 · NIV0:66 · palier:67 · decoupe:68 · nomPalier:69 · etoile:70 · etTexte:89 · etoilesQ:91 · PICTOS:93 · picto:133 · decor:137 · iniJ:140 · ligneP:142 · SVG_DIA:145 · SVG_FELE:146 · SVG_LOUPE:147 · sig:148 · jauge15:150 · posteB:151 · gabarit:153 · enteteJoueur:155 · nomCourt:159 · statut:160 · TUI:164 · PCT:165 · tuiles:167 · ligueDe:168 · natDe:169 · divCourt:171 · carteJoueur:172 · haut:201 · drapeau:203 · bilanHaut:205 · faits:206 · c10:208 · noteRel:209 · noteFiab:210 · notesC:211 · visageC:213 · carteContact:214 · enteteContact:215 · telHaut:216 · bulle:217 · tuyChip:220 · tuyBloc:221 · tuyFil:223 · tuyAppel:224 · pick1:225 · tuyTxt:227 · tourCourt:229 · tourLong:230 · coupeStatut:231 · scoreM:232 · scoreData:266 · evolGarde:268 · celluleGarde:273 · reperage:274 · ouvertureHtml:280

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

Fonctions (nom:ligne) : rnd:4 · gauss:5 · pick:6 · shuffle:7 · clamp:8 · esc:10 · w:34 · chanceVu:35 · niveau:36 · fenetre:101 · fixerFenetres:104 · M:105 · HIV:109 · sem:113 · periode:114 · H:116 · quand:117 · mv:118 · declin:121 · verite:122 · tranche:123 · feeder:131 · valeur:132 · N:133 · genJoueur:136 · L:137 · prenom:138 · v:144 · d0:146 · nv:148 · pot:149 · traits:150 · h:153 · r:156 · gaucher:157 · J:158 · st:176 · titreP:182 · cleDe:188 · eclairs:189 · L:190 · m:192 · hs:201 · calendrier:204 · L:206 · n:207 · tour:208 · r:211 · coupeDe:220 · W:221 · x:222 · dom:223 · matchDe:226 · s:227 · L:229 · cp:230 · joue:233 · officiel:246 · autres:248 · h:249 · quotaS:265 · P:266 · estEtr:270 · quotaPlein:271 · quotaLigne:272 · jokerOuvert:274 · suivrePerso:277 · J:278 · D:279 · Dp:281 · moisK:295 · actFaites:296 · actRest:297 · phaseSaison:298 · prochainMercatoJ:299 · debutMoisSuivant:301 · sauterMois:302 · cible:303 · lgDuClub:308 · matchClub:309 · joueursAdv:311 · liguesZone:317 · joueursRep:318 · ouvertureGardes:324 · L:325 · estPerso:334 · persoDe:335 · mesSuivis:336 · retirerPerso:337 · genDemandes:338 · types:339 · prev:340 · budgetSaison:356 · envDe:360 · envJ:371 · creerDossier:372 · centre:374 · cands:376 · D:382 · ouvrirDossier:400 · etatNeuf:406 · e:407 · focus:419 · genPiste:425 · p:427 · aPriori:471 · tierOf:472 · remplir:538 · htier:539 · moralFx:543 · fourchette:544 · o:545 · m:547 · hw:549 · ap:551 · fourchetteHors:555 · o:556 · sw:558 · m:560 · ETV:566 · etH:567 · etA:568 · etT:569 · certi:570 · coul:571 · niveauFourchette:572 · lo:573 · ap:575 · hw:577 · statutTrait:580 · t:581 · preuves:583 · titrePers:657 · agentDe:671 · aParle:674 · pickV:706 · hashI:710 · visageI:711 · o:712 · L:713 · libres:715 · interDe:718 · look:722 · nomF:723 · fam:724 · foot:725 · nFam:726 · ids:727 · prof:728 · L:729 · roleI:743 · photoI:744 · avaI:745 · connaissent:747 · e:748 · signalReseau:751 · connusDe:754 · appeler:756 · D:757 · L:760 · garderContact:765 · profilDe:795 · questionsDossier:806 · Q:807 · notes:809 · tp:815 · ouverts:822 · evenementsDu:823 · ev:824 · semaineHtml:833 · s:834 · finJour:844 · forceClub:848 · tierCtx:850 · probasMatch:852 · fa:853 · pois:854 · Q:855 · v:856 · t:859 · preparerMatch:862 · K:863 · formeSd:864 · formeJour:865 · notes:866 · pied:896 · C:908 · fix:920 · all:921 · evts:923 · tri:926 · sequencesPiste:932 · tierOf:933 · keys:934 · notes:935 · nmL:949 · sigDe:953 · pictoDe:955 · pastille:965 · picto:979 · noterTrait:980 · jt:988 · wob:989 · p:990 · d:991 · l:993 · seg:996 · curve:997 · circ:998 · el:999 · encre:1000 · t:1001 · croix:1015 · fleche:1016 · angle:1017 · terrain:1020 · m:1022 · defs:1023 · pl:1029 · cage:1043 · annot:1050 · couleurPitch:1051 · couleurTier:1052 · dessiner:1058 · g:1060 · p:1062 · k:1063 · DEF:1064 · ly:1065 · sv:1066 · cx:1067 · P:1068 · it:1069 · run:1070 · opp:1071 · A:1072 · C:1073 · B:1074 · X:1075 · Xp:1076 · O:1077 · touche:1078 · tirSurCage:1209 · ti:1210 · p:1212 · it:1214 · lab:1216 · famille:1222 · ks:1223 · vus:1224 · ap:1226 · c:1227 · lo:1228 · opa:1231 · bande:1232 · was:1233 · b:1234 · ligne:1237 · val:1238 · carteFamilles:1242 · brancherFamilles:1256 · ouvert:1257 · caractere:1265 · repere:1274 · recoAttendue:1276 · conf:1280 · envoyerRapport:1281 · signature:1289 · K:1290 · mise:1299 · ag:1304 · p0:1305 · credDe:1310 · finirSignature:1311 · K:1312 · fam:1315 · sc:1318 · argumentsNego:1332 · K:1333 · fa:1335 · negoDS:1350 · n:1351 · jouerArg:1355 · n:1356 · planB:1369 · sixMois:1385 · K:1386 · f:1389 · n6:1390 · newsDue:1397 · nouvelle:1399 · K:1401 · vu:1402 · q:1403 · tier:1415 · MJ:1416 · nb:1417 · ligneNouvelle:1421 · l:1422 · momentsDe:1426 · jugement:1427 · K:1428 · gain:1429 · L:1430 · cl:1432 · RV:1433 · att:1435 · bonusB:1437 · rep:1447 · eclairMarque:1453 · valPalier:1461 · transmettre:1462 · recrute:1463 · star:1464 · r:1466 · deuxiemeAvis:1477 · col:1481 · envoyerFin:1484 · avis2Bulle:1493 · a:1494 · k:1495 · msgDS:1499 · K:1500 · faux:1501 · rapportAuto:1510 · nf:1515 · icon:1537 · dateDe:1541 · jourLong:1542 · jourCourt:1543 · zoneTxt:1544 · eur:1546 · titre:1547 · barsNiv:1549 · jPlus:1550 · dl:1551 · prochainMatchDe:1552 · virg:1561 · ini:1562 · lignesHtml:1563 · cap:1564 · jm:1565 · tagJ:1566 · H1:1567 · SH:1568 · tile:1569 · on:1570 · pctN:1571 · plur:1572 · posteNom:1573 · roleD:1575 · specScout:1586 · m:1587 · ajoute:1588 · sauverScout:1593 · W:1596 · F:1600 · confirmerRecommencerScout:1604 · reprendreScout:1610 · lire:1628 · avec:1629 · nfDe:1630 · nObs:1631 · vuJouer:1632 · vuEnVrai:1633 · statutDe:1634 · peutActiver:1635 · activer:1636 · ecarter:1641 · courses:1648 · courseUrg:1658 · courseTag:1659 · confirmer:1660 · barre:1668 · top:1669 · cache:1678 · t:1680 · foot:1685 · ecran:1692 · y:1693 · aller:1700 · retour:1701 · refaire:1702 · suite:1706 · six:1719 · nw:1721 · sauter:1725 · debug:1737 · prochaine:1738 · L:1739 · besoin:1752 · reperes:1754 · memePosteOuvert:1764 · prixTag:1765 · statsDe:1768 · nivMoi:1769 · lignesStats:1770 · allerRapport:1772 · cloturer:1780 · ecrits:1781 · ligneCand:1789 · e:1791 · cpt:1792 · jm:1794 · tag:1795 · cartePiste:1799 · p:1800 · memePoste:1801 · btns:1802 · info:1806 · brancherPistes:1811 · id:1812 · joursHtml:1817 · s:1818 · adversaireDu:1826 · m:1827 · L:1828 · f:1830 · equipeType:1836 · N:1837 · niv:1838 · slots:1839 · f:1842 · joueursDuJour:1846 · L:1847 · f:1850 · sigNote:1856 · ligneNote:1857 · ligneMk:1859 · marquables:1860 · drapeau:1862 · paysDe:1863 · abrClub:1864 · marqueur:1865 · kg:1866 · kt:1872 · sx:1873 · bouger:1878 · resumeMatch:1886 · obs:1887 · bons:1888 · but:1889 · pour:1890 · cat:1891 · p:1892 · v:1893 · L:1896 · remplir2:1898 · t:1899 · accueil:1904 · arrivees:1910 · coupes:1929 · bureau:1934 · aujourdhui:1959 · actions:2002 · contacts:2042 · demandes:2050 · mesSuivis:2065 · demande:2072 · comparer:2086 · vivier:2109 · rendus:2122 · pistes:2129 · fiche:2144 · avantMatch:2207 · match:2216 · visite:2309 · entretien:2353 · rapport:2441 · nego:2507 · decision:2521 · nouvelles:2536 · six:2545 · finSaison:2553 · verite:2573 · bilan:2591 · accelere:2614 · reperer:2629 · ouverture:2641 · revue:2646 · suivis:2660 · archive:2675 · carriere:2690 · memoire:2697 · effectif:2732 · reseau:2738 · contactJ:2753 · contactG:2764 · demJoueurs:2779 · appel:2788 · tuyau:2815 · info:2827 · ficheLegere:2831 · p:2832 · ouvrirDemande:2841 · allerStade:2845 · m:2846 · suivisListe:2850 · M0:2851 · reseauDonnees:2862 · infos:2863 · REL:2864 · decisionDe:2880 · proches:2881 · N:2883 · tuyauxScout:2893 · s0:2894 · gens:2898 · c:2899 · t:2906 · donnerTuyau:2912 · v:2913 · u:2914 · txt:2929 · rumeursScout:2935 · L:2936 · indicesHtml:2945 · L:2946 · carnet:2950 · vu:2952 · gens:2960 · niveauApres:2966 · bruit:2967 · n:2970 · coteApres:2972 · ieme:2973 · ouEst:2974 · L:2976 · majEffectif:2983 · revueCalc:2989 · out:2990 · pts:2991 · recrueSaison:3029 · pari:3030 · nv:3032 · x:3033 · nouvelleSaison:3039 · gardes:3041 · p0:3048 · avant:3049 · out:3050 · clubScout:3058 · FM:3059 · mondeAvance:3060 · rangClub:3061 · ficheClassement:3062 · W:3064 · fin:3065 · T:3066 · zone:3067 · mondeFinScout:3080 · blocMondeScout:3086 · b:3087 · nom:3088 · rg:3089 · appliquerMonde:3095 · b:3096 · nom:3097 · feed:3101 · resumeAccelere:3107 · A:3108 · pos:3121 · remplirD:3125 · commencer:3126 · pc:3145 · classement:3147 · moi:3148 · autres:3149 · repRole:3153 · K:3154 · t:3156 · reponse:3159 · P:3160 · sd:3161 · lui:3162 · D:3163 · AG:3164 · scene:3324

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

Fonctions (nom:ligne) : rnd:4 · gauss:5 · pick:6 · shuffle:7 · clamp:8 · esc:10 · w:34 · chanceVu:35 · niveau:36 · eur:91 · virg:92 · zoneTxt:93 · mv:95 · pct:96 · avg:97 · ini:98 · avaJ:99 · nomc:100 · LIGNE:106 · fitRole:127 · roleVoulu:129 · fitJ:130 · fitCls:131 · fitTxt:132 · qualites:134 · ks:135 · forts:136 · faibles:137 · phyFort:165 · construireSteps:181 · C:182 · nE:183 · mH:188 · calDS:194 · fermeDS:196 · jourDS:198 · genJ:202 · L:203 · niv:204 · v:205 · style:207 · d0:209 · nv:211 · pot:212 · extrasJ:216 · signatureJ:225 · v:226 · r:236 · ambTxt:239 · tierDS:240 · observer:245 · MO:247 · ec:249 · tr:251 · fb:254 · amb:257 · jeu:258 · choix:259 · seq:260 · obsDe:264 · remontees:268 · par:269 · trSur:273 · blocVu:274 · ob:276 · L:277 · valeur:283 · salBrut:286 · setNiv:287 · vu:288 · nouvellePartie:290 · D:291 · raw:310 · cad:313 · ch:315 · clubDS:337 · syncLigues:340 · nEq:341 · jDe:343 · n:344 · calendrier:348 · ids:349 · genScouts:360 · feed:361 · types:362 · precs:363 · precVue:372 · n:373 · lo:375 · genCoach:382 · q:383 · rep:384 · sys:385 · plan:386 · mots:387 · indice:393 · genCoachs:397 · LGN:405 · planHtml:407 · pris:408 · slot:410 · rows:411 · enPlace:414 · dispo:417 · composer:418 · C:419 · horsUE:440 · quotaInfo:441 · jouerCoupesDS:443 · W:444 · rev:446 · coupesHtml:462 · ficheCoupe:463 · facteurs:469 · onze:470 · niv:471 · fits:472 · A:473 · M:474 · blesses:475 · K:476 · Q:477 · lamBut:481 · poisson:482 · jouerJournee:483 · r:484 · fx:485 · kJ:496 · last:499 · tirage:504 · statsMatch:505 · classement:511 · rang:512 · pourquoi:514 · fx:515 · C:516 · worst:518 · manque:519 · nouv:521 · rs:525 · rechType:532 · demTxt:533 · rechTete:535 · titulaireA:536 · genCandidat:537 · feed:538 · lg:539 · pr:541 · age:542 · niv:543 · J:545 · estimer:550 · sd:551 · b:552 · est:553 · potE:554 · role:555 · profVu:556 · ql:557 · c:559 · reco:560 · phrases:561 · car:565 · horizonDe:569 · sonder:575 · menteur:577 · dit:578 · agDe:581 · horizonA:582 · candidatDans:585 · J:586 · genListe:590 · out:591 · statsData:607 · rapportDe:608 · e:609 · rp:610 · prochainMercato:621 · engageOffres:622 · deficitMax:624 · dispoT:625 · alerteDeficit:628 · trop:630 · prixCls:637 · prixBadge:638 · prixMot:639 · salF:641 · coutApres:642 · proba:643 · J:644 · p:645 · envieJ:650 · contreOffre:651 · c:652 · mvt:659 · signer:660 · maxSal:668 · f:670 · contratSigne:674 · m_:675 · vendre:680 · net:682 · genOffres:693 · cands:695 · n:696 · log:709 · tickMois:710 · C:719 · verdictRecrue:746 · lignes:748 · moisDepuis:757 · semDepuis:759 · niveauConnu:761 · w:762 · c:765 · niveauH:769 · integIdx:772 · integTxt:773 · bougerInteg:774 · L:775 · noterBiais:790 · biaisVus:799 · climVal:811 · climIdx:812 · climCol:813 · photoClimat:814 · climatHtml:815 · pos:816 · budSal:821 · apresSal:823 · b:824 · apresSalTxt:827 · barre:828 · budgetsHtml:829 · b:830 · ligne:831 · staffSal:845 · salJoueurs:846 · ratio:847 · sal:848 · rev:849 · projet:852 · s:854 · onze:855 · mulPres:863 · bougerPres:864 · pIdx:867 · ETV:870 · starsH:871 · pal:872 · palR:873 · palC:874 · marge:875 · estTxt:876 · ecartTxt:885 · ecartC:886 · placeTxt:887 · js:888 · dessus:890 · a:893 · on:899 · teinterHaut:901 · premiersOnglets:903 · cadre:904 · ph:906 · bl:908 · m0:914 · nav:921 · lierDans:932 · modal:938 · m0:940 · m1:945 · fermer:948 · lienJ:949 · lienC:950 · lienS:951 · connus:953 · trouverJ:954 · ouvrirJ:955 · rp:957 · lier:961 · h:962 · vus:963 · ligneP:969 · sl:970 · st:971 · rec:974 · blocPoste:980 · js:981 · role:982 · rang:983 · jauge:990 · etoiles:991 · ligneJ:992 · tagsJ:993 · t:994 · accueil:1007 · president:1017 · P:1018 · suite_:1019 · posteFaible:1035 · ps:1036 · ord:1039 · objTxt:1040 · pronostic:1042 · onzeVu:1044 · nous:1045 · eqs:1046 · r:1047 · etatDesLieux:1051 · pr:1052 · lignes:1053 · tit:1054 · pf:1055 · posteFaible:1073 · ps:1074 · prioPres:1082 · poolObjectifs:1083 · pf:1084 · jeunesPro:1094 · etatObj:1103 · objIcone:1104 · poidsTag:1105 · objectifs:1106 · pr:1107 · pp:1108 · impos:1109 · st:1110 · draw:1111 · phCoach:1148 · bilanCoach:1150 · C:1151 · cands:1152 · choixCoach:1161 · sel:1162 · liste:1163 · draw:1165 · coutsProjet:1183 · budgetEcran:1186 · o:1187 · refus:1188 · draw:1189 · libSuite:1229 · st:1230 · hub:1233 · y:1238 · hub0:1253 · st:1256 · foot:1257 · nNeufs:1259 · seg:1260 · html:1261 · DEC:1263 · brancher:1268 · finsContrat:1288 · avisCoach:1289 · o:1290 · demandeProlo:1295 · ficheContrats:1296 · ouvert:1298 · J_:1306 · ctxPoste:1316 · js:1317 · k:1318 · aFaire:1322 · st:1323 · tile:1324 · neufs:1325 · fdc:1329 · b:1331 · vente:1334 · rest:1336 · ongletClub:1340 · st:1343 · pos:1344 · sp:1345 · b:1346 · li:1347 · ficheBureau:1358 · news:1360 · h:1361 · ongletEffectif:1374 · onze:1376 · ou:1377 · liste:1378 · equil:1379 · onglets:1388 · nNeufs:1390 · carteDemande:1391 · rps:1392 · courteListe:1401 · c:1402 · ongletRapports:1405 · TON:1407 · ligne:1408 · L:1412 · nv:1413 · vide:1414 · ongletRecrut:1420 · ouv:1421 · listeCoach:1434 · sl:1435 · lignes:1436 · manque:1443 · carteRapport:1448 · J:1449 · et:1450 · moy:1451 · mercatoHtml:1454 · L:1456 · arr:1457 · quand:1458 · ligne:1459 · tIn:1460 · plurDS:1466 · ongletSaison:1467 · cl:1468 · ficheJ:1484 · J:1485 · ouvert:1487 · sl:1488 · role:1489 · ql:1491 · tous:1492 · plans:1493 · moisClub:1494 · potS:1495 · traj:1496 · forme:1497 · lect:1498 · nc:1499 · ficheScout:1528 · s:1530 · rps:1531 · prixRech:1549 · prixMin:1550 · fourchTxt:1551 · nb:1552 · fourch:1557 · nouvelleRecherche:1558 · o:1560 · draw:1561 · repartir:1591 · libres:1592 · rangVisite:1600 · q:1601 · quandRapport:1611 · sts:1612 · hashC:1618 · nomAgent:1620 · nomPers:1623 · clubDe:1624 · phContact:1625 · normC:1629 · ajouterContact:1636 · chargerReseau:1637 · g:1638 · scoutC:1656 · contactsDS:1657 · enJeu:1659 · L:1660 · connaitDS:1666 · connusPar:1667 · appele:1668 · signalDS:1669 · connBtn:1671 · rumeur:1672 · tuyau:1675 · ouv:1678 · C:1680 · c:1681 · appelTuyauDS:1685 · t:1686 · r:1688 · J:1689 · txt:1691 · fil:1695 · ongletReseau:1701 · L:1702 · carte:1703 · poids:1704 · props:1706 · ligneJ:1707 · ficheContact:1714 · c:1716 · kn:1717 · props:1718 · tu:1719 · appelDS:1731 · sonAgent:1734 · fil:1735 · repondre:1736 · draw:1746 · demJoueursDS:1756 · c:1757 · ouv:1758 · choisis:1759 · ficheListe:1785 · r:1787 · qui:1788 · nLib:1790 · draw:1791 · ficheRapport:1820 · rp:1822 · o:1823 · draw:1824 · ficheCible:1895 · J:1897 · sc:1899 · ficheCoach:1912 · C:1914 · k:1915 · pr:1916 · lecture:1917 · jeunes:1918 · ficheOffre:1932 · of:1934 · titu:1935 · blocVraiNiveau:1950 · L:1951 · voirVerdict:1956 · v:1958 · nomMonde:1968 · ligneTransfert:1969 · ficheMonde:1970 · lg:1973 · fin:1974 · T:1975 · L:1976 · zone:1977 · mondeFinSaison:1991 · blocMondeBilan:1999 · b:2000 · nom:2001 · m:2002 · pays:2003 · chez:2004 · voirPourquoi:2013 · P:2014 · FS_SAVE:2030 · col0:2062 · col:2063 · PART:2085 · RX:2086 · slots:2087 · slot:2088 · cible:2089 · idPartie:2092 · pidDe:2093 · nouveau:2094 · choisir:2095 · etat0:2098 · etat:2099 · appareil:2110 · envoyer:2117 · dernStat:2118 · quand:2234 · brut:2236 · montre:2251 · rate:2267 · decrit:2268 · packG:2292 · W:2293 · unpackG:2297 · d:2298 · club:2300 · g:2301 · sauver:2305 · st:2308 · lireSauvegarde:2311 · effacerSauvegarde:2312 · reprendre:2313 · r:2314 · confirmerRecommencer:2318 · suite:2325 · gardesDS:2336 · estGardeDS:2337 · garderDS:2338 · r:2339 · joueursRepDS:2344 · repererDS:2353 · st:2354 · lg:2355 · ouvertureDS:2365 · st:2366 · k:2367 · L:2368 · evol:2369 · avancer:2379 · st:2380 · debutJ:2382 · nouveaux:2428 · nst:2440 · pq:2447 · majJauges:2454 · r:2455 · rt:2457 · acadMin:2460 · resumeSemaine:2465 · rs:2466 · resumeMois:2476 · r:2477 · decorEv:2494 · q:2495 · ev:2503 · lierH:2506 · vus:2507 · ctxEvent:2512 · nb:2513 · ecranEvent:2519 · js:2521 · carteEv:2540 · ficheProspect:2541 · c:2542 · s:2543 · ql:2544 · P:2559 · evenementsDebut:2560 · evenements:2567 · nst:2568 · pool:2593 · last4:2594 · crise:2597 · promis:2599 · bl:2601 · blT:2602 · dec:2613 · evVenteCoach:2624 · J:2625 · role:2628 · evDecroche:2637 · titu:2639 · cause:2640 · dit:2641 · evDiscours:2656 · tous:2658 · T:2659 · fort:2662 · evTournoi:2674 · L:2675 · ville:2676 · kids:2677 · evMiSaison:2687 · r:2688 · evCrise:2696 · C:2697 · exige:2698 · renvoyer:2706 · cands:2707 · evPromis:2717 · evBlessure:2726 · remp:2728 · jeune:2729 · evJeune:2738 · T0:2739 · J:2740 · evProlong:2749 · evPresse:2758 · evSupporters:2767 · evReval:2775 · J:2777 · evPrep:2784 · evStar:2792 · J:2794 · voirMontage:2806 · a:2807 · ob:2808 · retour:2809 · jouer:2820 · shown:2821 · boutons:2823 · encre:2829 · finir:2830 · tick:2836 · bilan:2849 · cM:2852 · r:2853 · effectif:2856 · valFin:2857 · ageM:2858 · jeunes:2859 · pres:2860 · verdict:2861 · herit:2862 · ecartes:2871 · anneeDS:2911 · anFin:2912 · forceEffectif:2914 · jeuneCentre:2916 · L:2917 · saisonSuivante:2921 · b:2923 · c:2924 · lg:2925 · rev0:2934 · ech:2937 · cs:2941 · rangRev:2942 · env:2943 · feed:2945 · garde:2951 · cad:2973 · cale:2977 · signerAccordsEte:2992 · L:2993 · interSaisonHtml:3002 · noms:3003 · F:3004

## js/carriere.js (318 lignes)

Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).

Sections :
- 2 · le choix du rôle

Fonctions (nom:ligne) : h:4 · LOGO:7 · choixRole:10 · lireJ:37 · ecrireJ:38 · btq:46 · MO:48 · divsPays:49 · palierRep:51 · clubsDuPalier:52 · d:53 · L:54 · moitie:55 · genOffres:58 · rnd:59 · O:60 · pris:62 · ajoute:63 · mvA:72 · infoOffre:73 · rev:74 · sal:75 · carr:82 · ecrireC:84 · carrPerso:85 · P:87 · C:88 · draw:89 · offres:116 · O:117 · RL:121 · nivDe:123 · ici:124 · hasard:125 · STADE:126 · img:127 · SC:128 · scenes:129 · ecart:130 · phrase:131 · kv:132 · finSaison:155 · C:156 · boutique:163 · fait:164 · draw:165 · migrerCarriere:191 · S:192 · L:194 · clubs:196 · enCarr:197 · cand:198 · unique:209 · vu:210 · choix:215 · tok:217 · METIER:218 · loc:220 · connexionObligatoire:276 · fonds:280 · erreur:285 · PLUG:293 · allerVersGoogle:294 · cookie:302 · b:307

## js/transitions.js (11 lignes)

Transitions douces entre écrans (les deux rôles).

Fonctions (nom:ligne) : m:3 · cle:4

