# Club Mercato : à lire avant chaque lot

- Le code est rangé par thème : **lire d'abord `docs/carte-du-code.md`** (fichier, sections, fonctions avec leur ligne), puis seulement les lignes utiles (`sed -n 'A,Bp'`), jamais un fichier entier.
- Après un lot qui ajoute ou déplace du code : `node outils/carte.mjs` (le workflow robots vérifie que la carte est à jour).
- `js/recruteur.js` et `js/ds.js` sont chacun UN bloc `{ }` : leurs `const` restent privés ; tout ce qui est commun aux deux rôles va dans `js/commun.js` (window.FS_COM), une seule fois.
- Tous les textes vont dans `textes/fr.js` (clés), jamais en dur dans le code.
- Un nouveau fichier à la racine doit être ajouté à `cloudflare/scripts/preparer.mjs` et à la copie de `.github/workflows/apk.yml`.
- Robots : `robots/` (voir docs/robots-et-apk.md) ; ils doivent rester verts (robot, parcours, voix, entretiens, monde, visuel à 360/412 px).
- Calculs (prix, budget, points, dates, offres) : `node --test tests/*.test.mjs` (2 s) ; ajouter un test pour toute règle de calcul nouvelle ou corrigée.
