/* Ajuda de conexão: diagnóstico claro para quem não consegue entrar ou perdeu a mesa.
 * Não altera o protocolo P2P nem usa TURN. O teste de rede só roda quando a pessoa clica
 * e consulta apenas servidores STUN públicos (os mesmos que a conexão já usa). */
(function () {
  const estado = { erros: {}, tentativas: 0, ultimaMensagem: '', inicio: Date.now() };

  const MENSAGENS = {
    'peer-unavailable': 'O mestre não está online com essa mesa agora. Confirme se ele deixou a aba aberta e se o link é o mais recente.',
    network: 'Sem acesso ao servidor de encontro de jogadores. Verifique a sua internet.',
    'server-error': 'O servidor de encontro de jogadores não respondeu. Tente de novo em instantes.',
    'socket-error': 'A conexão com o servidor de encontro caiu. Verifique a sua internet.',
    'socket-closed': 'A conexão com o servidor de encontro caiu. Verifique a sua internet.',
    webrtc: 'Não foi possível abrir a conexão direta com o mestre.',
    direta:
      'Não foi possível abrir a conexão direta com o mestre. Isso costuma acontecer em redes que bloqueiam conexões entre pessoas (alguns planos 4G/5G, Wi-Fi de empresa ou escola, VPN). Tente trocar de rede (Wi-Fi ↔ dados móveis) ou desligar a VPN.',
  };

  const el = (id) => document.getElementById(id);
  function criar(tag, texto, classe, atributos) {
    const n = document.createElement(tag);
    if (texto !== undefined) n.textContent = texto;
    if (classe) n.className = classe;
    for (const [k, v] of Object.entries(atributos || {})) n.setAttribute(k, v);
    return n;
  }

  function diagnostico() {
    const link = typeof hostLink !== 'undefined' ? hostLink : null;
    const linhas = [
      'Highlords VTT ' + (typeof APP_VERSION !== 'undefined' ? APP_VERSION : '?') + ' · diagnóstico de conexão',
      'Papel: ' + (typeof hostMode !== 'undefined' && hostMode ? 'mestre' : 'jogador'),
      'Navegador online: ' + (navigator.onLine ? 'sim' : 'não'),
      'Tentativas de reconexão: ' + estado.tentativas,
      'Erros: ' + (Object.entries(estado.erros).map(([k, v]) => k + ' ×' + v).join(', ') || 'nenhum'),
      'Estado ICE: ' + (link?.peerConnection?.iceConnectionState || 'sem conexão'),
      'Sinalização aberta: ' + (typeof peer !== 'undefined' && peer?.open ? 'sim' : 'não'),
      'Há ' + Math.round((Date.now() - estado.inicio) / 1000) + ' s nesta página',
    ];
    return linhas.join('\n');
  }

  function faixa() {
    let f = el('connectionHelp');
    if (f) return f;
    f = criar('section', undefined, 'connection-help', { id: 'connectionHelp', role: 'alert', hidden: '' });
    f.append(
      criar('strong', 'Problemas para conectar', 'connection-help-title'),
      criar('p', '', 'connection-help-text', { id: 'connectionHelpText' }),
    );
    const acoes = criar('div', undefined, 'connection-help-actions');
    const tentar = criar('button', 'Tentar agora', '', { type: 'button', id: 'connectionRetry' });
    tentar.onclick = () => {
      if (typeof retryTimer !== 'undefined' && retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
      if (typeof connectGuest === 'function') connectGuest();
    };
    const copiar = criar('button', 'Copiar diagnóstico', '', { type: 'button', id: 'connectionCopy' });
    copiar.onclick = async () => {
      try { await navigator.clipboard.writeText(diagnostico()); copiar.textContent = 'Copiado'; } catch { copiar.textContent = 'Não foi possível copiar'; }
      setTimeout(() => { copiar.textContent = 'Copiar diagnóstico'; }, 2500);
    };
    const fechar = criar('button', 'Dispensar', '', { type: 'button', id: 'connectionDismiss' });
    fechar.onclick = () => { f.hidden = true; };
    acoes.append(tentar, copiar, fechar);
    f.append(acoes);
    const jogo = el('game');
    const cabecalho = jogo && jogo.querySelector('header');
    if (cabecalho) cabecalho.after(f); else document.body.prepend(f);
    return f;
  }

  function mostrar(codigo) {
    const f = faixa();
    el('connectionHelpText').textContent = MENSAGENS[codigo] || MENSAGENS.webrtc;
    estado.ultimaMensagem = codigo;
    f.hidden = false;
  }

  const api = {
    /** Chamada quando o PeerJS devolve um erro (e.type) */
    erro(tipo) {
      estado.erros[tipo] = (estado.erros[tipo] || 0) + 1;
      if (tipo === 'peer-unavailable' || tipo === 'network' || tipo === 'server-error' || tipo === 'socket-error' || tipo === 'socket-closed') mostrar(tipo);
    },
    /** Chamada a cada nova tentativa de reconexão do jogador */
    tentativa(numero) {
      estado.tentativas = numero;
      if (numero >= 3 && !estado.ultimaMensagem) mostrar('direta');
      else if (numero >= 4 && estado.ultimaMensagem === 'webrtc') mostrar('direta');
    },
    /** Chamada quando a mesa sincroniza com sucesso */
    ok() {
      estado.ultimaMensagem = '';
      estado.tentativas = 0;
      const f = el('connectionHelp');
      if (f) f.hidden = true;
    },
    diagnostico,
    mensagens: MENSAGENS,
  };
  window.HLConexao = api;

  // ── Teste de rede (opcional, na tela de entrada) ──
  function testarRede() {
    return new Promise((resolver) => {
      if (typeof RTCPeerConnection === 'undefined') return resolver({ ok: false, motivo: 'Este navegador não oferece WebRTC.' });
      const achados = { host: false, srflx: false };
      let terminou = false;
      const pc = api.criarConexaoRtc({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] });
      const fim = (resultado) => {
        if (terminou) return;
        terminou = true;
        try { pc.close(); } catch { /* já fechada */ }
        resolver(resultado);
      };
      const limite = setTimeout(() => fim(avaliar(achados)), 6000);
      pc.createDataChannel('teste');
      pc.onicecandidate = (e) => {
        if (!e.candidate) { clearTimeout(limite); return fim(avaliar(achados)); }
        const tipo = / typ (\w+)/.exec(e.candidate.candidate);
        if (tipo && tipo[1] in achados) achados[tipo[1]] = true;
      };
      pc.createOffer().then((o) => pc.setLocalDescription(o)).catch(() => fim({ ok: false, motivo: 'O navegador não conseguiu iniciar o teste.' }));
    });
  }
  function avaliar(achados) {
    if (achados.srflx) return { ok: true, motivo: 'Sua rede encontrou um endereço público: conexões diretas devem funcionar.' };
    if (achados.host) return { ok: false, motivo: 'Não conseguimos um endereço público. Pode ser VPN, firewall ou rede corporativa; entrar pode falhar. Tente trocar de rede.' };
    return { ok: false, motivo: 'Não foi possível testar. Verifique a internet e tente de novo.' };
  }
  api.testarRede = testarRede;
  /** Ponto de troca para testes automatizados; o padrão usa o WebRTC do navegador */
  api.criarConexaoRtc = (configuracao) => new RTCPeerConnection(configuracao);

  function montarTeste() {
    const painel = el('entryJoinPanel');
    if (!painel || el('netTest')) return;
    const bloco = criar('div', undefined, 'net-test', { id: 'netTest' });
    const botao = criar('button', 'Testar minha conexão', 'net-test-button', { type: 'button', id: 'netTestButton' });
    const resultado = criar('p', '', 'net-test-result', { id: 'netTestResult', role: 'status' });
    botao.onclick = async () => {
      botao.disabled = true;
      resultado.textContent = 'Testando…';
      resultado.dataset.ok = '';
      const r = await testarRede();
      resultado.textContent = r.motivo;
      resultado.dataset.ok = r.ok ? '1' : '0';
      botao.disabled = false;
    };
    bloco.append(botao, resultado);
    painel.append(bloco);
  }
  addEventListener('DOMContentLoaded', montarTeste);
})();

// O mestre é a mesa: avisa antes de fechar a aba com jogadores conectados.
addEventListener('beforeunload', (e) => {
  if (typeof hostMode !== 'undefined' && hostMode && typeof contacts !== 'undefined' && contacts.size > 0) {
    e.preventDefault();
    e.returnValue = '';
  }
});
