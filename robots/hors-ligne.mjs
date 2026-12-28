// Robot « hors ligne » (28/12) : le jeu est DANS l'appli et se joue sans internet ; la partie part en ligne au retour du réseau.
// Il joue comme l'APK : les fichiers du jeu servis sur place (window.FS_APPLI), les appels /api par un faux CapacitorHttp qui garde les
// cookies et dont on coupe le réseau, contre le vrai serveur local (wrangler dev en MODE_TEST, voir .github/workflows/cloudflare.yml).
// Lancer : node robots/hors-ligne.mjs http://127.0.0.1:8787   (code de sortie 1 au moindre problème)
import { createRequire } from 'node:module';
import { readFile } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..'), SITE = (process.argv[2] || 'http://127.0.0.1:8787').replace(/\/$/, '');
const CAPTURES = process.argv[3] || null; // dossier : les écrans nouveaux
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2' };
const serveur = createServer((q, r) => {
  let f = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (f === '/') f = '/index.html';
  readFile(join(RACINE, f), (e, d) => {
    if (e || f.startsWith('/api/')) { r.statusCode = 404; return r.end(); }
    r.setHeader('content-type', TYPES[f.split('.').pop()] || 'application/octet-stream');
    r.end(f === '/index.html' ? String(d).replace('<head>', `<head><script>window.FS_APPLI=${JSON.stringify({ site: SITE })}</script>`) : d);
  });
});
await new Promise(ok => serveur.listen(0, '127.0.0.1', ok));
const PAGE = `http://127.0.0.1:${serveur.address().port}/`;
const browser = await chromium.launch();
let echecs = 0; const EMAIL = `hors-ligne-${Date.now()}@test.fr`, MDP = 'motdepasse-de-test';
const etape = async (nom, fn) => { try { await fn(); console.log(`✓ ${nom}`); } catch (e) { echecs++; console.log(`✗ ${nom}\n  ${e.message}`); } };
const jusqua = async (fn, quoi, ms = 15000) => { const t = Date.now(); for (;;) { if (await fn()) return; if (Date.now() - t > ms) throw new Error(`attendu : ${quoi}`); await new Promise(r => setTimeout(r, 100)); } };

