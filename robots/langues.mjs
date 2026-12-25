// Robot « langues » : joue les deux rôles dans une langue et relève TOUT texte affiché qui n'est pas dans cette langue
// (texte écrit en dur dans le code, texte figé dans une partie sauvegardée, nom propre sans équivalent…).
//   1. une partie commencée en français, puis reprise dans l'autre langue (les textes de la sauvegarde doivent être traduits) ;
//   2. une partie commencée directement dans l'autre langue ;
//   3. les écrans hors partie : accueil, Mon compte, boutique, création d'une partie, stage de recruteur.
// Japonais : aucun mot en lettres latines ne doit rester (sauf la petite liste PERMIS). Autres langues : aucun mot du
// vocabulaire français (textes/fr.js) absent du vocabulaire de la langue.
// Lancer : node robots/langues.mjs [--langues en,ja,es,pt,it,de] [--parties 2] [--actions 900] [--graine 1] [--paralleles 4]
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const ICI = dirname(fileURLToPath(import.meta.url)), RACINE = join(ICI, '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const LANGUES = arg('langues', 'en,ja,es,pt,it,de').split(','), PARTIES = +arg('parties', 2), ACTIONS = +arg('actions', 900), GRAINE = +arg('graine', 1), PARA = +arg('paralleles', 4);
const DOSSIER = arg('sauvegardes', null); // dossier où garder les parties françaises (pour les étudier)
const PAGE = pathToFileURL(join(RACINE, 'index.html')).href + '#rapide';

/* ---------- ce qui trahit un texte non traduit ---------- */
const textes = l => { const window = {}; new Function('window', readFileSync(join(RACINE, 'textes', l + '.js'), 'utf8'))(window); return window.FS_TEXTES[l]; };
const MOT = /[A-Za-zÀ-ÖØ-öø-ÿŒœ]{2,}/g;
const mots = T => { const s = new Set(); for (const v of Object.values(T)) for (const t of [].concat(v)) for (const m of String(t).replace(/<[^>]*>|\{[A-Za-z0-9_]+(?=[|}])/g, ' ').match(MOT) || []) s.add(m.toLowerCase()); return s; };
const FR = mots(textes('fr'));
// sigles et marques gardés tels quels en japonais
const PERMIS_JA = /^(Club|Mercato|Google|Play|Pro|Language|English|Français|vs|VS|PK|MVP|AI|EU|SNS|TV|OK|GK|RB|CB|LB|CM|AM|RM|LM|RW|LW|ST|DF|MF|FW|SB|BtoB|FC|CF|SC|AC|II|SD|No|ID|VAR|km|cm|kg|min|USA|Top)$/;
// les noms propres : ceux de la liste japonaise (elle les a tous) ; un nom connu ne compte pas comme un mot français
const NOMS = (() => { const window = {}; new Function('window', readFileSync(join(RACINE, 'textes', 'noms-ja.js'), 'utf8'))(window); return window.FS_NOMS; })();
// les clubs hors championnat (« Stade Briochin »), dans les listes reservoir de monde.js
const RESERVOIR = [...readFileSync(join(RACINE, 'monde.js'), 'utf8').matchAll(/reservoir: \[([^\]]*)\]/g)].flatMap(m => [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]));
const PHRASES = NOMS.phrases.split('\n').filter(Boolean).map(l => l.slice(0, l.indexOf('='))).concat(readFileSync(join(RACINE, 'monde.js'), 'utf8').match(/(?<=\[')[^']+(?=', \d)/g) || [], ['Roche-sur-Yon VF', 'Les Herbiers VF', 'Bourg-en-Bresse', 'Puy Foot', 'San Sebastián de los Reyes'], RESERVOIR).filter(p => / |-/.test(p)).sort((x, y) => y.length - x.length);
const NOM = new Set([NOMS.mots, ...(NOMS.jp || []), ...(NOMS.kr || [])].join(' ').split(/\s+/).map(m => m.split(':')[0]));
const sansAccent = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const SIGLE = new RegExp(/const SIGLE = \/(.*)\/;/.exec(readFileSync(join(RACINE, 'js', 'noms.js'), 'utf8'))[1]);
const CODE = /(?:^|· )(DD|DC|DG|MC|MD|MG|MOC|AD|AG|BU)(?: ·|$)/; // un code de poste français, seul ou entre deux « · »
const etranger = {
  ja: t => (t.match(/[A-Za-zÀ-žḀ-ỿ]{2,}/g) || []).filter(m => !PERMIS_JA.test(m) && !SIGLE.test(m) && !/^(FA|DFB|KNVB|KRC|SO|SAS|RCD|UDA?|CDA?|CP|VfR|SpVgg|WSG|TSC?|RSV|DSC|MLS)$/.test(m)),
};
const SURNOMS = [...readFileSync(join(RACINE, 'js', 'histoire.js'), 'utf8').matchAll(/"sur":"([^"]+)"/g)].map(m => m[1].replace(/ \([^)]*\)/g, '')).concat([...readFileSync(join(RACINE, 'js', 'histoire.js'), 'utf8').matchAll(/"riv":"[^"(]*\(([^)"]+)\)/g)].map(m => m[1])); // et les noms des derbys
const TELS_QUELS = SURNOMS.concat(PHRASES).sort((x, y) => y.length - x.length);
// 24/12 : la phrase d'histoire d'un club, déjà traduite et vérifiée par outils/histoire.mjs, garde ses noms propres (« Haute-Loire »)
const HIST = {}, histoires = lg => HIST[lg] || (HIST[lg] = (() => { const window = {}; new Function('window', readFileSync(join(RACINE, 'textes', `histoire-${lg}.js`), 'utf8'))(window); return new Set(Object.values(window.FS_HISTOIRE_T)); })());
// les noms des derbys déjà traduits dans textes/noms-<langue>.js (« Côte-d’Azur-Derby »)
const DERBYS = {}, derbys = lg => DERBYS[lg] || (DERBYS[lg] = (() => { const window = {}; new Function('window', readFileSync(join(RACINE, 'textes', `noms-${lg}.js`), 'utf8'))(window); return String(window.FS_NOMS.derbys || '').split('\n').map(l => l.slice(l.indexOf('=') + 1)).filter(Boolean); })());
const vocab = {};
// les codes de poste de la langue (« MC » est aussi espagnol et portugais)
const POSTES = {}, codes = lg => POSTES[lg] || (POSTES[lg] = new Set(Object.entries(textes(lg)).filter(([k]) => /^poste\.c\./.test(k)).map(x => x[1])));
const suspects = (lg, t) => {
  if (histoires(lg).has(t.trim())) return [];
  const c = CODE.exec(t); if (c && !codes(lg).has(c[1])) return [c[1]];
  // les surnoms et les noms de clubs restent tels quels ; le plus long d'abord (« Unionistas de Salamanca » avant « Salamanca »)
  for (const s of etranger[lg] ? SURNOMS : derbys(lg).concat(TELS_QUELS)) if (t.includes(s)) t = t.split(s).join(' ');
  if (etranger[lg]) return etranger[lg](t);
  const V = vocab[lg] || (vocab[lg] = mots(textes(lg)));
  t = t.replace(/\d+(?:st|nd|rd|th)\b/g, ' '); // « 3rd » n'est pas le « RD » de RD Congo
  t = t.replace(/\p{Lu}[\p{L}'’]*(?:[- ](?:(?:de|la|del|los|las|en|sur|Le|Ait)(?!\p{L})|\p{Lu}[\p{L}'’]*))*/gu, m => { const W = m.split(/[- ]/), nom = w => /^(de|la|del|los|las|en|sur|Le|Ait)$/.test(w) || NOM.has(w) || NOM.has(sansAccent(w));
    if (W.length > 1 && !nom(W[0]) && V.has(W[0].toLowerCase())) W.shift(); // « Prendere Lenny Barre » : le verbe, puis un nom
    return W.every(nom) ? ' ' : m; });
  return (t.match(MOT) || []).filter(m => FR.has(m.toLowerCase()) && !V.has(m.toLowerCase()) && !/^(Zone)$/.test(m) && !SIGLE.test(m));
};

