// Robots testeurs de Foot Scout.
// Des programmes simples (pas d'IA) qui jouent des parties entières des deux rôles en cliquant dans la vraie page,
// avec une horloge accélérée. Ils relèvent : erreurs JavaScript, boutons qui ne répondent plus, parties coincées,
// états impossibles (budget négatif, jauges hors de 0 à 100, NaN…), textes cassés à l'écran (NaN, undefined),
// et comparent les stratégies (une stratégie simple qui gagne presque toujours = jeu trop facile).
//
// Lancer : node robots/robot.mjs [--minutes 5] [--parties 40] [--paralleles 4] [--graine 1]
// Rejouer une partie précise, action par action (la commande est donnée dans le rapport) : node robots/robot.mjs --rejouer ds:moins-cher:123
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const ICI = dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const LANGUE = arg('langue', 'fr'); // --langue en : le jeu en anglais (cm-langue) ; français par défaut (le navigateur du robot est en anglais)
const MINUTES = +arg('minutes', 5), PARTIES = +arg('parties', 1e9), PARA = +arg('paralleles', 4), GRAINE = +arg('graine', Date.now() % 100000);
const REJOUER = arg('rejouer', null);
const SEUL_ROLE = arg('role', null), SEULE_STRAT = arg('strat', null); // --role scout --strat hasard : une seule sorte de parties (chasse aux plantages rares)
const CAPTURES = arg('captures', null); // dossier : une capture de chaque écran rencontré (taille téléphone 390 × 844)
const capturesVues = new Set();
const PAGE = pathToFileURL(arg('page', join(ICI, '..', 'index.html'))).href + '#rapide';
const PAYS = arg('pays', '');
const MAX_ACTIONS = +arg('actions', 20000); // au-delà, la partie est déclarée coincée
const SANS_PROGRES = 500; // actions sans que la partie avance

const ROLES = ['ds', 'scout'];
// hasard : n'importe quel bouton · avance : surtout « Continuer » · moins-cher : la ligne la moins chère · mieux-note : le plus d'étoiles
const STRATS = ['hasard', 'avance', 'moins-cher', 'mieux-note'];

// petit générateur pseudo-aléatoire, pour pouvoir rejouer exactement la même partie
const prng = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6D2B79F5 | 0) >>> 0) / 4294967296;

// ce que la page doit avoir avant de démarrer : un hasard du jeu fixé par la graine
const initScript = g => { window.FS_SANS_FORMATION = true; window.FS_ADMIN = true; // le stage de recruteur se joue dans parcours.mjs
  Object.defineProperty(navigator, 'webdriver', { get: () => false });
  let s = g * 7919 + 13;
  Math.random = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6D2B79F5 | 0) >>> 0) / 4294967296;
};

