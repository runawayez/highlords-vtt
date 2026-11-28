/* Celular: alternância de vista (mapa / misto / painel) e zoom por pinça no mapa.
 * Só apresentação e gestos locais: nada aqui altera a campanha nem passa pela autoridade do mestre. */
(function () {
  const VISTAS = [
    { id: 'split', rotulo: 'Mapa + painel' },
    { id: 'panel', rotulo: 'Só painel' },
    { id: 'map', rotulo: 'Só mapa' },
  ];
  let indiceVista = 0;

  function aplicarVista() {
    const layout = document.getElementById('layout');
    const botao = document.getElementById('mobileView');
    if (!layout || !botao) return;
    const vista = VISTAS[indiceVista];
    layout.dataset.mobileView = vista.id;
    layout.classList.remove('sidebar-collapsed');
    botao.textContent = '◧ ' + vista.rotulo;
    botao.setAttribute('aria-label', 'Vista atual: ' + vista.rotulo + '. Toque para alternar');
    // o mapa precisa reposicionar quando o tamanho muda
    dispatchEvent(new Event('resize'));
    if (vista.id !== 'panel') document.getElementById('board')?.dispatchEvent(new Event('hl-mobile-resize'));
  }

  function criarBotao() {
    const acoes = document.querySelector('#game .session-actions');
    if (!acoes || document.getElementById('mobileView')) return;
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.id = 'mobileView';
    botao.className = 'mobile-view-toggle';
    botao.onclick = () => { indiceVista = (indiceVista + 1) % VISTAS.length; aplicarVista(); };
    acoes.append(botao);
    aplicarVista();
  }

  // ── Pinça: dois dedos dão zoom e movem o mapa ──
  const toques = new Map();
  let pinca = null;

  function centroEDistancia() {
    const [a, b] = [...toques.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distancia: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
  }
  function noMapa(e) {
    return e.pointerType === 'touch' && e.target instanceof Element && e.target.closest('#board') && !e.target.closest('#boardToolbar,#sceneBar,#zoomControls,#boardEmpty');
  }

  function iniciarPinca() {
    const quadro = document.getElementById('board').getBoundingClientRect();
    const inicio = centroEDistancia();
    pinca = {
      distanciaInicial: inicio.distancia,
      zoomInicial: zoom,
      pontoNoMundo: { x: (inicio.x - quadro.left - offset.x) / zoom, y: (inicio.y - quadro.top - offset.y) / zoom },
    };
    if (typeof cancelBoardGesture === 'function') cancelBoardGesture();
  }

  window.addEventListener('pointerdown', (e) => {
    if (!noMapa(e)) return;
    toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (toques.size === 2) { iniciarPinca(); e.stopImmediatePropagation(); e.preventDefault(); }
    else if (toques.size > 2) e.stopImmediatePropagation();
  }, true);

  window.addEventListener('pointermove', (e) => {
    if (!toques.has(e.pointerId)) return;
    toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!pinca || toques.size < 2) return;
    const atual = centroEDistancia();
    const quadro = document.getElementById('board').getBoundingClientRect();
    zoom = Math.max(0.03, Math.min(3, pinca.zoomInicial * atual.distancia / pinca.distanciaInicial));
    offset.x = atual.x - quadro.left - pinca.pontoNoMundo.x * zoom;
    offset.y = atual.y - quadro.top - pinca.pontoNoMundo.y * zoom;
    transform();
    e.stopImmediatePropagation();
  }, true);

  function soltou(e) {
    if (!toques.has(e.pointerId)) return;
    toques.delete(e.pointerId);
    if (pinca) { e.stopImmediatePropagation(); if (toques.size < 2) pinca = null; }
  }
  window.addEventListener('pointerup', soltou, true);
  window.addEventListener('pointercancel', soltou, true);

  addEventListener('DOMContentLoaded', criarBotao);
})();
