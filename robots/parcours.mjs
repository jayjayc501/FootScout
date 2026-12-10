// Robot « parcours » : les chemins complets qu'un joueur emprunte, rejoués à chaque PR (garde-fou de non-régression).
// Chaque parcours part d'un appareil vierge, avance comme un joueur (boutons du bas, « Jour suivant »…) et vérifie
// qu'il y a toujours quelque chose à faire : pas d'écran vide, pas de blocage, des missions là où il en faut.
//   - recruteur : mercato d'été (missions), mercato d'hiver (nouvelles missions), fin de saison, saison 2 (missions)
//   - carrière : fin de saison puis offre d'un AUTRE club, pour les 4 cas (recruteur/DS → recruteur/DS) : le nouveau poste a ses missions
//   - sauvegarde : relancer le jeu → l'accueil montre la sauvegarde tout de suite (jamais « Quel métier ? »), un toucher la reprend
//   - boutique : ouverte depuis le Bureau (recruteur et DS), puis retour au jeu
//   - suivis et rumeurs : suivre un joueur pour moi, le voir dans « Mes joueurs suivis », le retirer ; rumeurs seulement si impact
//   - directeur sportif : le bureau, le mercato et le bouton « Avancer » sont là
// Lancer : node robots/parcours.mjs   (rapport : robots/rapport-parcours.md ; code de sortie 1 au moindre problème)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const ICI = dirname(fileURLToPath(import.meta.url));
const PAGE = pathToFileURL(join(ICI, '..', 'index.html')).href + '#rapide-capture';

const browser = await chromium.launch();
const problemes = [], faits = [];
const pb = (parcours, detail) => { problemes.push({ parcours, detail }); console.log(`✗ ${parcours} : ${detail}`); };
const ok = (parcours, detail) => { faits.push({ parcours, detail }); console.log(`✓ ${parcours} : ${detail}`); };

