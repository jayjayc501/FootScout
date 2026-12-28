/**
 * Page /admin : le journal des joueurs, un jour par page, tout le monde mélangé, avec un filtre par personne (28/12, Jérome).
 * Fabriquée côté serveur, lisible sur téléphone. Elle montre des noms et des adresses : réservée aux adresses de ADMINS (index.ts).
 */
import { jourParis } from './journal.ts';

const esc = (t: unknown) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const paris = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', ...o });
const HEURE = paris({ hour: '2-digit', minute: '2-digit' });
const DATE_HEURE = paris({ day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const JOUR = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const nomJour = (j: string) => { const t = JOUR.format(new Date(`${j}T12:00:00Z`)); return t[0].toUpperCase() + t.slice(1); };

function duree(s: number): string {
  if (s < 60) return 'moins d’une minute';
  const m = Math.round(s / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
}
const pluriel = (n: number, un: string, des: string) => `${n} ${n > 1 ? des : un}`;

type Compte = { id: string; name: string; email: string; createdAt: string };
type Ligne = { userId: string; type: string; debut: number; fin: number; secondes: number; nom: string | null; club: string | null; plateforme: string | null; cle: string | null };

function partie(l: Ligne): string {
  if (l.nom === 'stage') return 'stage de recruteur';
  const metier = l.nom?.startsWith('ds') ? 'directeur sportif' : 'recruteur';
  return l.club ? `${metier}, ${l.club}` : metier;
}

export async function pageAdmin(db: D1Database, email: string, params: URLSearchParams): Promise<Response> {
  const tous = async <T>(sql: string, ...v: unknown[]) => (await db.prepare(sql).bind(...v).all<T>()).results;
  const auj = jourParis();
  const demande = params.get('jour') ?? '';
  const jour = /^\d{4}-\d{2}-\d{2}$/.test(demande) && !Number.isNaN(Date.parse(demande)) ? demande : auj;

  const [comptes, joursJournal, toutesLignes, erreurs] = await Promise.all([
    tous<Compte>('select "id", "name", "email", "createdAt" from "user" order by "name" collate nocase'),
    tous<{ jour: string; userId: string }>('select distinct "jour", "userId" from "journal"'),
    tous<Ligne>('select "userId", "type", "debut", "fin", "secondes", "nom", "club", "plateforme", "cle" from "journal" where "jour" = ?', jour),
    tous<{ at: number; message: string; ecran: string }>('select "at", "message", "ecran" from "erreur" order by "at" desc limit 30'),
  ]);

  const qui = comptes.find((c) => c.id === params.get('qui')) ?? null;
  const garde = (id: string) => !qui || qui.id === id;
  const creeLe = (c: Compte) => new Date(c.createdAt).getTime();
  const parId = new Map(comptes.map((c) => [c.id, c]));
  const lignes = toutesLignes.filter((l) => garde(l.userId));
  const crees = comptes.filter((c) => garde(c.id) && jourParis(creeLe(c)) === jour);

  // les jours où il s'est passé quelque chose (pour la personne choisie), du plus récent au plus ancien
  const jours = [...new Set([auj, jour, ...joursJournal.filter((j) => garde(j.userId)).map((j) => j.jour), ...comptes.filter((c) => garde(c.id)).map((c) => jourParis(creeLe(c)))])].sort().reverse();
  const i = jours.indexOf(jour);
  const lien = (j: string, q: string | null = qui?.id ?? null) => `/admin?jour=${j}${q ? `&amp;qui=${encodeURIComponent(q)}` : ''}`;

  const maintenant = Date.now();
  const evenements: { t: number; userId: string; action: string; sous?: string }[] = crees.map((c) => ({ t: creeLe(c), userId: c.id, action: '<b>Compte créé</b>' }));
  for (const l of lignes) {
    const appli = l.plateforme === 'apk' ? 'sur l’appli' : l.plateforme ? 'sur le site' : '';
    const deA = `de ${HEURE.format(l.debut)} à ${HEURE.format(l.fin)}`;
    const e = (t: number, action: string, sous = '') => evenements.push({ t, userId: l.userId, action, sous });
    if (l.type === 'visite') {
      const joue = lignes.some((x) => x.type === 'jeu' && x.userId === l.userId && x.debut <= l.fin && x.fin >= l.debut);
      e(l.debut, 'Connexion', joue ? appli : [appli, `${duree(l.secondes)}, sans ouvrir de partie`].filter(Boolean).join(' · '));
    } else if (l.type === 'google') e(l.debut, 'Connexion avec Google');
    else if (l.type === 'partie') e(l.debut, '<b>Partie lancée</b>', partie(l));
    else if (l.type === 'jeu') {
      const enCours = maintenant - l.fin < 2 * 60_000 && !lignes.some((x) => x.type === 'jeu' && x.userId === l.userId && x.fin > l.fin);
      e(l.fin, `<b>${enCours ? 'Joue en ce moment' : 'A joué'} · ${duree(l.secondes)}</b>`, `${partie(l)} · ${deA}${l.cle?.startsWith('hors:') ? ' · sans internet' : ''}`);
    } else if (l.type === 'ancien') e(l.fin, '<b>A joué</b> · temps non mesuré', `${partie(l)} · sauvegardes ${deA}`);
  }
  evenements.sort((a, b) => b.t - a.t);

  const jeux = lignes.filter((l) => l.type === 'jeu' || l.type === 'ancien');
  // une partie jouée = une partie ouverte ce jour-là, comptée une fois ; les anciennes lignes ne connaissent que le métier
  const mesurees = new Set(jeux.filter((l) => l.type === 'jeu').map((l) => `${l.userId} ${l.nom}`));
  const metiers = new Set(jeux.filter((l) => l.type === 'jeu').map((l) => `${l.userId} ${l.nom?.split('-')[0]}`));
  const anciennes = new Set(jeux.filter((l) => l.type === 'ancien').map((l) => `${l.userId} ${l.nom}`).filter((k) => !metiers.has(k)));
  const temps = jeux.reduce((s, l) => s + l.secondes, 0);
  const resume = [
    pluriel(crees.length, 'compte créé', 'comptes créés'),
    pluriel(lignes.filter((l) => l.type === 'partie').length, 'partie lancée', 'parties lancées'),
    pluriel(mesurees.size + anciennes.size, 'partie jouée', 'parties jouées'),
    ...(temps ? [`${duree(temps)} de jeu`] : []),
  ].join(' · ');

  const option = (v: string, lab: string, choisi: boolean) => `<option value="${esc(v)}"${choisi ? ' selected' : ''}>${esc(lab)}</option>`;
  const compte = (id: string) => {
    const c = parId.get(id);
    return c ? `<a href="${lien(jour, id)}">${esc(c.name || c.email)}</a><small>${esc(c.email)}</small>` : '';
  };

  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Club Mercato · journal des joueurs</title>
<style>
  body { font: 16px/1.45 system-ui, sans-serif; background: #0d1210; color: #eef3f0; margin: 0; padding: 20px 14px 40px; }
  main { max-width: 720px; margin: 0 auto; } a { color: #9fd8b5; }
  h1 { font-size: 21px; margin: 0 0 14px; } h2 { font-size: 17px; margin: 0; text-align: center; flex: 1; }
  .nav { display: flex; align-items: center; gap: 8px; margin: 0 0 10px; }
  .nav a, .nav i { flex: none; width: 44px; height: 44px; line-height: 42px; text-align: center; font-size: 24px; font-style: normal; background: #18201c; border-radius: 12px; text-decoration: none; }
  .nav i { opacity: .3; }
  form { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 0 0 12px; }
  label { font-size: 13px; color: #a3b0a9; min-width: 0; }
  select, button { display: block; width: 100%; box-sizing: border-box; min-height: 44px; margin-top: 3px; padding: 0 10px; font: inherit; color: #eef3f0; background: #18201c; border: 1px solid #34423b; border-radius: 12px; }
  .resume { color: #c5d0ca; font-size: 14px; margin: 0 0 12px; }
  table { width: 100%; border-collapse: collapse; background: #18201c; border-radius: 12px; overflow: hidden; font-size: 15px; table-layout: fixed; }
  td, th { padding: 9px 8px; text-align: left; border-bottom: 1px solid #26322c; vertical-align: top; overflow-wrap: anywhere; }
  th { color: #a3b0a9; font-weight: 600; font-size: 13px; } .h { width: 46px; white-space: nowrap; font-variant-numeric: tabular-nums; }
  small { display: block; color: #a3b0a9; font-size: 13px; }
  .vide { color: #a3b0a9; background: #18201c; border-radius: 12px; padding: 18px 14px; margin: 0; }
  details { margin-top: 28px; } summary { cursor: pointer; padding: 10px 0; color: #a3b0a9; } .err { color: #ffb4b4; }
</style></head><body><main>
<h1>Journal des joueurs</h1>
<div class="nav">${jours[i + 1] ? `<a href="${lien(jours[i + 1])}" aria-label="Jour précédent">‹</a>` : '<i>‹</i>'}<h2>${nomJour(jour)}</h2>${i > 0 ? `<a href="${lien(jours[i - 1])}" aria-label="Jour suivant">›</a>` : '<i>›</i>'}</div>
<form method="get" action="/admin">
  <label>Jour<select name="jour" onchange="this.form.submit()">${jours.map((j) => option(j, j === auj ? 'Aujourd’hui' : nomJour(j), j === jour)).join('')}</select></label>
  <label>Personne<select name="qui" onchange="this.form.submit()">${option('', 'Tout le monde', !qui)}${comptes.map((c) => option(c.id, c.name ? `${c.name} (${c.email})` : c.email, c.id === qui?.id)).join('')}</select></label>
  <noscript><button type="submit">Afficher</button></noscript>
</form>
<p class="resume">${resume}</p>
${evenements.length ? `<table><tr><th class="h">Heure</th><th style="width:36%">Compte</th><th>Action</th></tr>
${evenements.map((e) => `<tr><td class="h">${HEURE.format(e.t)}</td><td>${compte(e.userId)}</td><td>${e.action}${e.sous ? `<small>${esc(e.sous)}</small>` : ''}</td></tr>`).join('\n')}</table>` : `<p class="vide">Rien ce jour-là${qui ? ` pour ${esc(qui.name || qui.email)}` : ''}.</p>`}

<details><summary>Erreurs vues par les joueurs (${erreurs.length})</summary>
${erreurs.length ? `<table><tr><th>Quand</th><th style="width:70%">Erreur</th></tr>${erreurs.map((e) => `<tr><td>${DATE_HEURE.format(e.at)}</td><td class="err">${esc(e.message)}${e.ecran ? `<small>${esc(e.ecran)}</small>` : ''}</td></tr>`).join('')}</table>` : '<p class="vide">Aucune erreur signalée.</p>'}
</details>
<p><small>Connecté : ${esc(email)} · heure de Paris</small></p>
</main></body></html>`;

  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } });
}
