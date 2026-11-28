/* Aparência dos tokens (cor, imagem, condições) e "apontar" no mapa.
 * As alterações passam pelas ações do mestre (token:appearance, token:condition); o aviso de ponto
 * é efêmero: não entra no estado nem no arquivo da campanha. */
let pingMode = false;

function showPing(message) {
  if (!message || message.scene !== state.activeSceneId || ![message.x, message.y].every(Number.isFinite)) return;
  const canvas = document.getElementById('canvas');
  if (!canvas) return;
  const ponto = document.createElement('div');
  ponto.className = 'map-ping';
  ponto.style.left = message.x + 'px';
  ponto.style.top = message.y + 'px';
  const rotulo = document.createElement('span');
  rotulo.textContent = String(message.name || 'Ponto').slice(0, 40);
  ponto.append(rotulo);
  canvas.append(ponto);
  setTimeout(() => ponto.remove(), 3400);
}

function sendPing(point) {
  if (!point || point.x < 0 || point.y < 0 || point.x > boardWidth() || point.y > boardHeight()) return false;
  dispatch('ping', { x: point.x, y: point.y });
  return true;
}

function setPingMode(ligado) {
  pingMode = ligado;
  document.getElementById('board').classList.toggle('pinging', ligado);
  const botao = document.querySelector('.dock-ping');
  if (botao) botao.setAttribute('aria-pressed', String(ligado));
}

function resizeTokenImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || file.size > 3000000) return reject(new Error('Imagem acima de 3 MB.'));
    createImageBitmap(file).then((bitmap) => {
      const tamanho = 96;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = tamanho;
      const ctx = canvas.getContext('2d');
      const lado = Math.min(bitmap.width, bitmap.height);
      ctx.drawImage(bitmap, (bitmap.width - lado) / 2, (bitmap.height - lado) / 2, lado, lado, 0, 0, tamanho, tamanho);
      bitmap.close();
      let data = canvas.toDataURL('image/webp', 0.8);
      if (data.length > 16000) data = canvas.toDataURL('image/webp', 0.5);
      validTokenImage(data) ? resolve(data) : reject(new Error('Escolha uma imagem mais simples.'));
    }).catch(() => reject(new Error('Não foi possível abrir a imagem.')));
  });
}

function appendTokenStyleControls(panel, token) {
  const caixa = document.createElement('section');
  caixa.className = 'token-style';
  caixa.setAttribute('aria-label', 'Aparência do token');

  const titulo = (texto) => { const h = document.createElement('h4'); h.textContent = texto; return h; };

  const cores = document.createElement('div');
  cores.className = 'token-swatches';
  cores.setAttribute('role', 'group');
  cores.setAttribute('aria-label', 'Cor do token');
  for (const cor of TOKEN_COLORS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.style.background = cor.value;
    b.title = cor.name;
    b.setAttribute('aria-label', 'Cor ' + cor.name);
    b.setAttribute('aria-pressed', String((token.color || TOKEN_COLORS[0].value) === cor.value));
    b.onclick = () => dispatch('token:appearance', { id: token.id, color: cor.value });
    cores.append(b);
  }

  const imagem = document.createElement('div');
  imagem.className = 'token-image-row';
  const rotulo = document.createElement('label');
  rotulo.textContent = token.image ? 'Trocar imagem' : 'Imagem do token';
  const arquivo = document.createElement('input');
  arquivo.type = 'file';
  arquivo.accept = 'image/png,image/jpeg,image/webp';
  arquivo.className = 'sr-only';
  arquivo.setAttribute('aria-label', 'Enviar imagem do token');
  arquivo.onchange = async () => {
    try {
      const data = await resizeTokenImage(arquivo.files[0]);
      dispatch('token:appearance', { id: token.id, image: data });
    } catch (erro) { announce(erro.message); }
  };
  rotulo.append(arquivo);
  imagem.append(rotulo);
  if (token.image) {
    const remover = document.createElement('button');
    remover.type = 'button';
    remover.textContent = 'Remover imagem';
    remover.onclick = () => dispatch('token:appearance', { id: token.id, image: '' });
    imagem.append(remover);
  }

  const condicoes = document.createElement('div');
  condicoes.className = 'token-condition-list';
  condicoes.setAttribute('role', 'group');
  condicoes.setAttribute('aria-label', 'Condições do token');
  for (const c of TOKEN_CONDITIONS) {
    const ativa = (token.conditions || []).includes(c.id);
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = c.symbol;
    b.title = c.name;
    b.setAttribute('aria-label', c.name);
    b.setAttribute('aria-pressed', String(ativa));
    b.onclick = () => dispatch('token:condition', { id: token.id, condition: c.id, enabled: !ativa });
    condicoes.append(b);
  }

  const visao = document.createElement('div');
  visao.className = 'token-vision-row';
  const rotuloVisao = document.createElement('label');
  rotuloVisao.textContent = 'Raio de visão (px, 0 = sem visão)';
  const campoVisao = document.createElement('input');
  campoVisao.type = 'number';
  campoVisao.min = '0';
  campoVisao.max = '2000';
  campoVisao.step = '10';
  campoVisao.id = 'tokenVision';
  campoVisao.value = String(token.vision || 0);
  campoVisao.setAttribute('aria-label', 'Raio de visão do token em pixels');
  campoVisao.onchange = () => {
    const raio = Math.round(Number(campoVisao.value));
    if (!Number.isFinite(raio) || raio < 0 || raio > 2000) { campoVisao.value = String(token.vision || 0); return announce('Raio de visão: de 0 a 2000.'); }
    dispatch('token:vision', { id: token.id, radius: raio });
  };
  rotuloVisao.append(campoVisao);
  visao.append(rotuloVisao);

  caixa.append(titulo('Cor'), cores, titulo('Imagem'), imagem, titulo('Condições'), condicoes, titulo('Visão (névoa dinâmica)'), visao);
  panel.append(caixa);
}

addEventListener('DOMContentLoaded', () => {
  const limparParedes = document.getElementById('wallClear');
  if (limparParedes) limparParedes.onclick = () => { if (confirm('Apagar todas as paredes desta cena?')) dispatch('wall:clear', {}); };
  const dock = document.getElementById('sessionDock');
  if (dock) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'dock-ping';
    botao.textContent = 'Apontar';
    botao.title = 'Mostrar um ponto no mapa para todos (ou Alt + clique)';
    botao.setAttribute('aria-pressed', 'false');
    botao.onclick = () => setPingMode(!pingMode);
    dock.insertBefore(botao, dock.lastElementChild);
  }
  document.getElementById('board').addEventListener('pointerdown', (e) => {
    if ((!pingMode && !(e.altKey && e.button === 0)) || e.target.closest('button,input,select,textarea,nav,#boardControls,#quickInspector,#combatTracker')) return;
    if (typeof pinPlacement !== 'undefined' && (pinPlacement || gridAlignment)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    sendPing(boardPoint(e));
    if (pingMode) setPingMode(false);
  }, true);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pingMode) setPingMode(false);
  });
  document.getElementById('leaveGame').addEventListener('click', () => setPingMode(false));
});
