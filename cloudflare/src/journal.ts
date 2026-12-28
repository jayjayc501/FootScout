/**
 * Le journal des joueurs (table « journal ») : ce qui s'écrit pendant qu'on joue. La page qui le montre est admin.ts.
 * Le jeu envoie un signe de présence au départ, à chaque changement de partie, puis chaque minute (js/ds.js, FS_SAVE).
 */

/** Au-delà de cette absence, c'est une nouvelle visite. */
const PAUSE = 10 * 60_000;
/** Durée de garde du journal, annoncée dans la politique de confidentialité. */
const GARDE = 365 * 86_400_000;

/** Jour au format AAAA-MM-JJ, heure de Paris. */
export function jourParis(t = Date.now()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(t);
}

export type Presence = { secondes: number; nom: string | null; club: string | null; plateforme: string };

/** Allonge la ligne en cours, ou en ouvre une. Le temps ajouté ne dépasse jamais le temps écoulé (deux onglets ouverts, par exemple). */
async function allonger(db: D1Database, userId: string, type: 'visite' | 'jeu', p: Presence): Promise<void> {
  const t = Date.now(), jour = jourParis(t), nom = type === 'jeu' ? p.nom : null, club = type === 'jeu' ? p.club : null;
  const r = await db
    .prepare(
      `update "journal" set "secondes" = "secondes" + min(?1, (?2 - "fin") / 1000 + 1), "fin" = ?2, "club" = coalesce(?3, "club")
       where "id" = (select "id" from "journal" where "userId" = ?4 and "jour" = ?5 and "type" = ?6 and "nom" is ?7 and "fin" > ?8
                     order by "fin" desc limit 1)`,
    )
    .bind(p.secondes, t, club, userId, jour, type, nom, t - PAUSE)
    .run();
  if (r.meta.changes) return;
  await db.batch([
    db.prepare('insert into "journal" ("jour", "userId", "type", "debut", "fin", "secondes", "nom", "club", "plateforme") values (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(jour, userId, type, t - p.secondes * 1000, t, p.secondes, nom, club, p.plateforme),
    db.prepare('delete from "journal" where "jour" < ?').bind(jourParis(t - GARDE)),
  ]);
}

export async function noterPresence(db: D1Database, userId: string, p: Presence): Promise<void> {
  await allonger(db, userId, 'visite', p);
  if (p.nom) await allonger(db, userId, 'jeu', p);
}

/** Au-delà, une ligne jouée sans internet n'est plus reprise. */
const RETARD_MAX = 60 * 86_400_000;

/** Ce qui a été joué sans internet : des lignes déjà faites par le jeu (js/serveur.js). Renvoyées deux fois, elles ne s'écrivent qu'une fois (« cle »). */
export async function noterHorsLigne(db: D1Database, userId: string, lignes: unknown[], plateforme: string, nomValide: (n: string) => boolean): Promise<void> {
  const t = Date.now(), ordres: D1PreparedStatement[] = [];
  for (const x of lignes) {
    const l = (x ?? {}) as Record<string, unknown>, { type, debut, fin, secondes } = l, nom = typeof l.nom === 'string' ? l.nom : null;
    if ((type !== 'visite' && type !== 'jeu') || typeof debut !== 'number' || typeof fin !== 'number' || typeof secondes !== 'number') continue;
    if (!(debut > t - RETARD_MAX && debut <= fin && fin <= t + 60_000 && secondes >= 0) || (type === 'jeu' && !(nom && nomValide(nom)))) continue;
    ordres.push(
      db.prepare('insert or ignore into "journal" ("jour", "userId", "type", "debut", "fin", "secondes", "nom", "club", "plateforme", "cle") values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(jourParis(debut), userId, type, Math.round(debut), Math.round(fin), Math.round(Math.min(secondes, (fin - debut) / 1000 + 1)), type === 'jeu' ? nom : null,
          type === 'jeu' && typeof l.club === 'string' ? l.club.slice(0, 80) : null, plateforme, `hors:${userId}:${type}:${nom ?? ''}:${Math.round(debut)}`),
    );
  }
  if (ordres.length) await db.batch(ordres);
}

/** L'heure de départ d'une partie est écrite dans son identifiant (Date.now() en base 36, sans son premier chiffre) : elle a pu être lancée sans internet. */
function departDe(pid: string, t: number): number {
  const reste = /^[0-9a-z]{12}$/.test(pid) ? parseInt(pid.slice(0, 7), 36) : NaN, tour = 36 ** 7;
  let d = Math.floor(t / tour) * tour + reste;
  if (d > t) d -= tour;
  return d > t - RETARD_MAX ? d : t;
}

/** Première sauvegarde d'une partie = partie lancée. Un changement de métier garde le même identifiant : ce n'est pas une nouvelle partie. */
export function noterPartie(db: D1Database, userId: string, nom: string, club: string | null): D1PreparedStatement {
  const pid = nom.includes('-') ? nom.slice(nom.indexOf('-') + 1) : nom, t = departDe(pid, Date.now());
  return db
    .prepare(
      `insert or ignore into "journal" ("jour", "userId", "type", "debut", "fin", "nom", "club", "cle")
       select ?1, ?2, 'partie', ?3, ?3, ?4, ?5, ?6
       where not exists (select 1 from "partie" where "userId" = ?2 and "nom" in (?7, ?8))`,
    )
    .bind(jourParis(t), userId, t, nom, club, `partie:${userId}:${pid}`, `scout-${pid}`, `ds-${pid}`);
}