async function nouvellePage(graine = 7) {
  const ctx = await browser.newContext({ viewport: { width: 400, height: 860 } });
  await ctx.route(/^https?:/, rt => rt.abort());
  const page = await ctx.newPage(), erreurs = [];
  page.on('pageerror', e => erreurs.push(String(e.message || e).slice(0, 300)));
  await page.addInitScript(g => { if (sessionStorage.getItem('graine')) g = +sessionStorage.getItem('graine') + 1; sessionStorage.setItem('graine', g); let s = g; Math.random = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6D2B79F5 | 0) >>> 0) / 4294967296; }, graine);
  await page.goto(PAGE); await page.waitForTimeout(300);
  return { ctx, page, erreurs };
}
// l'état de l'écran : titre, s'il est vide, s'il reste une action
const ecranEtat = () => {
  const main = document.querySelector('#main'), titre = (main.querySelector('h1') || {}).textContent || '';
  const vis = el => el && el.offsetParent !== null && !el.disabled;
  const actions = [...document.querySelectorAll('#main button, #foot button, #nav button, #main [data-sel], #ov button')].filter(vis).length;
  return { titre: titre.trim().slice(0, 60), vide: (main.innerText || '').trim().length < 15 && !document.querySelector('#ov .modal'), actions };
};
// un pas de joueur appliqué : choisir des candidats, valider, passer au jour suivant
const unPas = () => {
  const vis = el => el && el.offsetParent !== null && !el.disabled;
  const ov = document.querySelector('#ov button:not([disabled])'); if (vis(ov) && /Reprendre|Continuer|Fermer|OK|2e mi-temps/i.test(ov.textContent)) { ov.click(); return 'ov'; }
  const sels = [...document.querySelectorAll('[data-sel]')].filter(vis);
  if (sels.length && !sels.some(x => x.classList.contains('on') || x.getAttribute('aria-pressed') === 'true')) { sels.slice(0, 2).forEach(x => x.click()); return 'sel'; }
  const f = [...document.querySelectorAll('#foot button')].filter(vis);
  const prio = f.find(b => /Valider|Continuer|Commencer|Suivant|Saison|Reprendre|Voir|Terminer|Accepter|Passer|Lancer|Nommer|Avancer/i.test(b.textContent)) || f[f.length - 1];
  if (prio) { prio.click(); return 'foot:' + prio.textContent.trim().slice(0, 30); }
  const r = document.querySelector('[data-repos], [data-wait]'); if (vis(r)) { r.click(); return 'jour'; }
  // un choix dans la page (ex. « Qui sur le banc ? ») quand le bas attend une sélection
  if (!window.__pc) window.__pc = 0;
  const m = [...document.querySelectorAll('#main button, #main .tile, #main [data-pick]')].filter(x => vis(x) && !x.matches('.back, .ghostlink, #dbg, #rz, [data-role-choice]'));
  if (m.length) { const b = m[window.__pc++ % m.length]; b.click(); return 'main:' + b.textContent.trim().slice(0, 30); }
  return null;
};
// avance jusqu'à ce que cond() soit vraie ; signale écran vide ou blocage
async function avancerJusqua(page, parcours, cond, max = 400, lab = '') {
  let dernier = '';
  for (let i = 0; i < max; i++) {
    let c; try { c = await page.evaluate(cond); } catch (e) { pb(parcours, `${String(e.message || e).split('\n')[0].replace(/^.*Error: /, '')} ${lab}`); return false; }
    if (c) return true;
    const e = await page.evaluate(ecranEtat);
    if (e.vide) { pb(parcours, `écran vide (${e.titre || 'sans titre'}) ${lab}`); return false; }
    const a = await page.evaluate(unPas);
    if (!a) { pb(parcours, `blocage : aucune action possible sur « ${e.titre || 'sans titre'} » ${lab}`); return false; }
    dernier = `${e.titre} › ${a}`;
    await page.waitForTimeout(25);
  }
  pb(parcours, `n'atteint pas l'étape ${lab} (dernier écran : ${dernier})`);
  return false;
}
const debutScout = async (page, club = 'Amiens') => {
  await page.click('[data-role=scout]'); await page.waitForTimeout(120);
  await page.evaluate(c => [...document.querySelectorAll('#main button')].find(x => x.textContent.includes(c)).click(), club); await page.waitForTimeout(150);
};
const debutDS = async (page, club = 'Amiens') => {
  await page.click('[data-role=ds]'); await page.waitForTimeout(120);
  await page.evaluate(c => [...document.querySelectorAll('#main button')].find(x => x.textContent.includes(c)).click(), club); await page.waitForTimeout(200);
};

/* ---------- 1. recruteur : été, hiver, fin de saison, saison 2 ---------- */
async function saisonScout() {
  const P = 'recruteur · saison complète';
  const { ctx, page, erreurs } = await nouvellePage(11);
  await debutScout(page);
  if (await avancerJusqua(page, P, () => { const G = window.FS_SCOUT_DBG.G; return G.dossiers.some(D => D.statut === 'ouvert' && !D.dem.perso) && !!document.querySelector('.ajd'); }, 200, '(missions du mercato d\'été)'))
    ok(P, 'mercato d\'été : missions ouvertes');
  // Aujourd'hui : chaque recherche montre tous ses joueurs suivis
  const sup = await page.evaluate(() => { const G = window.FS_SCOUT_DBG.G, D = G.dossiers.find(x => x.statut === 'ouvert' && x.actifs.length && !x.dem.perso); return D ? { n: D.actifs.length, puces: document.querySelectorAll(`[data-sj^="${D.id}:"]`).length } : null; });
  if (sup && sup.n !== sup.puces) pb(P, `Supervisions en cours : ${sup.puces} joueur(s) affiché(s) sur ${sup.n} suivis`);
  // mercato d'hiver
  await page.evaluate(() => { const D = window.FS_SCOUT_DBG; D.sauter(182, 'repos'); });
  await page.waitForTimeout(100);
  if (await avancerJusqua(page, P, () => { const G = window.FS_SCOUT_DBG.G; return G.d >= 182 && G.dossiers.some(D => D.dem.s >= 27 && !D.dem.perso && D.statut !== 'nouveau') && !!document.querySelector('.ajd'); }, 300, '(missions du mercato d\'hiver)'))
    ok(P, 'mercato d\'hiver : nouvelles missions');
  // fin de saison puis saison 2
  await page.evaluate(() => { const D = window.FS_SCOUT_DBG; D.sauter(46 * 7, 'repos'); });
  if (await avancerJusqua(page, P, () => window.FS_SCOUT_DBG.G.saison === 2 && window.FS_SCOUT_DBG.G.dossiers.some(D => D.statut === 'ouvert' && !D.dem.perso), 400, '(saison 2 avec missions)'))
    ok(P, 'fin de saison, puis saison 2 avec des missions');
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
}