// Lit tout ce que le robot a besoin de voir, dans la page.
function lirePage() {
  const vis = el => { if (!el.isConnected) return false; const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; const st = getComputedStyle(el); return st.visibility !== 'hidden' && st.display !== 'none'; };
  const interdit = el => { // #cq = « Quitter la partie » (Mon compte) : testé par le parcours ; ici il ferait abandonner la partie en route
    const t = (el.textContent || '').trim();
    return el.closest('#top') && /↺|Recommencer|Start again/.test(t) || el.matches('[data-role-choice],[data-reset],#rz,#rzok,#fsblocb,[data-lg],#cptb,#cpts,[data-bur="cpt"]') || !!el.closest('#cpte') || /Recommencer|Changer de rôle|Rejouer|Nouvelle carrière|Start again|Change role|Play again|New career/.test(t) && !el.closest('#ov');
  };
  const ov = document.getElementById('ov'), main = document.getElementById('main'), foot = document.getElementById('foot');
  const racine = ov && ov.innerHTML.trim() ? ov : document;
  const els = [...racine.querySelectorAll('button, [data-role], input, select, .tile, .lp, [onclick]')]
    .concat([...racine.querySelectorAll('div, span, li, a')].filter(e => e.onclick))
    .filter((e, i, a) => a.indexOf(e) === i && vis(e) && !e.disabled && !interdit(e));
  const prix = t => { const m = [...t.matchAll(/(\d+(?:[.,]\d+)?)\s*(k|M)€/g)]; if (!m.length) return null; return Math.min(...m.map(x => parseFloat(x[1].replace(',', '.')) * (x[2] === 'M' ? 1000 : 1))); };
  // les étoiles Club Mercato : data-et="bas,haut" (paliers de 0 à 15, l'estimation affichée, jamais le vrai niveau)
  const etoiles = e => { let n = 0; e.querySelectorAll('[data-et]').forEach(x => { const [a, b] = x.dataset.et.split(',').map(Number); n = Math.max(n, (a + b) / 2); }); return n; };
  window.__robot = els;
  const texte = ((main && main.innerText) || '') + '\n' + ((ov && ov.innerText) || '') + '\n' + ((foot && foot.innerText) || '');
  // le directeur sportif enchaîne les saisons : le robot en joue deux (le passage d'une saison à l'autre est testé), puis s'arrête au deuxième bilan
  const ns = document.getElementById('ns');
  const fin = !!(document.getElementById('re') && /Rejouer|Play again/.test(foot.innerText)) || /Nouvelle carrière|New career/.test(foot ? foot.innerText : '') || /Saison ([3-9]|\d\d) : que sont-ils devenus|Season ([3-9]|\d\d): where are they now/.test(foot ? foot.innerText : '') || !!(ns && +ns.dataset.saison >= 2);
  return {
    cibles: els.map((e, i) => ({ i, tag: e.tagName.toLowerCase(), type: e.type || '', bas: !!(foot && foot.contains(e)), ov: racine === ov,
      txt: (e.textContent || e.value || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 70), prix: prix(e.textContent || ''), et: etoiles(e) })),
    sig: (main ? main.innerHTML : '') + '|' + (foot ? foot.innerHTML : '') + '|' + (ov ? ov.innerHTML : ''),
    haut: ((document.getElementById('top') || {}).innerText || '').replace(/\s+/g, ' ').trim(),
    titre: ((document.querySelector('#ov h2') || document.querySelector('#main .hd') || document.querySelector('#main h1') || {}).textContent || '').trim().slice(0, 60),
    erreurEcran: (document.getElementById('fserr') || {}).textContent || '',
    blocEcran: (document.getElementById('fsbloct') || {}).textContent || '',
    texteCasse: (texte.match(/[^\n]{0,40}\b(NaN|undefined|\[object Object\]|Infinity)\b[^\n]{0,40}/) || [null])[0],
    fin
  };
}

// Le rapport de supervision du scout : les stratégies raisonnables le remplissent comme un joueur appliqué
// (étoiles proches de ce qu'il a observé, avis selon le titulaire du club). Le hasard, lui, clique n'importe où.
function remplirRapport(x) {
  const tit = document.querySelector('.tr1 [data-et]'), T = tit ? +tit.dataset.et.split(',')[0] : 5;
  const clic = e => e && e.click();
  for (let tour = 0; tour < 40; tour++) {
    const cartes = [...document.querySelectorAll('.rcard')], c = cartes.find(k => !k.classList.contains('ok'));
    if (!c) return true;
    const obs = c.querySelector('.rtop [data-et]'), [a, b] = obs ? obs.dataset.et.split(',').map(Number) : [T - 2, T + 2], m = Math.round((a + b) / 2 + (x - 0.5) * 2);
    const n = Math.max(1, Math.min(15, m)), met = n <= 5 ? 0 : n <= 10 ? 1 : 2, k = Math.max(1, n - 5 * met);
    const pk = [...c.querySelectorAll('.pk')], vide = pk.find(p => !p.querySelector('.pks .s.f'));
    if (vide) { clic(vide.querySelectorAll('[data-met]')[met]); const v2 = document.querySelectorAll('.rcard')[cartes.indexOf(c)].querySelectorAll('.pk')[pk.indexOf(vide)]; clic(v2.querySelectorAll('[data-ep]')[k - 1]); continue; }
    if (!c.querySelector('[data-rc].on')) { const r = n >= T + 1 ? (x < 0.2 ? 'abs' : 'oui') : n >= T - 2 ? 'revoir' : 'non'; clic(c.querySelector(`[data-rc$=":${r}"]`)); continue; }
    if (!c.querySelector('[data-hr].on')) { clic(c.querySelectorAll('[data-hr]')[x < 0.5 ? 0 : 1]); continue; }
    return false;
  }
  return false;
}

