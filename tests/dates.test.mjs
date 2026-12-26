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
  for (const p of pays(w)) for (const f of M.fenetres(p)) { const s = M.sud(p);
    assert.ok(M.ouvert(p, f.de, s) && M.ouvert(p, f.a - 1, s), p); assert.equal(M.ouvert(p, f.a, s), null, p); assert.equal(M.ouvert(p, f.de - 1, s), null, p);
  }
});
test('un jour de la saison donne la bonne date', () => {
  const { dateJ } = charger().w.FS_MONDE;
  assert.deepEqual([0, 30, 31, 61, 62, 184, 215].map(j => dateJ(j)), ['1er juillet', '31 juillet', '1er août', '31 août', '1er septembre', '1er janvier', '1er février']);
  assert.deepEqual([0, 30, 31, 59, 181, 321].map(j => dateJ(j, true)), ['1er janvier', '31 janvier', '1er février', '1er mars', '1er juillet', '18 novembre']);
});
test('recruteur : la date de fermeture affichée est bien le dernier jour ouvert (saison 1)', () => {
  const { w } = charger();
  for (const p of pays(w)) {
    const { rec } = partieRec(clubDe(w, p));
    for (const f of rec('FENETRES')) { const d = rec('dateDe')(f.a - 1); assert.ok(f.fin.startsWith(d.getDate() === 1 ? '1er ' : d.getDate() + ' '), `${p} : ${f.fin} / ${d.toDateString()}`); assert.ok(rec('fenetre')(f.a - 1)); assert.ok(!rec('fenetre')(f.a)); }
  }
});
test('recruteur : dix saisons de suite, la saison commence un lundi et les dates restent justes', () => {
  const { w } = charger(), MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  for (const p of ['fr', 'br', 'jp']) { const { rec, G } = partieRec(clubDe(w, p));
    for (let s = 1; s <= 12; s++) { G.saison = s; rec('fixerFenetres')();
      assert.equal(rec('dateDe')(0).getDay(), 1, `saison ${s}`); assert.equal(rec('dateDe')(rec('longS')()).getTime(), (G.saison = s + 1, rec('dateDe')(0).getTime())); G.saison = s;
      for (const f of rec('FENETRES')) { const d = rec('dateDe')(f.a - 1); assert.equal(f.fin, `${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS[d.getMonth()]}`, `${p}, saison ${s}`); } } }
});
test('directeur sportif : chaque semaine de mercato tombe dans la vraie fenêtre du pays, chaque mois se termine une fois', () => {
  const { w } = charger();
  for (const p of pays(w)) {
    const { ds } = partieDS(clubDe(w, p)), S = ds('STEPS'), [e, h] = w.FS_MONDE.fenetres(p);
    assert.equal(S[S.length - 1].t, 'bilan', p);
    for (const f of [e, h]) { const L = S.map((x, i) => [x, ds('jourDS')(i)]).filter(([x]) => x.t === 'sem' && !!x.hiver === (f === h)); assert.ok(L.length >= 3, p); assert.ok(L[0][1] > f.de && L[0][1] <= f.de + 7, p); assert.equal(L[L.length - 1][1], f.a, p); }
    const j = S.map((x, i) => ds('jourDS')(i)); assert.ok(j.every((x, i) => !i || x > j[i - 1]), `${p} : ${j}`);
    assert.equal(S.filter(x => x.fin && x.t !== 'bilan').map(x => x.mois).join(), '0,1,2,3,4,5,6,7,8,9', p); assert.ok(ds('J_REF') >= 18 && ds('J_REF') <= 27, `${p} : ${ds('J_REF')}`);
  }
});
test('directeur sportif : une saison commencée avec les anciennes dates garde ses étapes', () => {
  const { ds, G } = partieDS(); G.calV = 1; ds('calDS')(); assert.equal(ds('STEPS').filter(x => x.t === 'sem').length, 9 + 5);
  delete G.calV; ds('calDS')(); assert.equal(ds('STEPS').filter(x => x.t === 'sem').length, 8 + 4);
});
test('directeur sportif : au Brésil, la saison commence par le mercato de janvier et finit en novembre ; une saison d\'avant garde l\'ancien calendrier', () => {
  const { w } = charger(), { ds, G } = partieDS(clubDe(w, 'br')), S = ds('STEPS'); assert.equal(S[0].t, 'sem'); assert.equal(S[S.length - 1].court, 'novembre'); assert.equal(S.find(x => x.t === 'mois').court, 'mars');
  G.calV = 2; ds('calDS')(); assert.equal(ds('STEPS')[0].t, 'mois'); assert.equal(ds('STEPS')[0].court, 'juillet');
});
