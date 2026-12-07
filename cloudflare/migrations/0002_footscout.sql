-- Foot Scout : tables du jeu, après celles des comptes (0001_comptes.sql, module connexion d'app-modules).

-- Sauvegardes en ligne, seulement pour les joueurs connectés (le jeu reste jouable sans compte,
-- avec la sauvegarde du navigateur). Une ligne par partie : « scout », « ds », « reseau ».
create table "partie" (
  "userId" text not null references "user" ("id") on delete cascade,
  "nom" text not null,
  "at" integer not null,          -- heure de la sauvegarde côté jeu (millisecondes), la plus récente gagne
  "club" text,
  "lab" text,                     -- « Saison 2 · Juillet », pour l'écran « Reprendre »
  "z" integer not null default 0, -- 1 = texte compressé (gzip, base64)
  "n" integer not null default 1, -- nombre de morceaux
  "majLe" integer not null,
  primary key ("userId", "nom")
);

-- Une ligne D1 est limitée en taille : la sauvegarde est rangée en morceaux.
create table "partie_morceau" (
  "userId" text not null,
  "nom" text not null,
  "i" integer not null,
  "s" text not null,
  primary key ("userId", "nom", "i")
);

-- Statistiques anonymes : un appareil = un identifiant tiré au hasard dans le navigateur (aucun nom, aucune adresse).
-- Une ligne par appareil, par jour et par rôle : combien de sauvegardes, où en est la partie.
create table "activite" (
  "jour" text not null,           -- AAAA-MM-JJ (heure de Paris)
  "appareil" text not null,
  "role" text not null,           -- scout, ds
  "userId" text,                  -- si connecté
  "club" text,
  "lab" text,
  "pays" text,                    -- pays de connexion donné par Cloudflare (FR, BE…)
  "plateforme" text,              -- web, apk
  "etapes" integer not null default 0,
  "premier" integer not null,
  "dernier" integer not null,
  primary key ("jour", "appareil", "role")
);
create index "activite_jour" on "activite" ("jour");

-- Erreurs vues par les joueurs (le message rouge du jeu), pour les retrouver sans capture d'écran.
create table "erreur" (
  "id" integer primary key autoincrement,
  "at" integer not null,
  "appareil" text,
  "message" text not null,
  "ecran" text,
  "version" text
);
create index "erreur_at" on "erreur" ("at");
