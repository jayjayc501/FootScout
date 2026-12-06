// Robot « 10 saisons » : fait vivre le monde de Foot Scout (monde.js) pendant 10 saisons, avec plusieurs graines,
// et vérifie que ça reste cohérent : qui monte, qui descend, les budgets, les niveaux, les âges.
// Pas de navigateur : quelques secondes. Lancer : node robots/monde.mjs [--graines 20] [--saisons 10]
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ICI = dirname(fileURLToPath(import.meta.url));
const M = createRequire(import.meta.url)(join(ICI, '..', 'monde.js'));
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? +process.argv[i + 1] : d; };
const GRAINES = arg('graines', 20), SAISONS = arg('saisons', 10);
const TOP = ['L1', 'PL', 'LL', 'BL', 'NL', 'BE', 'LP'];
const r1 = x => Math.round(x * 10) / 10, moy = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
const pct = x => `${Math.round(x * 100)} %`;

const echecs = [], alertes = [];
const derive = {}, ages = [], yoyo = { monte: 0, redescend: 0 }, grands = {}, titres = {}, spearman = {};
let exemple = null;

function rangSpearman(a, b) { // a, b : rangs (1..n) des mêmes clubs
  const n = a.length; let d = 0; for (let i = 0; i < n; i++) d += (a[i] - b[i]) ** 2; return 1 - 6 * d / (n * (n * n - 1));
}

for (let g = 1; g <= GRAINES; g++) {
  const W = M.creer(g * 7919);
  const e0 = M.etat(W), tailles = Object.fromEntries(M.ORDRE.map(lg => [lg, M.clubsDe(W, lg).length]));
  // les trois plus riches de chaque grand championnat au départ
  const riches = Object.fromEntries(TOP.map(lg => [lg, M.clubsDe(W, lg).sort((a, b) => b.rev - a.rev).slice(0, 3).map(c => c.nom)]));
  let promusAvant = [];
  const bilans = [];
  for (let s = 0; s < SAISONS; s++) {
    // avant la fin de saison : l'argent explique-t-il le classement ?
    M.jouer(W, 1);
    for (const lg of TOP) {
      const cs = M.clubsDe(W, lg), cl = M.classement(W, lg).map(x => x.nom);
      const parRev = [...cs].sort((a, b) => b.rev - a.rev).map(c => c.nom);
      (spearman[lg] = spearman[lg] || []).push(rangSpearman(cs.map(c => cl.indexOf(c.nom) + 1), cs.map(c => parRev.indexOf(c.nom) + 1)));
    }
    const b = M.finSaison(W);
    bilans.push(b);
    // l'ascenseur : un promu qui redescend aussitôt
    const desc = new Set(b.descentes.map(x => x.nom));
    yoyo.monte += promusAvant.length; yoyo.redescend += promusAvant.filter(n => desc.has(n)).length;
    promusAvant = b.montees.filter(x => !/^sous/.test(x.vers)).map(x => x.nom);
    for (const lg of TOP) { (titres[lg] = titres[lg] || {}); titres[lg][b.champions[lg]] = (titres[lg][b.champions[lg]] || 0) + 1; }
    // contrôles à chaque saison
    for (const lg of M.ORDRE) if (M.clubsDe(W, lg).length !== tailles[lg]) echecs.push(`graine ${g}, ${b.lab} : ${M.LIGUES[lg].nom} a ${M.clubsDe(W, lg).length} clubs au lieu de ${tailles[lg]}`);
    const noms = W.clubs.map(c => c.nom); if (new Set(noms).size !== noms.length) echecs.push(`graine ${g} : un club en double`);
    for (const c of W.clubs) {
      if (!(c.rev > 0) || !isFinite(c.f)) echecs.push(`graine ${g}, ${b.lab} : ${c.nom} a des revenus ou un niveau impossibles (${c.rev}, ${c.f})`);
      if (c.E && c.E.length < 18) echecs.push(`graine ${g}, ${b.lab} : ${c.nom} n'a que ${c.E.length} joueurs`);
    }
    for (const lg of TOP) for (const n of riches[lg]) { const k = lg + ' ' + n; grands[k] = grands[k] || [0, 0]; grands[k][1]++; if (M.club(W, n).lg === lg) grands[k][0]++; }
  }
  const e = M.etat(W);
  for (const lg of M.ORDRE) {
    (derive[lg] = derive[lg] || { f: [], rev: [] }).f.push(e[lg].force - e0[lg].force);
    derive[lg].rev.push(e[lg].rev / e0[lg].rev - 1);
    ages.push(e[lg].age);
  }
  if (g === 1) exemple = bilans;
}

