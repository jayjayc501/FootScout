// Le budget des transferts, le déficit toléré, les salaires, l'enveloppe du recruteur
import test from 'node:test';
import assert from 'node:assert/strict';
import { charger, partieDS, partieRec, proche } from './charger.mjs';

const joueur = ds => { const J = ds('genJ')({ lg: 'L2', poste: 'MC', age: 25, niv: 64 }); J.demande = 1; J.salD = 0.2; return J; };

test('un achat retire son prix du budget, une seule fois', () => {
  const { ds, G } = partieDS(), avant = G.budget, n = G.squad.length;
  ds('signer')(joueur(ds), 0.8, 4, false, 1);
  assert.ok(proche(G.budget, avant - 0.8)); assert.equal(G.squad.length, n + 1);
});
test('paiement en trois fois (offres des parties d\'avant, il n\'est plus proposé) : un tiers tout de suite, le reste en deux échéances', () => {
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
test('promesse de vendre : tenue, le président est content ; oubliée, il s\'en souvient ; faite trop tard, elle attend le mercato suivant', () => {
  const essai = (vend, step = 0) => { const { ds, G } = partieDS(); G.step = 3; ds('promettreVente')().f(); G.promVente.step = step; if (vend) G.vendus.push({}); const p = G.pres; ds('jugerVente')(8); return [G.pres - p, G.promVente]; };
  assert.ok(essai(true)[0] > 0); assert.ok(essai(false)[0] < 0); assert.equal(essai(false)[1], null);
  const [d, reste] = essai(false, 8); assert.equal(d, 0); assert.ok(reste);
});
test('fin de contrat : dès janvier, il peut signer pour l\'été ; seule la prime est due, et pas sur le budget de cette saison', () => {
  const { ds, G } = partieDS(), J = joueur(ds); J.cote = 2; J.demande = 0.9; J.finC = true;
  assert.equal(ds('apresJanvier')(), false); G.step = ds('HIVER0'); assert.equal(ds('apresJanvier')(), true);
  assert.ok(proche(ds('primeLibre')(J), 0.2));
  const libre = ds('dispoT')(), rp = { J, etat: 'accord', avis: [], offre: { montant: 0.2, pre: true, ans: 3, sal: 1 } };
  assert.ok(proche(ds('proba')({ J }, { montant: 0.2, pre: true, ans: 4, sal: 1 }), ds('proba')({ J }, { montant: 0.9, ans: 4, sal: 1 })));
  G.rapports.push(rp); assert.ok(proche(ds('dispoT')(), libre));
  // l'été suivant : il arrive, libre, un an de plus
  G.accordsEte = [rp]; G.step = 0; const age = J.age, b = G.budget; ds('signerAccordsEte')();
  assert.ok(G.squad.includes(J)); assert.equal(J.age, age + 1); assert.ok(proche(G.budget, b - 0.2)); assert.equal(G.mvts[G.mvts.length - 1].club, 'libre'); assert.ok(!J.libre && !J.finC);
});

test('petit club aux joueurs chers : les salaires restent à la portée du club', () => {
  const { ds } = charger();
  for (const parRevenu of [0.5, 1, 2, 4]) { // salaires « de marché » de l'effectif, par rapport aux revenus du club
    const part = parRevenu * ds('kSalDe')(parRevenu * 0.8, 0.8);
    assert.ok(part >= 0.49 && part <= 0.57, `${Math.round(part * 100)} % des revenus`);
  }
});
test('bonus des 10 matchs : versé au joueur une seule fois, à son 10e match ; il aide à le convaincre', () => {
  const { ds, G } = partieDS(), J = joueur(ds); G.coach = ds('genCoachs')()[0];
  ds('signer')(J, 1, 4, false, 1); ds('contratSigne')(J, { montant: 1, bonus: true });
  assert.ok(proche(J.bonus, 0.1));
  const paye = min => { J.min = min; J.inj = 0; const avant = G.budget; ds('tickMois')(5); J.inj = 0; return avant - G.budget; };
  assert.ok(proche(paye(9), 0), '9 matchs : rien'); assert.ok(proche(paye(10), 0.1), '10 matchs : versé'); assert.ok(proche(paye(11), 0), 'une seule fois');
  assert.equal(G.journal.filter(x => x.t.includes('son bonus de')).length, 1); assert.ok(!G.journal.some(x => x.t.includes('ancien club')));
  const rp = { J: joueur(ds) }, off = { montant: 0.9, ans: 4, sal: 1 };
  assert.ok(proche(ds('proba')(rp, { ...off, bonus: true }) - ds('proba')(rp, off), 0.07));
});