// un téléphone : son stockage, ses cookies, son réseau
async function telephone(nom) {
  const T = { nom, reseau: true, perdre: 0, jar: {}, appels: [], ouvert: null, erreurs: [] };
  T.ctx = await browser.newContext({ viewport: { width: 360, height: 760 }, deviceScaleFactor: CAPTURES ? 2 : 1, locale: 'fr-FR' });
  T.page = await T.ctx.newPage();
  T.page.on('pageerror', e => T.erreurs.push(String(e.message || e).slice(0, 300)));
  await T.page.exposeFunction('__http', async o => {
    T.appels.push(`${o.method} ${o.url.replace(SITE, '')}`);
    if (!T.reseau) throw new Error('UnknownHostException');
    const r = await fetch(o.url, { method: o.method, headers: { ...o.headers, cookie: Object.entries(T.jar).map(([k, v]) => `${k}=${v}`).join('; ') }, body: o.data, redirect: 'manual' });
    for (const c of r.headers.getSetCookie()) { const m = /^([^=]+)=([^;]*)/.exec(c); if (/Max-Age=0/i.test(c)) delete T.jar[m[1]]; else T.jar[m[1]] = m[2]; }
    const t = await r.text(); if (T.perdre && o.method === 'PUT') { T.perdre--; throw new Error('réponse perdue'); }
    let data = t; try { data = JSON.parse(t); } catch (e) { /* du texte */ }
    return { status: r.status, data };
  });
  await T.page.exposeFunction('__ouvre', url => { T.ouvert = url; });
  await T.page.addInitScript(() => {
    window.FS_SANS_FORMATION = true; window.__ecoute = {};
    window.Capacitor = { Plugins: { CapacitorHttp: { request: o => window.__http(o) }, Browser: { open: o => window.__ouvre(o.url), close() {} }, App: { addListener: (n, f) => { window.__ecoute[n] = f; }, exitApp() {} } } };
  });
  T.ouvrir = async () => { await T.page.goto(PAGE); await T.page.waitForTimeout(400); };
  // relancer l'appli alors que les fichiers sont dans l'appli : la page se charge toujours, réseau ou pas
  T.connecter = async () => {
    let r = await fetch(`${SITE}/api/auth/sign-in/email`, { method: 'POST', headers: { 'content-type': 'application/json', origin: SITE }, body: JSON.stringify({ email: EMAIL, password: MDP }) });
    if (!r.ok) r = await fetch(`${SITE}/api/auth/sign-up/email`, { method: 'POST', headers: { 'content-type': 'application/json', origin: SITE }, body: JSON.stringify({ email: EMAIL, password: MDP, name: 'Hors Ligne' }) });
    const url = 'clubmercato://connecte?cookie=' + encodeURIComponent(r.headers.getSetCookie().join(', '));
    await Promise.all([T.page.waitForNavigation(), T.page.evaluate(u => { window.__ecoute.appUrlOpen({ url: u }); }, url)]); await T.page.waitForTimeout(600);
  };
  T.lancer = (role, club) => T.page.evaluate(([r, c]) => { window.FS_SAVE.nouveau(r); window[r === 'ds' ? 'FS_DS_CLUB' : 'FS_SCOUT_CLUB'](c); return window.FS_SAVE.slot(r); }, [role, club]);
  // avancer comme un joueur, jusqu'à ce que la partie soit sauvegardée de nouveau
  T.jouer = async nom => {
    const at = () => T.page.evaluate(n => (JSON.parse(localStorage.getItem('footscout-' + n + '-meta')) || {}).at || 0, nom), a = await at();
    for (let i = 0; i < 400 && await at() === a; i++) { await T.page.evaluate(() => { const v = e => e && e.offsetParent !== null && !e.disabled, B = [...document.querySelectorAll('#ov button')].filter(v), s = [...document.querySelectorAll('[data-sel]')].filter(v), m = [...document.querySelectorAll('#main button, #main .tile')].filter(e => v(e) && !e.matches('.back,.ghostlink,#dbg,#rz,[data-role-choice],#cptb')); window.__k = (window.__k || 0) + 1; const b = B[0] || (window.__k % 3 === 1 && s.find(x => !x.classList.contains('on'))) || (window.__k % 5 && ([...document.querySelectorAll('#foot button')].filter(v).pop() || document.querySelector('[data-wait],[data-repos]'))) || m[window.__k % Math.max(1, m.length)]; if (b) b.click(); }); await T.page.waitForTimeout(15); }
    assert.notEqual(await at(), a, 'la partie n\'avance plus'); return at();
  };
  T.meta = nom => T.page.evaluate(n => JSON.parse(localStorage.getItem('footscout-' + n + '-meta')), nom);
  T.noms = () => T.page.evaluate(() => window.FS_SAVE.listeLocale().map(x => x.nom).sort());
  T.reprendre = async nom => { await T.page.evaluate(() => window.FS_CHOIX()); await jusqua(() => T.page.$(`[data-rep="${nom}"]`), `${nom} dans Mes sauvegardes`); await T.page.waitForTimeout(500); await T.page.click(`[data-rep="${nom}"]`); };
  T.partieOuverte = () => jusqua(() => T.page.evaluate(() => !document.querySelector('#main .choixk') && !document.querySelector('.login') && document.querySelector('#main').innerText.length > 30), 'la partie ouverte');
  T.revenir = async () => { T.reseau = true; await T.page.evaluate(() => dispatchEvent(new Event('online'))); await jusqua(() => T.page.evaluate(() => !window.FS_SAVE.enAttente()), 'tout envoyé', 30000); };
  T.photo = async f => { if (CAPTURES) await T.page.screenshot({ path: join(CAPTURES, f + '.png') }); };
  return T;
}
const enLigne = async (T, ch) => (await fetch(SITE + ch, { headers: { cookie: Object.entries(T.jar).map(([k, v]) => `${k}=${v}`).join('; ') } })).json();
const atEnLigne = async (T, nom) => ((await enLigne(T, '/api/parties')).parties.find(p => p.nom === nom) || {}).at;

