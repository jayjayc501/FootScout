// Les offres de carrière de fin de saison
import test from 'node:test';
import assert from 'node:assert/strict';
import { charger } from './charger.mjs';

const { w } = charger(), M = w.FS_MONDE, gen = w.FS_CARR.genOffres;
const niv = lg => M.LIGUES[lg].niv, club = (lg, i) => M.LIGUES[lg].clubs[i][0];
const hasard = g => () => (g = g * 16807 % 2147483647) / 2147483647;
// beaucoup de carrières différentes : réputation, division, métier ; f reçoit les offres et la carrière
function essais(f, plus = {}) {
  for (const lg of ['N', 'L2', 'L1', 'AR', 'J2', 'E3']) for (const rep of [5, 20, 35, 50, 75, 100]) for (let g = 1; g <= 25; g++) {
    const nom = club(lg, 3), role = g % 2 ? 'scout' : 'ds', C = { nom: 'Test', pays: 'fr', rep, hist: [{}], poste: { nom, role }, ...plus };
    f(gen(C, { role, nom, lg }, lg, hasard(g * 1000 + rep)), { lg, rep, g, nom, C });
  }
}
test('entre 3 et 5 offres, « rester » en premier, jamais deux fois le même club', () => essais((O, x) => {
  const d = JSON.stringify(x);
  assert.ok(O.length >= 3 && O.length <= 5, `${O.length} offres ${d}`); assert.ok(O[0].reste, d);
  assert.equal(new Set(O.map(o => o.nom)).size, O.length, d);
}));
test('chaque offre est un vrai club, dans sa vraie division, pour un vrai métier', () => essais(O => {
  for (const o of O) { assert.ok(['ds', 'scout'].includes(o.role)); assert.ok(M.LIGUES[o.lg].clubs.some(c => c[0] === o.nom), o.nom + ' ' + o.lg); }
}));
test('un championnat plus faible ne propose jamais un poste de recruteur', () => essais((O, x) => {
  for (const o of O) if (!o.reste && o.role === 'scout') assert.ok(niv(o.lg) >= niv(x.lg) - 1, `${x.lg} → ${o.lg}`);
}));
test('dès 4 offres, au moins une vient de l\'étranger', () => essais((O, x) => {
  if (O.length >= 4) assert.ok(O.some(o => M.LIGUES[o.lg].pays !== M.LIGUES[x.lg].pays), JSON.stringify(x));
}));
test('une meilleure réputation amène de meilleurs championnats', () => {
  const S = {}; essais((O, x) => { for (const o of O) if (!o.reste) (S[x.rep] = S[x.rep] || []).push(niv(o.lg)); });
  const moy = r => S[r].reduce((a, b) => a + b, 0) / S[r].length;
  assert.ok(moy(5) < moy(50) && moy(50) < moy(100), [5, 50, 100].map(moy).join(' / '));
});
test('première partie : seulement des clubs de troisième division', () => {
  const div = lg => { let n = 1; for (let l = M.LIGUES[lg]; l.haut; l = M.LIGUES[l.haut]) n++; return n; };
  for (let g = 1; g <= 60; g++) for (const o of gen({ pays: 'fr', rep: 10, hist: [] }, null, null, hasard(g * 77))) assert.equal(div(o.lg), 3, o.nom);
});
