// Test de bout en bout du Worker de Foot Scout, lancé avec `wrangler dev` (base D1 locale, mode test e-mail + mot de passe).
// Lancement : node scripts/tester.mjs http://127.0.0.1:8787
import assert from 'node:assert/strict';

const base = (process.argv[2] ?? 'http://127.0.0.1:8787').replace(/\/$/, '');
let echecs = 0;
async function etape(nom, fn) {
  try { await fn(); console.log(`OK    ${nom}`); }
  catch (e) { echecs++; console.error(`ÉCHEC ${nom}\n      ${e instanceof Error ? e.message : String(e)}`); }
}
const json = { 'content-type': 'application/json', origin: base };
let cookie = '';
const avec = (h = {}) => ({ ...h, cookie });

await etape('le jeu est servi (index.html, monde.js, portraits)', async () => {
  const r = await fetch(`${base}/`);
  assert.equal(r.status, 200);
  assert.match(await r.text(), /Club Mercato/);
  assert.equal((await fetch(`${base}/monde.js`)).status, 200);
  for (const f of ['style.css', 'js/commun.js', 'js/recruteur.js', 'js/ds.js']) assert.equal((await fetch(`${base}/${f}`)).status, 200, f);
  assert.equal((await fetch(`${base}/icone/icone-192.png`)).status, 200);
});

await etape('sans compte : /api/etat dit « serveur, Google réglé, pas connecté »', async () => {
  const r = await fetch(`${base}/api/etat`);
  const d = await r.json();
  assert.equal(d.serveur, true);
  assert.equal(d.google, true);
  assert.equal(d.connecte, null);
  assert.equal(d.admin, false);
});

await etape('sans compte : pas de sauvegarde en ligne (401), mais les statistiques passent', async () => {
  assert.equal((await fetch(`${base}/api/partie/ds`)).status, 401);
  const s = await fetch(`${base}/api/stat`, { method: 'POST', headers: json, body: JSON.stringify({ appareil: 'appareil-de-test-1', role: 'ds', club: 'Stade de Reims', lab: 'Août · 3e' }) });
  assert.equal(s.status, 200, await s.text());
  const s2 = await fetch(`${base}/api/stat`, { method: 'POST', headers: json, body: JSON.stringify({ appareil: 'appareil-de-test-1', role: 'ds', club: 'Stade de Reims', lab: 'Septembre · 2e' }) });
  assert.equal(s2.status, 200);
  const mauvais = await fetch(`${base}/api/stat`, { method: 'POST', headers: json, body: JSON.stringify({ appareil: 'x', role: 'pirate' }) });
  assert.equal(mauvais.status, 400);
});

await etape('une erreur vue par un joueur est enregistrée', async () => {
  const r = await fetch(`${base}/api/erreur`, { method: 'POST', headers: json, body: JSON.stringify({ appareil: 'appareil-de-test-1', message: 'x is undefined (ligne 12)', ecran: 'Le club' }) });
  assert.equal(r.status, 200);
});