// les seuils : ce qu'un monde de foot crédible doit respecter
for (const lg of M.ORDRE) {
  const df = moy(derive[lg].f), dr = moy(derive[lg].rev);
  if (Math.abs(df) > 2.5) echecs.push(`${M.LIGUES[lg].nom} : le niveau moyen dérive de ${r1(df)} en ${SAISONS} saisons (plus de 2,5)`);
  else if (Math.abs(df) > 1.5) alertes.push(`${M.LIGUES[lg].nom} : le niveau moyen dérive de ${r1(df)} en ${SAISONS} saisons`);
  if (Math.abs(dr) > 0.35) echecs.push(`${M.LIGUES[lg].nom} : les revenus moyens bougent de ${pct(dr)} en ${SAISONS} saisons`);
}
const am = moy(ages); if (am < 23.5 || am > 28) echecs.push(`âge moyen des effectifs hors de 23,5 à 28 ans : ${r1(am)}`);
const ty = yoyo.monte ? yoyo.redescend / yoyo.monte : 0;
if (ty < 0.1 || ty > 0.75) echecs.push(`promus qui redescendent aussitôt : ${pct(ty)} (attendu entre 10 et 75 %)`);
const restes = Object.entries(grands).map(([k, [a, n]]) => [k, a / n]);
for (const [k, x] of restes) if (x < 0.8) alertes.push(`${k} n'est resté dans son championnat que ${pct(x)} des saisons`);
if (moy(restes.map(x => x[1])) < 0.9) echecs.push(`les grands clubs descendent trop souvent : ${pct(moy(restes.map(x => x[1])))} des saisons en première division`);
for (const lg of TOP) { const s = moy(spearman[lg]); if (s < 0.35) echecs.push(`${M.LIGUES[lg].nom} : l'argent n'explique presque plus le classement (corrélation ${r1(s * 100) / 100})`); }

// le rapport
const L = [`# Le monde sur ${SAISONS} saisons`, '', `${GRAINES} mondes simulés de ${SAISONS} saisons chacun (${GRAINES * SAISONS} saisons, ${M.ORDRE.length} championnats).`, ''];
L.push(echecs.length ? `## ${echecs.length} incohérence(s)` : '## Aucune incohérence', '', ...echecs.slice(0, 30).map(x => `- ${x}`), '');
if (alertes.length) L.push('**À regarder :**', '', ...alertes.map(x => `- ${x}`), '');
L.push('## Les grands chiffres', '', '| Championnat | Clubs | Niveau moyen (dérive) | Revenus moyens (dérive) | Argent ↔ classement |', '|---|---|---|---|---|');
for (const lg of M.ORDRE) L.push(`| ${M.LIGUES[lg].nom} | ${M.LIGUES[lg].clubs.length} | ${r1(moy(derive[lg].f)) >= 0 ? '+' : ''}${r1(moy(derive[lg].f))} | ${moy(derive[lg].rev) >= 0 ? '+' : ''}${pct(moy(derive[lg].rev))} | ${spearman[lg] ? (Math.round(moy(spearman[lg]) * 100) / 100).toFixed(2) : "-"} |`);
L.push('', `- Âge moyen des effectifs à la fin : ${r1(am)} ans.`, `- Promus qui redescendent la saison suivante : ${pct(ty)}.`, `- Les 3 plus riches de chaque grand championnat y restent ${pct(moy(restes.map(x => x[1])))} des saisons.`, '');
L.push('## Les champions (toutes graines)', '');
for (const lg of TOP) L.push(`- **${M.LIGUES[lg].nom}** : ${Object.entries(titres[lg]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, k]) => `${n} ${k}`).join(', ')}`);
L.push('', '## Un monde en exemple (graine 1) : la France', '');
for (const b of exemple) {
  const fr = x => /Ligue|sous la Ligue 3/.test(x.vers) && /Ligue|sous la Ligue 3/.test(x.de);
  L.push(`- **${b.lab}** · champion ${b.champions.L1} · montent ${b.montees.filter(fr).map(x => `${x.nom} (${x.vers})`).join(', ')} · descendent ${b.descentes.filter(fr).map(x => `${x.nom} (${x.vers})`).join(', ')}${b.barrages.filter(x => ['L1', 'L2'].includes(x.lg)).map(x => ` · barrage ${x.haut}–${x.bas} ${x.score}, ${x.gagnant}`).join('')}`);
}
const txt = L.join('\n') + '\n';
writeFileSync(join(ICI, 'rapport-monde.md'), txt);
console.log(txt);
process.exit(echecs.length ? 1 : 0);
