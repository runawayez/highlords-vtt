const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../p2p/assets/dice.js');

// RNG determinístico: devolve os valores na ordem e falha se faltarem.
const sequencia = (...valores) => {
  let i = 0;
  return (max) => {
    assert.ok(i < valores.length, 'RNG sem valores suficientes');
    const v = valores[i++];
    assert.ok(v >= 1 && v <= max || max === 3, 'valor ' + v + ' fora de 1..' + max);
    return v;
  };
};
const rolar = (expr, ...vals) => D.rolar(expr, sequencia(...vals));

test('soma simples com modificador e rótulo', () => {
  const r = rolar('1d20+5 ataque com a espada', 14);
  assert.equal(r.ok, true);
  assert.equal(r.total, 19);
  assert.equal(r.expressao, '1d20+5');
  assert.equal(r.rotulo, 'ataque com a espada');
  assert.match(D.formatar(r), /^🎲 ataque com a espada · 1d20\+5 → \[14\] \+ 5 = 19$/);
});

test('aceita espaços, maiúsculas e dado sem quantidade', () => {
  assert.equal(rolar(' D20 + 2 ', 10).total, 12);
  assert.equal(rolar('2D6', 3, 4).total, 7);
});

test('vantagem e desvantagem mantêm o dado certo', () => {
  assert.equal(rolar('2d20kh1', 7, 18).total, 18);
  assert.equal(rolar('2d20kl1', 7, 18).total, 7);
  assert.equal(rolar('2d20k1', 7, 18).total, 18);
  assert.match(D.formatar(rolar('2d20kh1+3', 7, 18)), /\[\(7\), 18\]/);
});

test('descarta os menores e os maiores', () => {
  assert.equal(rolar('4d6dl1', 3, 5, 6, 1).total, 14);
  assert.equal(rolar('4d6dh1', 3, 5, 6, 1).total, 9);
  assert.equal(rolar('4d6kh3', 3, 5, 6, 1).total, 14);
});

test('percentil, Fate e produto', () => {
  assert.equal(rolar('d%', 42).total, 42);
  assert.equal(rolar('4dF', 3, 1, 2, 3).total, 1);
  assert.equal(rolar('2d6*2+1', 3, 4).total, 15);
  assert.equal(rolar('(1d4+1)*2', 2).total, 6);
  assert.equal(rolar('7/2').total, 3);
});

test('pool de sucessos, falhas e falha crítica', () => {
  const ok = rolar('6d10>=8', 9, 8, 2, 10, 1, 7);
  assert.equal(ok.total, 3);
  assert.equal(ok.sucessos, true);
  assert.match(D.formatar(ok), /= 3 sucessos$/);
  assert.match(D.formatar(rolar('3d10>=8', 8, 2, 3)), /= 1 sucesso$/);
  const falha = rolar('4d10>=8f1', 1, 3, 4, 2);
  assert.equal(falha.total, -1);
  assert.equal(falha.falhaCritica, true);
  assert.match(D.formatar(falha), /falha crítica/);
});

test('dados explosivos e refazer', () => {
  assert.equal(rolar('3d6!', 6, 2, 3, 4).total, 15);
  assert.equal(rolar('2d10!>=9', 9, 5, 3).total, 17);
  // refaz uma única vez: o 1 vira 4, o segundo 1 permanece se vier 1 de novo? (só refaz uma vez)
  assert.equal(rolar('2d6r1', 1, 5, 1).total, 6);
});

test('marca 20 e 1 naturais apenas em um d20 mantido', () => {
  assert.equal(rolar('1d20', 20).natural, 'max');
  assert.equal(rolar('1d20+4', 1).natural, 'min');
  assert.equal(rolar('2d20kh1', 3, 20).natural, 'max');
  assert.equal(rolar('2d20', 20, 20).natural, null);
  assert.equal(rolar('1d12', 12).natural, null);
});

test('rejeita expressões inválidas sem lançar exceção', () => {
  for (const ruim of ['', 'abc', 'd', '3d', '1d1', '0d6', '101d6', '1d1001', '5d6kh9', '1d6!>=1', '1/0', '(1d6', '2d6kh1kl1', '1d20+999999999999']) {
    const r = D.rolar(ruim, () => 1);
    assert.equal(r.ok, false, JSON.stringify(ruim) + ' deveria falhar');
    assert.equal(typeof r.erro, 'string');
  }
  assert.equal(D.rolar(null).ok, false);
});

test('limita a quantidade total de dados', () => {
  assert.equal(D.rolar('100d6+100d6+100d6+100d6', () => 1).ok, false);
  assert.equal(D.rolar('100d6+100d6', () => 1).ok, true);
});

test('o texto do chat respeita o limite', () => {
  const r = D.rolar('100d6+100d6+100d6', () => 6);
  assert.equal(r.ok, true);
  assert.ok(D.formatar(r).length <= D.LIMITES.textoChat);
});

test('sorteio padrão fica dentro do intervalo e cobre todas as faces', () => {
  const vistos = new Set();
  for (let i = 0; i < 2000; i++) {
    const v = D.sortear(6);
    assert.ok(v >= 1 && v <= 6);
    vistos.add(v);
  }
  assert.equal(vistos.size, 6);
  for (let i = 0; i < 50; i++) {
    const t = D.rolar('4d6dl1');
    assert.ok(t.ok && t.total >= 3 && t.total <= 18);
  }
});

test('interpreta comandos de chat', () => {
  assert.deepEqual(D.interpretarComando('olá, mesa'), { tipo: 'mensagem', texto: 'olá, mesa' });
  assert.deepEqual(D.interpretarComando('/r 1d20+5 furtividade'), { tipo: 'rolagem', expressao: '1d20+5 furtividade', secreta: false });
  assert.deepEqual(D.interpretarComando('/gr 1d20'), { tipo: 'rolagem', expressao: '1d20', secreta: true });
  assert.equal(D.interpretarComando('/r').tipo, 'ajuda');
  assert.equal(D.interpretarComando('/ajuda').tipo, 'ajuda');
  assert.equal(D.interpretarComando('/xyz').tipo, 'desconhecido');
});

test('aceita modificador negativo e o exibe de forma limpa', () => {
  const r = rolar('1d20+-1', 10);
  assert.equal(r.total, 9);
  assert.equal(r.expressao, '1d20-1');
  assert.equal(rolar('1d20-(-2)', 10).total, 12);
  assert.equal(rolar('-1+3').total, 2);
  assert.equal(rolar('2d6+-2*2', 3, 4).total, 3);
});