// Agit sur la cible n° i (clic, ou valeur au hasard pour un champ).
function agir([i, x]) {
  const e = window.__robot[i]; if (!e) return;
  if (e.tagName === 'SELECT') { const o = e.options; if (o.length) e.selectedIndex = Math.floor(x * o.length); e.dispatchEvent(new Event('change', { bubbles: true })); return; }
  if (e.tagName === 'INPUT' && e.type === 'range') { const a = +e.min || 0, b = +(e.max || 100), st = +e.step || 1; e.value = String(a + Math.round(x * (b - a) / st) * st); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return; }
  if (e.tagName === 'INPUT' && /text|search|number/.test(e.type)) { e.value = e.type === 'number' ? String(Math.round(x * 100)) : ['', 'a', 'Lucas', 'zz'][Math.floor(x * 4)]; e.dispatchEvent(new Event('input', { bubbles: true })); return; }
  e.click();
}

// Lit la sauvegarde du rôle et vérifie que l'état du jeu est possible.
function verifierEtat(role) {
  // 22/12 : le robot peut quitter sa partie (Mon compte) et en lancer une dans l'autre métier : on suit la partie sauvegardée en dernier
  const lirePk = rl => { try { return JSON.parse(localStorage.getItem('footscout-' + (window.FS_SAVE.slot ? window.FS_SAVE.slot(rl) : rl) + '-partie')); } catch (e) { return null; } };
  const autre = role === 'ds' ? 'scout' : 'ds', pkA = lirePk(autre);
  let pk = lirePk(role);
  if (pkA && pkA.s && (!pk || !pk.s || pkA.at > pk.at)) { pk = pkA; role = autre; }
  if (!pk || !pk.s) return { ok: true, avance: null };
  const pb = [];
  if (/"\$n"/.test(pk.s)) pb.push('un nombre impossible (NaN ou infini) dans la sauvegarde');
  let G = null;
  try {
    const x = JSON.parse(pk.s);
    const spec = new Proxy({}, { get: () => ({}) });
    G = role === 'ds' ? window.FS_SAVE.unpack(x.g, spec) : window.FS_SAVE.unpack(x.d, spec).G;
  } catch (e) { pb.push('sauvegarde illisible : ' + e.message); }
  const m = {};
  if (G && role === 'ds') {
    for (const k of ['pres', 'vest', 'supp', 'rel']) if (!(G[k] >= 0 && G[k] <= 100)) pb.push(`jauge ${k} hors de 0 à 100 : ${G[k]}`);
    if (!isFinite(G.budget)) pb.push(`budget invalide : ${G.budget}`);
    else if (G.budget < -0.08 * (G.rev || 1)) pb.push(`à regarder : déficit au-delà du toléré (${Math.round(G.budget * 100) / 100} M€)`); // un petit déficit est permis (09/12)
    if (G.squad && G.squad.length < 11) pb.push(`moins de 11 joueurs dans l'effectif : ${G.squad.length}`);
    if (G.squad) { const ids = G.squad.map(J => J.id); if (new Set(ids).size !== ids.length) pb.push('un joueur en double dans l\'effectif'); }
    // 08/12 nuit : des scores réalistes (pas de 11-0), un effectif pro (au moins 18 joueurs), des salaires cohérents avec la valeur
    if (G.resultats) for (const r of G.resultats) if (r.bp > 8 || r.bc > 8) { pb.push(`score irréaliste : ${r.bp}-${r.bc} contre ${r.adv}`); break; }
    if (G.resultats && G.resultats.length >= 10) { const moy = G.resultats.reduce((s, r) => s + r.bp + r.bc, 0) / G.resultats.length; if (moy > 5) pb.push(`à regarder : ${moy.toFixed(1)} buts par match en moyenne`); }
    if (G.squad && G.phase === 'jeu' && G.squad.length < 18) pb.push(`à regarder : effectif court (${G.squad.length} joueurs)`);
    Object.assign(m, { budget: G.budget, pres: G.pres, step: G.step, rang: G.resultats ? G.resultats.length : 0, achats: G.achats, phase: G.phase });
  }
  if (G && role === 'scout') {
    for (const k of ['conf', 'rep']) if (!(G[k] >= 0 && G[k] <= 100)) pb.push(`${k} hors de 0 à 100 : ${G[k]}`);
    Object.assign(m, { conf: G.conf, rep: G.rep, saison: G.saison, jour: G.d });
  }
  return { ok: !pb.length, pb, m, role, avance: pk.lab + '|' + pk.at, lab: pk.lab };
}

