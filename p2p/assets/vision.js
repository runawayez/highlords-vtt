/* Paredes e visão dinâmica (lógica pura, testável em Node).
 *
 * Uma parede é um segmento [x1, y1, x2, y2] em coordenadas do mapa. A visão de um token é o polígono
 * que ele enxerga dentro de um raio, bloqueado pelas paredes (ray casting até as pontas das paredes).
 * Os polígonos devolvidos têm área positiva (mesmo sentido dos retângulos do canvas), então podem ser
 * somados a retângulos de revelação num mesmo clip sem criar buracos.
 */
(function (raiz) {
  'use strict';

  const LIMITES = { paredes: 300, raioMaximo: 2000, passosDoCirculo: 72 };

  function paredeValida(parede, largura, altura) {
    return Array.isArray(parede) && parede.length === 4
      && parede.every((n) => Number.isFinite(n))
      && parede[0] >= 0 && parede[2] >= 0 && parede[1] >= 0 && parede[3] >= 0
      && parede[0] <= largura && parede[2] <= largura && parede[1] <= altura && parede[3] <= altura
      && (parede[0] !== parede[2] || parede[1] !== parede[3]);
  }

  function paredesValidas(lista, largura, altura) {
    return Array.isArray(lista) && lista.length <= LIMITES.paredes && lista.every((p) => paredeValida(p, largura, altura));
  }

  function raioValido(raio) {
    return Number.isInteger(raio) && raio >= 0 && raio <= LIMITES.raioMaximo;
  }

  /** Distância ao longo do raio (origem + t·direção) até o segmento, ou Infinity */
  function distanciaAteParede(ox, oy, dx, dy, parede) {
    const [x1, y1, x2, y2] = parede;
    const sx = x2 - x1;
    const sy = y2 - y1;
    const denominador = dx * sy - dy * sx;
    if (Math.abs(denominador) < 1e-9) return Infinity; // paralelos
    const t = ((x1 - ox) * sy - (y1 - oy) * sx) / denominador;
    const u = ((x1 - ox) * dy - (y1 - oy) * dx) / denominador;
    return t >= 0 && u >= -1e-9 && u <= 1 + 1e-9 ? t : Infinity;
  }

  /** Distância de um ponto a um segmento */
  function distanciaPontoSegmento(px, py, parede) {
    const [x1, y1, x2, y2] = parede;
    const sx = x2 - x1;
    const sy = y2 - y1;
    const comprimento2 = sx * sx + sy * sy;
    const t = comprimento2 ? Math.max(0, Math.min(1, ((px - x1) * sx + (py - y1) * sy) / comprimento2)) : 0;
    return Math.hypot(px - (x1 + t * sx), py - (y1 + t * sy));
  }

  function areaAssinada(poligono) {
    let soma = 0;
    for (let i = 0; i < poligono.length; i++) {
      const [x1, y1] = poligono[i];
      const [x2, y2] = poligono[(i + 1) % poligono.length];
      soma += x1 * y2 - x2 * y1;
    }
    return soma / 2;
  }

  /** Polígono visível a partir de `origem` dentro de `raio`, bloqueado por `paredes`. */
  function poligonoDeVisao(origem, raio, paredes) {
    if (!origem || !Number.isFinite(origem.x) || !Number.isFinite(origem.y) || !(raio > 0)) return [];
    const proximas = (paredes || []).filter((p) => {
      // só paredes cuja caixa chega ao círculo de visão
      const minX = Math.min(p[0], p[2]) - raio, maxX = Math.max(p[0], p[2]) + raio;
      const minY = Math.min(p[1], p[3]) - raio, maxY = Math.max(p[1], p[3]) + raio;
      return origem.x >= minX && origem.x <= maxX && origem.y >= minY && origem.y <= maxY;
    });
    const angulos = [];
    for (let i = 0; i < LIMITES.passosDoCirculo; i++) angulos.push((i * 2 * Math.PI) / LIMITES.passosDoCirculo);
    for (const p of proximas) {
      for (const [x, y] of [[p[0], p[1]], [p[2], p[3]]]) {
        const a = Math.atan2(y - origem.y, x - origem.x);
        angulos.push(a - 1e-4, a, a + 1e-4);
      }
    }
    // todos os ângulos no mesmo intervalo (−π, π] para a ordenação circular ficar correta
    for (let i = 0; i < angulos.length; i++) angulos[i] = Math.atan2(Math.sin(angulos[i]), Math.cos(angulos[i]));
    angulos.sort((a, b) => a - b);
    const pontos = [];
    for (const angulo of angulos) {
      const dx = Math.cos(angulo);
      const dy = Math.sin(angulo);
      let menor = raio;
      for (const p of proximas) {
        const d = distanciaAteParede(origem.x, origem.y, dx, dy, p);
        if (d < menor) menor = d;
      }
      pontos.push([Math.round((origem.x + dx * menor) * 10) / 10, Math.round((origem.y + dy * menor) * 10) / 10]);
    }
    if (areaAssinada(pontos) < 0) pontos.reverse();
    return pontos;
  }

  function pontoNoPoligono(x, y, poligono) {
    let dentro = false;
    for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
      const [xi, yi] = poligono[i];
      const [xj, yj] = poligono[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
    }
    return dentro;
  }

  /** Polígonos de visão de todos os tokens com `vision` > 0 */
  function poligonosDosTokens(tokens, paredes) {
    const resultado = [];
    for (const t of tokens || []) {
      if (!t || !(t.vision > 0)) continue;
      const centro = { x: t.x + (t.size || 56) / 2, y: t.y + (t.size || 56) / 2 };
      const poligono = poligonoDeVisao(centro, t.vision, paredes);
      if (poligono.length >= 3) resultado.push(poligono);
    }
    return resultado;
  }

  const api = { LIMITES, paredeValida, paredesValidas, raioValido, distanciaAteParede, distanciaPontoSegmento, areaAssinada, poligonoDeVisao, pontoNoPoligono, poligonosDosTokens };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  raiz.HLVision = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
