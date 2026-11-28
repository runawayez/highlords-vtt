/* Interface de dados: atalhos, vantagem/desvantagem, rolagem secreta, comandos /r e histórico recente.
 * A rolagem em si acontece no navegador do mestre (ação "roll"); aqui só validamos e enviamos. */
(function () {
  const FACES = [['d4', '1d4'], ['d6', '1d6'], ['d8', '1d8'], ['d10', '1d10'], ['d12', '1d12'], ['d20', '1d20'], ['d%', 'd%'], ['dF', '4dF']];
  const CHAVE_RECENTES = 'hl-dice-recent';
  const MAX_RECENTES = 6;
  let recentes = [];

  const el = (id) => document.getElementById(id);

  function carregarRecentes() {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_RECENTES) || '[]');
      if (Array.isArray(salvo)) recentes = salvo.filter((x) => typeof x === 'string' && x.length <= 120).slice(0, MAX_RECENTES);
    } catch { recentes = []; }
  }
  function lembrar(expressao) {
    recentes = [expressao, ...recentes.filter((x) => x !== expressao)].slice(0, MAX_RECENTES);
    try { localStorage.setItem(CHAVE_RECENTES, JSON.stringify(recentes)); } catch { /* armazenamento indisponível */ }
    desenharRecentes();
  }
  function desenharRecentes() {
    const caixa = el('diceRecent');
    caixa.replaceChildren();
    for (const expr of recentes) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = expr;
      b.title = 'Rolar de novo: ' + expr;
      b.setAttribute('aria-label', 'Rolar de novo ' + expr);
      b.onclick = () => enviarRolagem(expr, { semVantagem: true });
      caixa.append(b);
    }
  }

  function modoVantagem() {
    return el('diceAdv').getAttribute('aria-pressed') === 'true' ? 'kh' : el('diceDis').getAttribute('aria-pressed') === 'true' ? 'kl' : null;
  }
  function alternarVantagem(qual) {
    const alvo = el(qual === 'kh' ? 'diceAdv' : 'diceDis');
    const outro = el(qual === 'kh' ? 'diceDis' : 'diceAdv');
    const ligar = alvo.getAttribute('aria-pressed') !== 'true';
    alvo.setAttribute('aria-pressed', String(ligar));
    outro.setAttribute('aria-pressed', 'false');
    document.dispatchEvent(new Event('hl-dice-mode'));
  }
  // 1d20 / d20 isolado vira 2d20kh1 (vantagem) ou 2d20kl1 (desvantagem).
  const D20_ISOLADO = /(^|[+\-*/(]\s*)1?d20(?![0-9a-zA-Z%!])/i;
  function aplicarVantagem(expressao) {
    const modo = modoVantagem();
    if (!modo) return expressao;
    if (!D20_ISOLADO.test(expressao)) {
      announce('Vantagem e desvantagem valem para um único d20. Rolei sem elas.');
      return expressao;
    }
    return expressao.replace(D20_ISOLADO, (_, antes) => antes + '2d20' + modo + '1');
  }

  function enviarRolagem(texto, opcoes) {
    const o = opcoes || {};
    const bruto = String(texto || '').trim();
    if (!bruto) return false;
    const final = o.semVantagem ? bruto : aplicarVantagem(bruto);
    try {
      HLDice.analisar(final);
    } catch (erro) {
      if (erro instanceof HLDice.ErroDados) { announce(erro.message); return false; }
      throw erro;
    }
    const rotulo = typeof o.rotulo === 'string' ? o.rotulo.trim().slice(0, 60) : '';
    dispatch('roll', { expr: final, secret: !!(o.secreta || el('diceSecret').checked), ...(rotulo ? { label: rotulo } : {}) });
    lembrar(final);
    return true;
  }

  function alternarAjuda(abrir) {
    const caixa = el('diceHelpText');
    const mostrar = abrir === undefined ? caixa.hidden : abrir;
    caixa.textContent = HLDice.AJUDA.join('\n');
    caixa.hidden = !mostrar;
    el('diceHelp').setAttribute('aria-expanded', String(mostrar));
  }

  function enviarMensagem() {
    const campo = el('message');
    const comando = HLDice.interpretarComando(campo.value);
    if (comando.tipo === 'mensagem') {
      if (!comando.texto) return;
      dispatch('chat', { text: comando.texto });
    } else if (comando.tipo === 'rolagem') {
      if (!enviarRolagem(comando.expressao, { secreta: comando.secreta, semVantagem: true })) return;
    } else if (comando.tipo === 'ajuda') {
      alternarAjuda(true);
    } else {
      announce('Comando desconhecido: /' + comando.comando + '. Digite /ajuda.');
      return;
    }
    campo.value = '';
  }

  // Usado pelas fichas: rolar uma perícia respeita vantagem/desvantagem e rolagem secreta.
  window.HLDiceUI = {
    enviarRolagem,
    modoVantagem,
    alternarVantagem,
    secreta: () => el('diceSecret').checked,
    definirSecreta: (valor) => { el('diceSecret').checked = !!valor; },
  };

  addEventListener('DOMContentLoaded', () => {
    carregarRecentes();
    const bandeja = el('diceTray');
    for (const [rotulo, expr] of FACES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = rotulo;
      b.title = 'Rolar ' + expr;
      b.setAttribute('aria-label', 'Rolar ' + (rotulo === 'dF' ? '4dF (Fate)' : rotulo === 'd%' ? 'percentil' : rotulo));
      b.onclick = () => enviarRolagem(expr);
      bandeja.append(b);
    }
    el('diceAdv').onclick = () => alternarVantagem('kh');
    el('diceDis').onclick = () => alternarVantagem('kl');
    el('diceHelp').onclick = () => alternarAjuda();
    el('send').onclick = enviarMensagem;
    el('roll').onclick = () => enviarRolagem(el('dice').value);
    desenharRecentes();
  });
})();
