// Les dates de mercato de chaque pays
import test from 'node:test';
import assert from 'node:assert/strict';
import { charger, partieDS, partieRec } from './charger.mjs';

const pays = w => [...new Set(Object.values(w.FS_MONDE.LIGUES).map(l => l.pays))];
const clubDe = (w, p) => { const M = w.FS_MONDE; return M.LIGUES[M.ORDRE.find(k => M.LIGUES[k].pays === p)].clubs[0][0]; };

test('chaque pays du jeu a ses deux mercatos, dans l\'ordre et dans la saison', () => {
  const { w } = charger(), M = w.FS_MONDE;
  for (const p of pays(w)) {
    assert.ok(M.CAL[p], `pas de dates pour ${p}`);
    const [e, h] = M.fenetres(p);
    assert.ok(0 <= e.de && e.de < e.a && e.a < h.de && h.de < h.a && h.a < M.FIN_J, p);
  }
});
test('ouvert le premier et le dernier jour, fermé la veille et le lendemain', () => {
  const { w } = charger(), M = w.FS_MONDE;
  for (const p of pays(w)) for (const f of M.fenetres(p)) {
    assert.ok(M.ouvert(p, f.de) && M.ouvert(p, f.a - 1), p); assert.equal(M.ouvert(p, f.a), null, p); assert.equal(M.ouvert(p, f.de - 1), null, p);
  }
});
test('un jour de la saison donne la bonne date', () => {
  const { dateJ } = charger().w.FS_MONDE;
  assert.deepEqual([0, 30, 31, 61, 62, 184, 215].map(dateJ), ['1er juillet', '31 juillet', '1er août', '31 août', '1er septembre', '1er janvier', '1er février']);
});
test('recruteur : la date de fermeture affichée est bien le dernier jour ouvert (saison 1)', () => {
  const { w } = charger();
  for (const p of pays(w)) {
    const { rec } = partieRec(clubDe(w, p));
    for (const f of rec('FENETRES')) { const d = rec('dateDe')(f.a - 1); assert.ok(f.fin.startsWith(d.getDate() === 1 ? '1er ' : d.getDate() + ' '), `${p} : ${f.fin} / ${d.toDateString()}`); assert.ok(rec('fenetre')(f.a - 1)); assert.ok(!rec('fenetre')(f.a)); }
  }
});
test('directeur sportif : un mercato d\'été puis un mercato d\'hiver dans chaque pays, et une saison qui finit au bilan', () => {
  const { w } = charger();
  for (const p of pays(w)) {
    const { ds } = partieDS(clubDe(w, p)), S = ds('STEPS');
    assert.equal(S[0].t, 'sem', p); assert.ok(S.some(x => x.t === 'sem' && x.hiver), p); assert.equal(S[S.length - 1].t, 'bilan', p);
  }
});
test('recruteur : à la 10e saison, la fermeture affichée tombe toujours le bon jour', { todo: 'une saison fait 364 jours : la date recule d\'environ un jour par saison' }, () => {
  const { rec, G } = partieRec(); G.saison = 10; const f = rec('FENETRES')[0], d = rec('dateDe')(f.a - 1);
  assert.ok(f.fin.startsWith(d.getDate() + ' ') && Math.abs(d.getMonth() - 7) <= 0, `${f.fin} / ${d.toDateString()}`);
});
test('directeur sportif : au Brésil, pas d\'achat avant l\'ouverture du 20 juillet', { todo: 'le mercato du DS commence toujours début juillet' }, () => {
  const { w } = charger(), { ds } = partieDS(clubDe(w, 'br'));
  assert.ok(ds('STEPS')[0].t !== 'sem' || ds('jourDS')(0) - 7 >= w.FS_MONDE.CAL.br.ete[0]);
});