// Le résultat d'une partie de directeur sportif, lu sur l'écran de fin.
function resultatFin() {
  const t = document.getElementById('main').innerText;
  const v = /Le président te prolonge/.test(t) ? 'prolongé' : /sous surveillance/.test(t) ? 'surveillance' : /te renvoie/.test(t) ? 'renvoyé' : '?';
  return { verdict: v, gagne: v === 'prolongé' };
}

async function jouer(ctx, role, strat, graine) {
  const page = await ctx.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(String(e.message || e).slice(0, 300)));
  page.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_|Failed to load/.test(m.text())) erreurs.push('console : ' + m.text().slice(0, 300)); });
  page.on('crash', () => console.error(`PLANTAGE ${role}:${strat}:${graine} après ${res.actions} actions, ${new Date().toISOString()}`));
  await page.addInitScript(initScript, graine);
  if (LANGUE) await page.addInitScript(l => localStorage.setItem('cm-langue', l), LANGUE);
  const t0 = new Date(2026, 6, 1).getTime() + graine * 1000;
  await page.clock.install({ time: t0 });
  await page.clock.pauseAt(t0 + 60000); // l'horloge n'avance plus que quand le robot le décide
  await page.goto(PAGE);
  // sans animations CSS (elles suivent l'heure réelle) : la même graine rejoue exactement la même partie
  await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
  await page.clock.runFor(500);
  const r = prng(graine);
  const journal = [], res = { role, strat, graine, actions: 0, problemes: [], fin: null };
  const probleme = (type, detail) => { if (!res.problemes.some(p => p.type === type && p.detail === detail)) res.problemes.push({ type, detail, ecran: journal.at(-1) && journal.at(-1).ecran, dernieres: journal.slice(-12).map(j => `${j.ecran} › ${j.txt}`) }); };
  await page.evaluate(rl => document.querySelector(`[data-role="${rl}"]`).click(), role);
  await page.evaluate(() => document.getElementById('nomgo').click());
  await page.clock.runFor(800);
  if (PAYS) { await page.evaluate(p => document.querySelector(`[data-pays=${p}]`).click(), PAYS); await page.clock.runFor(300); } // --pays br : un club de ce pays (saison de janvier à novembre)
  let dernierProgres = 0, derniereAvance = null, basMuet = 0;
  const vus = new Set(), patience = strat === 'hasard' ? 3 * SANS_PROGRES : SANS_PROGRES; // le pur hasard se perd longtemps dans les fiches
  try {
    while (res.actions < MAX_ACTIONS) {
      const v = await page.evaluate(lirePage);
      if (erreurs.length) { erreurs.splice(0).forEach(e => probleme('erreur', e)); }
      if (v.erreurEcran) { probleme('erreur', v.erreurEcran.slice(0, 200)); await page.evaluate(() => document.getElementById('fserr').remove()); }
      if (v.blocEcran) { probleme('blocage', v.blocEcran.slice(0, 300)); break; }
      if (CAPTURES && v.titre && !capturesVues.has(role + v.titre)) {
        capturesVues.add(role + v.titre);
        await page.screenshot({ path: join(CAPTURES, `${role}-${String(capturesVues.size).padStart(3, '0')}-${v.titre.normalize('NFD').replace(/[^a-zA-Z0-9]+/g, '-').slice(0, 40)}.png`) }).catch(() => {});
      }
      if (v.texteCasse) probleme('texte cassé', `« ${v.texteCasse.trim()} » sur l'écran « ${v.titre} »`);
      const etat = await page.evaluate(verifierEtat, role);
      if (!etat.ok) etat.pb.forEach(p => /^à regarder/.test(p) ? probleme('à regarder', p.replace(/^à regarder : /, '')) : probleme('état impossible', p));
      if (etat.avance && etat.avance !== derniereAvance) { derniereAvance = etat.avance; dernierProgres = res.actions; res.etape = etat.lab; res.m = etat.m; }
      if (!vus.has(v.haut)) { vus.add(v.haut); dernierProgres = res.actions; }
      if (v.fin) { res.role = etat.role || role; res.fin = res.role === 'ds' ? await page.evaluate(resultatFin) : { verdict: `confiance ${res.m && res.m.conf} %`, gagne: !!(res.m && res.m.conf >= 60) }; break; }
      if (res.actions - dernierProgres > patience) { probleme('partie coincée', `${patience} actions sans que la partie avance (écran « ${v.titre} », étape « ${res.etape || 'début'} »)`); break; }
      if (!v.cibles.length) { probleme('impasse', `aucun bouton utilisable sur l'écran « ${v.titre} »`); break; }
      if (strat !== 'hasard' && v.titre === 'Mon rapport' && r() < 0.8) { await page.evaluate(remplirRapport, r()); await page.clock.runFor(300); res.actions++; journal.push({ ecran: v.titre, txt: 'remplit le rapport' }); continue; }
      // 22/12 : une graine = UNE partie. « Quitter la partie » (Mon compte) menait à une autre partie, parfois l'autre métier :
      // la sauvegarde suivie ne bougeait plus et le robot se croyait coincé. Ce bouton est vérifié par parcours.mjs.
      const c = choisir(v.cibles, strat, r);
      journal.push({ ecran: v.titre, txt: c.txt || c.tag });
      if (REJOUER) console.log('T', res.actions, v.cibles.length, v.titre, '›', c.txt);
      await page.evaluate(agir, [c.i, r()]);
      res.actions++;
      await page.clock.runFor(c.bas ? 1500 : 300);
      // un bouton du bas (« Continuer »…) qui ne change rien deux fois de suite = le blocage signalé par Jérome
      if (c.bas && c.tag === 'button') {
        const apres = await page.evaluate(() => { const g = id => (document.getElementById(id) || {}).innerHTML || ''; return g('main') + '|' + g('foot') + '|' + g('ov'); });
        if (apres === v.sig) { if (++basMuet >= 2) probleme('blocage', `le bouton « ${c.txt} » ne répond plus (écran « ${v.titre} », étape « ${res.etape || 'début'} »)`); }
        else basMuet = 0;
      }
    }
    if (!res.fin && !res.problemes.length) probleme('partie coincée', `pas finie après ${MAX_ACTIONS} actions (étape « ${res.etape || 'début'} »)`);
    // reprise depuis « Mes sauvegardes » : la carrière de ce robot doit se rouvrir (plusieurs sauvegardes en parallèle)
    const slot = await page.evaluate(rl => window.FS_SAVE.slot(rl), role);
    if (await page.evaluate(s => !!localStorage.getItem('footscout-' + s + '-partie'), slot)) {
      await page.evaluate(() => window.FS_CHOIX()); await page.clock.runFor(1500);
      const vu = await page.evaluate(s => { const b = document.querySelector(`[data-rep="${s}"]`); if (b) b.click(); return !!b; }, slot);
      await page.clock.runFor(2000);
      const apres = await page.evaluate(() => ({ neg: /ne se lit plus/.test(document.getElementById('main').textContent), liste: /Mes sauvegardes/.test(document.getElementById('main').textContent) }));
      if (!vu) probleme('reprise', `la partie « ${slot} » n'apparaît pas dans « Mes sauvegardes »`);
      else if (apres.neg || apres.liste) probleme('reprise', `la partie « ${slot} » ne se rouvre pas depuis « Mes sauvegardes »`);
    }
  } catch (e) { probleme('erreur du robot', String(e.message || e).slice(0, 200)); }
  await page.close();
  return res;
}

