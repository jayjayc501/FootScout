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
