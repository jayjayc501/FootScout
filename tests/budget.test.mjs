// Le budget des transferts, le déficit toléré, les salaires, l'enveloppe du recruteur
import test from 'node:test';
import assert from 'node:assert/strict';
import { partieDS, partieRec, proche } from './charger.mjs';

const joueur = ds => { const J = ds('genJ')({ lg: 'L2', poste: 'MC', age: 25, niv: 64 }); J.demande = 1; J.salD = 0.2; return J; };

test('un achat retire son prix du budget, une seule fois', () => {
  const { ds, G } = partieDS(), avant = G.budget, n = G.squad.length;
  ds('signer')(joueur(ds), 0.8, 4, false, 1);
  assert.ok(proche(G.budget, avant - 0.8)); assert.equal(G.squad.length, n + 1);
});
test('paiement en trois fois : un tiers tout de suite, le reste en deux échéances', () => {
  const { ds, G } = partieDS(), avant = G.budget, J = joueur(ds);
  const d0 = G.dette || 0;
  ds('signer')(J, 0.9, 4, false, 1); ds('contratSigne')(J, { montant: 0.9, pay: 3 });
  assert.ok(proche(G.budget, avant - 0.3)); assert.ok(proche(G.dette - d0, 0.6));
  const e = G.echeances[G.echeances.length - 1]; assert.ok(proche(e.m * e.n, 0.6));
});
test('une vente rapporte son prix (la moitié avec un président comptable) et retire le joueur', () => {
  for (const [profil, part] of [['vitrine', 1], ['comptable', 0.5]]) {
    const { ds, G } = partieDS(); G.profil = profil; G.coach = ds('genCoachs')()[0]; const avant = G.budget, J = G.squad[5];
    ds('vendre')(J, 2, false, 'Pau FC');
    assert.ok(proche(G.budget, avant + 2 * part), profil); assert.ok(!G.squad.includes(J));
  }
});
test('déficit toléré : 5 % des revenus ; au-delà, plus rien à dépenser', () => {
  const { ds, G } = partieDS(), max = ds('deficitMax')();
  assert.ok(proche(max, 0.05 * ds('ratio')().rev));
  G.budget = -max / 2; assert.ok(ds('dispoT')() > 0, 'petit déficit : on peut encore acheter un peu');
  G.budget = -max * 1.5; assert.ok(ds('dispoT')() < 0, 'gros déficit : achats gelés');
});
test('une offre déjà envoyée bloque son argent, sauf pour elle-même', () => {
  const { ds, G } = partieDS(), libre = ds('dispoT')(), r = { etat: 'offre', offre: { montant: 0.9, pay: 3 } };
  G.rapports.push(r);
  assert.ok(proche(ds('dispoT')(), libre - 0.3)); assert.ok(proche(ds('dispoT')(r), libre));
});
test('budget des salaires : 70 % des revenus, joueurs + entraîneur + staff + achats étalés', () => {
  const { ds } = partieDS(), b = ds('budSal')();
  assert.ok(proche(b.plaf, 0.7 * ds('ratio')().rev));
  assert.ok(proche(b.used, b.joueurs + b.coach + b.staff + b.amort)); assert.ok(proche(b.reste, b.plaf - b.used));
});
test('prolonger coûte toujours plus cher que le salaire actuel', () => {
  const { ds, G } = partieDS();
  for (const J of G.squad) assert.ok(ds('demandeProlo')(J) >= J.sal * 1.1 - 1e-9);
});
test('recruteur : l\'enveloppe d\'une demande est positive, ne bouge plus ensuite, et dépend du type de demande', () => {
  const { rec, G } = partieRec(), env = t => rec('envDe')({ type: t });
  assert.ok(env('titulaire') > env('normal') && env('normal') > env('remplacant') && env('jeune') > 0);
  const d = { type: 'normal' }, a = rec('envDe')(d);
  G.dossiers.push({ signe: 'nous', saison: G.saison, prix: 1 });
  assert.equal(rec('envDe')(d), a);
});
test('recruteur : ce qui reste au club baisse quand le club achète, sans tomber à zéro', () => {
  const { rec, G } = partieRec(), a = rec('resteClub')();
  G.dossiers.push({ signe: 'nous', saison: G.saison, prix: 0.5 });
  assert.ok(proche(rec('resteClub')(), a - 0.5));
  G.dossiers.push({ signe: 'nous', saison: G.saison, prix: 500 });
  assert.ok(proche(rec('resteClub')(), G.club.maxT * 0.15));
});
