// Vérifie une traduction : node outils/langue.mjs en
// → clés absentes (le jeu montre alors le français), clés en trop, variables {x} / balises / nombre de variantes différents.
import { readFileSync } from 'node:fs';
const lg = process.argv[2] || 'en';
const charger = l => { const window = {}; new Function('window', readFileSync(new URL(`../textes/${l}.js`, import.meta.url), 'utf8'))(window); return window.FS_TEXTES[l]; };
const FR = charger('fr'), T = charger(lg);
const vars = s => [...new Set([...String(s).matchAll(/\{([A-Za-z0-9_]+)(?:\|[^}]*)?\}/g)].map(m => m[1]))].sort().join(',');
const tags = s => [...String(s).matchAll(/<\/?([a-z0-9]+)/gi)].map(m => m[1].toLowerCase()).sort().join(',');
const manque = Object.keys(FR).filter(k => !(k in T)), trop = Object.keys(T).filter(k => !(k in FR)), pb = [];
for (const k of Object.keys(T)) {
  if (!(k in FR)) continue;
  const a = [].concat(FR[k]), b = [].concat(T[k]);
  if (Array.isArray(FR[k]) !== Array.isArray(T[k])) { pb.push(`${k} : liste / texte`); continue; }
  b.forEach((x, i) => { const f = a[Math.min(i, a.length - 1)]; if (vars(x) !== vars(f)) pb.push(`${k} : variables ${vars(f)} → ${vars(x)}`); if (tags(x) !== tags(f)) pb.push(`${k} : balises ${tags(f)} → ${tags(x)}`); });
}
console.log(`${lg} : ${Object.keys(T).length}/${Object.keys(FR).length} textes traduits, ${manque.length} manquants, ${trop.length} en trop, ${pb.length} problèmes`);
if (process.argv.includes('-v')) { manque.forEach(k => console.log('manque', k)); }
trop.forEach(k => console.log('en trop', k)); pb.forEach(p => console.log(p));
process.exitCode = trop.length || pb.length ? 1 : 0;