// Les stratégies : de quoi choisir parmi les boutons visibles.
function choisir(cs, strat, r) {
  const bas = cs.filter(c => c.bas && c.tag === 'button');
  const ov = cs.filter(c => c.ov);
  const au = a => a[Math.floor(r() * a.length)];
  // une fenêtre ouverte : on y répond
  // 21/12 : la boutique (onglet + boutons) ne fait pas avancer la partie : le robot y passe rarement, sinon il s'y perd
  const BTQ = /^(Boutique|Gratuit)$/;
  const pool0 = ov.length ? ov : cs, horsBtq = pool0.filter(c => !BTQ.test((c.txt || '').trim()));
  if (strat === 'hasard') return au(cs.length > horsBtq.length && horsBtq.length && r() < 0.9 && !ov.length ? horsBtq : cs);
  const pool = horsBtq.length && r() < 0.9 ? horsBtq : pool0;
  if (strat === 'moins-cher' || strat === 'mieux-note') {
    const choix = pool.filter(c => strat === 'moins-cher' ? c.prix != null : c.et > 0);
    if (choix.length >= 2 && r() < 0.5) {
      choix.sort((a, b) => strat === 'moins-cher' ? a.prix - b.prix : b.et - a.et);
      return choix[0];
    }
  }
  // « Revoir le rapport » et « Annuler » ne font pas avancer : sinon le robot boucle (Revoir › Enregistrer, Clôturer › Annuler…)
  const avancer = (ov.length ? ov.filter(c => c.tag === 'button') : bas).filter(c => !/^(Revoir|Annuler)/.test(c.txt || ''));
  if (avancer.length && r() < (strat === 'avance' ? 0.75 : 0.45)) return avancer[0];
  return au(pool);
}

