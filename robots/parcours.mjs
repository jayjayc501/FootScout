// Robot « parcours » : les chemins complets qu'un joueur emprunte, rejoués à chaque PR (garde-fou de non-régression).
// Chaque parcours part d'un appareil vierge, avance comme un joueur (boutons du bas, « Jour suivant »…) et vérifie
// qu'il y a toujours quelque chose à faire : pas d'écran vide, pas de blocage, des missions là où il en faut.
//   - recruteur : mercato d'été (missions), mercato d'hiver (nouvelles missions), fin de saison, saison 2 (missions)
//   - recruteur hors mercato : mois par mois (2 actions par semaine), repérer et garder un joueur, ouverture du mercato (joueurs gardés)
//   - carrière : fin de saison puis offre d'un AUTRE club, pour les 4 cas (recruteur/DS → recruteur/DS) : le nouveau poste a ses missions
//   - sauvegarde : relancer le jeu → l'accueil montre la sauvegarde tout de suite (jamais « Quel métier ? »), un toucher la reprend
//   - boutique : onglet de la barre du bas (recruteur et DS) ; Mon compte depuis le Bureau
//   - suivis et bruits de couloir : suivre un joueur pour moi, le voir dans « Mes joueurs suivis », le retirer ; un contact doré donne son bruit de couloir
//   - directeur sportif : le bureau, le mercato et le bouton « Avancer » sont là
// Lancer : node robots/parcours.mjs   (rapport : robots/rapport-parcours.md ; code de sortie 1 au moindre problème)
import { createRequire } from 'node:module';
import { readFile, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mesurer } from './visuel.mjs';
const ICI = dirname(fileURLToPath(import.meta.url));
// 22/12 : le jeu est servi en http, comme chez les joueurs. En file://, Chromium vide parfois tout le stockage au rechargement
// (11 fois sur 28 mesurées, 0 sur 24 en http) : les parcours « sauvegarde » échouaient au hasard.
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2' };
const serveur = createServer((q, r) => readFile(join(ICI, '..', decodeURIComponent(new URL(q.url, 'http://x').pathname)), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', TYPES[q.url.split(/[?#]/)[0].split('.').pop()] || 'application/octet-stream'); r.end(d); }));
await new Promise(ok => serveur.listen(0, '127.0.0.1', ok));
const PAGE = `http://127.0.0.1:${serveur.address().port}/index.html#rapide-capture`;

const browser = await chromium.launch();
const problemes = [], faits = [];
// --seulement carriere,boutique : ne rejouer que ces parcours
const SEULEMENT = process.argv.includes('--seulement') ? process.argv[process.argv.indexOf('--seulement') + 1].split(',') : null;
const pb = (parcours, detail) => { problemes.push({ parcours, detail }); console.log(`✗ ${parcours} : ${detail}`); };
const ok = (parcours, detail) => { faits.push({ parcours, detail }); console.log(`✓ ${parcours} : ${detail}`); };

async function nouvellePage(graine = 7) {
  const ctx = await browser.newContext({ viewport: { width: 400, height: 860 } });
  await ctx.route(/^https?:(?!\/\/127\.0\.0\.1)/, rt => rt.abort());
  const page = await ctx.newPage(), erreurs = [];
  page.on('pageerror', e => erreurs.push(String(e.message || e).slice(0, 300)));
  await page.addInitScript(() => localStorage.setItem('cm-langue', 'fr')); // français : le navigateur du robot est en anglais
  await page.addInitScript(g => { window.FS_SANS_FORMATION = true; window.FS_ADMIN = true; if (sessionStorage.getItem('graine')) g = +sessionStorage.getItem('graine') + 1; sessionStorage.setItem('graine', g); let s = g; Math.random = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6D2B79F5 | 0) >>> 0) / 4294967296; }, graine);
  await page.goto(PAGE); await page.waitForTimeout(300);
  return { ctx, page, erreurs };
}
// 24/12 : toucher une offre ouvre la page du club (rien n'est signé) ; la flèche ramène aux mêmes offres ; « Signer » engage
async function signerOffre(page) {
  const noms = () => page.evaluate(() => [...document.querySelectorAll('[data-of] .ofnom')].map(x => x.textContent).join('|'));
  const avant = await noms(); await page.click('[data-of]'); await page.waitForTimeout(150);
  const vu = await page.evaluate(() => ({ signer: !!document.querySelector('#ofsi'), texte: document.querySelector('#main').innerText.length }));
  if (!vu.signer || vu.texte < 80) { pb('offres', 'la page du club ne s\'ouvre pas avant la signature'); return; }
  await page.click('#bk'); await page.waitForTimeout(100);
  if (await noms() !== avant) pb('offres', 'retour : les offres ont changé');
  await page.click('[data-of]'); await page.waitForTimeout(150); await page.click('#ofsi');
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
  // hors mercato : « Mois suivant » d'abord (au mercato, il n'apparaît que seul)
  const r = document.querySelector('[data-wait]') || document.querySelector('[data-repos]'); if (vis(r)) { r.click(); return 'jour'; }
  // un choix dans la page (ex. « Qui sur le banc ? ») quand le bas attend une sélection
  if (!window.__pc) window.__pc = 0;
  const m = [...document.querySelectorAll('#main button, #main .tile, #main [data-pick]')].filter(x => vis(x) && !x.matches('.back, .ghostlink, #dbg, #rz, [data-role-choice], #cptb'));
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
  await page.click('[data-role=scout]'); await page.click('#nomgo'); await page.waitForTimeout(120);
  await page.evaluate(c => [...document.querySelectorAll('#main button')].find(x => x.textContent.includes(c)).click(), club); await page.waitForTimeout(150);
};
const debutDS = async (page, club = 'Amiens') => {
  await page.click('[data-role=ds]'); await page.click('#nomgo'); await page.waitForTimeout(120);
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
  await page.evaluate(() => { const D = window.FS_SCOUT_DBG; D.sauter(D.hiv(), 'repos'); });
  await page.waitForTimeout(100);
  if (await avancerJusqua(page, P, () => { const G = window.FS_SCOUT_DBG.G; return G.d >= window.FS_SCOUT_DBG.hiv() && G.dossiers.some(D => D.dem.ete === 0 && !D.dem.joker && !D.dem.perso && D.statut !== 'nouveau') && !!document.querySelector('.ajd'); }, 300, '(missions du mercato d\'hiver)'))
    ok(P, 'mercato d\'hiver : nouvelles missions');
  // 24/12 : les premières demandes de l'été suivant arrivent une semaine avant la fin de saison (préparer le mercato)
  await page.evaluate(() => { const D = window.FS_SCOUT_DBG; D.sauter(46 * 7 - 8, 'repos'); });
  if (await avancerJusqua(page, P, () => window.FS_SCOUT_DBG.G.dossiers.some(D => D.prochaine), 200, '(demandes d\'été reçues en avance)'))
    ok(P, 'demandes de l\'été suivant reçues avant la fin de saison');
  // fin de saison puis saison 2 (le robot n'a rien rendu : sans confiance, le club le renverrait (20/12) ; on lui en donne pour aller en saison 2)
  await page.evaluate(() => { const D = window.FS_SCOUT_DBG; D.G.conf = 60; D.sauter(46 * 7, 'repos'); });
  if (await avancerJusqua(page, P, () => window.FS_SCOUT_DBG.G.saison === 2 && window.FS_SCOUT_DBG.G.dossiers.some(D => D.statut === 'ouvert' && !D.dem.perso), 400, '(saison 2 avec missions)'))
    ok(P, 'fin de saison, puis saison 2 avec des missions');
  const av = await page.evaluate(() => window.FS_SCOUT_DBG.G.dossiers.filter(D => D.avance).map(D => D.ech));
  if (!av.length || av.some(e => e < 0 || e > 120)) pb(P, `demandes reçues en avance mal reportées en saison 2 (échéances ${JSON.stringify(av)})`); else ok(P, `saison 2 : ${av.length} demande(s) reçue(s) en avance, échéances au mercato d'été`);
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
}

/* ---------- 24/12 : l'entraîneur du club change, et parfois le système : l'équipe reste entière, les recrues gardent leur place au club ---------- */
async function coachScout() {
  const P = 'recruteur · nouvel entraîneur';
  const { ctx, page, erreurs } = await nouvellePage(47);
  await debutScout(page);
  const r = await page.evaluate(() => {
    const X = window.FS_SCOUT_DBG, G = X.G, faux = [], vus = new Set();
    // trois recrues, dont un latéral et un ailier (les postes qui disparaissent d'un système à l'autre)
    for (const [i, p] of ['AD', 'DG', 'MC'].entries()) { const D = G.dossiers[0], J = { ...Object.values(X.ALLP).find(y => !y.libre), uid: 90001 + i, nom: 'Recrue ' + p + 'x', prenom: 'Recrue', poste: p, posteC: null, postes2: [], niveau: G.eff[p][0] + 4 }; X.ALLP[J.uid] = J; G.anciens.push({ ...D, id: 9000 + i, statut: 'rendu', signe: 'nous', k: J, saison: G.saison, planB: null, dem: { ...D.dem, poste: p, id: 9000 + i } }); X.arriveeRecrue(J, null); }
    const f0 = X.forceScout();
    for (let n = 0; n < 40; n++) {
      const avant = G.sys, nom = G.coach.nom; X.changerCoach(n % 2 ? 'rate' : 'parti'); vus.add(G.sys);
      if (G.coach.nom === nom) faux.push('le même entraîneur revient');
      if (G.coach.sys !== G.sys) faux.push('système de l\'entraîneur différent de celui du club');
      const L = X.joueursClub(), tit = L.filter(y => y.tit), noms = tit.map(y => y.J.prenom + ' ' + y.J.nom);
      if (tit.length !== 11 || new Set(noms).size !== 11) faux.push(`${avant} → ${G.sys} : onze de ${new Set(noms).size} joueurs`);
      const p = FS_COM.SYSTEMES[G.sys];
      for (const y of L.filter(z => z.x)) if (!p.includes(y.p)) faux.push(`${avant} → ${G.sys} : une recrue sans place (${y.p})`);
      if (L.filter(y => y.x).length !== 3) faux.push(`${avant} → ${G.sys} : ${L.filter(y => y.x).length} recrue(s) sur 3 dans l'effectif`);
      if (Math.abs(X.forceScout() - f0) > 4) faux.push(`${avant} → ${G.sys} : force ${f0} → ${X.forceScout()}`);
      for (const d of G.demandes) if (!X.DS[d.id] && !p.includes(d.poste)) faux.push(`demande à un poste absent du ${G.sys} (${d.poste})`);
      const E = window.FS_MONDE.hooks[G.club.nom](G.monde); if (!E || E.J.length !== 11 || E.J.some(y => !Number.isFinite(y.niv))) faux.push(`${G.sys} : équipe de match incomplète`);
      X.ecran('club'); const el = document.querySelectorAll('#main .eqp').length; if (el && el !== 11) faux.push(`terrain de ${el} joueurs en ${G.sys}`);
    }
    return { faux: [...new Set(faux)], vus: [...vus] };
  });
  r.faux.forEach(x => pb(P, x));
  if (r.vus.length < 4) pb(P, `trop peu de systèmes vus (${r.vus.join(', ')})`);
  if (!r.faux.length) ok(P, `40 changements, systèmes ${r.vus.join(', ')} : toujours onze joueurs, recrues à leur place`);
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
}

