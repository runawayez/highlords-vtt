const test = require('node:test');
const assert = require('node:assert/strict');
const { viewDelta, mergeViewDelta } = require('../p2p/assets/sync.js');

const base = () => ({
  campaignId: 'c', activeSceneId: 's', tokens: [], chat: [],
  characters: [{ id: 'p1', name: 'Lyra', owner: 'j', text: '', textVersion: 0, system: 'D&D 5ª edição', fields: [{ id: 'f1', name: 'Força', type: 'number', value: '10', version: 0, section: 'Atributos', visibility: 'owner', editableByOwner: true }] }],
});

test('delta propaga exibição e fórmula de um campo, e o sistema da ficha', () => {
  const antes = base();
  const depois = structuredClone(antes);
  depois.characters[0].fields[0].display = 'mod';
  depois.characters[0].fields[0].roll = '1d20+{mod}';
  depois.characters[0].system = 'Outro sistema';
  const delta = viewDelta(antes, depois, 1, 2);
  const mesclado = mergeViewDelta(antes, delta, 1, undefined);
  assert.ok(mesclado, 'o delta deveria ser aceito');
  assert.deepEqual(mesclado.characters, depois.characters);
});

test('delta aceita fichas com até 80 campos', () => {
  const antes = base();
  const depois = structuredClone(antes);
  for (let i = 0; i < 79; i++) depois.characters[0].fields.push({ id: 'n' + i, name: 'Campo ' + i, type: 'text', value: '', version: 0, section: '', visibility: 'owner', editableByOwner: true });
  const delta = viewDelta(antes, depois, 1, 2);
  const mesclado = mergeViewDelta(antes, delta, 1, undefined);
  assert.ok(mesclado);
  assert.equal(mesclado.characters[0].fields.length, 80);
});
