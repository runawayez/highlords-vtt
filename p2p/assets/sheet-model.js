/* Modelo de ficha — lógica pura, sem DOM: validação de valores, fórmulas de rolagem e
 * importação/exportação de fichas. Roda no navegador (global HLSheet) e no Node (testes).
 *
 * Uma ficha tem campos livres (texto, número, notas, recurso, lista, inventário, retrato, rolagem).
 * Nenhum atributo é imposto: modelos de sistemas (D&D, Tormenta20…) são apenas conjuntos
 * prontos de campos, definidos em sheet-templates.js, que o mestre pode editar à vontade.
 *
 * Fórmulas de rolagem referenciam outros campos numéricos pelo nome:
 *   {Força}          valor do campo "Força" (em recurso, o valor atual)
 *   {Força:mod}      modificador estilo d20: ⌊(valor − 10) / 2⌋
 *   {Perícia:meio}   ⌊valor / 2⌋           {Perícia:quinto}  ⌊valor / 5⌋  (Call of Cthulhu)
 *   {Agilidade:pool} N d20 mantendo o maior (ou 2d20 mantendo o menor se N = 0)
 *   {valor} {mod}    atalhos para o próprio campo (campo numérico com rolagem)
 *   [{Força}+{Briga}]d10>=6   colchetes somam antes de rolar (pools de dados)
 */