/* ---------- 18/12 : le barrage vécu avant le bilan (recruteur) ---------- */
async function barrageScout() {
  const P = 'recruteur · barrage';
  const { ctx, page, erreurs } = await nouvellePage(31);
  await debutScout(page);
  await page.evaluate(() => { FS_COM.barrageDe = (b, n) => ({ lg: 'L2', haut: 'Rodez AF', bas: n, aller: [2, 1], retour: [1, 1], tab: false, score: '2-3', gagnant: n }); const D = window.FS_SCOUT_DBG; D.G.d = 46 * 7; D.suite(); });
  await page.waitForTimeout(150);
  const e1 = await page.evaluate(() => [window.FS_SCOUT_DBG.ECR, document.querySelectorAll('#main .cmatch').length]);
  await page.click('#foot button'); await page.waitForTimeout(200);
  let e2 = await page.evaluate(() => window.FS_SCOUT_DBG.ECR);
  if (e2 === 'fete') { await page.click('#foot button'); await page.waitForTimeout(200); e2 = await page.evaluate(() => window.FS_SCOUT_DBG.ECR); } // un titre ou une coupe : la fête, puis le bilan
  if (e1[0] !== 'barrage' || e1[1] !== 2 || e2 !== 'bilan') pb(P, `écran ${e1[0]} (${e1[1]} match(s)), puis ${e2} (attendu barrage, 2 matchs, puis le bilan)`); else ok(P, 'aller, retour et verdict, puis le bilan de la saison');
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
    // 19/12 : le nouveau club vit dans le même monde (2 saisons déjà jouées → saison 3, divisions après montées/descentes)
    await page.evaluate(vers => { if (window.FS_SAVE.nouveau) window.FS_SAVE.nouveau(vers); const W = window.FS_MONDE.creer(7); window.FS_MONDE.finSaison(W); window.FS_MONDE.finSaison(W); window.__W = { annee: W.annee, lg: window.FS_MONDE.club(W, 'FC Rouen 1899').lg }; (vers === 'ds' ? window.FS_DS_CLUB : window.FS_SCOUT_CLUB)('FC Rouen 1899', { carriere: true, monde: W }); }, vers);
    await page.waitForTimeout(150);
    { const m = await page.evaluate(vers => { const G = (vers === 'ds' ? window.FS_DS_DBG : window.FS_SCOUT_DBG).G; return { an: G.monde && G.monde.annee, s: vers === 'ds' ? (G.saison || 1) + (G.s0 || 0) : G.saison, lg: vers === 'ds' ? G.D.lg : G.lgC, W: window.__W }; }, vers);
      if (m.an !== m.W.annee || m.s !== 3 || m.lg !== m.W.lg) pb(P, `monde remis à zéro au changement de club (année ${m.an}/${m.W.annee}, saison ${m.s}, division ${m.lg}/${m.W.lg})`);
      else ok(P, 'même monde après le changement de club (saison 3, vraie division)'); }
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
  // 10/12 (Jérome) : chaque partie lancée a un IDENTIFIANT UNIQUE qui relie toutes ses sauvegardes, quoi qu'il arrive
  const P = 'carrière · un identifiant par partie';
  const { ctx, page, erreurs } = await nouvellePage(23);
  const cles = () => page.evaluate(() => Object.keys(localStorage).map(k => (/^footscout-((scout|ds)(-[a-z0-9]+)?)-partie$/.exec(k) || [])[1]).filter(Boolean).sort());
  const pas = async n => { for (let i = 0; i < n; i++) { await page.evaluate(unPas); await page.waitForTimeout(20); } await page.evaluate(() => { if (document.body.classList.contains('ds')) window.FS_DS_DBG && window.FS_DS_DBG.hub && window.FS_DS_DBG.hub(); else window.FS_SCOUT_DBG.ecran('aujourdhui'); }); await page.waitForTimeout(250); };
  const nouvelleCarriere = async () => {
    await page.evaluate(() => window.FS_CHOIX()); await page.waitForTimeout(150);
    if (await page.$('#np')) { await page.click('#np'); await page.waitForTimeout(80); }
    await page.click('[data-carr]'); await page.waitForTimeout(80); await page.click('#cgo'); await page.waitForTimeout(100);
    await signerOffre(page); await page.waitForTimeout(150);
    return page.evaluate(() => JSON.parse(localStorage.getItem('cm-carriere')).pid);
  };
  // 1. une carrière lancée comme un joueur : 3 saisons, changement de club ET de métier → toujours UNE sauvegarde, au même identifiant
  const pid = await nouvelleCarriere();
  if (!pid) pb(P, 'la carrière n\'a pas d\'identifiant au lancement');
  for (let saison = 1; saison <= 3 && pid; saison++) {
    await pas(25);
    const k = await cles(), C = await page.evaluate(() => JSON.parse(localStorage.getItem('cm-carriere')));
    if (k.length !== 1) { pb(P, `saison ${saison} : ${k.length} sauvegardes pour la même partie (${k.join(', ')})`); break; }
    if (!k[0].endsWith('-' + pid) || C.pid !== pid) { pb(P, `saison ${saison} : l'identifiant a changé (${k[0]}, carrière ${C.pid}, départ ${pid})`); break; }
    await page.evaluate(() => { const C = JSON.parse(localStorage.getItem('cm-carriere')); window.FS_CARR.finSaison({ role: C.poste.role, club: C.poste.nom, div: '', lg: null, rep: 50, bilan: 'robot', continuer: null }); });
    await page.waitForTimeout(100);
    const choisi = await page.evaluate(s => { const b = [...document.querySelectorAll('[data-of]')]; const x = b[s % b.length]; if (!x) return false; x.click(); const f = document.querySelector('#ofsi'); if (!f) return false; f.click(); return true; }, saison);
    if (!choisi) { pb(P, 'pas d\'offre en fin de saison'); break; }
    await page.waitForTimeout(150);
  }
  const roles = await page.evaluate(() => JSON.parse(localStorage.getItem('cm-carriere')).hist.map(x => x.role).join(','));
  if (!problemes.some(p => p.parcours === P)) ok(P, `3 changements de club (${roles}), 1 sauvegarde, même identifiant`);
  // 2. une NOUVELLE carrière = une nouvelle partie : nouvel identifiant, l'ancienne partie reste
  const pid2 = await nouvelleCarriere(); await pas(20);
  const k2 = await cles();
  if (!pid2 || pid2 === pid) pb(P, 'une nouvelle carrière reprend l\'identifiant de l\'ancienne');
  else if (k2.length !== 2 || !k2.some(k => k.endsWith('-' + pid)) || !k2.some(k => k.endsWith('-' + pid2))) pb(P, `nouvelle carrière : sauvegardes ${k2.join(', ')} (attendu une par partie)`);
  else ok(P, 'nouvelle carrière = nouvel identifiant, l\'ancienne partie est gardée');
  // reprendre l'ancienne partie rend son parcours (la carrière liée à son identifiant)
  await page.evaluate(() => window.FS_CHOIX()); await page.waitForTimeout(200);
  const nomA = k2.find(k => k.endsWith('-' + pid));
  if (nomA && await page.$(`[data-rep="${nomA}"]`)) {
    await page.click(`[data-rep="${nomA}"]`); await page.waitForTimeout(400);
    const Ca = await page.evaluate(() => JSON.parse(localStorage.getItem('cm-carriere')));
    if (Ca.pid !== pid || Ca.hist.length !== 3) pb(P, `reprise de l'ancienne partie : la carrière en cours n'est pas la sienne (${Ca.pid}, ${Ca.hist.length} saison(s))`);
    else ok(P, 'reprise d\'une ancienne partie : son parcours revient');
  } else pb(P, 'l\'ancienne partie n\'apparaît pas à l\'accueil');
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
  // 3. migration des sauvegardes d'avant l'identifiant (APK n°16) : doublons de carrière fusionnés, partie hors carrière gardée
  const M = 'sauvegardes · migration APK n°16';
  const n = await nouvellePage(24);
  await n.page.evaluate(() => {
    localStorage.clear();
    const club1 = 'Stade Lavallois', club2 = 'US Concarneau';
    localStorage.setItem('cm-carriere', JSON.stringify({ nom: 'Robot', nat: 'fr', ph: 'staff-1', pays: 'fr', rep: 40, hist: [{ role: 'scout', club: club1, div: '', bilan: 'x' }], poste: { role: 'ds', nom: club2 } }));
    const mettre = (nom, club, at, carr) => { localStorage.setItem(`footscout-${nom}-partie`, JSON.stringify({ s: JSON.stringify({ G: { carriere: carr } }), at, club, lab: 'x' })); localStorage.setItem(`footscout-${nom}-meta`, JSON.stringify({ at, club, lab: 'x' })); };
    mettre('scout-ancien1', club1, 1000, true); // carrière, saison 1
    mettre('ds-ancien2', club2, 2000, true); // carrière, saison 2 (la plus récente)
    mettre('scout-libre1', club1, 3000, false); // une autre partie, hors carrière, dans un club du parcours
  });
  await n.page.reload(); await n.page.waitForTimeout(400);
  const r = await n.page.evaluate(() => { const C = JSON.parse(localStorage.getItem('cm-carriere')); return { pid: C.pid, slot: C.slot, lie: !!localStorage.getItem('cm-carr-' + C.pid), cartes: [...document.querySelectorAll('[data-rep]')].map(b => b.dataset.rep).sort(), cles: Object.keys(localStorage).map(k => (/^footscout-(.+)-partie$/.exec(k) || [])[1]).filter(Boolean).sort(), at: (JSON.parse(localStorage.getItem('footscout-ds-' + C.pid + '-meta')) || {}).at }; });
  if (!r.pid) pb(M, 'la carrière n\'a pas reçu d\'identifiant');
  else if (r.cles.length !== 2 || !r.cles.includes('ds-' + r.pid) || !r.cles.includes('scout-libre1')) pb(M, `sauvegardes après migration : ${r.cles.join(', ')} (attendu ds-${r.pid} + scout-libre1)`);
  else if (r.cartes.length !== 2) pb(M, `${r.cartes.length} carte(s) à l'accueil (attendu 2)`);
  else if (r.at !== 2000 || r.slot !== 'ds-' + r.pid || !r.lie) pb(M, 'la partie gardée n\'est pas la plus récente, ou la carrière n\'y est pas liée');
  else ok(M, 'doublons de carrière fusionnés sous un identifiant, partie hors carrière gardée');
  for (const e of n.erreurs) pb(M, 'erreur : ' + e);
  await n.ctx.close();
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

/* ---------- 4 bis. boutique gratuite (22/12) : même avec Google Play présent (APK), chaque bonus se prend sans payer et agit vraiment ---------- */
async function boutiqueGratuite() {
  const P = 'boutique gratuite (APK)';
  const prendre = async (page, id) => { await page.click(`[data-bq="${id}"]`); await page.waitForTimeout(80); };
  const apk = page => page.addInitScript(() => { window.__paye = 0; const vide = () => Promise.resolve({ products: [], purchases: [] }); window.Capacitor = { Plugins: { NativePurchases: { getProducts: vide, getPurchases: vide, purchaseProduct: () => { window.__paye++; return Promise.reject(new Error('x')); } } } }; });
  for (const role of ['scout', 'ds']) {
    const { ctx, page, erreurs } = await nouvellePage(role === 'ds' ? 42 : 41);
    await apk(page); await page.reload(); await page.waitForTimeout(300);
    if (role === 'ds') { await debutDS(page); await avancerJusqua(page, P, () => !!document.querySelector('#nx'), 40, '(hub du club)'); }
    else { await debutScout(page); await avancerJusqua(page, P, () => !!document.querySelector('.ajd'), 80, '(Aujourd\'hui)'); }
    await page.click('#nav [data-tab="boutique"]'); await page.waitForTimeout(120);
    const b = await page.$$eval('[data-bq]', L => L.map(x => ({ id: x.dataset.bq, t: x.textContent.trim(), off: x.disabled })));
    // les 3 packs du pays, sauf ceux dont personne ne pourrait signer (places d'étrangers toutes prises)
    const pks = await page.evaluate(() => { const X = window.FS_BTQ_CTX; return FS_COM.packsPour(X.pays).map(id => ({ id, nom: FS_COM.nomPack(id), ouvert: FS_COM.PACKS[id].some(n => !X.bloque(n)) })); });
    const attendus = pks.filter(x => x.ouvert).map(x => 'pk-' + x.id), vus = b.map(x => x.id).filter(x => x.startsWith('pk-'));
    if (pks.length !== 3 || !attendus.length || attendus.join() !== vus.join()) pb(P, `packs ${role} : ${vus.join()} au lieu de ${attendus.join()}`);
    if (b.length !== (role === 'ds' ? 2 : 1) + attendus.length || b.some(x => ['d1', 'd2', 'ds', 'rep'].includes(x.id)) || b.some(x => x.off || x.t !== 'Gratuit')) pb(P, `boutons ${role} : ${JSON.stringify(b)}`); else ok(P, `${role} : ${b.length} boutons « Gratuit » actifs, dont ${vus.length} pack(s) sur 3, aucun bonus de départ`);
    const lire = () => page.evaluate(r => { const G = (r === 'ds' ? window.FS_DS_DBG : window.FS_SCOUT_DBG).G; return { conf: G.conf, pres: G.pres, budget: G.budget, env: G.env, b: window.FS_CARR.btq() }; }, role);
    const a = await lire();
    if (role === 'ds') {
      await prendre(page, 'pres'); await prendre(page, 'budget'); const c = await lire();
      if (c.pres !== Math.min(100, a.pres + 10)) pb(P, `président ${a.pres} → ${c.pres}`); else ok(P, 'soutien du président : +10');
      if (Math.abs(c.budget - a.budget - a.env * 0.15) > 1e-6) pb(P, `budget ${a.budget} → ${c.budget} (enveloppe ${a.env})`); else ok(P, 'budget : +15 % tout de suite');
      await prendre(page, 'budget'); const d = await lire();
      if (Math.abs(d.budget - a.budget - a.env * 0.3) > 1e-6) pb(P, `2e budget : ${a.budget} → ${d.budget}`); else ok(P, 'budget pris deux fois : +30 %');
    } else {
      await prendre(page, 'conf'); const c = await lire();
      if (c.conf !== Math.min(100, a.conf + 10)) pb(P, `confiance ${a.conf} → ${c.conf}`); else ok(P, 'confiance : +10');
    }
    // un pack : ouvert pour la saison, « Voir les joueurs » mène à « Repérer » sur ce pack ; toucher un joueur ouvre sa fiche
    const pk = pks.find(x => x.ouvert); await prendre(page, 'pk-' + pk.id);
    if (!(await page.$(`[data-bqv="${pk.id}"]`))) pb(P, `pack ${pk.nom} pris : pas de « Voir les joueurs »`);
    else {
      await page.click(`[data-bqv="${pk.id}"]`); await page.waitForTimeout(150);
      const v = await page.evaluate(() => { const Z = document.querySelector('#ov .modal') || document.querySelector('#main'); return { t: Z.innerText, n: Z.querySelectorAll('.pcard,.jcard,[data-uid],[data-jk],[data-fj],[data-ouv]').length }; });
      if (!v.t.includes(pk.nom)) pb(P, 'le pack ne s\'ouvre pas dans « Repérer »'); else ok(P, `pack ${pk.nom} : ses joueurs sont dans « Repérer »`);
    }
    // hors partie : les bonus de départ
    await page.evaluate(() => { document.querySelector('#ov').innerHTML = ''; window.FS_CARR.boutique(() => {}); }); await page.waitForTimeout(80);
    for (const id of ['d2', 'd1', 'ds', 'rep']) await prendre(page, id);
    const r = await page.evaluate(() => ({ paye: window.__paye, b: window.FS_CARR.btq(), dep: window.FS_CARR.departCarriere({}, 10).rep }));
    if (r.paye || r.b.d2 !== 1 || r.b.d1 !== 1 || r.b.rep !== 1 || r.b.ds !== 1 || r.dep !== 65) pb(P, `bonus de carrière : ${JSON.stringify(r)}`); else ok(P, 'carrière : D1, D2 et réputation en réserve, aucun paiement demandé');
    // les premières offres : dans la bonne division, à la création comme après le stage
    for (const [bonus, haut] of [['d1', 0], ['d2', 1], ['aucun', 2]]) for (const stage of [0, 1]) for (const pays of ['en', 'fr', 'ar', 'jp']) {
      const lg = await page.evaluate(([bonus, stage, pays]) => {
        localStorage.setItem('cm-reserve-essai', JSON.stringify(bonus === 'aucun' ? {} : { [bonus]: 2, rep: 1 }));
        window.FS_CARR.offres(window.FS_CARR.departCarriere({ nom: 'R', nat: 'fr', ph: 'staff-1', pays, hist: [], ...(stage ? { stage: 1 } : {}) }, stage ? 45 : 10), null, null);
        const M = window.FS_MONDE, noms = bonus === 'aucun' ? [...document.querySelectorAll('#main [data-of] .ofnom')].map(x => x.textContent) : [...document.querySelectorAll('#choixClub [data-club]')].map(x => x.dataset.club);
        if (!document.querySelector('#btq2')) return ['pas de boutique'];
        const rang = k => { let n = 0; for (let l = M.LIGUES[k]; l && l.haut; l = M.LIGUES[l.haut]) n++; return n; };
        return noms.map(t => { const k = M.ORDRE.find(k => M.LIGUES[k].clubs.some(c => c[0] === t)); return k ? rang(k) : -1; });
      }, [bonus, stage, pays]);
      if (!lg.length || lg.some(x => x !== haut)) pb(P, `${bonus} ${pays}${stage ? ' après stage' : ''} : divisions des offres ${JSON.stringify(lg)}`);
    }
    for (const e of erreurs) pb(P, 'erreur : ' + e);
    await ctx.close();
  }
  // accepter la première offre utilise UN départ et la réputation, pas toute la réserve
  { const { ctx, page } = await nouvellePage(43);
    const r = await page.evaluate(() => { localStorage.setItem('cm-reserve-essai', JSON.stringify({ d1: 2, rep: 40, ds: 1 })); const C = window.FS_CARR.departCarriere({ nom: 'R', nat: 'fr', ph: 'staff-1', pays: 'fr', hist: [] }, 10), dep = C.rep; window.FS_CARR.offres(C, null, null); document.querySelector('#choixClub [data-club]').click(); document.querySelector('#ofsi').click(); return { ...window.FS_CARR.btq(), dep, role: window.FS_CARR.carr().poste.role }; });
    if (r.d1 !== 1 || r.ds || r.role !== 'ds' || r.dep !== 100 || r.rep !== 35) pb(P, `réserve après la première offre : ${JSON.stringify(r)}`); else ok(P, 'première offre acceptée : un départ utilisé ; réputation 100 au plus, le reste en réserve');
    await ctx.close(); }
}
/* ---------- 4. boutique : un onglet de la barre du bas (recruteur et DS) ; Mon compte depuis le Bureau ---------- */
async function boutique() {
  for (const role of ['scout', 'ds']) {
    const P = 'boutique et compte · ' + (role === 'ds' ? 'directeur sportif' : 'recruteur');
    const { ctx, page, erreurs } = await nouvellePage(role === 'ds' ? 42 : 41);
    if (role === 'ds') { await debutDS(page); await avancerJusqua(page, P, () => !!document.querySelector('#nx'), 40, '(hub du club)'); }
    else { await debutScout(page); await avancerJusqua(page, P, () => !!document.querySelector('.ajd'), 80, '(Aujourd\'hui)'); }
    if (!(await page.$('#nav [data-tab="boutique"]'))) pb(P, 'pas d\'onglet Boutique dans la barre du bas');
    else {
      await page.click('#nav [data-tab="boutique"]'); await page.waitForTimeout(120);
      const n = await page.$$eval('[data-bq]', x => x.length);
      if (n < 2) pb(P, `boutique vide (${n} articles)`);
      const id = role === 'ds' ? 'budget' : 'conf';
      await page.click(`[data-bq="${id}"]`); await page.waitForTimeout(80);
      const r = await page.evaluate(k => ({ on: !!(document.querySelector(`[data-bq="${k}"]`).closest('.btqc').querySelector('.btqe') && !document.querySelector(`[data-bq="${k}"]`).disabled), nav: !document.querySelector('#nav').hidden, actif: (document.querySelector('#nav button.on') || {}).dataset?.tab }), id);
      if (!r.on) pb(P, `l'achat d'essai « ${id} » n'est pas confirmé, ou ne peut pas être repris`);
      else if (!r.nav || r.actif !== 'boutique') pb(P, 'la barre du bas disparaît ou n\'est pas sur Boutique');
      else ok(P, `${n} articles, achat d'essai confirmé, barre du bas visible`);
      // Mon compte depuis le Bureau
      await page.click('#nav [data-tab="bureau"]'); await page.waitForTimeout(120);
      const b = await page.$(role === 'ds' ? '[data-bur="cpt"]' : '#cpts');
      if (!b) pb(P, 'pas de « Mon compte » dans le Bureau');
      else {
        await b.click(); await page.waitForTimeout(120);
        const c = await page.evaluate(() => ({ q: ['cs', 'ch', 'clg', 'cmu', 'cst'].every(i => document.getElementById(i)), p: !!document.querySelector('#cp'), h1: (document.querySelector('#cpte h1') || {}).textContent }));
        if (!c.q || !c.p) pb(P, `Mon compte incomplet (sauvegardes, accueil, langue, musique, stade : ${c.q}, confidentialité ${c.p})`);
        else { await page.click('#cpbk'); await page.waitForTimeout(120); ok(P, 'Mon compte : sauvegardes, accueil, réglages, confidentialité, retour'); }
      }
    }
    for (const e of erreurs) pb(P, 'erreur : ' + e);
    await ctx.close();
  }
}

/* ---------- 15/12 : le club du recruteur : une recrue entre dans l'équipe, la force du club change, l'onglet Club la montre ---------- */
async function monClub() {
  const P = 'recruteur · onglet Club';
  const { ctx, page, erreurs } = await nouvellePage(57);
  await debutScout(page);
  if (!(await avancerJusqua(page, P, () => !!document.querySelector('.ajd') && window.FS_SCOUT_DBG.G.dossiers.some(D => D.actifs.length), 120, '(Aujourd\'hui, missions)'))) { await ctx.close(); return; }
  const r = await page.evaluate(() => { const D0 = window.FS_SCOUT_DBG, G = D0.G, f0 = D0.forceScout();
    const D = G.dossiers.find(x => x.actifs.length && !x.dem.perso); D.vuArr = 1; if (!D.vus.length) D.vus.push(D.actifs[0]); D0.rapportAuto(D);
    D.signe = 'nous'; D.prix = D.k.val; const p = D0.posteRec(D.k), avant = G.eff[p].slice(); D0.arriveeRecrue(D.k); // 28/12 : le poste où le club le fait jouer, pas toujours le sien
    return { f0, f1: D0.forceScout(), avant, apres: G.eff[p], niv: D.k.niveau, n: D0.mesRecrues().length, nav: document.querySelectorAll('#nav [data-tab]').length }; });
  if (r.n < 1) pb(P, 'la recrue signée n\'apparaît pas dans « Tes recrues »');
  else if (r.niv > r.avant[1] && r.apres[0] !== r.niv && r.apres[1] !== r.niv) pb(P, `la recrue (niveau ${r.niv}) n'entre pas dans l'effectif (${r.avant} → ${r.apres})`);
  else ok(P, `recrue dans l'effectif (${r.avant} → ${r.apres}), force du club ${r.f0} → ${r.f1}`);
  // la saison avance : le club joue avec cette force, l'onglet Club montre le dernier match
  await page.evaluate(() => window.FS_SCOUT_DBG.sauter(100, 'repos'));
  await avancerJusqua(page, P, () => { const D0 = window.FS_SCOUT_DBG; return D0.ECR === 'aujourdhui' && (D0.G.monde.res || []).length >= 3; }, 300, '(quelques matchs joués)');
  const c = await page.evaluate(() => { const D0 = window.FS_SCOUT_DBG; D0.ecran('club'); const W = D0.G.monde, cl = window.FS_MONDE.club(W, D0.G.club.nom);
    return { tabs: document.querySelectorAll('#nav [data-tab]').length, match: !!document.querySelector('.cmatch .msc'), obj: (document.querySelector('.clpl small') || {}).textContent || '', xi: document.querySelectorAll('.eqp').length, moi: document.querySelectorAll('.eqp.or').length, f: cl && cl.f, fs: D0.forceScout(), cls: !!document.querySelector('.clt tr.nous') }; });
  if (c.tabs !== 6) pb(P, `${c.tabs} onglets en bas (attendu 6 : … Club · Réseau · Boutique · Bureau)`);
  if (!c.match) pb(P, 'pas de dernier match dans l\'onglet Club');
  if (!c.obj || c.obj === '—') pb(P, 'objectif de la saison absent');
  if (c.xi !== 11) pb(P, `équipe type : ${c.xi} joueurs`);
  if (Math.abs(c.f - c.fs) > 0.05) pb(P, `le monde ne joue pas avec la force de l'effectif (${c.f} au lieu de ${c.fs})`);
  if (!c.cls) pb(P, 'classement : notre ligne absente');
  if (c.tabs === 6 && c.match && c.xi === 11 && c.cls) ok(P, `objectif « ${c.obj} », dernier match, équipe type (${c.moi} recrue(s) en doré), classement`);
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
}

/* ---------- 4b. 20/12 : l'écran Rapport (étoiles en repère sur UNE ligne) et « La décision » (montants cohérents) ---------- */
async function rapportDecision() {
  const P = 'recruteur · rapport et décision';
  const { ctx, page, erreurs } = await nouvellePage(61);
  await page.setViewportSize({ width: 360, height: 780 });
  await debutScout(page);
  if (!(await avancerJusqua(page, P, () => !!document.querySelector('.ajd') && window.FS_SCOUT_DBG.G.dossiers.some(D => D.actifs.length && !D.dem.perso), 120, '(Aujourd\'hui, missions)'))) { await ctx.close(); return; }
  // le rapport d'un jeune joueur vu jouer : repère Niveau / Potentiel au-dessus des étoiles à choisir
  const r = await page.evaluate(() => { const D0 = window.FS_SCOUT_DBG, G = D0.G; const D = G.dossiers.find(x => x.actifs.length && !x.dem.perso && x.k); if (!D.vus.length) D.vus.push(D.actifs[0]); D0.ALLP[D.k.uid].age = 20; D0.ecran('rapport', { D, u: D.k.uid });
    return { proj: document.querySelectorAll('.rproj .stmm').length, deux: !!document.querySelector('.rproj.deux') }; });
  const pbs = (await page.evaluate(mesurer)).filter(p => p.type === 'étoiles empilées' || (p.type === 'chevauchement' && p.quoi.some(q => /rproj|pk2|stmm/.test(q))));
  if (!r.proj) pb(P, 'rapport : pas de repère d\'étoiles (Niveau / Potentiel) au-dessus des étoiles à choisir');
  else if (pbs.length) pb(P, `rapport : ${pbs.map(p => p.type + ' ' + p.quoi.join('/')).join(' ; ')}`);
  else ok(P, `rapport : repère d'étoiles sur une ligne (${r.proj} groupe(s)${r.deux ? ', Niveau et Potentiel côte à côte' : ''}) à 360 px`);
  // « La décision » quand le club trouve le joueur trop cher : prix demandé lisiblement AU-DESSUS de la limite, jamais de prix « de ton rapport »
  const d = await page.evaluate(() => { const D0 = window.FS_SCOUT_DBG, G = D0.G, D = G.dossiers.find(x => x.k), val = t => { const m = t.match(/([\d,]+) (k|M)€/); return m ? parseFloat(m[1].replace(',', '.')) * (m[2] === 'M' ? 1000 : 1) : null; };
    const out = [];
    for (const [px, pl, lim] of [[0.1004, 0.1, 'env'], [0.12, 0.1, 'env'], [2.04, 2.0, 'valeur'], [0.31, 0.3, 'reste'], [15.2, 15, 'env']]) {
      D.signe = 'rival'; D.sig = { cas: 'cher', prix: px, plafond: pl, limite: lim, nego: { agent: D.noms.agent }, val: D.k.val }; D.msgDS = null; D.avis2 = null;
      D0.ecran('decision', D);
      const t = (document.querySelector('.fil .msg p') || {}).textContent || '', [a, b] = FS_COM.mvEcart(px, pl);
      out.push({ t, okA: t.includes(a), okB: t.includes(b), ordre: val(a) > val(b), rapport: /rapport|ton estimation/i.test(t), chez: (document.querySelector('.endcard h2') || {}).textContent || '' });
    }
    return out; });
  const faux = d.filter(x => !x.okA || !x.okB || !x.ordre || x.rapport);
  if (faux.length) pb(P, `décision : montants incohérents ou prix « de ton rapport » : ${faux.map(x => x.t).join(' | ').slice(0, 400)}`);
  else ok(P, `décision : ${d.length} refus « trop cher », prix demandé toujours au-dessus de la limite, aucun prix attribué au recruteur`);
  // un joueur signé chez nous : « signe chez nous ! »
  const n = await page.evaluate(() => { const D0 = window.FS_SCOUT_DBG, D = D0.G.dossiers.find(x => x.k); D.signe = 'nous'; D.sig = { cas: 'offre', prix: D.k.val, plafond: D.k.val * 1.2, nego: { agent: D.noms.agent } }; D.msgDS = null; D0.ecran('decision', D); return (document.querySelector('.endcard h2') || {}).textContent || ''; });
  if (!/chez nous/.test(n)) pb(P, `décision : signature chez nous mal annoncée (« ${n} »)`); else ok(P, `décision : « ${n} »`);
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
}

/* ---------- 5. suivis et bruits de couloir ---------- */
async function suivisRumeurs() {
  const P = 'suivis et bruits de couloir · recruteur';
  const { ctx, page, erreurs } = await nouvellePage(51);
  await debutScout(page);
  // il faut au moins un joueur connu qui n'est pas déjà dans une recherche (selon le tirage, il en faut parfois quelques jours)
  if (!await avancerJusqua(page, P, () => { const D0 = window.FS_SCOUT_DBG; if (!document.querySelector('.ajd') || !D0.G.dossiers.length) return false; const pris = new Set(D0.G.dossiers.flatMap(D => D.actifs)); return Object.keys(D0.ALLP).some(x => !pris.has(+x) && D0.ALLP[x].poste); }, 200, '(Aujourd\'hui, un joueur libre à suivre)')) { await ctx.close(); return; }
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
    // 14/12 : plus d'onglet Rumeurs ; un contact qui a un bruit de couloir est doré, on l'appelle, il le donne
    D0.ecran('reseau'); await sl(30);
    const ongletRum = !!document.querySelector('[data-rt="r"]');
    D0.G.tuy = { ds: { k: 'nom', vrai: true, d: D0.G.d } };
    D0.ecran('reseau'); await sl(30);
    const dore = document.querySelector('[data-cg="ds"] .rtuy') || document.querySelector('.rtuy');
    const carte = document.querySelector('[data-cg="ds"]'); if (carte) carte.click(); await sl(30);
    const bt = document.querySelector('#tuyok'); if (bt) bt.click(); await sl(40);
    const bulles = document.querySelectorAll('.fil .msg').length, recu = (D0.G.tuyR || []).length, reste = Object.keys(D0.G.tuy || {}).length;
    return { n1, cartes, apres, ongletRum, dore: !!dore, bt: !!bt, bulles, recu, reste };
  });
  if (r.n1 !== 1 || r.cartes !== 1) pb(P, `« Mes joueurs suivis » : ${r.n1} annoncé(s), ${r.cartes} carte(s) au lieu de 1`);
  else if (r.apres !== 0) pb(P, '« Retirer » n\'enlève pas le joueur');
  else ok(P, 'suivre → Mes joueurs suivis → Retirer');
  if (r.ongletRum) pb(P, 'l\'onglet Rumeurs est encore là');
  if (!r.dore) pb(P, 'le contact qui a un bruit de couloir n\'est pas doré dans Réseau');
  else if (!r.bt) pb(P, 'pas de bouton Appeler pour le bruit de couloir sur la fiche du contact');
  else if (r.bulles < 3 || r.recu !== 1 || r.reste !== 0) pb(P, `bruit de couloir : ${r.bulles} bulle(s), ${r.recu} reçu(s), ${r.reste} encore en attente`);
  else ok(P, 'bruit de couloir : contact doré → Appeler → il le donne');
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
}

