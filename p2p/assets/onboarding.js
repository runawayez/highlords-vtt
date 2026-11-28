/* Primeiros passos do mestre: um cartão com 4 passos que se marcam sozinhos.
 * Só lê o estado da mesa e aciona botões que já existem; nada aqui muda a campanha por conta própria. */
(function () {
  const CHAVE = 'hl-onboarding-off';
  const el = (id) => document.getElementById(id);
  let cartao = null;

  function dispensado() {
    try { return localStorage.getItem(CHAVE) === '1'; } catch { return false; }
  }
  function dispensar() {
    try { localStorage.setItem(CHAVE, '1'); } catch { /* sem armazenamento: some só nesta sessão */ }
    if (cartao) cartao.hidden = true;
  }

  const PASSOS = [
    {
      id: 'mapa',
      titulo: 'Adicione um mapa',
      feito: () => !!(state.map || (state.scenes || []).some((c) => c.map)),
      acao: () => { document.querySelector('#boardEmpty button')?.click(); },
    },
    {
      id: 'convite',
      titulo: 'Convide os jogadores',
      feito: () => contacts.size > 0 || state.participants?.length > 0 || window.__hlConviteCopiado === true,
      acao: () => { el('invite')?.click(); window.__hlConviteCopiado = true; },
    },
    {
      id: 'ficha',
      titulo: 'Crie uma ficha',
      feito: () => state.characters.length > 0,
      acao: () => {
        el('tabSheets')?.click();
        const detalhes = el('sheetNew');
        if (detalhes) detalhes.open = true;
        el('charName')?.focus();
      },
    },
    {
      id: 'token',
      titulo: 'Coloque um token no mapa',
      feito: () => state.tokens.length > 0,
      acao: () => {
        el('tabTools')?.click();
        [...document.querySelectorAll('.workspace-sections button')].find((b) => b.textContent === 'Tokens')?.click();
        el('tokenName')?.focus();
      },
    },
  ];

  function montar() {
    if (cartao) return cartao;
    cartao = document.createElement('section');
    cartao.id = 'onboarding';
    cartao.className = 'onboarding';
    cartao.setAttribute('aria-label', 'Primeiros passos do mestre');
    cartao.hidden = true;
    const cabecalho = document.createElement('div');
    cabecalho.className = 'onboarding-head';
    const titulo = document.createElement('strong');
    titulo.textContent = 'Primeiros passos';
    const fechar = document.createElement('button');
    fechar.type = 'button';
    fechar.id = 'onboardingClose';
    fechar.textContent = 'Dispensar';
    fechar.onclick = dispensar;
    cabecalho.append(titulo, fechar);
    const lista = document.createElement('ol');
    lista.id = 'onboardingList';
    for (const passo of PASSOS) {
      const item = document.createElement('li');
      item.dataset.passo = passo.id;
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.textContent = passo.titulo;
      botao.onclick = passo.acao;
      item.append(botao);
      lista.append(item);
    }
    cartao.append(cabecalho, lista);
    for (const tipo of ['pointerdown', 'pointerup', 'wheel']) cartao.addEventListener(tipo, (e) => e.stopPropagation());
    el('board').append(cartao);
    return cartao;
  }

  function atualizar() {
    if (typeof hostMode === 'undefined' || !hostMode || el('game')?.style.display === 'none') {
      if (cartao) cartao.hidden = true;
      return;
    }
    montar();
    let pendentes = 0;
    for (const passo of PASSOS) {
      const item = cartao.querySelector('[data-passo="' + passo.id + '"]');
      const feito = passo.feito();
      item.dataset.feito = feito ? '1' : '0';
      if (!feito) pendentes++;
    }
    cartao.hidden = dispensado() || pendentes === 0;
  }

  setInterval(atualizar, 1200);
  addEventListener('DOMContentLoaded', atualizar);
  window.HLOnboarding = { atualizar, dispensar };
})();