const A = await telephone('A'); let partie, dsA;
await etape('tout premier lancement sans internet : la connexion est demandée, avec la raison', async () => {
  A.reseau = false; await A.ouvrir();
  await jusqua(() => A.page.$('.cnxnet'), 'le message « il faut internet »'); await A.photo('1-premiere-fois');
  await A.page.click('#cnx'); await A.page.waitForTimeout(300); assert.equal(A.ouvert, null); assert.ok(await A.page.$('.cnxnet'));
});
await etape('avec internet : Google s\'ouvre dans le navigateur, puis l\'appli est connectée', async () => {
  A.reseau = true; await A.page.click('#cnx'); await jusqua(() => A.ouvert, 'la page Google'); assert.equal(A.ouvert, SITE + '/connexion/google?appli=1');
  await A.connecter(); assert.equal(await A.page.evaluate(() => window.FS_SRV.souvenir().email), EMAIL); assert.equal(await A.page.$('#cnx'), null);
});
await etape('une partie jouée avec internet est sauvegardée sur le compte', async () => {
  partie = await A.lancer('scout', 'Le Mans FC'); await A.jouer(partie); const at = await A.jouer(partie);
  await jusqua(async () => await atEnLigne(A, partie) === (await A.meta(partie)).at, 'la sauvegarde en ligne'); assert.ok(at);
});
await etape('sans internet : l\'appli relancée montre la partie, la reprend et la garde', async () => {
  A.reseau = false; await A.ouvrir(); await jusqua(() => A.page.$('.choixk'), 'Mes sauvegardes'); await A.page.waitForTimeout(800); await A.photo('2-sauvegardes-hors-ligne');
  await A.page.click('#cptb'); await A.page.waitForTimeout(400); await A.photo('3-compte-hors-ligne'); assert.equal(await A.page.$('#cd, #cx'), null); await A.page.click('#cpbk');
  const enL = (await A.meta(partie)).at; await A.reprendre(partie); await A.partieOuverte(); await A.jouer(partie); const at = await A.jouer(partie); assert.ok(at > enL);
  await A.ouvrir(); await A.reprendre(partie); await A.partieOuverte(); assert.ok((await A.meta(partie)).at >= at);
});
await etape('sans internet : sept parties tiennent sur le téléphone (localStorage en tient quatre)', async () => {
  dsA = await A.lancer('ds', 'Amiens SC'); await A.jouer(dsA);
  for (const c of ['US Concarneau', 'Rodez AF', 'Grenoble Foot 38', 'Le Mans FC', 'Amiens SC']) await A.jouer(await A.lancer('scout', c));
  const L = await A.noms(); assert.equal(L.length, 7); await A.ouvrir();
  for (const n of L) { const x = await A.page.evaluate(async n => { const p = await window.FS_SAVE.lire(n); return p && p.s && p.s.length; }, n); assert.ok(x > 100000, `${n} : contenu perdu (${x})`); }
});
await etape('au retour du réseau : tout part en ligne, avec le journal des heures jouées', async () => {
  assert.equal((await enLigne(A, '/api/parties')).parties.length, 1); await A.revenir();
  const srv = (await enLigne(A, '/api/parties')).parties; assert.equal(srv.length, 7);
  for (const n of await A.noms()) assert.equal(srv.find(p => p.nom === n).at, (await A.meta(n)).at, n);
  assert.ok(A.appels.includes('POST /api/journal'), 'journal envoyé');
});
await etape('une réponse perdue en route ne crée pas de faux conflit', async () => {
  await A.reprendre(partie); await A.partieOuverte(); A.perdre = 1; await A.jouer(partie); await A.jouer(partie); await A.jouer(partie);
  await A.revenir(); assert.equal(await atEnLigne(A, partie), (await A.meta(partie)).at);
});
const B = await telephone('B');
await etape('deuxième téléphone : les parties du compte y arrivent, jouables sans internet', async () => {
  await B.ouvrir(); await B.connecter(); await jusqua(async () => (await B.noms()).length === 7, 'les sept parties', 30000);
  await B.page.waitForTimeout(500); B.reseau = false; await B.ouvrir(); await B.reprendre(partie); await B.partieOuverte(); await B.jouer(partie);
});
await etape('la même partie jouée sur deux téléphones : le joueur choisit, « cet appareil » gagne partout', async () => {
  await A.jouer(partie); await jusqua(async () => await atEnLigne(A, partie) === (await A.meta(partie)).at, 'A en ligne'); const deA = await atEnLigne(A, partie);
  await B.revenir(); assert.equal(await atEnLigne(A, partie), deA, 'la partie de A est écrasée sans demander');
  await B.reprendre(partie); await jusqua(() => B.page.$('[data-ver=ici]'), 'la question'); await B.photo('4-deux-appareils');
  await B.page.click('[data-ver=ici]'); await B.partieOuverte(); await jusqua(async () => await atEnLigne(A, partie) === (await B.meta(partie)).at, 'la version de B en ligne');
  await B.jouer(partie); await jusqua(async () => await atEnLigne(A, partie) === (await B.meta(partie)).at, 'la suite de B en ligne');
});
await etape('… et « l\'autre appareil » reprend la version en ligne', async () => {
  await A.jouer(partie); await A.page.waitForTimeout(500); const deB = await atEnLigne(A, partie); assert.notEqual(deB, (await A.meta(partie)).at);
  await A.reprendre(partie); await jusqua(() => A.page.$('[data-ver=ailleurs]'), 'la question'); await A.page.click('[data-ver=ailleurs]'); await A.partieOuverte();
  await A.jouer(partie); await jusqua(async () => await atEnLigne(A, partie) === (await A.meta(partie)).at, 'A repart de la version en ligne');
});
await etape('une partie supprimée sans internet ne revient pas', async () => {
  A.reseau = false; await A.page.evaluate(n => window.FS_SAVE.effacer(n), dsA); assert.equal(await atEnLigne(A, dsA) > 0, true); await A.ouvrir(); await A.revenir();
  await jusqua(async () => !(await atEnLigne(A, dsA)), 'effacée en ligne'); assert.ok(!(await A.noms()).includes(dsA));
});
await etape('un appareil sans la partie ouverte prend la version plus récente du compte', async () => {
  await A.reprendre(partie); await A.partieOuverte(); const at = await A.jouer(partie); await A.revenir(); await B.ouvrir(); await jusqua(async () => (await B.meta(partie)).at >= at, 'la version de A sur B');
});
await etape('une carrière commencée sur un téléphone garde son parcours sur l\'autre', async () => {
  const n = await A.page.evaluate(() => { const S = window.FS_SAVE, pid = S.idPartie(); S.nouveau('scout', pid); localStorage.setItem('cm-carriere', JSON.stringify({ nom: 'Alex', nat: 'fr', pays: 'fr', rep: 42, hist: [], migre: 1, pid, slot: 'scout-' + pid, poste: { role: 'scout', nom: 'Le Mans FC' } })); window.FS_SCOUT_CLUB('Le Mans FC', { carriere: true }); return 'scout-' + pid; });
  await A.jouer(n); await A.revenir(); await jusqua(async () => await atEnLigne(A, n) === (await A.meta(n)).at, 'la carrière en ligne');
  await B.ouvrir(); await jusqua(async () => (await B.noms()).includes(n), 'la carrière sur B'); B.reseau = false; await B.ouvrir(); await B.reprendre(n); await B.partieOuverte();
  assert.deepEqual(await B.page.evaluate(() => { const C = window.FS_CARR.carr(); return [C.nom, C.rep]; }), ['Alex', 42]); await B.revenir();
});
await etape('se déconnecter : l\'appli demande de nouveau la connexion', async () => {
  await B.page.evaluate(() => window.FS_SAVE.deconnecter()); assert.equal(await B.page.evaluate(() => window.FS_SRV.souvenir()), null); await B.ouvrir(); await jusqua(() => B.page.$('#cnx'), 'la connexion');
});
for (const T of [A, B]) for (const e of new Set(T.erreurs)) { echecs++; console.log(`✗ erreur du jeu (téléphone ${T.nom}) : ${e}`); }
await browser.close(); serveur.close();
console.log(echecs ? `\n${echecs} échec(s)` : '\nTout est bon.'); process.exit(echecs ? 1 : 0);
