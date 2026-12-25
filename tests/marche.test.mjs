// Le marché : qui achète nos joueurs, et les transferts d'hiver des autres clubs
import test from 'node:test';
import assert from 'node:assert/strict';
import { charger, partieDS } from './charger.mjs';

test('offres pour nos joueurs : un club dont le mercato est ouvert, à son niveau, qui peut payer, et de plusieurs championnats', () => {
  const { w, ds, G } = partieDS(), M = w.FS_MONDE, L = G.squad.slice().sort((a, b) => b.niv - a.niv).slice(0, 6), lgs = new Set();
  for (const step of [0, ds('HIVER0') + 1]) { G.step = step; const jour = ds('jourDS')(step) - 4;
    for (let i = 0; i < 300; i++) { const J = L[i % 6], nom = ds('acheteurPour')(J); assert.ok(nom && nom !== G.club.nom); const c = M.club(G.monde, nom); lgs.add(c.lg);
      assert.ok(M.ouvert(M.LIGUES[c.lg].pays, jour), `${nom} : mercato fermé`); assert.ok(c.rev * 0.35 >= ds('valeur')(J), `${nom} n'a pas l'argent`); } }
  assert.ok(lgs.size >= 5, [...lgs].join());
});
test('l\'hiver, les autres clubs achètent aussi, une seule fois par saison, et personne ne touche à notre effectif', () => {
  const { w } = charger(), M = w.FS_MONDE, W = M.creer(12), nous = 'SM Caen', ids = () => M.club(W, nous).E.map(j => j[0]).join();
  const avant = ids(), fr = () => W.clubs.filter(c => !M.SUD.includes(M.LIGUES[c.lg.replace('res-', '')].pays)).map(c => (c.E || []).length).join(), nb = fr(), eu = () => (W.transfertsH || []).filter(t => !M.SUD.includes(M.LIGUES[M.club(W, t.vers).lg.replace('res-', '')].pays)).length;
  M.jouer(W, 0.5, null, nous); assert.equal(eu(), 0, 'rien en Europe avant janvier');
  M.jouer(W, 0.8, null, nous); const n = eu(); assert.ok(n > 5, `${n} transferts`);
  assert.equal(ids(), avant); assert.equal(fr(), nb, 'les effectifs gardent leur taille');
  for (const t of W.transfertsH) { assert.ok(t.de !== nous && t.vers !== nous); }
  M.jouer(W, 1, null, nous); assert.equal(eu(), n);
});
test('le déclin : rien avant 29 ans, puis de plus en plus fort, le même calcul partout', () => {
  const { w, rec } = charger(), d = w.FS_MONDE.declinAn;
  assert.equal(d(28), 0); for (let a = 29; a < 36; a++) assert.ok(d(a) > 0 && d(a + 1) > d(a));
  assert.ok(Math.abs(rec('declinS')(29, 2) - d(30) - d(31)) < 1e-9);
});
