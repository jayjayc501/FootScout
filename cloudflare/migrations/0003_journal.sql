-- Journal des joueurs (page /admin, 28/12) : qui s'est connecté, qui a lancé une partie, qui a joué et combien de temps.
-- Seulement les comptes connectés. Une ligne par événement ; « visite » et « jeu » s'allongent tant que le joueur est là.
create table "journal" (
  "id" integer primary key autoincrement,
  "jour" text not null,                  -- AAAA-MM-JJ (heure de Paris)
  "userId" text not null references "user" ("id") on delete cascade,
  "type" text not null,                  -- visite (le jeu est ouvert), jeu (une partie est ouverte), partie (partie lancée),
                                         -- google et ancien : repris d'avant le journal, voir plus bas
  "debut" integer not null,
  "fin" integer not null,
  "secondes" integer not null default 0, -- temps vraiment passé devant l'écran
  "nom" text,                            -- la partie : scout-xxxx, ds-xxxx, stage
  "club" text,
  "plateforme" text,                     -- web, apk
  "cle" text unique                      -- évite d'écrire deux fois le même événement
);
create index "journal_jour" on "journal" ("jour");
create index "journal_user" on "journal" ("userId", "jour");

-- Ce qui était déjà enregistré avant le journal (décembre 2026 : Paris = UTC + 1 h).
-- Les connexions Google encore connues :
insert into "journal" ("jour", "userId", "type", "debut", "fin", "cle")
select date("createdAt", '+1 hour'), "userId", 'google', cast(strftime('%s', "createdAt") as integer) * 1000, cast(strftime('%s', "createdAt") as integer) * 1000, 'google:' || "id"
from "session" where "userId" in (select "id" from "user");

-- Les jours joués, sans temps mesuré : première et dernière sauvegarde du jour.
insert into "journal" ("jour", "userId", "type", "debut", "fin", "nom", "club", "plateforme")
select "jour", "userId", 'ancien', "premier", "dernier", "role", "club", "plateforme"
from "activite" where "userId" in (select "id" from "user");

-- Les parties encore là : l'heure de départ est écrite dans leur identifiant (Date.now() en base 36, sans son premier chiffre « m »).
insert into "journal" ("jour", "userId", "type", "debut", "fin", "nom", "club", "cle")
select date(t / 1000, 'unixepoch', '+1 hour'), "userId", 'partie', t, t, "nom", "club", 'partie:' || "userId" || ':' || pid
from (
  select "userId", "nom", "club", pid,
    22 * 78364164096
    + (instr(c, substr(pid, 1, 1)) - 1) * 2176782336 + (instr(c, substr(pid, 2, 1)) - 1) * 60466176
    + (instr(c, substr(pid, 3, 1)) - 1) * 1679616 + (instr(c, substr(pid, 4, 1)) - 1) * 46656
    + (instr(c, substr(pid, 5, 1)) - 1) * 1296 + (instr(c, substr(pid, 6, 1)) - 1) * 36
    + (instr(c, substr(pid, 7, 1)) - 1) as t
  from (select "userId", "nom", "club", substr("nom", instr("nom", '-') + 1) as pid, '0123456789abcdefghijklmnopqrstuvwxyz' as c
        from "partie" where "nom" like 'scout-%' or "nom" like 'ds-%')
  where length(pid) = 12
)
where t between 1796000000000 and 1800000000000;