/* ---------- 21/12 : finances DS cohérentes : la masse salariale des joueurs ≈ 45-62 % des revenus, pour des clubs de tous les pays et niveaux ---------- */
async function financesDS() {
  const P = 'directeur sportif · salaires et revenus';
  const { ctx, page, erreurs } = await nouvellePage(71);
  const L = await page.evaluate(() => ['Manchester City', 'Ipswich Town', 'Amiens SC', 'US Concarneau', 'Boca Juniors', 'Bayern Munich', 'Kochi United', 'KVK Tienen'].map(n => {
    window.FS_DS_CLUB(n); const G = window.FS_DS_DBG.G, sal = G.squad.reduce((s, J) => s + J.sal, 0);
    return { n, r: sal / G.rev };
  }));
  const mauvais = L.filter(x => !(x.r >= 0.45 && x.r <= 0.62));
  if (mauvais.length) for (const x of mauvais) pb(P, `${x.n} : salaires des joueurs = ${Math.round(x.r * 100)} % des revenus (attendu 45-62 %)`);
  else ok(P, L.map(x => `${x.n} ${Math.round(x.r * 100)} %`).join(', '));
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
}

/* 21/12 : le sexe du visage suit le prénom (un « Julien » avait un visage de femme : drapeau faux dans FS_FACES_I) */
async function visagesSexe() {
  const P = 'visages · sexe du visage = prénom';
  const { ctx, page, erreurs } = await nouvellePage(73);
  const r = await page.evaluate(() => {
    const F = window.FS_FACES_I, fem = ph => { const k = String(ph).split('/').pop().replace('.webp', ''); for (const c in F) { const x = F[c].find(y => y[0] === k); if (x) return !!x[3]; } return null; }, faux = [];
    for (const c of ['staff', 'agents', 'copains']) for (let i = 0; i < 300; i++) { const [ph, f] = window.FS_VISAGE_I(c, { f: 0, cle: 'h' + i }); if (f || fem(ph)) faux.push(`${c} homme → ${ph}`); }
    for (const c of ['staff', 'agents']) for (let i = 0; i < 100; i++) { const [ph, f] = window.FS_VISAGE_I(c, { f: 1, cle: 'f' + i }); if (!f) { faux.push(`${c} femme → ${ph}`); break; } }
    for (const n of ['Amiens SC', 'Manchester City', 'Boca Juniors']) { window.FS_DS_CLUB(n); const D = window.FS_DS_DBG; for (let k = 0; k < 10; k++) { const L = D.genCoachs(); L.forEach(C => D.phCoach(C)); L.forEach(C => { if (fem(C.ph)) faux.push(`entraîneur ${C.nom} → ${C.ph}`); }); const noms = L.map(C => C.nom.split(' ').slice(1).join(' ')); if (new Set(noms).size < noms.length) faux.push('deux entraîneurs au même nom : ' + noms.join(', ')); } }
    return faux;
  });
  if (r.length) r.slice(0, 8).forEach(x => pb(P, x)); else ok(P, 'hommes, femmes et entraîneurs : visages cohérents, pas deux noms de famille pareils');
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
}