/* ---------- 2. carrière : changer de club (et de métier) ---------- */
async function carriere() {
  for (const [de, vers] of [['scout', 'scout'], ['scout', 'ds'], ['ds', 'scout'], ['ds', 'ds']]) {
    const P = `carrière · ${de} → ${vers} (nouveau club)`;
    const { ctx, page, erreurs } = await nouvellePage(21);
    // une première partie dans le club A, un peu jouée
    await page.evaluate(de => { localStorage.setItem('cm-carriere', JSON.stringify({ nom: 'Robot', nat: 'fr', ph: 'staff-1', pays: 'fr', rep: 40, hist: [] })); (de === 'ds' ? window.FS_DS_CLUB : window.FS_SCOUT_CLUB)('US Concarneau', { carriere: true }); }, de);
    for (let i = 0; i < 15; i++) { await page.evaluate(unPas); await page.waitForTimeout(20); }
    // fin de saison : l'écran des offres, puis le club B (comme le bouton de l'offre)
    await page.evaluate(de => window.FS_CARR.finSaison({ role: de, club: 'US Concarneau', div: '', lg: null, rep: 45, bilan: 'robot', continuer: null }), de);
    await page.waitForTimeout(100);
    if (!(await page.$('[data-of]'))) pb(P, 'pas d\'offre à la fin de saison');
    await page.evaluate(vers => { if (window.FS_SAVE.nouveau) window.FS_SAVE.nouveau(vers); (vers === 'ds' ? window.FS_DS_CLUB : window.FS_SCOUT_CLUB)('FC Rouen 1899', { carriere: true }); }, vers);
    await page.waitForTimeout(150);
    if (vers === 'scout') {
      if (await avancerJusqua(page, P, () => { const G = window.FS_SCOUT_DBG.G; if (G.d >= 7) throw new Error('semaine 1 passée sans mission'); return G.club.nom === 'FC Rouen 1899' && G.dossiers.filter(D => !D.dem.perso).length >= G.demandes.filter(d => d.s === 1).length; }, 30, '(missions de la 1re semaine au nouveau club)')) ok(P, 'missions au nouveau club');
    } else {
      const r = await page.evaluate(() => { const G = window.FS_DS_DBG.G; return { club: G.club.nom, budget: G.budget, squad: G.squad.length }; });
      if (r.club !== 'FC Rouen 1899' || !(r.budget > 0) || r.squad < 15) pb(P, `nouveau club mal préparé (${r.club}, budget ${r.budget}, ${r.squad} joueurs)`);
      else ok(P, 'nouveau club, budget et effectif prêts');
    }
    for (const e of erreurs) pb(P, 'erreur : ' + e);
    await ctx.close();
  }
}