/* ---------- dans la page ---------- */
const prng = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6D2B79F5 | 0) >>> 0) / 4294967296;
const init = g => { window.FS_SANS_FORMATION = true; window.FS_ADMIN = true; Object.defineProperty(navigator, 'webdriver', { get: () => false }); let s = g * 7919 + 13; Math.random = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6D2B79F5 | 0) >>> 0) / 4294967296; };
// un pas de robot : clique quelque chose (surtout le bas), puis rend les textes affichés
function pas([x, y, calme]) {
  const vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const g = id => document.getElementById(id), ov = g('ov'), foot = g('foot');
  const non = el => el.matches('[data-lg],[data-langue],[data-role-choice],#langue,#cx,#cp,#cg,#cc,#cd,#cq,#cacc,#rz,#rzok,#msup,#mok,#fsblocb,#dbg,#cnx,#cptb,.back.x') || !!el.closest('#cpte,#dbgp');
  const rac = ov && ov.innerHTML.trim() ? ov : document;
  const els = [...rac.querySelectorAll('button,[data-role],select,input[type=range],.tile,[data-j],div,span,li,a')].filter(e => (/^(BUTTON|SELECT|INPUT)$/.test(e.tagName) || e.onclick) && !e.disabled && vis(e) && !non(e));
  if (calme) return lire();
  const bas = els.filter(e => foot.contains(e)), nav = els.filter(e => g('nav').contains(e));
  // les fiches de rapport à remplir
  const vide = [...document.querySelectorAll('.pk')].find(p => !p.querySelector('.pks .s.f'));
  let e = null;
  if (vide && x < 0.5) { const m = vide.querySelectorAll('[data-met]'); e = m[Math.floor(y * m.length)]; }
  if (!e) e = bas.length && x < 0.4 ? bas[0] : nav.length && x < 0.46 ? nav[Math.floor(y * nav.length)] : els[Math.floor(y * els.length)];
  if (e) {
    if (e.tagName === 'SELECT') { e.selectedIndex = Math.floor(y * e.options.length); e.dispatchEvent(new Event('change', { bubbles: true })); }
    else if (e.tagName === 'INPUT') { const a = +e.min || 0, b = +(e.max || 100), st = +e.step || 1; e.value = String(a + Math.round(y * (b - a) / st) * st); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }
    else e.click();
  }
  return null;
}
function lire() {
  const L = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), vus = new Set();
  const tit = ((document.querySelector('#ov h2') || document.querySelector('#main .hd') || document.querySelector('#main h1') || document.querySelector('#top b') || {}).textContent || '').trim().slice(0, 40);
  for (let n; (n = w.nextNode());) {
    const p = n.parentElement, t = n.data.trim(); if (!t || !p || /^(SCRIPT|STYLE|OPTION)$/.test(p.tagName) && p.tagName !== 'OPTION' || p.closest('.crest,.ava,#fserr,[data-brut]')) continue;
    // la phrase entière (le parent) aide à comprendre un mot isolé
    if (!vus.has(t)) { vus.add(t); L.push([t, (p.closest('[class]') || p).className.toString().slice(0, 30), p.textContent.trim().replace(/\s+/g, ' ').slice(0, 140)]); }
  }
  for (const e of document.querySelectorAll('[aria-label],[placeholder],[title],[alt]')) for (const a of ['aria-label', 'placeholder', 'title', 'alt']) { const t = (e.getAttribute(a) || '').trim(); if (t && !vus.has(t) && !e.closest('[data-brut]')) { vus.add(t); L.push([t, '@' + a, t]); } }
  return { tit, L };
}

