# Portraits des joueurs

Visages réalistes de **personnes fictives**, générés avec Kling (IA) le 6 décembre 2026, puis découpés en carrés de 256 px (WebP).
Aucun vrai joueur. Ne pas dessiner de visages à la main : on complète la banque avec de nouvelles générations.

- Les noms de fichiers disent la catégorie de départ : `eu` (Europe du Nord et de l'Ouest), `med` (Portugal, Espagne),
  `afr` (Afrique de l'Ouest), `mag` (Maghreb), `br` (Brésil), `as` (Japon, 9 visages ajoutés le 14/12) ; `y` jeune, `p` pleine carrière, `v` vétéran.
- La liste utilisée par le jeu est dans `index.html` (`window.FS_PORTRAITS`), rangée par origine puis par âge
  (jeune ≤ 21 ans, 22-29, 30 et plus).
- Chaque joueur reçoit le visage le moins utilisé de sa catégorie, selon sa nationalité (un Français peut avoir
  un visage européen, africain, maghrébin ou méditerranéen) et son âge. Il le garde ensuite (sauvegardé avec la partie).
- Pour ajouter des visages : déposer les fichiers ici et les ajouter dans `window.FS_PORTRAITS`.

## 18 décembre 2026 : 216 visages de plus
- Joueurs (126) : fichiers `<origine>-<y|p|v>2-<n>.webp` (ex. `as-y2-3.webp`), rangés dans `window.FS_PORTRAITS` selon l'âge réel de chaque visage.
- Proches, staff et agents (90) : `i/<catégorie>-<n>.webp` (10 à 27 pour mères, pères, sœurs/compagnes, frères/coéquipiers ; 10 à 18 pour staff et agents).
  Chaque visage est décrit dans `window.FS_FACES_I` (`js/portraits.js`) : origine, âge, femme ou homme. `FS_VISAGE_I` choisit un visage
  qui va avec l'origine du joueur, l'âge attendu du proche et son sexe.
- Méthode : grilles 3×3 kling-image-v2_1 (1 crédit pour 9 visages), découpe automatique.