async function main() {
  const browser = await chromium.launch();
  const t0 = Date.now(), fini = () => (Date.now() - t0) / 60000 > MINUTES;
  const resultats = [];
  let n = 0;
  const suivante = () => { if (REJOUER) { if (n++) return null; const [role, strat, g] = REJOUER.split(':'); return { role, strat, graine: +g }; }
    if (n >= PARTIES || fini()) return null; const i = n++; return { role: SEUL_ROLE || ROLES[i % 2], strat: SEULE_STRAT || STRATS[Math.floor(i / 2) % STRATS.length], graine: GRAINE + i }; };
  async function ouvrier() {
    const ctx = await browser.newContext({ viewport: CAPTURES ? { width: 412, height: 892 } : { width: 400, height: 860 }, deviceScaleFactor: CAPTURES && process.env.DSF ? +process.env.DSF : 1 });
    await ctx.route(/^https?:/, rt => rt.abort()); // jamais de réseau : ni polices, ni sauvegarde en ligne
    for (let p; (p = suivante());) {
      const res = await jouer(ctx, p.role, p.strat, p.graine);
      resultats.push(res);
      const pb = res.problemes.length ? ` · ${res.problemes.length} problème(s)` : '';
      console.log(`${res.role.padEnd(5)} ${res.strat.padEnd(10)} graine ${res.graine} : ${res.fin ? res.fin.verdict : 'pas finie'} en ${res.actions} actions${pb}`);
      await ctx.clearCookies(); const pg = await ctx.newPage(); await pg.goto(PAGE).catch(() => {}); await pg.evaluate(() => localStorage.clear()).catch(() => {}); await pg.close();
    }
    await ctx.close();
  }
  await Promise.all(Array.from({ length: REJOUER ? 1 : PARA }, ouvrier));
  await browser.close();
  const rapport = ecrireRapport(resultats, (Date.now() - t0) / 1000);
  writeFileSync(join(ICI, 'rapport.md'), rapport);
  writeFileSync(join(ICI, 'resultats.json'), JSON.stringify(resultats, null, 1));
  console.log('\n' + rapport);
  const graves = resultats.flatMap(r => r.problemes).filter(p => p.type !== 'à regarder');
  process.exit(graves.length ? 1 : 0);
}