const trouves = new Map(), erreurs = new Map();
const noter = (lg, mode, r) => { if (!r) return; for (const [t, c, tout] of r.L) { const m = suspects(lg, t); if (!m.length) continue; const k = lg + '|' + t.replace(/\d+/g, '#'); const v = trouves.get(k); if (v) { v.n++; } else trouves.set(k, { lg, mode, ecran: r.tit, classe: c, t, tout, mots: m, n: 1 }); } };

async function ouvrir(browser, lg, graine, stock) {
  const ctx = await browser.newContext({ viewport: { width: 400, height: 860 } });
  await ctx.route(/^https?:/, rt => rt.abort());
  const page = await ctx.newPage();
  page.on('pageerror', e => { const k = lg + ' : ' + String(e.stack || e.message || e).split('\n').slice(0, 3).join(' ').replace(/file:\S*\//g, '').slice(0, 260); erreurs.set(k, (erreurs.get(k) || 0) + 1); });
  page.on('console', m => { if (/Texte manquant|reprise impossible/.test(m.text())) { const k = lg + ' : ' + m.text().slice(0, 200); erreurs.set(k, (erreurs.get(k) || 0) + 1); } });
  await page.addInitScript(init, graine);
  await page.addInitScript(([l, s]) => { if (s && !sessionStorage.getItem('mis')) { sessionStorage.setItem('mis', 1); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); } localStorage.setItem('cm-langue', l); }, [lg, stock || null]);
  const t0 = new Date(2026, 6, 1).getTime() + graine * 1000;
  await page.clock.install({ time: t0 }); await page.clock.pauseAt(t0 + 60000);
  await page.goto(PAGE);
  await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
  await page.clock.runFor(600);
  return { ctx, page };
}
async function parcourir(page, lg, mode, n, r) {
  for (let i = 0; i < n; i++) {
    await page.evaluate(pas, [r(), r(), 0]);
    await page.clock.runFor(r() < 0.4 ? 1500 : 300);
    if (lg !== 'fr') noter(lg, mode, await page.evaluate(lire));
  }
}
async function commencer(page, role) {
  await page.evaluate(rl => document.querySelector(`[data-role="${rl}"]`).click(), role); await page.clock.runFor(500);
  // le nom du joueur, demandé à la création
  await page.evaluate(() => { const b = document.getElementById('nomgo'); if (b) b.click(); }); await page.clock.runFor(500);
}
// les écrans hors partie
async function horsPartie(browser, lg) {
  const { ctx, page } = await ouvrir(browser, lg, 5);
  const voir = async () => noter(lg, 'hors partie', await page.evaluate(lire));
  await voir();
  for (const f of ['[data-carr]', '[data-role="scout"]', '[data-role="ds"]', '#btq']) { await page.evaluate(() => window.FS_CHOIX_ROLE()); await page.evaluate(s => document.querySelector(s).click(), f); await page.clock.runFor(600); await voir(); await page.evaluate(() => { const b = document.getElementById('nomgo'); if (b) b.click(); }); await page.clock.runFor(400); await voir(); }
  await page.evaluate(() => window.FS_CARR.compte()); await page.clock.runFor(400); await voir();
  await page.evaluate(() => { const b = document.getElementById('clg'); if (b) b.click(); }); await page.clock.runFor(200); await voir();
  await page.evaluate(() => { document.getElementById('ov').innerHTML = ''; window.FS_CARR.compte(); }); await page.clock.runFor(400); await voir();
  await page.evaluate(() => window.FS_CONNEXION()); await voir();
  // le stage de recruteur, deux fois, avec des choix différents
  for (const g of [3, 8]) { const r = prng(g); await page.evaluate(() => window.FS_FORM.refaire()); await page.clock.runFor(500); await parcourir(page, lg, 'stage', 260, r); }
  await ctx.close();
}

const browser = await chromium.launch(), t0 = Date.now(), file = [];
for (const lg of LANGUES) file.push(() => horsPartie(browser, lg));
for (let i = 0; i < PARTIES; i++) for (const role of ['ds', 'scout']) {
  const g = GRAINE + i * 2 + (role === 'ds' ? 0 : 1);
  file.push(async () => {
    const r = prng(g), A = await ouvrir(browser, 'fr', g); await commencer(A.page, role); await parcourir(A.page, 'fr', '', ACTIONS, r);
    const stock = await A.page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)]))); await A.ctx.close();
    if (DOSSIER) writeFileSync(join(DOSSIER, `${role}-${g}.json`), JSON.stringify(stock));
    for (const lg of LANGUES) {
      const B = await ouvrir(browser, lg, g + 500, stock), slot = Object.keys(stock).map(k => (/^footscout-(.+)-partie$/.exec(k) || [])[1]).find(k => k && k.startsWith(role));
      if (!slot) { erreurs.set(`${role}:${g} : pas de sauvegarde`, 1); await B.ctx.close(); continue; }
      await B.page.evaluate(s => { const b = document.querySelector(`[data-rep="${s}"]`); if (b) b.click(); }, slot);
      for (let k = 0; k < 6; k++) { await B.page.waitForTimeout(60); await B.page.clock.runFor(600); }
      if (await B.page.evaluate(() => !!document.querySelector('.choixk'))) erreurs.set(`${lg} ${role}:${g} : la partie française ne se rouvre pas`, 1);
      await parcourir(B.page, lg, 'partie reprise ' + role, Math.round(ACTIONS / 2), prng(g + 50)); await B.ctx.close();
    }
  });
  for (const lg of LANGUES) file.push(async () => { const C = await ouvrir(browser, lg, g + 900); await commencer(C.page, role); await parcourir(C.page, lg, 'partie neuve ' + role, ACTIONS, prng(g + 90)); await C.ctx.close(); });
}
await Promise.all(Array.from({ length: PARA }, async () => { for (let f; (f = file.shift());) try { await f(); } catch (e) { const k = 'robot : ' + String(e.message || e).split('\n')[0]; erreurs.set(k, (erreurs.get(k) || 0) + 1); } }));
await browser.close();
const T = [...trouves.values()].sort((a, b) => a.lg.localeCompare(b.lg) || b.n - a.n);
const out = [`# Rapport du robot « langues »`, '', `${T.length} texte(s) non traduit(s), ${erreurs.size} erreur(s), ${Math.round((Date.now() - t0) / 1000)} s.`, '', ...[...erreurs].map(([k, n]) => `- ERREUR (${n}) ${k}`), '', ...T.map(x => `- [${x.lg}] « ${x.t.slice(0, 160)} » (${x.mots.slice(0, 5).join(', ')}) : écran « ${x.ecran} », ${x.mode}, .${x.classe}${x.tout !== x.t ? ` : …${x.tout}` : ''}`)].join('\n') + '\n';
writeFileSync(join(ICI, 'rapport-langues.md'), out);
console.log(out.slice(0, 6000));
process.exit(T.length || erreurs.size ? 1 : 0);
