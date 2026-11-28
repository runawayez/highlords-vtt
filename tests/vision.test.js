const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('../p2p/assets/vision.js');

test('sem paredes a visão é um círculo do tamanho do raio', () => {
  const p = V.poligonoDeVisao({ x: 500, y: 500 }, 100, []);
  assert.ok(p.length >= 60);
  for (const [x, y] of p) assert.ok(Math.abs(Math.hypot(x - 500, y - 500) - 100) < 0.2);
  assert.ok(V.areaAssinada(p) > 0);
});

test('parede bloqueia a visão atrás dela e ponto atrás fica fora', () => {
  const parede = [[550, 400, 550, 600]];
  const p = V.poligonoDeVisao({ x: 500, y: 500 }, 200, parede);
  assert.equal(V.pontoNoPoligono(530, 500, p), true);
  assert.equal(V.pontoNoPoligono(600, 500, p), false); // atrás da parede
  assert.equal(V.pontoNoPoligono(400, 500, p), true); // lado oposto livre
  assert.equal(V.pontoNoPoligono(500, 650, p), true); // fora da sombra da parede
});

test('visão contorna a ponta da parede', () => {
  const parede = [[550, 450, 550, 550]];
  const p = V.poligonoDeVisao({ x: 500, y: 500 }, 300, parede);
  assert.equal(V.pontoNoPoligono(600, 500, p), false);
  assert.equal(V.pontoNoPoligono(560, 700 - 100, p), true);
});

test('só tokens com visão geram polígonos e o raio é respeitado', () => {
  const tokens = [{ x: 100, y: 100, size: 56, vision: 120 }, { x: 800, y: 800, size: 56 }, { x: 10, y: 10, vision: 0 }];
  const polys = V.poligonosDosTokens(tokens, []);
  assert.equal(polys.length, 1);
  assert.equal(V.pontoNoPoligono(128, 128, polys[0]), true);
  assert.equal(V.pontoNoPoligono(128 + 200, 128, polys[0]), false);
});

test('validação de paredes e raio', () => {
  assert.equal(V.paredeValida([0, 0, 10, 10], 100, 100), true);
  assert.equal(V.paredeValida([0, 0, 0, 0], 100, 100), false);
  assert.equal(V.paredeValida([0, 0, 200, 10], 100, 100), false);
  assert.equal(V.paredeValida([0, 0, 'a', 10], 100, 100), false);
  assert.equal(V.paredesValidas(new Array(301).fill([0, 0, 1, 1]), 100, 100), false);
  assert.equal(V.raioValido(150), true);
  assert.equal(V.raioValido(-1), false);
  assert.equal(V.raioValido(2001), false);
  assert.equal(V.raioValido(1.5), false);
});

test('desempenho: 300 paredes e 5 tokens calculam rápido', () => {
  const paredes = Array.from({ length: 300 }, (_, i) => [(i * 37) % 1000, (i * 91) % 1000, ((i * 37) % 1000) + 20, ((i * 91) % 1000) + 30]);
  const tokens = Array.from({ length: 5 }, (_, i) => ({ x: 100 + i * 150, y: 500, size: 56, vision: 600 }));
  const inicio = Date.now();
  const polys = V.poligonosDosTokens(tokens, paredes);
  assert.equal(polys.length, 5);
  assert.ok(Date.now() - inicio < 500, 'demorou ' + (Date.now() - inicio) + ' ms');
});

test('polígono de visão não tem arestas que se cruzam (ordem angular correta)', () => {
  const paredes = [[500, 150, 500, 450], [350, 450, 600, 450], [300, 200, 300, 380]];
  const p = V.poligonoDeVisao({ x: 428, y: 328 }, 300, paredes);
  const orientacao = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  const cruza = (a, b, c, d) => orientacao(a, b, c) !== orientacao(a, b, d) && orientacao(c, d, a) !== orientacao(c, d, b);
  let cruzamentos = 0;
  for (let i = 0; i < p.length; i++) {
    for (let j = i + 2; j < p.length; j++) {
      if (i === 0 && j === p.length - 1) continue;
      const [a, b, c, d] = [p[i], p[(i + 1) % p.length], p[j], p[(j + 1) % p.length]];
      const mesmoPonto = (u, v) => u[0] === v[0] && u[1] === v[1];
      if (mesmoPonto(a, c) || mesmoPonto(a, d) || mesmoPonto(b, c) || mesmoPonto(b, d)) continue; // vértice repetido na ponta da parede
      if (cruza(a, b, c, d)) cruzamentos++;
    }
  }
  assert.equal(cruzamentos, 0);
});