/* ---------- 2b. carrière : UNE seule sauvegarde, même après changement de club ou de métier ---------- */
async function carriereUneSauvegarde() {
  const P = 'carrière · une seule sauvegarde';
  const { ctx, page, erreurs } = await nouvellePage(23);
  const nb = () => page.evaluate(() => Object.keys(localStorage).filter(k => /^footscout-(scout|ds)(-[a-z0-9]+)?-partie$/.test(k)).length);
  // départ par l'écran des offres, comme un joueur
  await page.evaluate(() => { const C = { nom: 'Robot', nat: 'fr', ph: 'staff-1', pays: 'fr', rep: 40, hist: [] }; localStorage.setItem('cm-carriere', JSON.stringify(C)); window.FS_CARR.offres(C, null, null); });
  await page.waitForTimeout(100); await page.click('[data-of]'); await page.waitForTimeout(150);
  for (let saison = 1; saison <= 3; saison++) {
    for (let i = 0; i < 25; i++) { await page.evaluate(unPas); await page.waitForTimeout(20); }
    await page.evaluate(() => { const ds = document.body.classList.contains('ds'); if (ds) window.FS_DS_DBG && window.FS_DS_DBG.hub && window.FS_DS_DBG.hub(); else window.FS_SCOUT_DBG.ecran('aujourdhui'); });
    await page.waitForTimeout(250);
    const n = await nb();
    if (n !== 1) { pb(P, `saison ${saison} : ${n} sauvegardes pour la même carrière`); break; }
    // fin de saison : une offre d'un autre club (en alternant recruteur / DS)
    await page.evaluate(() => { const C = JSON.parse(localStorage.getItem('cm-carriere')); window.FS_CARR.finSaison({ role: C.poste.role, club: C.poste.nom, div: '', lg: null, rep: 50, bilan: 'robot', continuer: null }); });
    await page.waitForTimeout(100);
    const choisi = await page.evaluate(s => { const b = [...document.querySelectorAll('[data-of]')]; const x = b[s % b.length]; if (!x) return false; x.click(); return true; }, saison);
    if (!choisi) { pb(P, 'pas d\'offre en fin de saison'); break; }
    await page.waitForTimeout(150);
  }
  if (!problemes.some(p => p.parcours === P)) ok(P, '3 changements de club/métier, toujours 1 sauvegarde');
  // les doublons d'avant la correction sont fusionnés à l'accueil
  await page.evaluate(() => { const C = JSON.parse(localStorage.getItem('cm-carriere')), m = (club, at) => JSON.stringify({ at, club, lab: 'x' });
    localStorage.setItem('footscout-scout-ancien1-partie', JSON.stringify({ s: '{}', at: 1, club: C.hist[0].club })); localStorage.setItem('footscout-scout-ancien1-meta', m(C.hist[0].club, 1)); });
  await page.reload(); await page.waitForTimeout(300);
  const r = await page.evaluate(() => ({ cartes: document.querySelectorAll('[data-rep]').length, cles: Object.keys(localStorage).filter(k => /^footscout-(scout|ds)(-[a-z0-9]+)?-partie$/.test(k)).length }));
  if (r.cartes !== 1 || r.cles !== 1) pb(P, `doublon d'une ancienne version non fusionné (${r.cartes} carte(s) à l'accueil, ${r.cles} sauvegarde(s))`);
  else ok(P, 'doublon d\'une ancienne version fusionné à l\'accueil');
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
}

