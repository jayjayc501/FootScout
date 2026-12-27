// Les packs découverte (3 par pays) et « Mes signatures » (27/12)
import test from 'node:test';
import assert from 'node:assert/strict';
import { charger, partieDS, partieRec } from './charger.mjs';

test('3 packs par pays, jamais le pays du club, avec un nom dans chaque cas', () => {
  const { w } = charger(), C = w.FS_COM, M = w.FS_MONDE;
  for (const [pays] of M.PAYS) {
    const L = C.packsPour(pays);
    assert.equal(L.length, 3, pays); assert.equal(new Set(L).size, 3, pays);
    for (const id of L) { assert.ok(!C.PACKS[id].includes(pays), `${pays} : ${id}`); assert.ok(!C.nomPack(id).startsWith('pack.')); }
  }
});
test('un pack ouvert dure jusqu\'à la fin de la saison ; le reprendre ne le double pas', () => {
  const C = charger().w.FS_COM, G = { saison: 2 };
  C.ouvrirPack(G, 'br'); C.ouvrirPack(G, 'br'); C.ouvrirPack(G, 'co');
  assert.equal(C.packsOuverts(G).join(), 'br,co'); G.saison = 3; assert.equal(C.packsOuverts(G).length, 0);
  C.ouvrirPack(G, 'ma'); assert.equal(G.packs.length, 1);
});
for (const role of ['scout', 'ds']) test(`${role} : un pack = 30 joueurs de ces pays, 3 par poste, du niveau du club, les mêmes toute la saison`, () => {
  const P = role === 'ds' ? partieDS() : partieRec(), f = P[role === 'ds' ? 'ds' : 'rec'](role === 'ds' ? 'joueursRepDS' : 'joueursRep'), G = P.G, C = P.w.FS_COM, vrai = x => role === 'ds' ? x : P.rec('ALLP')[x];
  const postes = P[role === 'ds' ? 'ds' : 'rec']('POSTES');
  C.ouvrirPack(G, 'maghreb'); let n = 0, ecart = 0;
  for (const po of postes) {
    const L = Array.from(f('pk:maghreb', po), vrai); assert.equal(L.length, 3); n += 3;
    assert.equal(L.map(J => J.nom).join(), Array.from(f('pk:maghreb', po), vrai).map(J => J.nom).join());
    for (const J of L) { assert.ok(['ma', 'dz', 'tn'].includes(J.nk || J.nat), J.nk || J.nat); assert.ok([J.poste, J.poste2, ...(J.postes2 || [])].includes(po)); ecart += (J.niveau || J.niv) - (role === 'ds' ? G.T0 : G.eff[po][0]); }
  }
  assert.equal(n, 30); assert.ok(Math.abs(ecart / n) < 6, `écart moyen au club : ${ecart / n}`);
});
test('quota d\'étrangers plein : la boutique ne propose plus un pack dont aucun joueur ne pourrait signer', () => {
  const { w } = charger(), html = bloque => { w.FS_BTQ_CTX = { pays: 'fr', packs: [], ok: {}, voir() {}, bloque }; return w.FS_CARR.btqDispo('scout').P.map(x => x.pack).join(); };
  assert.equal(html(() => false), 'ouest,maghreb,br'); assert.equal(html(n => ['ma', 'dz', 'tn', 'br'].includes(n)), 'ouest');
});
test('avant une carrière : aucun bonus de partie ; en partie : aucun bonus de départ ; la D2 ne sert plus si la D1 est prise', () => {
  const { w } = charger(), D = w.FS_CARR.btqDispo, ids = L => L.map(x => x.id).join();
  assert.equal(ids(D().C), 'd2,d1,ds,rep'); assert.equal(D().L.length + D().P.length, 0);
  w.FS_BTQ_CTX = { pays: 'br', packs: [], ok: { budget: true, pres: true }, voir() {} }; assert.equal(ids(D('ds').L), 'budget,pres'); assert.equal(D('ds').C.length, 0); assert.equal(D('ds').P.length, 3);
  w.localStorage.setItem('cm-reserve-essai', JSON.stringify({ d1: 1 })); assert.equal(ids(D().C), 'd1,ds,rep');
});
test('« Démarrer directeur sportif » : toutes les premières offres sont des postes de directeur sportif, même après le stage', () => {
  const { w } = charger(); w.localStorage.setItem('cm-reserve-essai', JSON.stringify({ ds: 1, oeil: 2 })); // une vieille réserve d'œil d'expert ne gêne pas
  for (let g = 0; g < 40; g++) for (const stage of [0, 1]) { const O = w.FS_CARR.genOffres({ pays: 'fr', rep: 10, hist: [], stage }); assert.ok(O.length >= 3 && O.every(o => o.role === 'ds')); }
});
test('Mes signatures : prix d\'achat, plus haute valeur et plus haut niveau, qui ne redescendent jamais ; un club par passage', () => {
  const C = charger().w.FS_COM, G = {}, J = { prenom: 'A', nom: 'B', poste: 'BU', nk: 'br' };
  let S = C.signaIci(G, { c: 'Amiens', ro: 'scout', de: 2026, a: 2027 });
  C.signaPose(S, J, { uid: 7, x: 2, an: 2026, v: 2, e: 60 }); C.signaPose(S, J, { uid: 7, x: 2, an: 2026, v: 9, e: 72 }); C.signaPose(S, J, { uid: 7, x: 2, an: 2026, v: 4, e: 65 });
  assert.equal(S.J.length, 1); assert.equal(S.J[0].x, 2); assert.equal(S.J[0].v, 9); assert.equal(S.J[0].e, 72);
  C.signaFin(S); S = C.signaIci(G, { c: 'Pau FC', ro: 'ds', de: 2027, a: 2028 }); C.signaPose(S, J, { uid: 7, x: 9, an: 2027, v: 9, e: 72 });
  assert.equal(S.P.map(p => p.c + (p.f || 0)).join(), 'Amiens1,Pau FC0'); assert.equal(S.J.length, 2);
});
test('directeur sportif : une recrue entre dans Mes signatures à son prix, et y reste une fois vendue', () => {
  const { ds, G } = partieDS(), J = ds('genJ')({ lg: 'L2', poste: 'MC', age: 25, niv: 64 }); J.demande = 1; J.salD = 0.2;
  ds('signer')(J, 0.8, 4, false, 1); ds('majSigna')();
  const e = G.signa.J.find(x => x.uid === J.id); assert.ok(e); assert.equal(e.x, 0.8);
  G.profil = 'vitrine'; G.coach = ds('genCoachs')()[0]; ds('vendre')(J, 50, false, 'Pau FC'); ds('majSigna')();
  assert.equal(G.signa.J.filter(x => x.uid === J.id).length, 1); assert.equal(G.signa.J.find(x => x.uid === J.id).v, 50);
});