/* 21/12 : le stage de recruteur (js/formation.js), au début de la Carrière : on le joue en entier, deux fois
   (bonne réponse puis le jeune), chaque écran tient sur le téléphone, une seule action proposée, le diplôme, puis 3 offres dans 3 pays */
async function formationStage() {
  const P = 'stage de recruteur';
  for (const pick of ['faria', 'brandt']) {
    const { ctx, page, erreurs } = await nouvellePage(pick === 'faria' ? 81 : 82);
    await page.waitForTimeout(600);
    await page.evaluate(() => { window.FS_SANS_FORMATION = false; localStorage.clear(); window.FS_CHOIX_ROLE(); }); await page.waitForTimeout(200);
    // 21/12 soir : Recruteur et DS restent directs ; Carrière commence par le stage tant qu'il n'est pas fait
    if (!(await page.$('[data-role="scout"]')) || !(await page.$('[data-role="ds"]'))) pb(P, 'le choix du métier ne propose plus Recruteur et DS');
    await page.click('[data-carr]'); await page.waitForTimeout(200);
    if (!(await page.$('#fnom'))) { pb(P, 'Carrière ne commence pas par le stage'); await ctx.close(); continue; }
    const vus = new Set(), longs = [];
    let fini = false;
    for (let i = 0; i < 60 && !fini; i++) {
      const st = await page.evaluate(() => { const S = JSON.parse(localStorage.getItem('cm-formation') || '{}'), m = document.getElementById('main'); return { S, trop: Math.max(m.scrollHeight - m.clientHeight, document.scrollingElement.scrollHeight - innerHeight) }; });
      const e = st.S.e || 'intro'; vus.add(e); if (st.trop > 40) longs.push(`${e} (+${st.trop} px)`);
      const S = st.S;
      if (e === 'coach' && S.coach == null) { await page.click('[data-c="0"]'); continue; }
      if (e === 'rapport' && !S.rec) { await page.click(`[data-j="${pick}"]`); continue; }
      if (e === 'nego' && !S.offre) { await page.click('[data-o="40"]'); continue; }
      if (e === 'vente' && !S.vente) { await page.click('[data-v="v"]'); continue; }
      if (e === 'pres' && !S.pres) { await page.click('[data-p="n"]'); continue; }
      // 22/12 : le premier match se regarde jusqu'à la mi-temps : le commentaire sur le joueur, puis la seconde période ; un commentaire aussi à la fin
      if (e === 'm1' && pick === 'faria' && !vus.has('mi')) {
        vus.add('mi'); await page.click('#fvite');
        const mi = await page.waitForSelector('#fmt2', { timeout: 20000 }).catch(() => null);
        if (!mi || !(await page.$('#ov .mtres'))) { pb(P, 'pas de commentaire à la mi-temps'); break; }
        await mi.click(); await page.click('#fgo'); await page.waitForTimeout(150);
        if (!(await page.$('#fres .mtres'))) pb(P, 'pas de commentaire à la fin du match');
        const trop = await page.evaluate(() => { const m = document.getElementById('main'); return m.scrollHeight - m.clientHeight; }); if (trop > 40) longs.push(`fin de match (+${trop} px)`);
        continue;
      }
      const go = await page.$('#fgo:not([disabled])'); if (!go) { pb(P, `${pick} : bloqué à l'étape ${e}`); break; }
      await go.click(); await page.waitForTimeout(80);
      fini = await page.evaluate(() => !!document.querySelector('[data-of]'));
    }
    if (fini) {
      const r = await page.evaluate(() => ({ d: JSON.parse(localStorage.getItem('cm-diplome') || 'null'), n: document.querySelectorAll('[data-of]').length, pays: new Set([...document.querySelectorAll('[data-of] .ofbody .mini')].map(x => x.textContent.trim().split(' ').pop())).size }));
      if (!r.d) pb(P, `${pick} : pas de diplôme enregistré`);
      else if (r.n < 3 || r.n > 5 || r.pays !== r.n) pb(P, `${pick} : ${r.n} offres dans ${r.pays} pays (attendu 3 à 5, toutes de pays différents)`);
      else {
        await signerOffre(page); await page.waitForTimeout(400);
        const ok2 = await page.evaluate(() => !document.querySelector('[data-of]') && !document.querySelector('.form') && !!document.querySelector('#main').textContent.trim());
        if (!ok2) pb(P, `${pick} : l'offre acceptée ne lance pas la partie`);
        else ok(P, `${pick === 'faria' ? 'bonne réponse' : 'le jeune'} : ${vus.size} étapes, mention ${r.d.mention}, 3 offres dans 3 pays, la partie démarre`);
      }
      await page.evaluate(() => window.FS_CHOIX_ROLE());
      if (await page.$('#fnom') || !(await page.$('#fstage'))) pb(P, `${pick} : après le diplôme, le stage revient au lieu du choix du métier`);
    }
    if (longs.length) pb(P, `${pick} : écran plus haut que le téléphone : ${longs.join(', ')}`);
    for (const e of erreurs) pb(P, 'erreur : ' + e);
    await ctx.close();
  }
}

