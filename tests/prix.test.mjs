// Les prix, les salaires et la négociation
import test from 'node:test';
import assert from 'node:assert/strict';
import { charger, partieDS, partieRec, proche } from './charger.mjs';

const J0 = { niv: 70, age: 25, pot: 72 };
const valDS = (ds, o) => ds('valeur')({ ...J0, ...o });

test('valeur : un meilleur joueur coûte plus cher, un joueur plus vieux coûte moins', () => {
  const { ds } = charger();
  for (let n = 50; n < 90; n++) assert.ok(valDS(ds, { niv: n + 1 }) > valDS(ds, { niv: n }), `niveau ${n}`);
  assert.ok(valDS(ds, { age: 29 }) < valDS(ds, { age: 25 }));
  assert.ok(valDS(ds, { age: 33 }) < valDS(ds, { age: 29 }));
});
test('valeur : un jeune qui peut progresser vaut plus que le même sans avenir', () => {
  const { ds } = charger();
  assert.ok(valDS(ds, { age: 19, pot: 82 }) > valDS(ds, { age: 19, pot: 70 }));
});
test('valeur : jamais nulle, même pour un très petit joueur', () => {
  const { ds, rec } = charger();
  assert.ok(valDS(ds, { niv: 20, age: 35 }) >= 0.03);
  assert.ok(rec('valeurNette')(20, 35) >= 0.03);
});
test('salaire : environ 13 % du prix par an pour un joueur cher, plus pour un petit joueur', () => {
  const { ds } = charger();
  const part = niv => { const J = { ...J0, niv, pot: niv }; return ds('salBrut')(J) / ds('valeur')(J); };
  assert.ok(part(90) > 0.12 && part(90) < 0.16, `joueur cher : ${part(90)}`);
  assert.ok(part(52) > part(90) && part(52) <= 0.36);
});
test('négociation : plus on offre, plus on a de chances, toujours entre 5 et 95 %', () => {
  const { ds } = partieDS(), rp = { J: { ...J0, demande: 2 } }, o = { ans: 4, sal: 1 };
  const p = m => ds('proba')(rp, { ...o, montant: 2 * m });
  assert.ok(p(1) > p(0.9) && p(1.1) > p(1));
  assert.equal(p(0.1), 0.05); assert.equal(p(5), 0.95);
  assert.ok(ds('proba')(rp, { ...o, montant: 2, sal: 0.8 }) < p(1), 'un salaire plus bas baisse les chances');
  assert.ok(ds('proba')(rp, { ...o, montant: 2, sal: 1.2 }) > p(1), 'un salaire plus haut les augmente');
});
test('salaire proposé : les anciennes parties (oui / non) se lisent encore', () => {
  const f = charger().ds('salF');
  assert.deepEqual([f(true), f(false), f(undefined), f(0.9)], [1.2, 1, 1, 0.9]);
});
const montant = t => { const s = String(t).replace(/\s/g, ''), x = parseFloat(s.replace(/[^\d,.]/g, '').replace(',', '.')); return /k/.test(s) ? x / 1000 : x; };
const refusLisible = L => { const { w } = charger(); for (const b of L) for (const k of [1.0001, 1.01, 1.05, 1.5]) { const [prix, limite] = w.FS_COM.mvEcart(b * k, b); assert.ok(montant(prix) > montant(limite), `${b * k} contre ${b} : « ${prix} » / « ${limite} »`); } };
test('refus « trop cher » : le prix affiché est toujours au-dessus de la limite affichée', () => refusLisible([0.05, 0.1, 0.37, 0.98, 1, 2.44, 9.9, 10, 34.6]));
test('refus « trop cher » : pareil juste sous le million', () => refusLisible([0.996, 0.999]));
test('signature (recruteur) : au-dessus du plafond, le club ne signe jamais', () => {
  const { rec } = partieRec();
  const D = { k: {}, sig: { plafond: 1, mise: 0.8 } };
  rec('finirSignature')(D, 1.2);
  assert.equal(D.signe, 'rival'); assert.equal(D.sig.cas, 'cher');
});
test('le même joueur a le même prix chez le recruteur et chez le directeur sportif', () => {
  const { ds, rec, w } = charger();
  for (const age of [17, 20, 21, 22, 25, 27, 28, 30, 31, 35]) for (const pot of [70, 82]) { const x = rec('valeurNette')(70, age, pot); assert.ok(proche(x, ds('valeur')({ niv: 70, age, pot })) && proche(x, w.FS_MONDE.valeur(70, age, pot)), `${age} ans, potentiel ${pot}`); }
});
test('le prix demandé tourne autour de la valeur, à 40 % près au plus, dans les deux métiers', () => {
  const { w, ds } = partieDS(), v = w.FS_COM.valeur(70, 25, 72); let t = 0;
  for (let i = 0; i < 400; i++) { const c = w.FS_COM.cote(70, 25, 72, ds('gauss')); assert.ok(c >= v * 0.59 && c <= v * 1.41); t += c / 400; }
  assert.ok(Math.abs(t / v - 1) < 0.05, `moyenne ${t / v}`);
});
test('le niveau deviné depuis un prix est le bon (joueur de 22 ans et plus)', () => {
  const { w } = charger();
  for (const age of [22, 27, 28, 30, 31, 34]) assert.ok(proche(w.FS_COM.nivDePrix(w.FS_COM.valeur(70, age, 70), age), 70), `${age} ans`);
});
test('un montant négatif se lit avec son signe, jamais « 1000 k€ »', () => {
  const { mv } = charger().w.FS_COM;
  assert.match(mv(-0.2), /^−200/); assert.match(mv(-2), /^−2,0/); assert.match(mv(0), /^0/); assert.doesNotMatch(mv(0.996), /1000/);
});
test('en fin de contrat : l\'agent du recruteur demande moins, et le joueur est libre une fois le mercato d\'hiver fermé', () => {
  const { rec, G } = partieRec(), J = { val: 0.45, finC: 1 };
  assert.ok(proche(rec('coteK')(J), 1)); G.d = 10; assert.equal(rec('prixK')(J), 0.45);
  G.d = rec('FENETRES')[1].a + 3; assert.ok(proche(rec('prixK')(J), 0.1));
});