function ecrireRapport(rs, sec) {
  const L = [];
  const finies = rs.filter(r => r.fin);
  L.push(`# Rapport des robots testeurs`, '', `${rs.length} parties jouées en ${Math.round(sec)} s (${finies.length} finies), ${rs.reduce((s, r) => s + r.actions, 0)} actions au total.`, '');
  // les problèmes, regroupés
  const grp = new Map();
  for (const r of rs) for (const p of r.problemes) { const k = p.type + ' : ' + p.detail.replace(/\d+/g, '#'); if (!grp.has(k)) grp.set(k, { ...p, n: 0, ex: `${r.role}:${r.strat}:${r.graine}` }); grp.get(k).n++; }
  if (!grp.size) L.push('## Aucun problème trouvé', '');
  else {
    const tous = [...grp.values()], nb = tous.filter(p => p.type !== 'à regarder').length;
    L.push(`## ${nb} problème(s) qui font échouer le test, ${tous.length - nb} point(s) à regarder`, '');
    for (const p of tous.sort((a, b) => (a.type === 'à regarder') - (b.type === 'à regarder'))) {
      L.push(`### ${p.type} (${p.n} fois)`, '', p.detail, '', `Pour rejouer : \`node robots/robot.mjs --rejouer ${p.ex}\``, '');
      if (p.dernieres && p.dernieres.length) L.push('Dernières actions du robot :', '', ...p.dernieres.map(d => `- ${d}`), '');
    }
  }
  // les stratégies
  L.push('## Stratégies', '', '| Rôle | Stratégie | Parties finies | Réussites | Résultats |', '|---|---|---|---|---|');
  const alerte = [];
  for (const role of ROLES) for (const s of STRATS) {
    const f = finies.filter(r => r.role === role && r.strat === s);
    if (!rs.some(r => r.role === role && r.strat === s)) continue;
    const g = f.filter(r => r.fin.gagne).length;
    let detail;
    if (role === 'ds') { const cpt = {}; f.forEach(r => { cpt[r.fin.verdict] = (cpt[r.fin.verdict] || 0) + 1; }); detail = Object.entries(cpt).map(([k, v]) => `${k} ×${v}`).join(', '); }
    else { const c = f.map(r => r.m && r.m.conf).filter(x => x != null); detail = c.length ? `confiance moyenne ${Math.round(c.reduce((a, b) => a + b, 0) / c.length)} % (de ${Math.min(...c)} à ${Math.max(...c)} %)` : ''; }
    L.push(`| ${role === 'ds' ? 'Directeur sportif' : 'Scout'} | ${s} | ${f.length} | ${f.length ? Math.round(100 * g / f.length) + ' %' : '-'} | ${detail} |`);
    if (s !== 'hasard' && f.length >= 10 && g / f.length >= 0.9) alerte.push(`${role} / ${s} gagne ${Math.round(100 * g / f.length)} % du temps : stratégie peut-être trop forte.`);
  }
  L.push('', role_note());
  if (alerte.length) L.push('', '**À regarder :**', ...alerte.map(a => `- ${a}`));
  return L.join('\n') + '\n';
}
const role_note = () => 'Réussite : pour le directeur sportif, le président le prolonge ; pour le scout, la confiance du club finit à 60 % ou plus.';

main().catch(e => { console.error(e); process.exit(2); });
