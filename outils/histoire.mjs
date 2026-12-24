// Fabrique js/histoire.js (window.FS_HISTOIRE) à partir des fiches histoire/<pays>.json (réponses Gemini, format de
// /mnt/project-files/club-mercato-histoire-clubs/). Ajouter un pays : déposer histoire/<code pays>.json (en, es, de…) puis relancer
//   node outils/histoire.mjs
// Les résumés dans les autres langues : histoire/traductions/<langue>.json (« club » : « résumé ») → textes/histoire-<langue>.js, chargé seulement
// dans cette langue. Un club sans traduction, ou un nombre à quatre chiffres (année) absent du français, fait échouer la fabrication.
// Un club absent des fiches garde un profil neutre : rien n'est inventé.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const RAC = join(dirname(fileURLToPath(import.meta.url)), '..');
const STATUTS = ['grand_actuel', 'historique', 'grand_dechu', 'nouveau_riche', 'formateur', 'ascenseur', 'modeste_stable'];
const H = {};
for (const f of readdirSync(join(RAC, 'histoire')).filter(f => /^[a-z]{2}\.json$/.test(f)).sort()) {
  const pays = f.slice(0, 2);
  for (const c of JSON.parse(readFileSync(join(RAC, 'histoire', f), 'utf8'))) {
    if (!c.club || c.fiabilite === 'basse') continue;
    const n = x => (typeof x === 'number' && isFinite(x) ? x : null);
    H[c.club] = { p: pays, f: n(c.fondation), t: n(c.titres_championnat) || 0, c: n(c.coupes_nationales) || 0, e: n(c.titres_europeens) || 0,
      s: STATUTS.includes(c.statut) ? c.statut : null, d1: n(c.saisons_en_1re_division) || 0, riv: c.rival && c.rival !== 'inconnu' ? c.rival : null,
      sur: c.surnom && c.surnom !== 'inconnu' ? c.surnom : null, r: c.resume && c.resume !== 'inconnu' ? c.resume : null };
  }
}
// 20/12 (lot D) : les VRAIS derbys : le rival de la fiche, retrouvé parmi les clubs de monde.js (même pays), dans les deux sens.
// Un rival introuvable (club absent du jeu, nom ambigu) ne donne aucun derby : rien n'est inventé.
globalThis.window = globalThis;
await import(join(RAC, 'js', 'moteur.js')); await import(join(RAC, 'monde.js'));
const MO = globalThis.FS_MONDE, CLUBS = MO.ORDRE.flatMap(k => MO.LIGUES[k].clubs.map(c => [c[0], MO.LIGUES[k].pays])).filter(c => !/ (B|II|U23|U21)$|^Jong /.test(c[0]));
const VIDE = new Set(['fc', 'ac', 'as', 'sc', 'cf', 'cd', 'ud', 'sv', 'vfl', 'vfb', 'tsg', 'rc', 'rcd', 'sd', 'club', 'de', 'del', 'la', 'le', 'les', 'el', 'du', 'des', 'real', 'us', 'ss', 'ssc', 'afc', 'cfc', 'fk', 'kv', 'krc', 'kaa', 'rsc', 'royal', 'sporting', 'atletico', 'atlético', 'stade', 'olympique', 'racing', 'deportivo', 'calcio', 'football', 'futebol', 'clube', 'esporte', 'sport', 'city', 'united', 'town', 'athletic', '1', 'e', 'y', 'and', 'et', 'of', 'cp', 'ec', 'se', 'fbc', 'acf', 'us', 'usl', 'en', 'avant', 'association']);
const norm = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
const cle = x => norm(x).filter(w => !VIDE.has(w)).join(' ');
function trouver(riv, pays, soi) {
  const out = [];
  for (const part of riv.replace(/\([^)]*\)/g, '').split(/ \/ |, | et | and | e | y |;/)) {
    const k = cle(part); if (k.length < 3 || /(^| )(b|ii|jong|u23|u21|sub)( |$)/.test(norm(part).join(' '))) continue;
    const L = CLUBS.filter(c => c[1] === pays && c[0] !== soi), ex = L.filter(c => cle(c[0]) === k);
    const res = ex.length ? ex : L.filter(c => { const q = cle(c[0]); return q.length >= 4 && (q.split(' ').includes(k) || (` ${q} `).includes(` ${k} `)); });
    if (res.length === 1 && !out.includes(res[0][0])) out.push(res[0][0]);
  }
  return out;
}
for (const [nom, h] of Object.entries(H)) if (h.riv && !/ (B|II|U23|U21)$|^Jong /.test(nom)) { const d = trouver(h.riv, h.p, nom); if (d.length) h.der = d; }
for (const [nom, h] of Object.entries(H)) for (const r of h.der || []) { if (!H[r]) continue; H[r].der = H[r].der || []; if (!H[r].der.includes(nom)) H[r].der.push(nom); }
// 21/12 : un rival dont le nom se confond avec le nôtre (« Quilmes » pour Argentino de Quilmes) s'affiche sous son nom LONG.
// Garde-fou : tout nouveau cas sans nom long fait échouer la fabrication (à ajouter dans NOM_LONG, nom officiel du club).
const NOM_LONG = { Quilmes: 'Quilmes Atlético Club' };
const dedans = (r, soi) => { const k = norm(r).join(' '); return k.length >= 3 && ` ${norm(soi).join(' ')} `.includes(` ${k} `); };
const manque = [];
for (const [nom, h] of Object.entries(H)) for (const r of h.der || []) {
  if (!dedans(r, nom)) continue;
  if (!NOM_LONG[r]) { manque.push(`${nom} → ${r}`); continue; }
  h.derN = { ...(h.derN || {}), [r]: NOM_LONG[r] };
  if (h.riv && !h.riv.includes(NOM_LONG[r])) h.rivN = h.riv.replace(new RegExp(`(^|[ /,;(])${r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[ /,;)])`), `$1${NOM_LONG[r]}`);
}
if (manque.length) { console.error('Rival confondu avec le club, nom long manquant dans NOM_LONG :\n  ' + manque.join('\n  ')); process.exit(1); }
console.log(Object.values(H).filter(h => h.der).length + ' clubs avec un derby');
writeFileSync(join(RAC, 'js', 'histoire.js'), `/* Fabriqué par node outils/histoire.mjs depuis histoire/*.json : ne pas modifier à la main.
   L'histoire réelle des clubs (titres, coupes, Europe, statut, rival, surnom, résumé) ; un club absent = profil neutre. */
window.FS_HISTOIRE = ${JSON.stringify(H)};\n`);
console.log(Object.keys(H).length + ' clubs');

