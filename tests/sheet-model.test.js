const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../p2p/assets/sheet-model.js');
require('../p2p/assets/sheet-templates.js');
const D = require('../p2p/assets/dice.js');

let contador = 0;
const novoId = () => 'id-' + ++contador;
const ficha = (campos) => ({ fields: campos.map((c) => ({ value: '', ...c })) });

test('fórmulas: atributo, modificador, metade, quinto e acentos', () => {
  const c = ficha([{ name: 'Força', type: 'number', value: '16' }, { name: 'Perícia', type: 'number', value: '65' }, { name: 'PV', type: 'resource', value: '[7,10]' }]);
  assert.equal(S.resolverFormula('1d20+{forca:mod}', c).expressao, '1d20+3');
  assert.equal(S.resolverFormula('{Perícia:meio}', c).expressao, '32');
  assert.equal(S.resolverFormula('{Perícia:quinto}', c).expressao, '13');
  assert.equal(S.resolverFormula('1d20+{PV}', c).expressao, '1d20+7');
  const campoPropio = c.fields[0];
  assert.equal(S.resolverFormula('1d20+{valor}', c, campoPropio).expressao, '1d20+16');
  assert.equal(S.resolverFormula('1d20+{mod}', c, campoPropio).expressao, '1d20+3');
});

test('fórmulas: modificador negativo vira expressão válida', () => {
  const c = ficha([{ name: 'Força', type: 'number', value: '8' }]);
  const r = S.resolverFormula('1d20+{Força:mod}', c);
  assert.equal(r.expressao, '1d20+-1');
  assert.equal(D.rolar(r.expressao, () => 10).total, 9);
});

test('fórmulas: pool d20 e reserva com colchetes', () => {
  const c = ficha([{ name: 'Agilidade', type: 'number', value: '3' }, { name: 'Zero', type: 'number', value: '0' }, { name: 'Dex', type: 'number', value: '3' }, { name: 'Briga', type: 'number', value: '2' }]);
  assert.equal(S.resolverFormula('{Agilidade:pool}+4', c).expressao, '3d20kh1+4');
  assert.equal(S.resolverFormula('{Zero:pool}', c).expressao, '2d20kl1');
  assert.equal(S.resolverFormula('[{Dex}+{Briga}]d10>=6', c).expressao, '5d10>=6');
  assert.equal(S.resolverFormula('[{Zero}-1]d10', c).ok, false);
});

test('fórmulas: erros claros', () => {
  const c = ficha([{ name: 'Nome', type: 'text', value: 'Lyra' }]);
  assert.match(S.resolverFormula('1d20+{Nada}', c).erro, /não encontrado/);
  assert.match(S.resolverFormula('{Nome}', c).erro, /não é numérico/);
  assert.match(S.resolverFormula('1d20+{valor}', c).erro, /só em campos numéricos/);
  assert.match(S.resolverFormula('', c).erro, /não tem fórmula/);
  assert.match(S.resolverFormula('1d20+{Nome:xyz}', c).erro, /./);
  assert.equal(S.resolverFormula('[abc]d6', c).ok, false);
});

test('valor de campo "roll" respeita o limite e tipos antigos continuam válidos', () => {
  assert.equal(S.validSheetValue('roll', '1d20+5'), true);
  assert.equal(S.validSheetValue('roll', 'x'.repeat(201)), false);
  assert.equal(S.validSheetValue('number', '12'), true);
  assert.equal(S.validSheetValue('number', 'abc'), false);
  assert.equal(S.validSheetValue('resource', '[1,2]'), true);
  assert.equal(S.validSheetValue('resource', '[1]'), false);
  assert.equal(S.validSheetValue('inventory', 'texto antigo'), true);
  assert.equal(S.validSheetValue('inventory', 'texto', 'items'), false);
  assert.equal(globalThis.validSheetValue, S.validSheetValue);
});

