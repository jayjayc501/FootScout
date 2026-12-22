// Robot des voix d'entretien : joue des centaines d'entretiens (tous les interlocuteurs : mère, compagne, kiné…)
// et vérifie qu'aucune réplique ne tombe chez la mauvaise personne : chaque texte prononcé par un proche
// doit être écrit pour lui (clé « …@mere », « …@fratrie »…) ou figurer dans la liste des textes qui vont à tout le monde.
// Lancer : node robots/voix.mjs [--entretiens 400] [--liste]   (--liste : écrit robots/voix-cles.json, les clés vues par voix)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const ICI = dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('entretiens', 400), LISTE = process.argv.includes('--liste');
const PAGE = pathToFileURL(join(ICI, '..', 'index.html')).href + '#rapide-capture';

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const erreurs = []; p.on('pageerror', e => erreurs.push(e.message));
await p.addInitScript(() => localStorage.setItem('cm-langue', 'fr')); // français : le navigateur du robot est en anglais
await p.addInitScript(() => { window.FS_ADMIN = true; let s = 4242; Math.random = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6D2B79F5 | 0) >>> 0) / 4294967296; });
await p.goto(PAGE); await p.waitForTimeout(300);
const res = await p.evaluate(async N => {
  const sl = ms => new Promise(r => setTimeout(r, ms));
  const vu = {}; tt.trace = k => { if (tt.voix) (vu[tt.voix] = vu[tt.voix] || new Set()).add(k); };
  document.querySelector('[data-role=scout]').click(); document.getElementById('nomgo').click(); await sl(50);
  [...document.querySelectorAll('#main button')].find(x => /Amiens/.test(x.textContent)).click(); await sl(50);
  const D0 = window.FS_SCOUT_DBG;
  for (let i = 0; i < 30 && !D0.G.dossiers.length; i++) { const f = document.querySelector('#foot button:not([disabled])'); const sel = document.querySelector('[data-sel]'); if (sel && !document.querySelector('[data-sel].on')) sel.click(); else if (f) f.click(); await sl(30); }
  let n = 0; const roles = {};
  for (let tour = 0; tour < 200 && n < N; tour++) {
    const D = D0.G.dossiers.find(x => x.statut === 'ouvert') || D0.G.dossiers[0];
    const us = Object.keys(D0.ALLP).filter(u => D0.ALLP[u].poste).sort(() => Math.random() - 0.5).slice(0, 1);
    for (const u of us) {
      try { D.inter = null; D.actifs = D.actifs || []; if (!D.actifs.includes(+u)) D.actifs.push(+u); D0.VUES.contacts({ D, u: +u }); } catch (e) { continue; }
      const ids = [...document.querySelectorAll('[data-p]')].map(x => x.dataset.p);
      for (const iid of ids) {
        const S = D0.S; S.vusI = []; D0.ecran('entretien', iid); n++; roles[iid] = (roles[iid] || 0) + 1;
        for (let k = 0; k < 12; k++) { const c = [...document.querySelectorAll('#foot [data-ac], #foot [data-to], #foot [data-q]')]; if (!c.length) break; c[Math.floor(Math.random() * c.length)].click(); }
      }
    }
  }
  tt.trace = null;
  return { n, roles, vu: Object.fromEntries(Object.entries(vu).map(([k, v]) => [k, [...v].sort()])) };
}, N);
await b.close();
if (LISTE) writeFileSync(join(ICI, 'voix-cles.json'), JSON.stringify(res, null, 1));
// la règle : les proches et les gens du foot (hors entraîneur du joueur) ne parlent qu'avec des textes écrits pour eux, ou neutres
const NEUTRES = new Set(JSON.parse((await import('node:fs')).readFileSync(join(ICI, 'voix-neutres.json'), 'utf8')));
const PROCHES = ['pere', 'mere', 'soeur', 'frere', 'epouse', 'ami', 'coequipier', 'capitaine', 'formateur', 'kine'];
// les répliques : ce que l'interlocuteur dit lui-même (le reste, ce sont mes questions, la mise en scène et le carnet)
const REPLIQUE = /^(scout\.(REP2_|ESQUIVE_|reponse_a\.|reponse_A\.|r_a\.|t_[a-z]+\.|T_(poste|contexte|moral|corps)\.|SECRETS_txt\.)|ent\.fin\.|ent\.enjeu\.\w+\.(piege|cle|cle_oui|cle_non)$)/;
const fautes = [];
for (const [v, cles] of Object.entries(res.vu)) if (PROCHES.includes(v)) for (const k of cles) if (REPLIQUE.test(k) && !k.includes('@') && !NEUTRES.has(k)) fautes.push(`${v} : ${k}`);
console.log(`${res.n} entretiens joués ·`, Object.entries(res.roles).map(([r, k]) => `${r} ${k}`).join(', '));
if (erreurs.length) { console.log('Erreurs JavaScript :', erreurs.slice(0, 5)); process.exitCode = 1; }
const manquent = PROCHES.filter(r => !res.roles[r]);
if (manquent.length) console.log('Interlocuteurs jamais tirés :', manquent.join(', '));
if (fautes.length) { console.log(`${fautes.length} répliques sans voix propre :`); console.log(fautes.slice(0, 80).join('\n')); process.exitCode = 1; }
else console.log('Toutes les répliques des proches sont écrites pour la bonne personne.');
