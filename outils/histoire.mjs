// Fabrique js/histoire.js (window.FS_HISTOIRE) à partir des fiches histoire/<pays>.json (réponses Gemini, format de
// /mnt/project-files/club-mercato-histoire-clubs/). Ajouter un pays : déposer histoire/<code pays>.json (en, es, de…) puis relancer
//   node outils/histoire.mjs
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
writeFileSync(join(RAC, 'js', 'histoire.js'), `/* Fabriqué par node outils/histoire.mjs depuis histoire/*.json : ne pas modifier à la main.
   L'histoire réelle des clubs (titres, coupes, Europe, statut, rival, surnom, résumé) ; un club absent = profil neutre. */
window.FS_HISTOIRE = ${JSON.stringify(H)};\n`);
console.log(Object.keys(H).length + ' clubs');