test('há modelos para vários sistemas e todos constroem fichas válidas', () => {
  assert.ok(S.MODELOS.length >= 17);
  for (const id of ['cyberpunk-red', 'pathfinder2e', 'savage-worlds', 'shadowrun', 'blades', 'pbta', 'year-zero', 'gurps']) assert.ok(S.modelo(id), 'falta o modelo ' + id);
  const ids = new Set();
  for (const m of S.MODELOS) {
    assert.ok(!ids.has(m.id), 'id duplicado: ' + m.id);
    ids.add(m.id);
    const campos = S.construirCampos(m.id, novoId);
    assert.ok(campos.length > 0 && campos.length <= S.LIMITES.camposPorFicha, m.id + ' tem ' + campos.length + ' campos');
    assert.equal(new Set(campos.map((c) => c.id)).size, campos.length);
    const nomes = campos.map((c) => S.normalizarNome(c.name));
    assert.equal(new Set(nomes).size, nomes.length, m.id + ' tem nomes de campo repetidos');
    for (const c of campos) {
      assert.ok(S.TIPOS.includes(c.type));
      assert.ok(S.validSheetValue(c.type, c.value, c.format), m.id + ' / ' + c.name + ' inválido');
      assert.ok(c.name.length <= S.LIMITES.nomeCampo && c.section.length <= S.LIMITES.secao);
    }
  }
  assert.equal(S.construirCampos('inexistente', novoId), null);
});

test('toda fórmula de todo modelo resolve e rola sem erro com os valores padrão', () => {
  let total = 0;
  for (const m of S.MODELOS) {
    const personagem = { fields: S.construirCampos(m.id, novoId) };
    for (const campo of personagem.fields) {
      const formula = S.formulaDoCampo(campo);
      if (!formula) continue;
      total++;
      const r = S.resolverFormula(formula, personagem, campo);
      assert.equal(r.ok, true, m.id + ' / ' + campo.name + ': ' + r.erro);
      const rolada = D.rolar(r.expressao);
      assert.equal(rolada.ok, true, m.id + ' / ' + campo.name + ' → ' + r.expressao + ': ' + rolada.erro);
    }
  }
  assert.ok(total > 100);
});

test('exporta e importa uma ficha sem perder campos', () => {
  const campos = S.construirCampos('dnd5e', novoId);
  const original = { id: 'x', name: 'Lyra', owner: 'jogador-1', text: 'Aventureira', system: 'dnd5e', fields: campos };
  const arquivo = S.exportarFicha(original);
  assert.equal(arquivo.format, 'highlords-sheet');
  assert.ok(!JSON.stringify(arquivo).includes('jogador-1'));
  assert.ok(arquivo.fields.every((f) => !('id' in f) && !('version' in f)));
  const volta = S.importarFicha(JSON.parse(JSON.stringify(arquivo)));
  assert.equal(volta.erro, undefined);
  assert.equal(volta.ficha.name, 'Lyra');
  assert.equal(volta.ficha.fields.length, campos.length);
  assert.deepEqual(volta.ficha.fields.map((f) => f.name), campos.map((f) => f.name));
  const forca = volta.ficha.fields.find((f) => f.name === 'Força');
  assert.equal(forca.display, 'mod');
  assert.equal(forca.roll, '1d20+{mod}');
});

test('importação rejeita arquivos malformados ou perigosos', () => {
  const base = () => ({ format: 'highlords-sheet', version: 1, name: 'X', fields: [{ name: 'A', type: 'text', value: '' }] });
  assert.equal(S.importarFicha(base()).erro, undefined);
  assert.ok(S.importarFicha(null).erro);
  assert.ok(S.importarFicha({ ...base(), format: 'outro' }).erro);
  assert.ok(S.importarFicha({ ...base(), version: 2 }).erro);
  assert.ok(S.importarFicha({ ...base(), name: '  ' }).erro);
  assert.ok(S.importarFicha({ ...base(), fields: 'x' }).erro);
  assert.ok(S.importarFicha({ ...base(), fields: Array.from({ length: 81 }, () => ({ name: 'A', type: 'text', value: '' })) }).erro);
  for (const campo of [
    { name: 'A', type: 'script', value: '' },
    { name: '', type: 'text', value: '' },
    { name: 'A', type: 'number', value: 'abc' },
    { name: 'A', type: 'text', value: '', visibility: 'todos' },
    { name: 'A', type: 'text', value: '', display: 'mod' },
    { name: 'A', type: 'number', value: '1', display: 'x' },
    { name: 'A', type: 'portrait', value: 'javascript:alert(1)' },
    { name: 'A', type: 'portrait', value: 'data:image/svg+xml;base64,AAAA' },
    { name: 'A', type: 'number', value: '1', roll: 'x'.repeat(201) },
    { name: 'A', type: 'text', value: '', roll: '1d20' },
    { name: 'x'.repeat(51), type: 'text', value: '' },
    '</script>',
  ]) assert.ok(S.importarFicha({ ...base(), fields: [campo] }).erro, 'deveria rejeitar ' + JSON.stringify(campo).slice(0, 60));
});
