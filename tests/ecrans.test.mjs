// Des écrans ouverts dans une situation rare, que les robots ne rencontrent presque jamais
import test from 'node:test';
import assert from 'node:assert/strict';
import { partieRec } from './charger.mjs';

test('recruteur : « Toutes les divisions » s\'ouvre quand le club est descendu sous la dernière division', () => {
  const { G, rec, w } = partieRec('KVK Tienen'), club = w.FS_MONDE.club(G.monde, 'KVK Tienen');
  G.lgC = club.lg = 'res-' + club.lg;
  rec('VUES').classements({});
  assert.equal(rec('VUES').classements.st.lg, G.lgC.slice(4));
});
