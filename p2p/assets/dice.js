/* Motor de dados do Highlords VTT — independente de sistema.
 *
 * Módulo puro (sem DOM, sem rede): roda no navegador (global HLDice) e no Node (testes).
 * O mestre é a autoridade: é ele quem sorteia, com RNG criptográfico, e publica o resultado.
 *
 * Notação (letras maiúsculas ou minúsculas, espaços entre termos são ignorados):
 *
 *   XdY            X dados de Y faces                    3d6
 *   dY             um dado                               d20
 *   d%             percentil (1–100)                     d%
 *   XdF            dados Fate/Fudge (−1, 0, +1)          4dF
 *   + − * /        soma, subtração, produto, divisão (arredonda p/ baixo); ( ) agrupam
 *   khN / kN       mantém os N maiores                   2d20kh1  (vantagem)
 *   klN            mantém os N menores                   2d20kl1  (desvantagem)
 *   dhN / dlN      descarta os N maiores / menores       4d6dl1
 *   !              explode no valor máximo               3d6!
 *   !>=N           explode a partir de N                 5d10!>=9
 *   rN             refaz uma vez dados com valor ≤ N     4d6r1
 *   >=N <=N >N <N =N   conta sucessos                    6d10>=8   (pool de dados)
 *   fN             com sucessos: cada dado ≤ N subtrai 1 8d10>=6f1
 *
 * Depois da expressão, o texto restante vira o rótulo:  "1d20+5 ataque com a espada".
 */