await etape('un autre site ne peut pas écrire (origine refusée)', async () => {
  const r = await fetch(`${base}/api/stat`, { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://pirate.example' }, body: '{}' });
  assert.equal(r.status, 403);
});

await etape('« Se connecter avec Google » part vers Google avec le bon retour', async () => {
  const r = await fetch(`${base}/connexion/google`, { redirect: 'manual' });
  assert.equal(r.status, 302);
  const g = new URL(r.headers.get('location'));
  assert.equal(g.hostname, 'accounts.google.com');
  assert.equal(g.searchParams.get('redirect_uri'), `${base}/api/auth/callback/google`);
  assert.ok(r.headers.getSetCookie().length > 0, 'cookie d’état posé');
});

await etape('APK : « Se connecter avec Google » demande un retour vers clubmercato://connecte', async () => {
  const r = await fetch(`${base}/connexion/google?appli=1`, { redirect: 'manual' });
  assert.equal(r.status, 302, await r.text());
  assert.equal(new URL(r.headers.get('location')).hostname, 'accounts.google.com');
});

await etape('APK : une session reçue par l’appli est posée dans le jeu, une fausse est refusée', async () => {
  const s = await fetch(`${base}/api/auth/sign-up/email`, { method: 'POST', headers: json, body: JSON.stringify({ email: 'apk@test.fr', password: 'motdepasse-de-test', name: 'Apk' }) });
  const setCookie = s.headers.getSetCookie().join(', ');
  const r = await fetch(`${base}/connexion/appli?cookie=${encodeURIComponent(setCookie)}`, { redirect: 'manual' });
  assert.equal(r.status, 302);
  assert.equal(r.headers.get('location'), `${base}/`);
  const c = r.headers.getSetCookie().map((x) => x.split(';')[0]).join('; ');
  const d = await (await fetch(`${base}/api/etat`, { headers: { cookie: c } })).json();
  assert.equal(d.connecte.email, 'apk@test.fr');
  const faux = await fetch(`${base}/connexion/appli?cookie=${encodeURIComponent('better-auth.session_token=faux.faux')}`, { redirect: 'manual' });
  assert.match(faux.headers.get('location'), /connexion=erreur/);
  assert.equal(faux.headers.getSetCookie().length, 0);
});

await etape('/admin sans être connecté renvoie vers la connexion', async () => {
  const r = await fetch(`${base}/admin`, { redirect: 'manual' });
  assert.equal(r.status, 302);
  assert.match(r.headers.get('location'), /\/connexion\/google\?retour=\/admin$/);
});

await etape('connexion (mode test) puis /api/etat connecté et admin', async () => {
  const r = await fetch(`${base}/api/auth/sign-up/email`, { method: 'POST', headers: json, body: JSON.stringify({ email: 'admin@test.fr', password: 'motdepasse-de-test', name: 'Admin Test' }) });
  assert.equal(r.status, 200, await r.text());
  cookie = r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  const d = await (await fetch(`${base}/api/etat`, { headers: avec() })).json();
  assert.equal(d.connecte.email, 'admin@test.fr');
  assert.equal(d.admin, true);
});

const grosse = 'x'.repeat(2_000_000); // plus grand qu'une ligne D1 : rangé en morceaux
await etape('sauvegarde en ligne : écrire, relire (en morceaux), refuser une plus ancienne', async () => {
  const w = await fetch(`${base}/api/partie/ds`, { method: 'PUT', headers: avec(json), body: JSON.stringify({ at: 2000, club: 'Stade de Reims', lab: 'Août · 3e', z: 0, s: grosse }) });
  assert.equal(w.status, 200, await w.text());
  const { partie } = await (await fetch(`${base}/api/partie/ds`, { headers: avec() })).json();
  assert.equal(partie.at, 2000);
  assert.equal(partie.club, 'Stade de Reims');
  assert.equal(partie.s.length, grosse.length);
  const vieille = await fetch(`${base}/api/partie/ds`, { method: 'PUT', headers: avec(json), body: JSON.stringify({ at: 1000, z: 0, s: 'ancienne' }) });
  assert.equal(vieille.status, 409);
  const neuve = await fetch(`${base}/api/partie/ds`, { method: 'PUT', headers: avec(json), body: JSON.stringify({ at: 3000, z: 0, s: 'petite' }) });
  assert.equal(neuve.status, 200);
  const relue = await (await fetch(`${base}/api/partie/ds`, { headers: avec() })).json();
  assert.equal(relue.partie.s, 'petite');
  // plusieurs carrières en parallèle
  assert.equal((await fetch(`${base}/api/partie/ds-abc123`, { method: 'PUT', headers: avec(json), body: JSON.stringify({ at: 4000, club: 'FC Nantes', lab: 'Juillet · 5e', z: 0, s: 'deuxieme' }) })).status, 200);
  const liste = await (await fetch(`${base}/api/parties`, { headers: avec() })).json();
  assert.deepEqual(liste.parties.map((p) => p.nom).sort(), ['ds', 'ds-abc123']);
  assert.equal((await (await fetch(`${base}/api/partie/ds`, { headers: avec() })).json()).partie.s, 'petite');
  assert.equal((await fetch(`${base}/api/partie/inconnue`, { headers: avec() })).status, 404);
});

await etape('journal : présence (temps ajouté, bornée au temps écoulé), partie lancée une seule fois', async () => {
  const p = (corps, h = avec(json)) => fetch(`${base}/api/presence`, { method: 'POST', headers: h, body: JSON.stringify(corps) });
  assert.equal((await p({ secondes: 0, nom: null }, json)).status, 401);
  assert.equal((await p({ secondes: 0, nom: 'pirate' })).status, 400);
  assert.equal((await p({ secondes: 0, nom: null, plateforme: 'web' })).status, 200);
  assert.equal((await p({ secondes: 300, nom: 'ds-abc123', club: 'FC Nantes', plateforme: 'web' })).status, 200);
  assert.equal((await p({ secondes: 600, nom: 'ds-abc123', club: 'FC Nantes', plateforme: 'web' })).status, 200);
  // changement de métier : même identifiant, pas une nouvelle partie
  assert.equal((await fetch(`${base}/api/partie/scout-abc123`, { method: 'PUT', headers: avec(json), body: JSON.stringify({ at: 5000, club: 'Pau FC', lab: 'x', z: 0, s: 'a' }) })).status, 200);
});

await etape('28/12 : partie avancée sur deux appareils : refusée si le serveur a bougé, acceptée si on part de sa version', async () => {
  const put = (corps) => fetch(`${base}/api/partie/ds-deux1`, { method: 'PUT', headers: avec(json), body: JSON.stringify({ z: 0, s: 'a', ...corps }) });
  assert.equal((await put({ at: 1000 })).status, 200);
  assert.equal((await put({ at: 2000, base: 1000 })).status, 200);
  const r = await put({ at: 3000, base: 1000 }); // l'autre appareil, sans internet, ne connaissait que 1000
  assert.equal(r.status, 409);
  assert.equal((await r.json()).plusRecente, 2000);
  assert.equal((await put({ at: 2000, base: 1000 })).status, 200, 'renvoi de la même version (réponse perdue)');
  assert.equal((await put({ at: 1500, base: 2000 })).status, 200, 'choix du joueur, même si son heure retarde');
  assert.equal((await fetch(`${base}/api/partie/ds-deux1`, { method: 'DELETE', headers: avec(json) })).status, 200);
});

await etape('28/12 : journal joué sans internet : écrit à son heure, une seule fois ; le faux est ignoré', async () => {
  const t = Date.now(), l = { type: 'jeu', nom: 'scout-hors1', club: 'Le Mans', debut: t - 400000, fin: t - 100000, secondes: 9999 };
  const envoi = (lignes, h = avec(json)) => fetch(`${base}/api/journal`, { method: 'POST', headers: h, body: JSON.stringify({ plateforme: 'apk', lignes }) });
  assert.equal((await envoi([l], json)).status, 401);
  assert.equal((await envoi('x')).status, 400);
  for (let i = 0; i < 2; i++) assert.equal((await envoi([l, { ...l, nom: 'pirate' }, { ...l, debut: t + 9e6, fin: t + 9e6 }, null])).status, 200);
});

await etape('28/12 : la connexion est prolongée à chaque ouverture (90 jours)', async () => {
  const r = await fetch(`${base}/api/etat`, { headers: avec() });
  assert.ok(r.headers.getSetCookie().some((x) => /session_token=.+Max-Age=7776000/.test(x)));
});

await etape('effacer une partie en ligne', async () => {
  await fetch(`${base}/api/partie/scout`, { method: 'PUT', headers: avec(json), body: JSON.stringify({ at: 1, z: 0, s: 'a' }) });
  assert.equal((await fetch(`${base}/api/partie/scout`, { method: 'DELETE', headers: avec(json) })).status, 200);
  const { partie } = await (await fetch(`${base}/api/partie/scout`, { headers: avec() })).json();
  assert.equal(partie, null);
});

await etape('page /admin : le journal du jour, le filtre par personne, un autre jour, les erreurs', async () => {
  const r = await fetch(`${base}/admin`, { headers: avec() });
  assert.equal(r.status, 200);
  const t = await r.text();
  assert.match(t, /Journal des joueurs/);
  assert.match(t, /Compte créé/);
  assert.match(t, /Connexion/);
  assert.match(t, /directeur sportif, FC Nantes/);
  assert.match(t, /Joue en ce moment · 5 min/);
  assert.equal(t.match(/recruteur, Le Mans · .* · sans internet/g)?.length, 1);
  assert.match(t, /A joué · 5 min/);
  assert.equal(t.match(/<b>Partie lancée<\/b>/g).length, 4, 'ds, ds-abc123, ds-deux1, scout ; pas scout-abc123');
  assert.match(t, /apk@test\.fr<\/small>/);
  const id = t.match(/<option value="([^"]+)">Apk /)[1];
  const f = await (await fetch(`${base}/admin?qui=${id}`, { headers: avec() })).text();
  assert.match(f, /apk@test\.fr<\/small>/);
  assert.doesNotMatch(f, /admin@test\.fr<\/small>/);
  assert.match(await (await fetch(`${base}/admin?jour=2026-12-01`, { headers: avec() })).text(), /Rien ce jour-là/);
  assert.match(t, /x is undefined/);
});

await etape('un compte qui n’est pas admin n’entre pas sur /admin', async () => {
  const r = await fetch(`${base}/api/auth/sign-up/email`, { method: 'POST', headers: json, body: JSON.stringify({ email: 'joueur@test.fr', password: 'motdepasse-de-test', name: 'Joueur' }) });
  const c = r.headers.getSetCookie().map((x) => x.split(';')[0]).join('; ');
  assert.equal((await fetch(`${base}/admin`, { headers: { cookie: c } })).status, 403);
  // et il ne voit pas la partie d'un autre
  const { partie } = await (await fetch(`${base}/api/partie/ds`, { headers: { cookie: c } })).json();
  assert.equal(partie, null);
});

await etape('21/12 : politique de confidentialité et page de suppression du compte (liens de la fiche Google Play)', async () => {
  const r = await fetch(`${base}/confidentialite`);
  assert.equal(r.status, 200);
  assert.match(await r.text(), /Politique de confidentialité/);
  const s = await fetch(`${base}/compte/supprimer`);
  assert.equal(s.status, 200);
  assert.match(await s.text(), /Se connecter avec Google/);
  assert.equal((await fetch(`${base}/api/compte/supprimer`, { method: 'POST', headers: json })).status, 401);
});

await etape('27/12 : conditions générales et mentions légales (brouillons, les blancs se voient)', async () => {
  for (const [url, titre] of [['/conditions', /Conditions générales/], ['/mentions-legales', /Mentions légales/]]) {
    const r = await fetch(base + url), t = await r.text();
    assert.equal(r.status, 200);
    assert.match(t, titre);
    assert.match(t, /à compléter/);
    assert.match(t, /noindex/);
  }
});

await etape('21/12 : supprimer son compte efface le compte et ses sauvegardes', async () => {
  const r = await fetch(`${base}/api/auth/sign-up/email`, { method: 'POST', headers: json, body: JSON.stringify({ email: 'parti@test.fr', password: 'motdepasse-de-test', name: 'Parti' }) });
  const c = r.headers.getSetCookie().map((x) => x.split(';')[0]).join('; ');
  assert.equal((await fetch(`${base}/api/partie/scout-zz1`, { method: 'PUT', headers: { ...json, cookie: c }, body: JSON.stringify({ at: 5, club: 'Quilmes', lab: 'x', z: 0, s: 'a' }) })).status, 200);
  assert.equal((await fetch(`${base}/api/compte/supprimer`, { method: 'POST', headers: { ...json, origin: 'https://pirate.example', cookie: c } })).status, 403);
  const d = await fetch(`${base}/api/compte/supprimer`, { method: 'POST', headers: { ...json, cookie: c } });
  assert.equal(d.status, 200, await d.text());
  assert.ok(d.headers.getSetCookie().some((x) => /Max-Age=0/.test(x)), 'cookies effacés');
  const e = await (await fetch(`${base}/api/etat`, { headers: { cookie: c } })).json();
  assert.equal(e.connecte, null);
  const again = await fetch(`${base}/api/auth/sign-in/email`, { method: 'POST', headers: json, body: JSON.stringify({ email: 'parti@test.fr', password: 'motdepasse-de-test' }) });
  assert.notEqual(again.status, 200, 'le compte existe encore');
});

console.log(echecs ? `\n${echecs} échec(s)` : '\nTout est bon.');
process.exit(echecs ? 1 : 0);