/* ---------- 3. sauvegarde : relancer le jeu ---------- */
async function sauvegarde() {
  for (const role of ['scout', 'ds']) {
    const P = `sauvegarde · ${role === 'ds' ? 'directeur sportif' : 'recruteur'}`;
    const { ctx, page, erreurs } = await nouvellePage(31);
    if (role === 'ds') await debutDS(page); else await debutScout(page);
    for (let i = 0; i < 25; i++) { await page.evaluate(unPas); await page.waitForTimeout(20); }
    if (role === 'scout') await page.evaluate(() => window.FS_SCOUT_DBG.ecran('aujourdhui'));
    await page.waitForTimeout(300);
    const cle = await page.evaluate(() => Object.keys(localStorage).filter(k => /^footscout-.+-partie$/.test(k)).length);
    if (!cle) { pb(P, 'aucune sauvegarde sur l\'appareil après quelques actions'); await ctx.close(); continue; }
    await page.reload(); await page.waitForTimeout(150);
    const acc = await page.evaluate(() => ({ choix: !!document.querySelector('.choixk'), rep: document.querySelectorAll('[data-rep]').length, metier: /Quel métier/i.test((document.querySelector('#main h1') || {}).textContent || '') }));
    if (acc.metier) pb(P, 'au lancement, le jeu ouvre « Quel métier ? » au lieu de l\'accueil avec la sauvegarde');
    else if (!acc.rep) pb(P, 'au lancement, la sauvegarde n\'apparaît pas tout de suite');
    else {
      const t0 = Date.now();
      await page.click('[data-rep]');
      let pret = false;
      for (let i = 0; i < 60 && !pret; i++) { await page.waitForTimeout(50); pret = await page.evaluate(() => !document.querySelector('.choixk') && !document.querySelector('#nav').hidden); }
      const ms = Date.now() - t0;
      if (!pret) pb(P, 'un toucher sur la sauvegarde ne reprend pas la partie (3 s)');
      else if (ms > 1500) pb(P, `reprise trop lente : ${ms} ms`);
      else ok(P, `accueil immédiat, reprise en ${ms} ms`);
    }
    for (const e of erreurs) pb(P, 'erreur : ' + e);
    await ctx.close();
  }
}

/* ---------- 4. boutique depuis le jeu ---------- */
async function boutique() {
  {
    const P = 'boutique · recruteur';
    const { ctx, page, erreurs } = await nouvellePage(41);
    await debutScout(page);
    await avancerJusqua(page, P, () => !!document.querySelector('.ajd'), 80, '(Aujourd\'hui)');
    await page.evaluate(() => window.FS_SCOUT_DBG.ecran('bureau'));
    if (!(await page.$('#btqs'))) pb(P, 'pas de Boutique dans le Bureau');
    else {
      await page.click('#btqs'); await page.waitForTimeout(80);
      const n = await page.$$eval('[data-bq]', x => x.length);
      if (n < 2) pb(P, `boutique vide (${n} article)`);
      await page.click('[data-bq="oeil"]'); await page.click('#bko'); await page.waitForTimeout(80);
      const r = await page.evaluate(() => ({ bureau: !!document.querySelector('#btqs'), nav: !document.querySelector('#nav').hidden }));
      if (!r.bureau || !r.nav) pb(P, 'Fermer ne ramène pas au Bureau du jeu'); else ok(P, `${n} articles, retour au Bureau`);
    }
    for (const e of erreurs) pb(P, 'erreur : ' + e);
    await ctx.close();
  }
  {
    const P = 'boutique · directeur sportif';
    const { ctx, page, erreurs } = await nouvellePage(42);
    await debutDS(page);
    await avancerJusqua(page, P, () => !!document.querySelector('#nx'), 40, '(hub du club)');
    await page.evaluate(() => { const b = document.querySelector('#nav [data-tab="club"]'); if (b) b.click(); }); await page.waitForTimeout(100);
    if (!(await page.$('[data-bur="btq"]'))) pb(P, 'pas de Boutique dans le Bureau');
    else {
      await page.click('[data-bur="btq"]'); await page.waitForTimeout(80);
      const n = await page.$$eval('[data-bq]', x => x.length);
      await page.click('#bko'); await page.waitForTimeout(80);
      const r = await page.evaluate(() => !!document.querySelector('#nx'));
      if (!r) pb(P, 'Fermer ne ramène pas au jeu'); else ok(P, `${n} articles, retour au jeu`);
    }
    for (const e of erreurs) pb(P, 'erreur : ' + e);
    await ctx.close();
  }
}

