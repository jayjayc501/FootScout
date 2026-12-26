// Les deux calendriers : Europe et Japon de juillet à mai, Brésil et Argentine de janvier à novembre
import test from 'node:test';
import assert from 'node:assert/strict';
import { charger, partieRec } from './charger.mjs';

const { w } = charger(), M = w.FS_MONDE;
const age0 = (W, nom) => M.club(W, nom).E.map(j => `${j[0]}:${j[1]}`).join();

test('en France, le championnat du Brésil est à mi-saison en juillet, finit en novembre et recommence en janvier', () => {
  const W = M.creer(3), br = W.saisons.BR, avance = () => W.saisons.BR.j / W.saisons.BR.nbJ;
  assert.equal(W.saisons.L1.j, 0); assert.ok(avance() > 0.5 && avance() < 0.6, `${br.j}`);
  M.jouer(W, 0.4, null, 'SM Caen'); assert.ok(avance() > 0.9 && W.gr.S.an === 2026);
  M.jouer(W, 0.55, null, 'SM Caen'); assert.equal(W.gr.S.an, 2027); assert.equal(W.saisons.BR.j, 0); assert.equal(W.annee, 2026); assert.ok(W.saisons.L1.j > 10);
  const b = M.finSaison(W, { nous: { nom: 'SM Caen' } }); assert.equal(b.lab, '2026-27'); assert.equal(W.annee, 2027); assert.ok(b.champions.L1 && b.champions.BR); assert.ok(b.classements.L1 && !b.classements.BR);
  assert.equal(W.palm['N-br'].length, 1); assert.equal(W.palm['N-br'][0].an, '2026'); assert.equal(W.palm['N-fr'][0].an, '2026-27');
});
test('au Brésil, la saison porte une seule année, et l\'Europe change de saison pendant la nôtre sans toucher à notre effectif', () => {
  const W = M.creer(4, 'S'), nous = 'Santos', avant = age0(W, nous); assert.equal(M.annee(W), '2026');
  M.jouer(W, 0.9, null, nous); assert.equal(age0(W, nous), avant); assert.ok(W.saisons.L1.j > 5 && W.saisons.L1.j < 20);
  const b = M.finSaison(W, { nous: { nom: nous } }); assert.equal(b.lab, '2026'); assert.equal(M.annee(W), '2027'); assert.ok(b.montees.every(x => /Bras|Série|Liga|Primera|^Sous|Nacional/i.test(x.vers)));
  const a2 = age0(W, nous); M.jouer(W, 0.6, null, nous); assert.equal(W.gr.N.an, 2027, 'l\'Europe a commencé sa saison'); assert.equal(age0(W, nous), a2);
  for (const lg of M.ORDRE) assert.equal(M.clubsDe(W, lg).length, W.saisons[lg].t.length, lg);
});
test('changer de continent : le monde avance jusqu\'au début de la saison du nouveau club, sans revenir en arrière', () => {
  const W = M.creer(6, 'S'); M.jouer(W, 0.45); assert.equal(W.gr.N.jj, 0);
  M.installer(W, 'SM Caen'); assert.equal(W.g, 'N'); assert.equal(M.annee(W), '2026-27'); assert.equal(W.saisons.L1.j, 0); assert.ok(W.saisons.BR.j > 15);
  M.jouer(W, 0.5); M.installer(W, 'Santos'); assert.equal(W.g, 'S'); assert.equal(M.annee(W), '2027'); assert.equal(W.saisons.BR.j, 0); assert.ok(W.saisons.L1.j > 15);
  M.installer(W, 'Flamengo'); assert.equal(M.annee(W), '2027');
});
test('une partie d\'avant, au Brésil, finit sa saison à l\'ancienne puis passe au vrai calendrier', () => {
  const W = JSON.parse(JSON.stringify(M.creer(8))); delete W.gr; delete W.g; W.suivi = 'Santos';
  for (const lg of ['BR', 'BR2', 'BR3', 'AR', 'AR2A', 'AR2B', 'AR3']) W.saisons[lg] = { ...W.saisons[lg], j: 0, t: W.saisons[lg].t.map(x => ({ nom: x.nom, pts: 0, j: 0, bp: 0, bc: 0, g: 0, n: 0, p: 0 })) };
  M.jouer(W, 0.5, null, 'Santos'); assert.ok(Math.abs(W.saisons.BR.j / W.saisons.BR.nbJ - 0.5) < 0.05); assert.equal(M.annee(W), '2026-27');
  const b = M.finSaison(W, { nous: { nom: 'Santos' } }); assert.ok(b.classements.BR && b.classements.L1); assert.equal(M.annee(W), '2027'); assert.ok(!W.uni);
});
test('recruteur au Brésil : la saison commence début janvier et finit mi-novembre ; le mercato de janvier puis celui de juillet', () => {
  const { rec, G } = partieRec('Santos'), d = rec('dateDe'); assert.equal(G.calV, 3); assert.equal(d(0).getMonth(), 0); assert.equal(d(0).getFullYear(), 2026); assert.equal(d(rec('FIN')).getMonth(), 10);
  assert.deepEqual([...rec('FENETRES')].map(f => d(f.a - 1).getMonth()).join(), '2,8');
});
test('un championnat en vacances ne joue pas : l\'Europe en juin vue du Brésil, le Brésil en décembre vu de France', () => {
  const S = partieRec('Santos').rec, N = partieRec('SM Caen').rec, j = (rec, m) => { for (let d = 0; d < 322; d++) if (rec('dateDe')(d).getMonth() === m) return d + 10; };
  assert.ok(S('vacances')('L1', j(S, 5))); assert.ok(!S('vacances')('L1', j(S, 8))); assert.ok(!S('vacances')('BR', j(S, 5)));
  assert.ok(N('vacances')('BR', j(N, 11))); assert.ok(!N('vacances')('BR', j(N, 8))); assert.ok(!N('vacances')('J1', j(N, 11)));
});