const annees = x => new Set((x.match(/(?:18|19|20)\d\d(?!\d)/g) || []));
for (const f of readdirSync(join(RAC, 'histoire', 'traductions')).filter(f => /^[a-z]{2}\.json$/.test(f)).sort()) {
  const lg = f.slice(0, 2), T = JSON.parse(readFileSync(join(RAC, 'histoire', 'traductions', f), 'utf8')), O = {}, pb = [];
  for (const [nom, h] of Object.entries(H)) {
    if (!h.r) continue;
    if (!T[nom]) { pb.push(`${nom} : pas traduit`); continue; }
    const a = annees(h.r); for (const x of annees(T[nom])) if (!a.has(x)) pb.push(`${nom} : ${x} n'est pas dans le français`);
    O[nom] = T[nom];
  }
  for (const nom of Object.keys(T)) if (!H[nom]) pb.push(`${nom} : club inconnu`);
  if (pb.length) { console.error(`histoire/traductions/${f} :\n  ` + pb.join('\n  ')); process.exit(1); }
  writeFileSync(join(RAC, 'textes', `histoire-${lg}.js`), `/* Fabriqué par node outils/histoire.mjs depuis histoire/traductions/${f} : ne pas modifier à la main. */\nwindow.FS_HISTOIRE_T = ${JSON.stringify(O)};\n`);
  console.log(`${lg} : ${Object.keys(O).length} résumés`);
}
