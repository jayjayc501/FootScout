// Les étoiles, la confiance, la réputation, les points des recrues
import test from 'node:test';
import assert from 'node:assert/strict';
import { charger, partieRec, copie } from './charger.mjs';

test('étoiles : 15 paliers, de 45 à 95, toujours dans l\'ordre', () => {
  const { palier } = charger().w.FS_COM;
  assert.equal(palier(20), 0); assert.equal(palier(45), 0); assert.equal(palier(95), 15); assert.equal(palier(120), 15);
  for (let v = 40; v < 100; v++) assert.ok(palier(v + 1) >= palier(v));
});
test('étoiles : le niveau retrouvé depuis un palier redonne le même palier', () => {
  const { w, rec } = charger();
  for (let n = 0; n <= 15; n++) assert.equal(w.FS_COM.palier(rec('valPalier')(n)), n);
});
test('confiance : jamais plus de 6 points d\'un coup, jamais hors de 0 à 100', () => {
  const { rec, G } = partieRec();
  for (const depart of [0, 1, 10, 50, 90, 99, 100]) for (const d of [-40, -10, -1, 1, 10, 40]) {
    G.conf = depart; rec('conf')(d, 'essai');
    assert.ok(G.conf >= 0 && G.conf <= 100 && Math.abs(G.conf - depart) <= 6, `${depart} ${d} → ${G.conf}`);
    if (depart > 0 && depart < 100) assert.equal(Math.sign(G.conf - depart), Math.sign(d), `${depart} ${d}`);
  }
});
test('avis attendu : plus le joueur est fort, plus l\'avis est favorable', () => {
  const { rec, G } = partieRec(), [T, R] = G.eff.BU, D = { dem: { type: 'normal' }, T, R, k: { poste: 'BU' } }, rang = rec('RANG');
  let avant = -1; for (let c = R - 10; c <= T + 10; c++) { const r = rang[rec('recoAttendue')(c, D)]; assert.ok(r >= avant); avant = r; }
});
const recrue = (rec, G, st, hor = 'renfort', a = 1) => { G.statsRec = { [G.saison + a - 1]: { x: st } }; const J = { uid: 'x', age: 20, niveau: 60, pot: 60, val: 1 }; rec('niveauApres'); return rec('recrueSaison')({ T: 65, R: 58, saison: G.saison }, J, a, hor, () => 'titulaire'); };
test('points d\'une recrue : il joue beaucoup et bien = plus, il ne joue pas = moins, entre −2 et 3', () => {
  const { rec, G } = partieRec();
  // [matchs, minutes, note, note de l'équipe, fois joueur du mois, buts, passes, matchs du club]
  assert.equal(recrue(rec, G, [30, 2700, 7.2, 6.6, 1, 0, 0, 34]).pts, 3);
  assert.equal(recrue(rec, G, [30, 2700, 6.6, 6.6, 0, 0, 0, 34]).pts, 1);
  assert.equal(recrue(rec, G, [6, 200, 5.9, 6.6, 0, 0, 0, 34]).pts, -2);
});
test('points d\'une recrue : un renfort compte deux saisons, pas trois', () => {
  const { rec, G } = partieRec(), st = [30, 2700, 7, 6.6, 0, 0, 0, 34];
  assert.ok(recrue(rec, G, st, 'renfort', 2)); assert.equal(recrue(rec, G, st, 'renfort', 3), null);
});
test('points d\'une recrue : un pari compte jusqu\'à 24 ans', () => {
  const { rec, G } = partieRec(), st = [30, 2700, 7, 6.6, 0, 0, 0, 34];
  assert.ok(recrue(rec, G, st, 'pari', 4)); assert.equal(recrue(rec, G, st, 'pari', 5), null);
});
test('réputation : titre, coupe et montée ajoutent chacun leur part', () => {
  const { w } = charger(), { exploits, repExploits } = w.FS_COM;
  const L1 = exploits({ champions: { L1: 'Nous' }, coupes: [{ v: 'Nous' }] }, 'Nous'), L2 = exploits({ champions: { L2: 'Nous' }, montees: [{ nom: 'Nous' }] }, 'Nous');
  assert.deepEqual(copie(L1), { titre: 2, coupe: 1, monte: 0, descente: 0 }); assert.equal(repExploits(L1), 14);
  assert.equal(repExploits(L2), 13); assert.equal(repExploits(exploits({ champions: { L1: 'Eux' } }, 'Nous')), 0);
});
