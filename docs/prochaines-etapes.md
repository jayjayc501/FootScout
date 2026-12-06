# Prochaines étapes (notées le 6 décembre 2026)

Rien de tout ça n'est à faire tout de suite. On le lance une fois la mécanique du jeu stabilisée.

## 1. Une application Android (APK) : en place depuis le 6 décembre

Voir [robots-et-apk.md](robots-et-apk.md) pour la lancer et l'installer.


- L'APK est fabriqué par GitHub Actions, pas par Expo (Expo limite le nombre de builds par mois).
- On reprend la méthode déjà utilisée dans l'autre projet GitHub de Jérome.
- Le build se lance à la demande, par lot, et pas à chaque fusion.
- Entre deux lots, on continue à tester sur le prototype et sur le site public (GitHub Pages).

## 2. Tout sur Cloudflare (compte Jérome)

- **Site** : un nom de domaine dédié, servi par Cloudflare Pages, à la place de GitHub Pages.
- **Base de données** : D1, pour les comptes et les sauvegardes des parties.
- **Serveur** : Cloudflare Workers.
- **Connexion** : avec Google, en reprenant le projet GitHub de connexion Google de Jérome.
- **Admin** : une page d'administration pour voir les statistiques.
