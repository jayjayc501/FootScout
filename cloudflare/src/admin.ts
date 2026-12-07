/**
 * Page /admin : les statistiques du jeu, lisibles sur téléphone. Fabriquée côté serveur (pas de JavaScript).
 * Tout ce qui est affiché est anonyme, sauf le nombre de comptes.
 */

const esc = (t: unknown) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function jour(decalage: number): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    Date.now() - decalage * 86_400_000,
  );
}

const heure = (t: number) =>
  new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(t);

export async function pageAdmin(db: D1Database, email: string): Promise<Response> {
  const auj = jour(0), j7 = jour(6), j30 = jour(29);
  const un = <T>(sql: string, ...v: unknown[]) => db.prepare(sql).bind(...v).first<T>();
  const tous = async <T>(sql: string, ...v: unknown[]) => (await db.prepare(sql).bind(...v).all<T>()).results;

  const appareils = (depuis: string) =>
    un<{ n: number }>('select count(distinct "appareil") as n from "activite" where "jour" >= ?', depuis);

  const [a1, a7, a30, total, comptes, comptes7, enLigne, parJour, clubs, pays, plateformes, dernieres, erreurs] = await Promise.all([
    appareils(auj),
    appareils(j7),
    appareils(j30),
    un<{ n: number }>('select count(distinct "appareil") as n from "activite"'),
    un<{ n: number }>('select count(*) as n from "user"'),
    un<{ n: number }>('select count(*) as n from "user" where "createdAt" >= ?', new Date(Date.now() - 7 * 86_400_000).toISOString()),
    un<{ n: number }>('select count(distinct "userId") as n from "partie"'),
    tous<{ jour: string; appareils: number; scout: number; ds: number; etapes: number }>(
      `select "jour", count(distinct "appareil") as appareils,
         sum(case when "role" = 'scout' then 1 else 0 end) as scout,
         sum(case when "role" = 'ds' then 1 else 0 end) as ds, sum("etapes") as etapes
       from "activite" where "jour" >= ? group by "jour" order by "jour" desc`,
      j30,
    ),
    tous<{ club: string; role: string; n: number }>(
      `select "club", "role", count(distinct "appareil") as n from "activite"
       where "jour" >= ? and "club" is not null group by "club", "role" order by n desc limit 15`,
      j30,
    ),
    tous<{ pays: string; n: number }>(
      'select coalesce("pays", \'?\') as pays, count(distinct "appareil") as n from "activite" where "jour" >= ? group by 1 order by n desc limit 10',
      j30,
    ),
    tous<{ plateforme: string; n: number }>(
      'select "plateforme", count(distinct "appareil") as n from "activite" where "jour" >= ? group by 1 order by n desc',
      j30,
    ),
    tous<{ dernier: number; role: string; club: string; lab: string; pays: string; plateforme: string; etapes: number; userId: string | null }>(
      'select "dernier", "role", "club", "lab", "pays", "plateforme", "etapes", "userId" from "activite" order by "dernier" desc limit 25',
    ),
    tous<{ at: number; message: string; ecran: string; version: string }>(
      'select "at", "message", "ecran", "version" from "erreur" order by "at" desc limit 30',
    ),
  ]);

  const chiffre = (lab: string, n: number | undefined, sous = '') =>
    `<div class="c"><b>${n ?? 0}</b><span>${lab}</span>${sous ? `<small>${sous}</small>` : ''}</div>`;
  const max = Math.max(1, ...parJour.map((d) => d.appareils));
  const role = (r: string) => (r === 'ds' ? 'DS' : 'Scout');

  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>ClubMercato · statistiques</title>
<style>
  body { font: 15px/1.45 system-ui, sans-serif; background: #0d1210; color: #eef3f0; margin: 0; padding: 20px 14px 40px; }
  main { max-width: 720px; margin: 0 auto; }
  h1 { font-size: 21px; margin: 0; } h2 { font-size: 16px; margin: 26px 0 8px; color: #9fd8b5; }
  .sous { color: #8a9890; font-size: 13px; margin: 2px 0 14px; }
  .grille { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 8px; }
  .c { background: #18201c; border-radius: 12px; padding: 10px 12px; }
  .c b { display: block; font-size: 24px; } .c span { color: #b8c4bd; font-size: 13px; } .c small { display: block; color: #7d8a83; font-size: 12px; }
  table { width: 100%; border-collapse: collapse; background: #18201c; border-radius: 12px; overflow: hidden; font-size: 13px; }
  td, th { padding: 7px 9px; text-align: left; border-bottom: 1px solid #222c27; vertical-align: top; }
  th { color: #8a9890; font-weight: 600; } td.n { text-align: right; white-space: nowrap; }
  .barre { height: 8px; background: #3ecf7a; border-radius: 4px; min-width: 2px; }
  .vide { color: #7d8a83; font-size: 13px; } .err { color: #ffb4b4; word-break: break-word; }
</style></head><body><main>
<h1>ClubMercato · statistiques</h1>
<p class="sous">Connecté : ${esc(email)} · heure de Paris · un « appareil » = un navigateur ou un téléphone, sans nom ni adresse.</p>

<div class="grille">
  ${chiffre('appareils aujourd’hui', a1?.n)}
  ${chiffre('sur 7 jours', a7?.n)}
  ${chiffre('sur 30 jours', a30?.n)}
  ${chiffre('depuis le début', total?.n)}
  ${chiffre('comptes Google', comptes?.n, `${comptes7?.n ?? 0} cette semaine`)}
  ${chiffre('sauvegardés en ligne', enLigne?.n, 'comptes avec une partie')}
</div>

<h2>Jour par jour (30 jours)</h2>
${parJour.length ? `<table><tr><th>Jour</th><th>Appareils</th><th></th><th>Scout</th><th>DS</th><th>Étapes</th></tr>
${parJour.map((d) => `<tr><td>${esc(d.jour.slice(5).split('-').reverse().join('/'))}</td><td class="n">${d.appareils}</td>
<td style="width:35%"><div class="barre" style="width:${Math.round((d.appareils / max) * 100)}%"></div></td>
<td class="n">${d.scout}</td><td class="n">${d.ds}</td><td class="n">${d.etapes}</td></tr>`).join('')}</table>` : '<p class="vide">Personne n’a encore joué sur ce serveur.</p>'}

<h2>Clubs les plus choisis (30 jours)</h2>
${clubs.length ? `<table><tr><th>Club</th><th>Rôle</th><th>Appareils</th></tr>${clubs.map((c) => `<tr><td>${esc(c.club)}</td><td>${role(c.role)}</td><td class="n">${c.n}</td></tr>`).join('')}</table>` : '<p class="vide">Rien pour l’instant.</p>'}

<h2>D’où l’on joue (30 jours)</h2>
${pays.length ? `<table><tr><th>Pays</th><th>Appareils</th></tr>${pays.map((p) => `<tr><td>${esc(p.pays)}</td><td class="n">${p.n}</td></tr>`).join('')}
${plateformes.map((p) => `<tr><td>${p.plateforme === 'apk' ? 'Appli Android' : 'Site web'}</td><td class="n">${p.n}</td></tr>`).join('')}</table>` : '<p class="vide">Rien pour l’instant.</p>'}

<h2>Dernières parties</h2>
${dernieres.length ? `<table><tr><th>Quand</th><th>Rôle</th><th>Club · où il en est</th><th>Étapes</th></tr>
${dernieres.map((d) => `<tr><td>${heure(d.dernier)}</td><td>${role(d.role)}${d.userId ? ' ·&nbsp;compte' : ''}</td>
<td>${esc(d.club)}<br><span class="vide">${esc(d.lab)} · ${esc(d.pays ?? '?')} · ${d.plateforme === 'apk' ? 'appli' : 'web'}</span></td><td class="n">${d.etapes}</td></tr>`).join('')}</table>` : '<p class="vide">Rien pour l’instant.</p>'}

<h2>Erreurs vues par les joueurs</h2>
${erreurs.length ? `<table><tr><th>Quand</th><th>Erreur</th></tr>${erreurs.map((e) => `<tr><td>${heure(e.at)}</td><td class="err">${esc(e.message)}${e.ecran ? `<br><span class="vide">${esc(e.ecran)}</span>` : ''}</td></tr>`).join('')}</table>` : '<p class="vide">Aucune erreur signalée. 👍</p>'}
</main></body></html>`;

  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}