/* 22/12 : le choix du mode est réservé à l'admin (/api/etat → admin). Un joueur : Nouvelle partie → stage → offres ; diplôme obtenu : il peut passer le stage */
async function modeReserve() {
  const P = 'choix du mode réservé à l\'admin';
  for (const admin of [false, true]) {
    const { ctx, page, erreurs } = await nouvellePage(83);
    await page.addInitScript(() => { window.FS_ADMIN = false; window.FS_SANS_FORMATION = false; });
    await ctx.route('**/api/etat', rt => rt.fulfill({ json: { serveur: true, google: true, connecte: { nom: 'Robot', email: 'robot@test.fr', image: null }, admin } }));
    const nouvelle = async () => { await page.click('#np'); await page.waitForTimeout(150); };
    await page.reload(); await page.waitForSelector('#np'); await nouvelle();
    const choixVu = () => page.evaluate(() => !!document.querySelector('.roles4, [data-role], [data-carr], #fstage'));
    if (admin) {
      if (!(await choixVu())) pb(P, 'l\'admin n\'a plus le choix du mode');
      else { await page.click('#cptb'); await page.waitForTimeout(150); if (!(await page.$('#ca'))) pb(P, 'l\'admin n\'a pas « Administration » dans Mon compte'); else ok(P, 'l\'admin garde le choix, « Administration » dans Mon compte'); }
    } else {
      if (await choixVu() || !(await page.$('#fnom'))) pb(P, 'un joueur ne va pas droit au stage');
      if (await page.$('#fpass')) pb(P, 'le premier stage peut être passé');
      // une fois diplômé : quitter avant d'accepter une offre garde les propositions
      await page.evaluate(() => { localStorage.setItem('cm-diplome', '{"nom":"Robot","mention":"tb","at":1}'); localStorage.setItem('cm-formation', JSON.stringify({ e: 'diplome', k: 0, nom: 'Robot', coach: 0, rec: 'faria', offre: 40, vente: 'v', pres: 'n' })); });
      await page.reload(); await page.waitForSelector('#np'); await nouvelle();
      await page.click('#fgo'); await page.waitForTimeout(100);
      if (await page.evaluate(() => document.querySelectorAll('[data-of]').length) < 3) pb(P, 'les propositions du diplôme sont perdues');
      else { await signerOffre(page); await page.waitForTimeout(400); }
      if (await page.evaluate(() => localStorage.getItem('cm-formation'))) pb(P, 'le stage reste ouvert après l\'offre acceptée');
      // Mon compte : pas d'accès au choix ; partie suivante : le stage se passe, puis la carrière
      await page.click('#cptb'); await page.waitForTimeout(150);
      if (await page.$('#ch, #ca')) pb(P, 'Mon compte montre encore le choix du mode ou l\'administration');
      await page.click('#cs'); await page.waitForSelector('#np'); await nouvelle();
      if (await choixVu() || !(await page.$('#fpass')) || !(await page.$('#bk'))) pb(P, 'diplôme obtenu : pas de « Passer le stage » ou de retour');
      else {
        await page.click('#fpass'); await page.waitForTimeout(100);
        if (!(await page.$('#cgo'))) pb(P, '« Passer le stage » ne mène pas à la carrière');
        else { await page.click('#cgo'); await page.waitForTimeout(100); await signerOffre(page); await page.waitForTimeout(300); if (await choixVu()) pb(P, 'la carrière ne démarre pas'); else ok(P, 'un joueur : stage, offres, puis stage passé à la partie suivante'); }
      }
    }
    for (const e of erreurs) pb(P, 'erreur : ' + e);
    await ctx.close();
  }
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

/* ---------- 22/12 : ton nom à la création, Mon compte par-dessus l'écran, changement de langue en cours de partie, petit club monté ---------- */
async function nomEtCompte() {
  for (const role of ['scout', 'ds']) {
    const P = 'nom, compte et langue · ' + (role === 'ds' ? 'directeur sportif' : 'recruteur');
    const { ctx, page, erreurs } = await nouvellePage(role === 'ds' ? 92 : 91);
    await page.click(`[data-role=${role}]`); await page.fill('#nomj', 'Marc Lecoq'); await page.click('#nomgo'); await page.waitForTimeout(120);
    await page.evaluate(() => [...document.querySelectorAll('#main button')].find(x => x.textContent.includes('Amiens')).click()); await page.waitForTimeout(150);
    if (!(await avancerJusqua(page, P, role === 'ds' ? () => !!document.querySelector('#nx') : () => !!document.querySelector('.ajd'), 80, '(première journée)'))) { await ctx.close(); continue; }
    // Mon compte s'ouvre par-dessus et rend l'écran intact
    const avant = await page.evaluate(() => document.getElementById('main').innerHTML.length);
    await page.click('#cptb'); await page.click('#clg'); await page.waitForTimeout(60);
    const L = await page.evaluate(() => [...document.querySelectorAll('#ov [data-lg]')].map(x => [x.dataset.lg, x.getAttribute('aria-pressed')]));
    if (L.length < 3 || L.filter(x => x[1] === 'true').map(x => x[0]).join() !== 'fr') pb(P, 'liste des langues : ' + JSON.stringify(L));
    await page.click('#lcx'); await page.click('#cpbk');
    if (await page.evaluate(() => document.getElementById('main').innerHTML.length) !== avant) pb(P, 'Mon compte a changé l\'écran en dessous');
    await page.click('#nav [data-tab="bureau"]'); await page.waitForTimeout(100);
    if (!(await page.evaluate(() => document.querySelector('#main .cmh').textContent.includes('Marc Lecoq')))) pb(P, 'le nom saisi n\'est pas dans le Bureau');
    if (await page.$('#main #rz, #main [data-reset]')) pb(P, '« Recommencer » est encore dans le Bureau');
    // la partie, reprise en anglais : traduite, avec le même nom
    const e = await page.evaluate(async r => {
      const k = Object.keys(localStorage).find(x => x.startsWith('footscout-' + r) && x.endsWith('-partie')), pk = JSON.parse(localStorage.getItem(k));
      return { langue: JSON.parse(pk.s).langue, moi: pk.s.includes('Marc Lecoq') };
    }, role);
    if (e.langue !== 'fr' || !e.moi) pb(P, 'la sauvegarde ne garde pas la langue et le nom : ' + JSON.stringify(e));
    // l'accueil, sans effacer la partie
    await page.click('#cptb'); await page.click('#ch'); await page.waitForTimeout(100);
    if (!(await page.$('.roles4')) || !(await page.evaluate(() => window.FS_SAVE.listeLocale().length))) pb(P, 'retour à l\'accueil : écran ou sauvegarde absents');
    else ok(P, 'nom gardé, langues, écran intact, retour à l\'accueil sans perdre la partie');
    for (const x of erreurs) pb(P, 'erreur : ' + x);
    await ctx.close();
  }
  // un petit club du réservoir (sous la dernière division) propose un poste : la partie s'ouvre et avance
  const P = 'petit club monté';
  for (const role of ['SCOUT', 'DS']) {
    const { ctx, page, erreurs } = await nouvellePage(93);
    await page.evaluate(r => { const M = window.FS_MONDE; window.FS_SAVE.nouveau(r.toLowerCase()); window['FS_' + r + '_CLUB']('Victoriano Arenas', { carriere: true }); return !!M; }, role); await page.waitForTimeout(150);
    for (let i = 0; i < 12; i++) { await page.evaluate(unPas); await page.waitForTimeout(40); }
    const s = await page.evaluate(ecranEtat);
    if (erreurs.length || s.vide) pb(P, `${role} à Victoriano Arenas : ${erreurs[0] || 'écran vide'}`); else ok(P, `${role} à Victoriano Arenas : la partie s'ouvre et avance`);
    await ctx.close();
  }
}

const t0 = Date.now();
/* ---------- 25/12 : quitter un club : la page d'au revoir s'ouvre une fois, tient dans l'écran, puis le nouveau club démarre ---------- */
async function auRevoir() {
  const P = 'au revoir en quittant un club';
  for (const role of ['scout', 'ds']) for (const vire of [false, true]) {
    const { ctx, page, erreurs } = await nouvellePage(61), qui = `${role}${vire ? ' renvoyé' : ''}`;
    await page.evaluate(r => { window.FS_SAVE.nouveau(r); localStorage.setItem('cm-carriere', JSON.stringify({ nom: 'Alex', nat: 'fr', pays: 'fr', rep: 60, pid: window.FS_SAVE.idPartie(), migre: 1, poste: { role: r, nom: 'SM Caen' }, hist: [{ role: r, club: 'Pau FC', div: 'Ligue 2' }, { role: r, club: 'SM Caen', div: 'Ligue 3', tro: 1 }] })); window[r === 'ds' ? 'FS_DS_CLUB' : 'FS_SCOUT_CLUB']('SM Caen', { carriere: true }); }, role);
    await page.waitForTimeout(150);
    await page.evaluate(([r, v]) => { const D = r === 'ds' ? window.FS_DS_DBG : window.FS_SCOUT_DBG;
      if (r === 'ds') D.G.squad.slice(0, 3).forEach((J, i) => { J.prix = 0.1 * i; });
      window.FS_CARR.finSaison({ role: r, club: 'SM Caen', div: 'Ligue 3', lg: 'N', gain: 0, monde: D.G.monde, bilan: 'robot', adieu: () => D.adieu(v), continuer: v ? null : () => {} }); }, [role, vire]);
    await page.waitForTimeout(100);
    await page.evaluate(() => { const b = [...document.querySelectorAll('[data-of]')]; b[b.length - 1].click(); document.querySelector('#ofsi').click(); }); await page.waitForTimeout(150);
    const r = await page.evaluate(() => { const m = document.querySelector('#main'); return { page: !!m.querySelector('.adh'), bouton: !!document.querySelector('#adgo'), large: m.scrollWidth > m.clientWidth + 1, txt: m.innerText }; });
    if (!r.page || !r.bouton) pb(P, `${qui} : la page d'au revoir ne s'ouvre pas`);
    else if (r.large || /undefined|NaN|adieu\./.test(r.txt)) pb(P, `${qui} : page mal remplie (${r.large ? 'trop large' : r.txt.slice(0, 200)})`);
    else if (!/2027–2029/.test(r.txt)) pb(P, `${qui} : mauvaises années (${r.txt.slice(0, 80)})`);
    else {
      await page.click('#adgo'); await page.waitForTimeout(200);
      const fin = await page.evaluate(() => ({ adieu: !!document.querySelector('.adh'), club: JSON.parse(localStorage.getItem('cm-carriere')).poste.nom, txt: document.querySelector('#main').innerText.length }));
      if (fin.adieu || fin.club === 'SM Caen' || fin.txt < 40) pb(P, `${qui} : le nouveau club ne démarre pas (${JSON.stringify(fin)})`); else ok(P, `${qui} : au revoir, puis ${fin.club}`);
    }
    for (const e of erreurs) pb(P, 'erreur : ' + e);
    await ctx.close();
  }
}

/* ---------- 25/12 : joueur en fin de contrat : après janvier, on lui propose un contrat pour l'été ; accepté, il arrive libre au mercato d'été ---------- */
async function precontratDS() {
  const P = 'directeur sportif · joueur en fin de contrat';
  const { ctx, page, erreurs } = await nouvellePage(61);
  await debutDS(page);
  if (await avancerJusqua(page, P, () => !!document.querySelector('#nx'), 40, '(hub du club)')) {
    const r = await page.evaluate(() => { const D = window.FS_DS_DBG, S = D.steps(), i = S.findIndex(s => s.t === 'sem' && s.mois >= 6), J = D.G.squad.find(x => x.poste !== 'G');
      if (i < 0) return { err: 'pas de mercato d\'hiver' };
      D.G.step = i; const K = Object.assign(JSON.parse(JSON.stringify(J)), { id: 99001, uid: 'robot-pre', nom: 'Robot Fincontrat', age: 24, club: 'Pau FC', finC: true, libre: false, cote: 40, demande: 40, salD: J.salD || J.sal });
      D.G.squad.forEach(x => { x.fat = 0; }); D.G.budget = 0.05; // presque rien en caisse : l'indemnité complète est hors de portée
      const s = D.G.scouts[0]; D.G.rapports.push({ id: 99001, J: K, etat: 'neuf', avis: [{ sid: s.id, est: K.niv, potE: K.pot, reco: 'x', phrases: ['x'] }] });
      D.ficheRapport(99001); return {}; });
    if (r.err) pb(P, r.err);
    else {
      await page.click('#ng'); await page.waitForTimeout(80);
      const av = await page.evaluate(() => ({ choix: document.querySelectorAll('[data-pre]').length, bloque: document.querySelector('#of').disabled }));
      if (av.choix !== 2) pb(P, 'le choix « maintenant / cet été » ne s\'affiche pas');
      else {
        await page.click('[data-pre="1"]'); await page.waitForTimeout(80);
        if (process.env.CAP_PRE) await page.screenshot({ path: process.env.CAP_PRE });
        const ap = await page.evaluate(() => ({ bloque: document.querySelector('#of').disabled, sel: document.querySelector('#ngm').selectedOptions[0].textContent, large: document.documentElement.scrollWidth > innerWidth }));
        if (!av.bloque) pb(P, 'offre à 40 M€ possible avec 50 k€ en caisse');
        else if (ap.bloque || !/4[,.]0/.test(ap.sel) || ap.large) pb(P, `contrat pour l'été mal proposé (${JSON.stringify(ap)})`);
        else ok(P, 'contrat pour l\'été proposé à une petite prime, sans indemnité');
        const fin = await page.evaluate(() => { const D = window.FS_DS_DBG, rp = D.G.rapports.find(x => x.id === 99001); D.fermer();
          rp.etat = 'accord'; rp.offre = { pre: true, montant: 0.4, ans: 3, promesse: false, sal: 1, pay: 1 }; D.G.budget = 5; D.G.step = D.steps().length - 1; const age = rp.J.age; D.saisonSuivante(); return { age }; });
        await avancerJusqua(page, P, () => !!document.querySelector('#nx'), 60, '(saison suivante)');
        const s = await page.evaluate(() => { const D = window.FS_DS_DBG, J = D.G.squad.find(x => x.uid === 'robot-pre'); return J ? { age: J.age, club: J.club === D.G.club.nom, finC: J.finC, libre: J.libre, pre: (D.G.accordsEte || []).length } : null; });
        if (!s || s.age !== fin.age + 1 || !s.club || s.finC) pb(P, `il n'arrive pas dans l'effectif à l'été (${JSON.stringify(s)})`); else ok(P, 'il arrive dans l\'effectif à l\'ouverture de l\'été');
      }
    }
  }
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
}

/* ---------- 25/12 : la saison de janvier à novembre (Brésil, Argentine), et l'offre surprise d'un autre continent en pleine saison ---------- */
async function deuxCalendriers() {
  const P = 'saison de janvier à novembre et offre surprise';
  for (const role of ['scout', 'ds']) for (const club of ['Santos', 'SM Caen']) {
    const { ctx, page, erreurs } = await nouvellePage(71), sud = club === 'Santos', qui = `${role} ${sud ? 'au Brésil' : 'en France'}`;
    const partir = () => page.evaluate(([r, c]) => { window.FS_SAVE.nouveau(r); localStorage.setItem('cm-carriere', JSON.stringify({ nom: 'Alex', nat: 'fr', pays: 'fr', rep: 45, pid: window.FS_SAVE.idPartie(), migre: 1, poste: { role: r, nom: c }, hist: [] })); window[r === 'ds' ? 'FS_DS_CLUB' : 'FS_SCOUT_CLUB'](c, { carriere: true }); }, [role, club]);
    await partir(); await page.waitForTimeout(150);
    // au milieu de la saison : juin au Brésil, décembre en France
    const placer = () => page.evaluate(([r, s]) => { const D = r === 'ds' ? window.FS_DS_DBG : window.FS_SCOUT_DBG, G = D.G, M = window.FS_MONDE; delete G.surp;
      if (r === 'ds') { G.phase = 'saison'; G.step = D.steps().findIndex(x => x.mois === 5); if (!G.coach) { G.coach = G.coachs[0]; } } else { G.d = s ? 140 : 155; G.accVu = { 1: 1, 2: 1, 3: 1 }; }
      M.jouer(G.monde, (s ? 145 : 160) / M.FIN_J, r === 'ds' ? G.D.lg : null, G.club.nom); return { fait: D.surprise(), an: G.monde.annee }; }, [role, sud]);
    const p = await placer(); await page.waitForTimeout(150);
    const e = await page.evaluate(() => ({ non: !!document.querySelector('#ofno'), oui: !!document.querySelector('#ofsi'), large: document.documentElement.scrollWidth > innerWidth, txt: document.body.innerText }));
    if (!p.fait || !e.non || !e.oui) { pb(P, `${qui} : l'offre surprise ne s'ouvre pas (${JSON.stringify(p)})`); await ctx.close(); continue; }
    if (e.large || /undefined|NaN|carr\.surp/.test(e.txt)) pb(P, `${qui} : offre surprise mal remplie`);
    if (process.env.CAP_SURP) await page.screenshot({ path: `${process.env.CAP_SURP}-${role}-${sud ? 'br' : 'fr'}.png` });
    // refuser : la saison continue, dans le même club
    await page.click('#ofno'); await page.waitForTimeout(150);
    const n = await page.evaluate(r => { const G = (r === 'ds' ? window.FS_DS_DBG : window.FS_SCOUT_DBG).G; return { club: G.club.nom, ouvert: !!document.querySelector('#ofno'), an: G.monde.annee, nav: !document.querySelector('#nav').hidden || ['arrivees', 'accelere', 'nouvelles'].includes(window.FS_SCOUT_DBG.ECR), ecr: window.FS_SCOUT_DBG.ECR, txt: document.querySelector('#main').innerText.length, hist: JSON.parse(localStorage.getItem('cm-carriere')).hist.length }; }, role);
    if (n.club !== club || n.ouvert || n.an !== p.an || !n.nav || n.txt < 40 || n.hist) pb(P, `${qui} : refuser ne ramène pas à la partie (${JSON.stringify(n)})`); else ok(P, `${qui} : refuser, la saison continue`);
    // signer : au revoir, puis le nouveau club, au début de sa saison, dans le même monde
    await partir(); await page.waitForTimeout(150); await placer(); await page.waitForTimeout(150);
    await page.click('#ofsi'); await page.waitForTimeout(150);
    const adieu = await page.evaluate(() => { const h = document.querySelector('.adh'); return h && h.innerText; });
    if (!adieu || !/2026/.test(adieu) || /2027/.test(adieu)) { pb(P, `${qui} : page d'au revoir absente ou mauvaises années (${adieu})`); await ctx.close(); continue; }
    await page.click('#adgo'); await page.waitForTimeout(250);
    const f = await page.evaluate(() => { const C = JSON.parse(localStorage.getItem('cm-carriere')), D = C.poste.role === 'ds' ? window.FS_DS_DBG : window.FS_SCOUT_DBG, G = D.G, W = G.monde, c = window.FS_MONDE.club(W, G.club.nom); return { club: G.club.nom, poste: C.poste.nom, g: W.g, lab: window.FS_MONDE.annee(W), j: W.saisons[c.lg] ? W.saisons[c.lg].j : 0, hist: C.hist.length }; });
    const lab = sud ? '2026-27' : '2027';
    if (f.club !== f.poste || f.club === club || f.g !== (sud ? 'N' : 'S') || f.lab !== lab || f.j !== 0 || f.hist !== 1) pb(P, `${qui} : mauvais départ dans le nouveau club (${JSON.stringify(f)})`); else ok(P, `${qui} : signer, au revoir, puis ${f.club} au début de la saison ${f.lab}`);
    for (const x of erreurs) pb(P, 'erreur : ' + x);
    await ctx.close();
  }
}

/* ---------- 1c. calendrier par pays (14/12) : fenêtres de mercato, coupes jouées, déficit du DS ---------- */
async function calendrierPays() {
  const P = 'calendrier par pays';
  let { ctx, page, erreurs } = await nouvellePage(21);
  await page.click('[data-role=scout]'); await page.click('#nomgo'); await page.waitForTimeout(120);
  await page.click('[data-pays=br]'); await page.waitForTimeout(80); await page.click('[data-lgx=BR]'); await page.waitForTimeout(80);
  await page.evaluate(() => [...document.querySelectorAll('#main [data-club]')].find(x => x.dataset.club === 'Flamengo').click()); await page.waitForTimeout(150);
  const fb = await page.evaluate(() => window.FS_SCOUT_DBG.fenetres().map(f => [f.de, f.a]));
  if (fb[0][0] !== 0 || fb[0][1] !== 57 || fb[1][0] !== 196 || fb[1][1] !== 250) pb(P, `recruteur au Brésil : fenêtres ${JSON.stringify(fb)} (attendu : jusqu'au 2 mars, puis du 20 juillet au 11 septembre)`); else ok(P, 'recruteur au Brésil : la saison commence en janvier, mercato jusqu\'au 2 mars, puis du 20 juillet au 11 septembre');
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
  ({ ctx, page, erreurs } = await nouvellePage(22));
  await debutScout(page);
  const ff = await page.evaluate(() => window.FS_SCOUT_DBG.fenetres().map(f => [f.de, f.a]));
  if (ff[0][1] !== 58) pb(P, `recruteur en France : l'été ferme le jour ${ff[0][1]} (attendu 58 : 1er septembre)`); else ok(P, 'recruteur en France : le mercato d\'été ferme le 1er septembre');
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
  // DS au Brésil : 8 semaines de mercato d'hiver ; ses matchs de coupe sont joués par son équipe
  ({ ctx, page, erreurs } = await nouvellePage(23));
  await page.click('[data-role=ds]'); await page.click('#nomgo'); await page.waitForTimeout(120);
  await page.click('[data-pays=br]'); await page.waitForTimeout(80); await page.click('[data-lgx=BR]'); await page.waitForTimeout(80);
  await page.evaluate(() => [...document.querySelectorAll('#main [data-club]')].find(x => x.dataset.club === 'Flamengo').click()); await page.waitForTimeout(200);
  if (await avancerJusqua(page, P, () => !!document.querySelector('#nx'), 60, '(hub du DS au Brésil)')) {
    const nH = await page.evaluate(() => window.FS_DS_DBG.steps().filter(x => x.hiver).length);
    if (nH !== 8) pb(P, `DS au Brésil : ${nH} semaines de mercato d'hiver (attendu 8)`); else ok(P, 'DS au Brésil : 8 semaines de mercato d\'hiver');
    if (await avancerJusqua(page, P, () => { const G = window.FS_DS_DBG.G; return G.monde && window.FS_MONDE.parcours(G.monde, G.club.nom).some(p => p.joues.length); }, 500, '(un match de coupe du DS)')) {
      const r = await page.evaluate(() => { const G = window.FS_DS_DBG.G; return { log: G.journal.some(x => /Copa|Coupe/.test(x.t || x.txt || JSON.stringify(x))), p: window.FS_MONDE.parcours(G.monde, G.club.nom).map(p => p.C.nom) }; });
      ok(P, `DS au Brésil : matchs de coupe joués (${r.p.join(', ')})`);
    }
    // le déficit : au-delà du toléré, le président gèle les achats
    const d = await page.evaluate(() => { const D = window.FS_DS_DBG; D.G.budget = -3 * D.deficitMax(); D.alerteDeficit('coach', { indem: '1 M€' }); return true; });
    if (d && await avancerJusqua(page, P, () => /Achats gelés/.test(document.body.innerText), 20, '(message du président : achats gelés)')) ok(P, 'déficit au-delà du toléré : le président gèle les achats');
  }
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
}

/* ---------- 1b. recruteur hors mercato (14/12) : mois par mois, repérer, garder, adversaire, ouverture du mercato ---------- */
async function horsMercatoScout() {
  const P = 'recruteur · hors mercato';
  const { ctx, page, erreurs } = await nouvellePage(13);
  await debutScout(page);
  // jusqu'à la fin du mercato d'été (le résumé), puis la saison
  if (!(await avancerJusqua(page, P, () => { const D = window.FS_SCOUT_DBG; if (D.ECR === 'aujourdhui' && D.G.d < 63) D.sauter(63, 'repos'); return D.ECR === 'accelere'; }, 300, '(fin du mercato d\'été)'))) { await ctx.close(); return; }
  await page.click('#foot button'); await page.waitForTimeout(100);
  const aj = await page.evaluate(() => ({ ecr: window.FS_SCOUT_DBG.ECR, mois: !!document.querySelector('[data-wait]'), jour: !!document.querySelector('[data-msuiv]'), rep: !!document.querySelector('[data-rep]'), act: (document.querySelector('.ajact') || {}).textContent || '' }));
  if (aj.ecr !== 'aujourdhui' || !aj.mois || !aj.jour || !aj.rep || !/1 action par jour/.test(aj.act)) pb(P, `Aujourd'hui hors mercato incomplet (${JSON.stringify(aj)})`); else ok(P, 'Aujourd\'hui : 1 action par jour, Repérer, Match suivant et Mois suivant');
  // repérer puis garder un joueur
  await page.click('[data-rep]'); await page.waitForTimeout(100);
  const n = await page.evaluate(() => document.querySelectorAll('[data-gd]').length);
  await page.click('[data-gd]'); await page.waitForTimeout(100);
  const g = await page.evaluate(() => window.FS_SCOUT_DBG.mesSuivis().length);
  if (n < 3 || g !== 1) pb(P, `repérage : ${n} joueur(s) affiché(s), ${g} gardé(s)`); else ok(P, `repérage : ${n} joueurs, un gardé pour le mercato`);
  // mois suivant jusqu'au mercato d'hiver : l'écran d'ouverture montre le joueur gardé
  // 22/12 : un joker médical au poste du joueur gardé le prend dans sa demande avant l'hiver (voulu) : l'écran d'ouverture n'a alors plus rien à montrer.
  // Le joker est tiré au hasard : on l'écarte seulement à ce poste, sinon ce parcours échoue une fois sur dix
  await page.evaluate(() => { const D = window.FS_SCOUT_DBG, p = D.ALLP[D.mesSuivis()[0]].poste; D.G.demandes = D.G.demandes.filter(x => !x.joker || x.poste !== p); });
  // 19/12 : les numéros des demandes d'hiver déjà pris par d'anciens dossiers (vieille sauvegarde) : elles doivent arriver quand même
  await page.evaluate(() => { const D = window.FS_SCOUT_DBG; for (const dm of D.G.demandes.filter(x => !x.ete && !x.joker)) D.DS[dm.id] = { id: dm.id, dem: { id: dm.id }, saison: 0, statut: 'rendu', actifs: [] }; });
  await page.click('#nav [data-tab=aujourdhui]'); await page.waitForTimeout(100);
  const fin = await avancerJusqua(page, P, () => window.FS_SCOUT_DBG.ECR === 'ouverture', 160, '(ouverture du mercato d\'hiver)');
  if (fin) { const [d, h] = await page.evaluate(() => [window.FS_SCOUT_DBG.G.d, window.FS_SCOUT_DBG.hiv()]); if (d !== h) pb(P, `ouverture le jour ${d} (attendu ${h}, ouverture du mercato d'hiver du championnat)`); else ok(P, 'mois par mois jusqu\'au 4 janvier, puis « Tes joueurs gardés »');
    const nh = await page.evaluate(() => { const D = window.FS_SCOUT_DBG; return D.G.dossiers.filter(x => !x.dem.perso && !x.dem.ete && !x.dem.joker && x.arr < D.hiv()).length; });
    // 19/12 : la fête de fin de saison (même code recruteur + DS) : titre + coupe + montée → bravo (titre et montée sur une même carte) ; descente seule → coup dur ; rien → pas de page
    const ft = await page.evaluate(() => { const b = (m, d) => ({ champions: { L3: m ? 'X' : 'Y' }, coupes: [{ nom: 'Coupe de France', v: m ? 'X' : 'Z' }], montees: m ? [{ nom: 'X', vers: 'Ligue 2' }] : [], descentes: d ? [{ nom: 'X', vers: 'National 2' }] : [], barrages: [] });
      return [FS_COM.fete(b(1, 0), 'X').length, /Bravo/.test(FS_COM.feteHtml(FS_COM.fete(b(1, 0), 'X'), 'X')) && /au bout/.test(FS_COM.feteHtml(FS_COM.fete(b(1, 0), 'X'), 'X')), /Coup dur/.test(FS_COM.feteHtml(FS_COM.fete(b(0, 1), 'X'), 'X')), FS_COM.fete(b(0, 0), 'X').length]; });
    if (ft[0] !== 2 || !ft[1] || !ft[2] || ft[3] !== 0) pb(P, `fête de fin de saison incohérente (${JSON.stringify(ft)})`); else ok(P, 'fin de saison : « Bravo à tous ! » (titre + montée sur une carte, coupe), « Coup dur » (descente), rien sinon');
    if (!nh) pb(P, 'aucune demande d\'hiver reçue avant l\'ouverture du mercato (« Mois suivant » les a sautées)'); else ok(P, `${nh} demande(s) d'hiver reçue(s) avant l'ouverture, même avec des numéros déjà pris`); }
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
}

/* ---------- 17/12 : plantage « fiab » sur l'écran des offres : une graine négative (Date.now() ^ hasard) ---------- */
async function graineNegative() {
  const P = 'recruteur · nouveau club avec une graine négative (offres de carrière)';
  const { ctx, page, erreurs } = await nouvellePage(17);
  // l'horloge choisie fait passer Date.now() ^ hasard sous zéro, comme sur le téléphone de Jérome
  const r = await page.evaluate(() => { const d0 = Date.now; Date.now = () => 0x80000000 * 3 + 12345; try { localStorage.setItem('cm-carriere', JSON.stringify({ nom: 'Robot', nat: 'fr', ph: 'staff-1', pays: 'fr', rep: 20, hist: [] })); window.FS_SCOUT_CLUB('US Concarneau', { carriere: true }); } finally { Date.now = d0; } const G = window.FS_SCOUT_DBG.G; return { dem: G.demandes.length, ok: G.demandes.every(d => d && d.poste) }; });
  for (let i = 0; i < 20; i++) { await page.evaluate(unPas); await page.waitForTimeout(15); }
  if (!r.dem || !r.ok) pb(P, `demandes mal tirées (${JSON.stringify(r)})`);
  if (erreurs.length) for (const e of erreurs) pb(P, 'erreur : ' + e); else ok(P, 'le hasard reste positif : pas de plantage au nouveau club');
  await ctx.close();
}

/* ---------- 22/12 : l'académie : des jeunes loin des titulaires sans investir, l'argent qui paie, la signature pro, l'été, une ancienne partie reprise ---------- */
async function academie() {
  const P = 'directeur sportif · académie';
  const { ctx, page, erreurs } = await nouvellePage(83);
  const r = await page.evaluate(() => {
    const D = window.FS_DS_DBG, faux = [], moy = L => L.reduce((a, b) => a + b, 0) / L.length, dit = [];
    // 1. au départ : aucun jeune dans l'effectif, et presque jamais un jeune du niveau d'un remplaçant
    for (const n of ['FC Augsbourg', 'Amiens SC', 'Manchester City']) {
      const E = []; for (let k = 0; k < 15; k++) { window.FS_DS_CLUB(n); const G = D.G; if (G.squad.some(J => J.acad)) faux.push(`${n} : un jeune du centre dans l'effectif`); G.centre.forEach(J => E.push(J.niv - G.T0)); }
      if (moy(E) > -12 || E.filter(x => x > -5).length > E.length * 0.05) faux.push(`${n} : jeunes trop forts au départ (écart moyen ${moy(E).toFixed(1)})`);
      dit.push(`${n} ${moy(E).toFixed(0)}`);
    }
    // 2. quatre étés : l'investissement fait monter le centre, le minimum le laisse au plus bas ; les jeunes sont meilleurs
    const suite = inv => { const L = []; let niv = 0; for (let k = 0; k < 8; k++) { window.FS_DS_CLUB('FC Augsbourg'); const G = D.G; G.coach = D.genCoachs()[0]; for (let y = 0; y < 4; y++) { G.acad = inv; for (let m = 0; m < 10; m++) D.tickMois(m); D.eteCentre({}); if (G.centre.length > 8) faux.push('plus de 8 jeunes au centre'); if (G.centre.some(J => J.age >= 20)) faux.push('un jeune de 20 ans encore au centre'); } niv = G.acadN; G.centre.forEach(J => L.push(J.niv - G.T0)); } return { niv, m: moy(L) }; };
    const a = suite(0), b = suite(2);
    if (a.niv !== 1 || b.niv !== 5 || b.m < a.m + 3) faux.push(`l'investissement ne paie pas (${JSON.stringify([a, b])})`);
    dit.push(`après 4 saisons : minimum ${a.m.toFixed(0)}, priorité ${b.m.toFixed(0)}`);
    // 3. la signature pro : il quitte le centre pour l'effectif, avec un salaire
    window.FS_DS_CLUB('FC Augsbourg'); let G = D.G; G.coach = D.genCoachs()[0]; G.phase = 'jeu';
    const J = G.centre[0]; D.monterPro(J); if (G.centre.includes(J) || !G.squad.includes(J) || !(J.sal > 0)) faux.push('signature pro ratée');
    // 4. une partie d'avant (jeunes dans l'effectif, pas de centre) : reprise sans perte, jeunes au centre, au nouveau niveau
    // (un jeune de 20 ans, ou le seul à son poste, reste exprès dans l'effectif : ici ils ont 18 ans et un poste bien pourvu)
    const parPoste = p => G.squad.filter(x => x.poste === p).length, plein = [...new Set(G.squad.map(x => x.poste))].sort((a, b) => parPoste(b) - parPoste(a))[0];
    const vieux = G.centre.slice(), n = vieux.length; vieux.forEach(x => { x.age = 18; x.poste = plein; x.niv = G.T0 - 7; x.niv0 = x.niv; x.pot = G.T0 + 2; delete x.pro; }); G.squad = G.squad.concat(vieux); delete G.centre; delete G.acadN;
    D.reprendre({ s: D.packG() }); G = D.G;
    if (G.centre.length !== n || G.squad.some(x => x.acad && !x.pro) || G.centre.some(x => x.niv > G.T0 - 12)) faux.push(`ancienne partie mal reprise (${G.centre.length} jeunes sur ${n})`);
    // 5. un DS qui ne recrute pas : l'effectif garde assez de joueurs, sans jeune du centre dedans
    G.squad = G.squad.slice(0, 9); G.phase = 'fin'; D.saisonSuivante(); if (D.G.squad.length < 18 || !D.G.squad.some(x => x.poste === 'G')) faux.push(`effectif vidé après l'été (${D.G.squad.length} joueurs)`);
    G.squad.forEach(x => { x.inj = 0; }); G.phase = 'jeu';
    return { faux: [...new Set(faux)], dit };
  });
  r.faux.forEach(x => pb(P, x));
  // 6. à l'écran : l'onglet, investir, la fiche d'un jeune, signer
  await page.evaluate(() => { const D = window.FS_DS_DBG; D.setTab('club'); document.querySelector('[data-clt="a"]').click(); document.querySelector('[data-centre]').click(); document.querySelector('[data-inv="1"]').click(); });
  const inv = await page.evaluate(() => { const G = window.FS_DS_DBG.G, b = G.budget; document.querySelector('#inv').click(); return { d: b - G.budget, att: 0.03 * G.rev, acad: G.acad }; });
  if (Math.abs(inv.d - inv.att) > 1e-6 || inv.acad !== 1) pb(P, `investissement mal payé (${JSON.stringify(inv)})`);
  const sig = await page.evaluate(() => { const D = window.FS_DS_DBG, n = D.G.squad.length; document.querySelector('[data-clt="a"]').click(); document.querySelector('[data-clp="a"] [data-j]').click(); document.querySelector('#spro').click(); return D.G.squad.length - n; });
  if (sig !== 1) pb(P, 'le bouton « Signer pro » ne fait pas entrer le jeune dans l\'effectif');
  if (!r.faux.length && sig === 1) ok(P, `écart des jeunes avec les titulaires : ${r.dit.join(', ')} ; investir, signer et reprendre une ancienne partie marchent`);
  for (const e of erreurs) pb(P, 'erreur : ' + e);
  await ctx.close();
}

/* ---------- 24/12 : toucher un joueur ou un contact ouvre SA page, partout, dans les deux métiers ; listes filtrées et triées ; vrais agents ---------- */
async function toucherJoueur() {
  for (const role of ['scout', 'ds']) {
    const P = `toucher un joueur · ${role === 'ds' ? 'directeur sportif' : 'recruteur'}`;
    const { ctx, page, erreurs } = await nouvellePage(71);
    if (role === 'ds') await debutDS(page); else await debutScout(page);
    if (!(await avancerJusqua(page, P, role === 'ds' ? () => !!document.querySelector('#nx') : () => !!document.querySelector('.ajd') && window.FS_SCOUT_DBG.G.dossiers.some(D => D.actifs.length), 150, '(première journée)'))) { await ctx.close(); continue; }
    const r = await page.evaluate(async role => {
      const sl = () => new Promise(r => setTimeout(r, 15)), X = role === 'ds' ? window.FS_DS_DBG : window.FS_SCOUT_DBG, G = X.G, faux = [], SEL = ['oj', 'j', 'sj'].map(k => `#main [data-${k}], #ov [data-${k}]`).join(', '), cleE = e => e.dataset.oj || e.dataset.j || e.dataset.sj, A = window.FS_AGENTS, ag = A.TOUS[0].nom;
      const vis = e => e.offsetParent !== null, txt = () => [document.querySelector('.ovj'), document.querySelector('#ov'), document.querySelector('#top'), document.querySelector('#main')].map(e => e ? e.innerText : '').join(' ');
      // deux affaires avec le même agent : il entre au Réseau (pas après une seule)
      if (A.affaire(G, ag)) faux.push('un agent entre au Réseau dès la première affaire'); if (!A.affaire(G, ag)) faux.push('un agent n\'entre pas au Réseau après deux affaires');
      const nb = A.joueurs(G, ag).length; if (nb < 10) faux.push(`un agent n'a que ${nb} joueurs`);
      const E = role === 'ds' ? { club: () => X.setTab('club'), mercato: () => X.setTab('mercato'), reseau: () => X.setTab('reseau'), 'aujourd\'hui': () => X.setTab('jour'), agent: () => { const c = G.reseau.find(c => c.type === 'agent'); X.ficheContact(c.id); } }
        : { 'aujourd\'hui': () => X.ecran('aujourdhui'), club: () => X.ecran('club'), rapports: () => X.ecran('demandes'), reseau: () => X.ecran('reseau'), agent: () => X.aller('contactG', 'ag:' + ag) };
      const fermer = () => { document.querySelectorAll('.ovj').forEach(e => e.remove()); document.querySelector('#ov').innerHTML = ''; }, vu = {};
      for (const [nom, va] of Object.entries(E)) {
        const tabs = nom === 'club' ? [...(va(), document.querySelectorAll('.clw [data-clt]'))].map(b => b.dataset.clt) : [''];
        for (const t of tabs) {
          const ouvre = () => { fermer(); va(); if (t) { document.querySelector(`.clw [data-clt="${t}"]`).click(); const l = t === 'e' && document.querySelector('[data-eqv="l"]'); if (l) l.click(); } };
          ouvre(); await sl(); const cles = [...new Set([...document.querySelectorAll(SEL)].filter(vis).map(e => cleE(e)))];
          for (const k of [cles[0], cles[Math.floor(cles.length / 2)], cles[cles.length - 1]].filter((x, i, a) => x && a.indexOf(x) === i)) {
            ouvre(); await sl(); const e = [...document.querySelectorAll(SEL)].filter(vis).find(e => cleE(e) === k); if (!e) continue;
            const b = e.querySelector('.cjn, .ljn b, b') || e, fam = (b.innerText || '').replace(/[^\p{L}\s'’.-]/gu, ' ').trim().split(/\s+/).filter(m => /^\p{Lu}\p{L}{2,}/u.test(m)).pop() || '', avant = txt();
            e.click(); await sl(); const apres = txt(); vu[nom] = (vu[nom] || 0) + 1;
            if (apres === avant) faux.push(`${nom}${t ? ' (' + t + ')' : ''} : toucher « ${b.innerText.slice(0, 30)} » (${k}) n'ouvre rien`);
            else if (fam && !apres.toLowerCase().includes(fam.toLowerCase())) faux.push(`${nom} : toucher « ${fam} » ouvre la page de quelqu'un d'autre`);
          }
        }
      }
      if (!vu.agent) faux.push('page d\'un agent : aucun joueur à toucher'); if (!vu.club) faux.push('onglet Club : aucun joueur à toucher');
      // filtrer et trier la liste de l'agent
      fermer(); E.agent(); await sl(); const w = [...document.querySelectorAll('[data-lt]')].filter(vis).pop();
      if (!w) faux.push('page d\'un agent : ni filtre ni tri');
      else { const L = () => [...w.querySelectorAll('.ltl > *')].filter(vis);
        for (const [k, sens] of [['v', -1], ['e', -1], ['a', 1]]) { w.querySelector(`[data-lts="${k}"]`).click(); const V = L().map(e => +e.dataset[k]); if (V.some((x, i) => i && (x - V[i - 1]) * sens < 0)) faux.push(`tri « ${k} » faux`); }
        const f = w.querySelectorAll('[data-ltp]')[1]; f.click(); if (!L().length || L().some(e => e.dataset.p !== f.dataset.ltp)) faux.push('filtre par poste faux'); }
      return { faux: [...new Set(faux)], vu, nb };
    }, role);
    r.faux.forEach(x => pb(P, x));
    if (!r.faux.length) ok(P, `${Object.entries(r.vu).map(([k, n]) => `${k} ${n}`).join(', ')} : chaque fois la bonne page ; agent avec ${r.nb} joueurs, filtre et tris justes`);
    for (const e of erreurs) pb(P, 'erreur : ' + e);
    await ctx.close();
  }
}

for (const f of [toucherJoueur, rapportDecision, monClub, graineNegative, saisonScout, coachScout, barrageScout, horsMercatoScout, calendrierPays, auRevoir, precontratDS, deuxCalendriers, carriere, carriereUneSauvegarde, sauvegarde, boutique, boutiqueGratuite, suivisRumeurs, bureauDS, financesDS, academie, visagesSexe, formationStage, modeReserve, nomEtCompte]) {
  if (SEULEMENT && !SEULEMENT.includes(f.name)) continue;
  try { await f(); } catch (e) { pb(f.name, 'le parcours a planté : ' + String(e.message || e).split('\n')[0]); }
}
await browser.close();
const L = ['# Robot parcours', '', `${faits.length} étape(s) vérifiée(s), ${problemes.length} problème(s), en ${Math.round((Date.now() - t0) / 1000)} s.`, ''];
if (problemes.length) L.push('## Problèmes (bloquants)', '', ...problemes.map(p => `- **${p.parcours}** : ${p.detail}`), '');
L.push('## Vérifié', '', ...faits.map(p => `- ${p.parcours} : ${p.detail}`));
writeFileSync(join(ICI, 'rapport-parcours.md'), L.join('\n') + '\n');
console.log('\n' + L.join('\n'));
process.exit(problemes.length ? 1 : 0);