(function (raiz) {
  'use strict';

  const TIPOS = ['text', 'number', 'notes', 'inventory', 'resource', 'list', 'portrait', 'roll'];
  const EXIBICOES = ['mod', 'cthulhu'];
  const LIMITES = Object.freeze({
    camposPorFicha: 80,
    nomeCampo: 50,
    secao: 40,
    valor: 5000,
    formula: 200,
    nomeFicha: 50,
    itensLista: 60,
  });

  function validSheetValue(type, value, format) {
    if (typeof value !== 'string' || value.length > LIMITES.valor) return false;
    if (type === 'roll') return value.length <= LIMITES.formula;
    if (type === 'portrait') return !value || /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value);
    if (type === 'number') return value === '' || Number.isFinite(Number(value));
    if (type === 'resource') {
      try {
        const a = JSON.parse(value);
        return Array.isArray(a) && a.length === 2 && a.every((v) => Number.isFinite(v) && Math.abs(v) <= 1e9);
      } catch {
        return false;
      }
    }
    if (type === 'inventory' || type === 'list') {
      // Campanhas antigas usavam texto simples; continua legível até a conversão explícita.
      if (type === 'inventory' && format !== 'items') return true;
      try {
        const a = JSON.parse(value);
        return (
          Array.isArray(a) &&
          a.length <= LIMITES.itensLista &&
          a.every(
            (r) =>
              r &&
              typeof r === 'object' &&
              !Array.isArray(r) &&
              typeof r.name === 'string' &&
              r.name.length <= 200 &&
              (type === 'list'
                ? typeof r.done === 'boolean'
                : Number.isFinite(r.quantity) && r.quantity >= 0 && r.quantity <= 1e6 && typeof r.notes === 'string' && r.notes.length <= 500),
          )
        );
      } catch {
        return false;
      }
    }
    return true;
  }

  // ───────────────────────────── Fórmulas ─────────────────────────────

  function normalizarNome(nome) {
    return String(nome).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  }

  /** Valor numérico de um campo (número ou recurso atual); null se não for numérico. */
  function numeroDoCampo(campo) {
    if (!campo) return null;
    if (campo.type === 'number') {
      if (campo.value === '' || campo.value === undefined) return 0;
      const n = Number(campo.value);
      return Number.isFinite(n) ? n : null;
    }
    if (campo.type === 'resource') {
      try {
        const par = JSON.parse(campo.value);
        return Array.isArray(par) && Number.isFinite(par[0]) ? par[0] : null;
      } catch {
        return null;
      }
    }
    return null;
  }

  const MODIFICADORES = {
    mod: (v) => Math.floor((v - 10) / 2),
    meio: (v) => Math.floor(v / 2),
    quinto: (v) => Math.floor(v / 5),
  };

  /** Modificador estilo d20 para exibir ao lado do atributo. */
  function modificadorD20(valor) {
    return MODIFICADORES.mod(Number(valor) || 0);
  }
  function textoComSinal(n) {
    return (n >= 0 ? '+' : '−') + Math.abs(n);
  }

  function dados() {
    return raiz.HLDice || (typeof require === 'function' ? require('./dice.js') : null);
  }

  /**
   * Transforma a fórmula de um campo em uma expressão de dados concreta.
   * @param {string} formula
   * @param {{fields?:Array}} personagem
   * @param {object} [proprio] campo dono da fórmula (habilita {valor} e {mod})
   * @returns {{ok:true, expressao:string}|{ok:false, erro:string}}
   */
  function resolverFormula(formula, personagem, proprio) {
    const texto = String(formula || '').trim();
    if (!texto) return { ok: false, erro: 'Este campo não tem fórmula de rolagem.' };
    const campos = (personagem && personagem.fields) || [];
    let erro = null;
    const falhar = (m) => {
      if (!erro) erro = m;
      return '0';
    };
    let resolvida = texto.replace(/\{([^{}:]{1,60})(?::([a-z0-9]{1,8}))?\}/gi, (_, nomeBruto, modo) => {
      const nome = normalizarNome(nomeBruto);
      let valor;
      let atalho = modo ? modo.toLowerCase() : null;
      if (nome === 'valor' || nome === 'mod') {
        if (!proprio) return falhar('Use {valor} e {mod} só em campos numéricos.');
        valor = numeroDoCampo(proprio);
        if (valor === null) return falhar('O campo "' + proprio.name + '" não é numérico.');
        if (nome === 'mod') atalho = 'mod';
      } else {
        const alvo = campos.find((c) => normalizarNome(c.name) === nome);
        if (!alvo) return falhar('Campo "' + nomeBruto.trim() + '" não encontrado nesta ficha.');
        valor = numeroDoCampo(alvo);
        if (valor === null) return falhar('O campo "' + alvo.name + '" não é numérico.');
      }
      if (!atalho) return String(valor);
      if (atalho === 'pool') return valor >= 1 ? Math.floor(valor) + 'd20kh1' : '2d20kl1';
      if (!MODIFICADORES[atalho]) return falhar('Modo desconhecido: ' + modo + '.');
      return String(MODIFICADORES[atalho](valor));
    });
    if (erro) return { ok: false, erro };
    const motor = dados();
    resolvida = resolvida.replace(/\[([^\[\]]*)\]/g, (_, interior) => {
      if (!/^[0-9+\-*/() ]+$/.test(interior)) return falhar('Os colchetes aceitam apenas contas com números.');
      const conta = motor.rolar(interior);
      if (!conta.ok) return falhar(conta.erro);
      if (conta.total < 1) return falhar('A reserva de dados ficou vazia (' + conta.total + ').');
      return String(conta.total);
    });
    if (erro) return { ok: false, erro };
    return { ok: true, expressao: resolvida };
  }

  /** Fórmula efetiva de um campo: o valor em campos "roll", a propriedade `roll` em campos numéricos. */
  function formulaDoCampo(campo) {
    if (!campo) return '';
    if (campo.type === 'roll') return campo.value || '';
    if (campo.type === 'number' && typeof campo.roll === 'string') return campo.roll;
    return '';
  }

  // ───────────────────────────── Importar / exportar ─────────────────────────────

  const FORMATO = 'highlords-sheet';

  /** Ficha → objeto portátil (sem IDs, dono ou versões). */
  function exportarFicha(personagem) {
    return {
      format: FORMATO,
      version: 1,
      name: personagem.name,
      text: personagem.text || '',
      system: personagem.system || undefined,
      fields: (personagem.fields || []).map((f) => {
        const saida = { name: f.name, type: f.type, value: f.value, section: f.section || '', visibility: f.visibility || 'owner', editableByOwner: f.editableByOwner !== false };
        if (f.format) saida.format = f.format;
        if (f.display) saida.display = f.display;
        if (typeof f.roll === 'string' && f.roll) saida.roll = f.roll;
        return saida;
      }),
    };
  }

  /** Valida e normaliza um campo vindo de fora (arquivo, modelo). Devolve o campo limpo ou null. */
  function limparCampo(bruto) {
    if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return null;
    const nome = typeof bruto.name === 'string' ? bruto.name.trim() : '';
    if (!nome || nome.length > LIMITES.nomeCampo || !TIPOS.includes(bruto.type)) return null;
    const secao = bruto.section === undefined ? '' : bruto.section;
    if (typeof secao !== 'string' || secao.length > LIMITES.secao) return null;
    const visibilidade = bruto.visibility === undefined ? 'owner' : bruto.visibility;
    if (!['owner', 'master'].includes(visibilidade)) return null;
    const editavel = bruto.editableByOwner === undefined ? true : bruto.editableByOwner;
    if (typeof editavel !== 'boolean') return null;
    const formato = ['inventory', 'list'].includes(bruto.type) ? 'items' : bruto.format;
    if (bruto.format !== undefined && bruto.format !== 'items') return null;
    let valor = bruto.value;
    if (valor === undefined) valor = bruto.type === 'resource' ? '[0,0]' : ['inventory', 'list'].includes(bruto.type) ? '[]' : '';
    if (!validSheetValue(bruto.type, valor, formato)) return null;
    if (bruto.display !== undefined && (bruto.type !== 'number' || !EXIBICOES.includes(bruto.display))) return null;
    if (bruto.roll !== undefined && (bruto.type !== 'number' || typeof bruto.roll !== 'string' || bruto.roll.length > LIMITES.formula)) return null;
    const campo = { name: nome, type: bruto.type, value: valor, section: secao, visibility: visibilidade, editableByOwner: editavel };
    if (formato === 'items' && ['inventory', 'list'].includes(bruto.type)) campo.format = 'items';
    if (bruto.display) campo.display = bruto.display;
    if (bruto.roll) campo.roll = bruto.roll;
    return campo;
  }

  /** Valida um arquivo de ficha inteiro. Devolve a ficha limpa ou { erro }. */
  function importarFicha(bruto) {
    if (!bruto || typeof bruto !== 'object' || bruto.format !== FORMATO || bruto.version !== 1) return { erro: 'Não é um arquivo de ficha do Highlords.' };
    const nome = typeof bruto.name === 'string' ? bruto.name.trim().slice(0, LIMITES.nomeFicha) : '';
    if (!nome) return { erro: 'A ficha não tem nome.' };
    if (!Array.isArray(bruto.fields) || bruto.fields.length > LIMITES.camposPorFicha) return { erro: 'A ficha tem campos demais (máximo ' + LIMITES.camposPorFicha + ').' };
    const campos = [];
    const nomes = new Set();
    for (const [i, c] of bruto.fields.entries()) {
      const limpo = limparCampo(c);
      if (!limpo) return { erro: 'O campo ' + (i + 1) + ' da ficha é inválido.' };
      campos.push(limpo);
      nomes.add(normalizarNome(limpo.name));
    }
    const texto = typeof bruto.text === 'string' ? bruto.text.slice(0, LIMITES.valor) : '';
    const sistema = typeof bruto.system === 'string' && bruto.system.length <= 60 ? bruto.system : '';
    return { ficha: { name: nome, text: texto, system: sistema, fields: campos } };
  }

  const api = {
    TIPOS, EXIBICOES, LIMITES, FORMATO, MODELOS: [],
    validSheetValue, normalizarNome, numeroDoCampo, modificadorD20, textoComSinal,
    resolverFormula, formulaDoCampo, exportarFicha, importarFicha, limparCampo,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  raiz.HLSheet = api;
  raiz.validSheetValue = validSheetValue;
})(typeof globalThis !== 'undefined' ? globalThis : this);