(function (raiz) {
  'use strict';

  const LIMITES = Object.freeze({
    dadosPorTermo: 100,
    dadosNoTotal: 300,
    faces: 1000,
    constante: 1000000,
    profundidade: 8,
    tamanhoExpressao: 120,
    textoChat: 700,
  });

  class ErroDados extends Error {
    constructor(mensagem) {
      super(mensagem);
      this.name = 'ErroDados';
    }
  }

  /** Sorteia um inteiro de 1 a `max` sem viés de módulo. */
  function sortear(max) {
    const c = raiz.crypto || (typeof require === 'function' ? require('node:crypto').webcrypto : null);
    if (!c) throw new ErroDados('Gerador de números aleatórios indisponível.');
    const limite = Math.floor(0x100000000 / max) * max;
    const buffer = new Uint32Array(1);
    do c.getRandomValues(buffer);
    while (buffer[0] >= limite);
    return (buffer[0] % max) + 1;
  }

  // ───────────────────────────── Análise ─────────────────────────────

  function analisar(entrada) {
    if (typeof entrada !== 'string') throw new ErroDados('Informe uma expressão de dados.');
    const texto = entrada.normalize('NFC');
    let i = 0;
    let dadosDeclarados = 0;

    const espacos = () => {
      while (i < texto.length && /\s/.test(texto[i])) i++;
    };
    const proximo = () => texto[i];
    const numero = () => {
      const inicio = i;
      while (i < texto.length && texto[i] >= '0' && texto[i] <= '9') i++;
      if (i === inicio) return null;
      const valor = Number(texto.slice(inicio, i));
      if (!Number.isSafeInteger(valor) || valor > LIMITES.constante) {
        throw new ErroDados('Número grande demais (máximo ' + LIMITES.constante + ').');
      }
      return valor;
    };

    function comparador() {
      const dois = texto.slice(i, i + 2);
      if (dois === '>=' || dois === '<=') {
        i += 2;
        return dois;
      }
      const um = texto[i];
      if (um === '>' || um === '<' || um === '=') {
        i += 1;
        return um;
      }
      return null;
    }

    function dados(quantidade) {
      // posição logo após o 'd'
      let faces;
      if (proximo() === '%') {
        i++;
        faces = 100;
      } else if (proximo() === 'F' || proximo() === 'f') {
        i++;
        faces = 'F';
      } else {
        faces = numero();
        if (faces === null) throw new ErroDados('Faltou o número de faces depois do "d".');
      }
      if (quantidade === null) quantidade = 1;
      if (quantidade < 1) throw new ErroDados('Use pelo menos 1 dado.');
      if (quantidade > LIMITES.dadosPorTermo) {
        throw new ErroDados('No máximo ' + LIMITES.dadosPorTermo + ' dados por termo.');
      }
      if (faces !== 'F' && (faces < 2 || faces > LIMITES.faces)) {
        throw new ErroDados('Os dados vão de 2 a ' + LIMITES.faces + ' faces.');
      }
      dadosDeclarados += quantidade;
      if (dadosDeclarados > LIMITES.dadosNoTotal) {
        throw new ErroDados('Dados demais na mesma rolagem (máximo ' + LIMITES.dadosNoTotal + ').');
      }
      const termo = { tipo: 'dados', quantidade, faces, manter: null, refazer: null, explodir: null, sucesso: null, falha: null };
      // Modificadores precisam estar colados no dado: "1d20 dano" não é "1d20 d…".
      for (;;) {
        const resto = texto.slice(i).toLowerCase();
        let m;
        if ((m = /^(kh|kl|dh|dl|k)(\d*)/.exec(resto))) {
          if (termo.manter) throw new ErroDados('Use apenas um modificador de manter/descartar por termo.');
          const n = m[2] === '' ? 1 : Number(m[2]);
          if (n < 0 || n > quantidade) throw new ErroDados('Não dá para manter/descartar ' + n + ' de ' + quantidade + ' dados.');
          const modo = m[1] === 'k' ? 'kh' : m[1];
          termo.manter = { modo, n };
          i += m[0].length;
        } else if ((m = /^!/.exec(resto))) {
          i += 1;
          let limite = null;
          const antes = i;
          const cmp = comparador();
          if (cmp) {
            const n = numero();
            if (n === null) throw new ErroDados('Faltou o número depois de "!' + cmp + '".');
            limite = { cmp, n };
          } else i = antes;
          termo.explodir = limite || { cmp: '>=', n: faces === 'F' ? 1 : faces };
        } else if ((m = /^r(\d+)/.exec(resto))) {
          termo.refazer = Number(m[1]);
          i += m[0].length;
        } else if (/^(>=|<=|>|<|=)\d/.test(resto)) {
          if (termo.sucesso) throw new ErroDados('Use apenas uma condição de sucesso por termo.');
          const cmp = comparador();
          const n = numero();
          termo.sucesso = { cmp, n };
        } else if ((m = /^f(\d+)/.exec(resto)) && termo.sucesso) {
          termo.falha = Number(m[1]);
          i += m[0].length;
        } else break;
      }
      if (termo.explodir) {
        const { cmp, n } = termo.explodir;
        const maxFace = faces === 'F' ? 1 : faces;
        const minFace = faces === 'F' ? -1 : 1;
        const todas = [];
        for (let v = minFace; v <= maxFace; v++) todas.push(compara(v, cmp, n));
        if (todas.every(Boolean)) throw new ErroDados('Essa explosão nunca para: ela vale para todas as faces.');
      }
      return termo;
    }

    function fator(profundidade) {
      espacos();
      if (profundidade > LIMITES.profundidade) throw new ErroDados('Parênteses aninhados demais.');
      if (proximo() === '(') {
        i++;
        const dentro = soma(profundidade + 1);
        espacos();
        if (proximo() !== ')') throw new ErroDados('Faltou fechar o parêntese.');
        i++;
        return { tipo: 'grupo', dentro };
      }
      if (proximo() === '-') {
        i++;
        return { tipo: 'negativo', dentro: fator(profundidade + 1) };
      }
      const valor = numero();
      if (valor !== null) {
        if (proximo() === 'd' || proximo() === 'D') {
          const seguinte = texto[i + 1];
          if (seguinte !== undefined && /[0-9%fF]/.test(seguinte)) {
            i++;
            return dados(valor);
          }
        }
        if ((proximo() === 'd' || proximo() === 'D') && !/[a-zA-ZÀ-ÿ]/.test(texto[i + 1] || ' ')) {
          throw new ErroDados('Faltou o número de faces depois do "d".');
        }
        return { tipo: 'numero', valor };
      }
      if ((proximo() === 'd' || proximo() === 'D') && /[0-9%fF]/.test(texto[i + 1] || '')) {
        i++;
        return dados(null);
      }
      throw new ErroDados('Não entendi a expressão. Exemplos: 1d20+5, 2d20kh1, 4d6dl1, 6d10>=8.');
    }

    function produto(profundidade) {
      let esquerda = fator(profundidade);
      for (;;) {
        espacos();
        const op = proximo();
        if (op !== '*' && op !== '/') return esquerda;
        i++;
        esquerda = { tipo: 'binario', op, esquerda, direita: fator(profundidade) };
      }
    }

    function soma(profundidade) {
      let esquerda = produto(profundidade);
      for (;;) {
        espacos();
        const op = proximo();
        if (op !== '+' && op !== '-') return esquerda;
        const antes = i;
        i++;
        espacos();
        // "1d20 - " sem termo seguinte: devolve o "-" ao rótulo em vez de falhar.
        if (i >= texto.length) {
          i = antes;
          return esquerda;
        }
        esquerda = { tipo: 'binario', op, esquerda, direita: produto(profundidade) };
      }
    }

    espacos();
    const inicio = i;
    const ast = soma(0);
    const fim = i;
    // "1d20+-1" (modificador negativo vindo de uma fórmula) é exibido como "1d20-1".
    const expressao = texto.slice(inicio, fim).replace(/\s+/g, '').replace(/\+-/g, '-').replace(/--/g, '+');
    if (expressao.length > LIMITES.tamanhoExpressao) throw new ErroDados('Expressão longa demais.');
    espacos();
    const rotulo = texto.slice(i).trim().slice(0, 80);
    return { ast, expressao, rotulo };
  }

  function compara(valor, cmp, n) {
    switch (cmp) {
      case '>=': return valor >= n;
      case '<=': return valor <= n;
      case '>': return valor > n;
      case '<': return valor < n;
      default: return valor === n;
    }
  }

  // ───────────────────────────── Avaliação ─────────────────────────────

  function avaliar(ast, rng) {
    const estado = { dados: 0, naturais: [] };

    function jogarDado(faces) {
      if (++estado.dados > LIMITES.dadosNoTotal + 200) throw new ErroDados('Dados demais na mesma rolagem.');
      return faces === 'F' ? rng(3) - 2 : rng(faces);
    }

    function termoDados(t) {
      const maxFace = t.faces === 'F' ? 1 : t.faces;
      const dados = [];
      for (let k = 0; k < t.quantidade; k++) dados.push({ valor: jogarDado(t.faces), descartado: false, explodiu: false, refeito: false });
      if (t.refazer !== null) {
        for (const d of dados) {
          if (d.valor <= t.refazer) {
            d.valor = jogarDado(t.faces);
            d.refeito = true;
          }
        }
      }
      if (t.explodir) {
        const extras = [];
        for (const d of [...dados]) {
          let atual = d;
          let rodadas = 0;
          while (compara(atual.valor, t.explodir.cmp, t.explodir.n) && rodadas < 20) {
            rodadas++;
            atual = { valor: jogarDado(t.faces), descartado: false, explodiu: true, refeito: false };
            extras.push(atual);
          }
        }
        dados.push(...extras);
      }
      if (t.manter) {
        const ordem = dados.map((d, idx) => idx).sort((a, b) => dados[a].valor - dados[b].valor || a - b);
        const { modo, n } = t.manter;
        let descartar;
        if (modo === 'kh') descartar = ordem.slice(0, Math.max(0, dados.length - n));
        else if (modo === 'kl') descartar = ordem.slice(n);
        else if (modo === 'dh') descartar = ordem.slice(Math.max(0, ordem.length - n));
        else descartar = ordem.slice(0, n);
        for (const idx of descartar) dados[idx].descartado = true;
      }
      const mantidos = dados.filter((d) => !d.descartado);
      let valor;
      let sucessos = null;
      if (t.sucesso) {
        const acertos = mantidos.filter((d) => compara(d.valor, t.sucesso.cmp, t.sucesso.n)).length;
        const falhas = t.falha === null ? 0 : mantidos.filter((d) => d.valor <= t.falha).length;
        valor = acertos - falhas;
        sucessos = { acertos, falhas };
      } else valor = mantidos.reduce((s, d) => s + d.valor, 0);
      if (t.faces === 20 && mantidos.length === 1 && !t.sucesso) {
        if (mantidos[0].valor === 20) estado.naturais.push('max');
        else if (mantidos[0].valor === 1) estado.naturais.push('min');
      }
      const mostra = dados
        .map((d) => {
          const rotulo = t.faces === 'F' ? (d.valor > 0 ? '+' : d.valor < 0 ? '−' : '0') : String(d.valor);
          const marcado = d.explodiu ? rotulo + '!' : rotulo;
          return d.descartado ? '(' + marcado + ')' : marcado;
        })
        .join(', ');
      return { valor, texto: '[' + mostra + ']', sucessos };
    }

    function visitar(no) {
      if (no.tipo === 'numero') return { valor: no.valor, texto: String(no.valor), sucessos: false };
      if (no.tipo === 'dados') {
        const r = termoDados(no);
        return { valor: r.valor, texto: r.texto, sucessos: !!r.sucessos, detalheSucessos: r.sucessos };
      }
      if (no.tipo === 'negativo') {
        const r = visitar(no.dentro);
        return { ...r, valor: -r.valor, texto: '−' + r.texto };
      }
      if (no.tipo === 'grupo') {
        const r = visitar(no.dentro);
        return { ...r, texto: '(' + r.texto + ')' };
      }
      const e = visitar(no.esquerda);
      const d = visitar(no.direita);
      let valor;
      if (no.op === '+') valor = e.valor + d.valor;
      else if (no.op === '-') valor = e.valor - d.valor;
      else if (no.op === '*') valor = e.valor * d.valor;
      else {
        if (d.valor === 0) throw new ErroDados('Divisão por zero.');
        valor = Math.floor(e.valor / d.valor);
      }
      const op = no.op === '-' ? '−' : no.op === '*' ? '×' : no.op === '/' ? '÷' : '+';
      return {
        valor,
        texto: e.texto + ' ' + op + ' ' + d.texto,
        sucessos: e.sucessos || d.sucessos,
        detalheSucessos: d.detalheSucessos || e.detalheSucessos,
      };
    }

    const resultado = visitar(ast);
    if (!Number.isSafeInteger(resultado.valor)) throw new ErroDados('O resultado é grande demais.');
    return { ...resultado, naturais: estado.naturais };
  }

  /**
   * Rola uma expressão. Nunca lança: devolve { ok:false, erro } para entradas inválidas.
   * @param {string} entrada  expressão, opcionalmente seguida de rótulo
   * @param {(max:number)=>number} [rng] sorteador de 1..max (injetável para testes)
   */
  function rolar(entrada, rng) {
    try {
      const { ast, expressao, rotulo } = analisar(entrada);
      const r = avaliar(ast, rng || sortear);
      const modoSucessos = r.sucessos;
      let natural = null;
      if (!modoSucessos && r.naturais.length === 1) natural = r.naturais[0];
      return {
        ok: true,
        expressao,
        rotulo,
        total: r.valor,
        detalhe: r.texto,
        sucessos: modoSucessos,
        falhaCritica: !!(modoSucessos && r.detalheSucessos && r.detalheSucessos.falhas > 0 && r.detalheSucessos.acertos === 0),
        natural,
      };
    } catch (erro) {
      if (erro instanceof ErroDados) return { ok: false, erro: erro.message };
      throw erro;
    }
  }

  /** Texto de uma rolagem pronto para o chat (≤ LIMITES.textoChat caracteres). */
  function formatar(resultado, opcoes) {
    const o = opcoes || {};
    const rotulo = o.rotulo !== undefined ? o.rotulo : resultado.rotulo;
    let final;
    if (resultado.sucessos) {
      const n = Math.abs(resultado.total);
      final = resultado.total + ' ' + (n === 1 ? 'sucesso' : 'sucessos');
      if (resultado.falhaCritica) final += ' · falha crítica';
    } else final = String(resultado.total);
    const sufixo = resultado.natural === 'max' ? ' · 20 natural!' : resultado.natural === 'min' ? ' · 1 natural' : '';
    const cabeca = '🎲 ' + (rotulo ? rotulo + ' · ' : '') + resultado.expressao;
    const simples = resultado.detalhe === String(resultado.total);
    let detalhe = simples ? '' : ' → ' + resultado.detalhe;
    let texto = cabeca + detalhe + ' = ' + final + sufixo;
    if (texto.length > LIMITES.textoChat) {
      detalhe = ' → (' + (resultado.detalhe.match(/,/g) || []).length + '+ dados)';
      texto = (cabeca + detalhe + ' = ' + final + sufixo).slice(0, LIMITES.textoChat);
    }
    return texto;
  }

  /**
   * Interpreta uma linha digitada no chat.
   *   /r 1d20+5 ataque     → { tipo:'rolagem', expressao:'1d20+5 ataque', secreta:false }
   *   /gr 1d20             → { tipo:'rolagem', ..., secreta:true }   (só mestre e autor veem)
   *   /ajuda               → { tipo:'ajuda' }
   *   qualquer outra coisa → { tipo:'mensagem', texto }
   */
  function interpretarComando(linha) {
    const texto = String(linha || '').trim();
    if (!texto.startsWith('/')) return { tipo: 'mensagem', texto };
    const m = /^\/(\S+)\s*(.*)$/s.exec(texto);
    const comando = m[1].toLowerCase();
    const resto = m[2].trim();
    if (['r', 'roll', 'rolar'].includes(comando)) return resto ? { tipo: 'rolagem', expressao: resto, secreta: false } : { tipo: 'ajuda' };
    if (['gr', 'gmroll', 'secreta', 'rs'].includes(comando)) return resto ? { tipo: 'rolagem', expressao: resto, secreta: true } : { tipo: 'ajuda' };
    if (['ajuda', 'help', '?', 'dados'].includes(comando)) return { tipo: 'ajuda' };
    return { tipo: 'desconhecido', comando };
  }

  const AJUDA = [
    'Dados: /r 1d20+5 ataque · /gr 1d20 (secreta: só você e o mestre veem)',
    'Vantagem 2d20kh1 · Desvantagem 2d20kl1 · 4d6dl1 (descarta o menor) · 4dF (Fate) · d% (percentil)',
    'Sucessos: 6d10>=8 · Explosão: 3d6! · Refazer: 4d6r1 · Operações: + − * / ( )',
  ];

  const api = { LIMITES, ErroDados, analisar, rolar, formatar, interpretarComando, sortear, AJUDA };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  raiz.HLDice = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
