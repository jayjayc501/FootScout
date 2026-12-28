# Foot Scout sur Cloudflare

Le jeu est aussi servi par Cloudflare, en plus de GitHub Pages et de l'APK (qui ne changent pas).
Sur Cloudflare seulement, on gagne :

- **la connexion Google, facultative** : le jeu reste jouable sans compte, la partie reste alors sur l'appareil ;
  connecté, la partie est aussi sauvegardée en ligne et se retrouve sur un autre téléphone ou ordinateur ;
- **le journal des joueurs** sur `/admin` (réservé aux adresses de `ADMINS`) : un jour par page, une ligne par événement (compte créé, connexion,
  partie lancée, partie jouée avec le temps passé), filtre par personne. Table `journal`, écrite par `/api/presence` (signe envoyé chaque minute par
  `FS_SAVE` dans js/ds.js) et à la première sauvegarde d'une partie ; gardée un an. En bas de page : les erreurs vues par les joueurs.

## Comment c'est fait

- `cloudflare/` : un seul Worker (`src/index.ts`) qui sert les fichiers du jeu (copiés dans `cloudflare/public/` par
  `npm run preparer`) et répond à `/api/...`, `/admin`, `/connexion/google`.
- Connexion : module `connexion` du dépôt `jayjayc501/app-modules` (Better Auth), version 0.1.1 figée par son commit
  dans `cloudflare/package.json`. Page d'essai : `/test-connexion`.
- Base D1 `footscout` : `migrations/0001_comptes.sql` (copie de celle du module) puis `0002_footscout.sql`
  (parties sauvegardées en morceaux, activité, erreurs).
- Côté jeu (`index.html`, `FS_SAVE`) : le jeu demande `/api/etat`. Sur Cloudflare, la connexion Google est obligatoire (première page « Connecte-toi pour jouer », décidé par Jérome le 07/12). Sur GitHub Pages, dans l'APK ou en fichier local,
  cette adresse n'existe pas et rien ne change. Sinon : panneau « Sauvegarde en ligne » sur l'écran du choix du rôle,
  sauvegarde envoyée au serveur si connecté, la plus récente gagne (appareil ou serveur), statistiques et erreurs envoyées.
- `.github/workflows/cloudflare.yml` : test de bout en bout à chaque pull request (serveur local) ; mise en ligne à
  chaque fusion dans `main` si les secrets Cloudflare existent (base créée au premier passage, migrations, secrets).

## Secrets GitHub (Settings › Secrets and variables › Actions)

| Secret | Rôle |
|---|---|
| `CLOUDFLARE_API_TOKEN` | jeton « Modifier les Workers Cloudflare » + permission D1 · Modifier |
| `CLOUDFLARE_ACCOUNT_ID` | identifiant du compte Cloudflare |
| `ADMINS` | adresse(s) e-mail qui ouvrent `/admin`, séparées par des virgules |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | client OAuth Google **propre à Foot Scout** ; retour autorisé : `https://<adresse>/api/auth/callback/google` |

`BETTER_AUTH_SECRET` est tiré au hasard au premier passage et rangé chez Cloudflare (ne jamais le changer : tout le
monde serait déconnecté).

## Essayer chez soi

```
cd cloudflare && npm install && npm run preparer
npx wrangler d1 migrations apply DB --local
# .dev.vars : BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, ADMINS, MODE_TEST=1
npx wrangler dev   # puis : npm run tester
```