/* ---------- 5. suivis et rumeurs ---------- */
async function suivisRumeurs() {
  const P = 'suivis et rumeurs · recruteur';
  const { ctx, page, erreurs } = await nouvellePage(51);
  await debutScout(page);
  await avancerJusqua(page, P, () => !!document.querySelector('.ajd') && window.FS_SCOUT_DBG.G.dossiers.length > 0, 120, '(Aujourd\'hui)');
  const r = await page.evaluate(async () => {
    const D0 = window.FS_SCOUT_DBG, sl = ms => new Promise(ok => setTimeout(ok, ms));
    const pris = new Set(D0.G.dossiers.flatMap(D => D.actifs)), u = +Object.keys(D0.ALLP).find(x => !pris.has(+x) && D0.ALLP[x].poste);
    D0.suivrePerso(u, true);
    D0.ecran('demandes'); await sl(30);
    const ligne = document.querySelector('[data-mes]'), n1 = ligne ? +(ligne.textContent.match(/\d+/) || [0])[0] : -1;
    if (ligne) ligne.click(); await sl(30);
    const cartes = document.querySelectorAll('[data-ret]').length;
    const b = document.querySelector('[data-ret]'); if (b) b.click(); await sl(30);
    const apres = D0.mesSuivis().length;
    // rumeurs : l'onglet n'existe que s'il y a une info à impact
    D0.ecran('reseau'); await sl(30);
    const ongletSans = !!document.querySelector('[data-rt="r"]'), nr = D0.rumeursScout().length;
    const D = D0.G.dossiers.find(x => x.statut === 'ouvert' && x.course && !x.course.fini);
    let ongletAvec = null;
    if (D) { D.course.su = 1; D0.ecran('reseau'); await sl(30); ongletAvec = !!document.querySelector('[data-rt="r"]'); }
    return { n1, cartes, apres, ongletSans, nr, ongletAvec };
  });
  if (r.n1 !== 1 || r.cartes !== 1) pb(P, `« Mes joueurs suivis » : ${r.n1} annoncé(s), ${r.cartes} carte(s) au lieu de 1`);
  else if (r.apres !== 0) pb(P, '« Retirer » n\'enlève pas le joueur');
  else ok(P, 'suivre → Mes joueurs suivis → Retirer');
  if (r.ongletSans && !r.nr) pb(P, 'onglet Rumeurs affiché sans rumeur à impact');
  if (r.ongletAvec === false) pb(P, 'un rival dans la course n\'apparaît pas dans les Rumeurs');
  else ok(P, 'Rumeurs seulement quand elles ont un impact');
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
}

/* ---------- 6. directeur sportif : toujours quelque chose à faire ---------- */
async function bureauDS() {
  const P = 'directeur sportif · début de saison';
  const { ctx, page, erreurs } = await nouvellePage(61);
  await debutDS(page);
  if (await avancerJusqua(page, P, () => !!document.querySelector('#nx'), 40, '(hub du club)')) {
    const r = await page.evaluate(() => ({ nav: document.querySelectorAll('#nav button').length, budget: window.FS_DS_DBG.G.budget }));
    if (r.nav < 4 || !(r.budget > 0)) pb(P, `hub incomplet (${r.nav} onglets, budget ${r.budget})`); else ok(P, 'hub, onglets et budget prêts');
  }
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
}

const t0 = Date.now();
for (const f of [saisonScout, carriere, carriereUneSauvegarde, sauvegarde, boutique, suivisRumeurs, bureauDS]) {
  try { await f(); } catch (e) { pb(f.name, 'le parcours a planté : ' + String(e.message || e).split('\n')[0]); }
}
await browser.close();
const L = ['# Robot parcours', '', `${faits.length} étape(s) vérifiée(s), ${problemes.length} problème(s), en ${Math.round((Date.now() - t0) / 1000)} s.`, ''];
if (problemes.length) L.push('## Problèmes (bloquants)', '', ...problemes.map(p => `- **${p.parcours}** : ${p.detail}`), '');
L.push('## Vérifié', '', ...faits.map(p => `- ${p.parcours} : ${p.detail}`));
writeFileSync(join(ICI, 'rapport-parcours.md'), L.join('\n') + '\n');
console.log('\n' + L.join('\n'));
process.exit(problemes.length ? 1 : 0);
