/* Visão ampla da ficha, impressão, importação/exportação e seletor de modelos de sistema.
 * Só apresentação: permissões, versões e rascunhos continuam em sheets.js e no mestre. */
(function () {
  const el = (id) => document.getElementById(id);
  let focoId = '';
  let ampla = false;
  let barra = null;

  function criar(tag, texto, classe, atributos) {
    const n = document.createElement(tag);
    if (texto !== undefined) n.textContent = texto;
    if (classe) n.className = classe;
    for (const [k, v] of Object.entries(atributos || {})) n.setAttribute(k, v);
    return n;
  }
  function botao(texto, aoClicar, atributos) {
    const b = criar('button', texto, '', { type: 'button', ...(atributos || {}) });
    b.onclick = aoClicar;
    return b;
  }

  // ── Seletor de modelos na criação de ficha ──
  function preencherModelos() {
    const select = el('charTemplate');
    if (!select || select.dataset.pronto) return;
    select.dataset.pronto = '1';
    for (const m of HLSheet.MODELOS) {
      const o = document.createElement('option');
      o.value = m.id;
      o.textContent = m.nome;
      select.append(o);
    }
    const dica = criar('p', '', 'template-hint muted');
    select.parentElement.append(dica);
    const atualizar = () => {
      const m = HLSheet.modelo(select.value);
      dica.textContent = m ? m.sistema + ' — ' + m.descricao : 'Uma ficha vazia: adicione os campos que a sua mesa usa.';
    };
    select.addEventListener('change', atualizar);
    atualizar();
  }

  // ── Barra de ferramentas da ficha ──
  function grupo(titulo, ...filhos) {
    const g = criar('div', undefined, 'sheet-group-tools', { role: 'group', 'aria-label': titulo });
    g.append(criar('span', titulo, 'sheet-tools-title'), ...filhos);
    return g;
  }
  function montarBarra() {
    if (barra) return barra;
    const painel = el('sheetsPanel');
    // criação e importação ficam recolhidas: o que importa na tela é a ficha escolhida
    const criacao = el('charName').parentElement;
    const novaFicha = criar('details', undefined, 'sheet-new', { id: 'sheetNew' });
    novaFicha.append(criar('summary', '＋ Nova ficha ou importar'), criacao);
    const importar = criar('label', '↥ Importar ficha de arquivo', 'sheet-import', { id: 'sheetImportLabel' });
    const arquivo = criar('input', undefined, 'sr-only', { type: 'file', accept: '.json,application/json', id: 'sheetImport', 'aria-label': 'Importar ficha de um arquivo' });
    arquivo.onchange = () => importarFicha(arquivo);
    importar.append(arquivo);
    novaFicha.append(importar);
    painel.insertBefore(novaFicha, el('characters'));

    const lista = criar('div', undefined, 'sheet-list', { id: 'sheetList', role: 'group', 'aria-label': 'Fichas da mesa. Escolha uma para ver' });
    const vazio = criar('p', 'Nenhuma ficha ainda. Abra "Nova ficha" para criar a primeira.', 'empty-state', { id: 'sheetEmpty' });
    painel.insertBefore(lista, el('characters'));
    painel.insertBefore(vazio, el('characters'));

    barra = criar('div', undefined, 'sheet-toolbar', { id: 'sheetToolbar', role: 'toolbar', 'aria-label': 'Ferramentas da ficha' });
    const ampliar = botao('⤢ Ampliar', () => alternarAmpla(), { id: 'sheetWide', 'aria-pressed': 'false', title: 'Abrir a ficha em tela ampla (Esc fecha)' });
    const editar = botao('✎ Editar estrutura', () => {
      const ligado = !painel.classList.contains('sheet-editing');
      painel.classList.toggle('sheet-editing', ligado);
      editar.setAttribute('aria-pressed', String(ligado));
    }, { id: 'sheetEdit', 'aria-pressed': 'false', title: 'Mostrar as configurações de cada campo (renomear, mover, excluir, fórmulas)' });
    const imprimir = botao('🖨 Imprimir', imprimirFicha, { id: 'sheetPrint', title: 'Imprimir ou salvar em PDF a ficha que está na tela' });
    const exportar = botao('Exportar', () => { const c = state.characters.find((x) => x.id === focoId); if (c) window.exportSheetFile(c.id); }, { id: 'sheetExport', title: 'Baixar a ficha em foco como arquivo' });
    const fechar = botao('Fechar', () => alternarAmpla(false), { id: 'sheetClose', title: 'Voltar ao mapa' });
    const vantagem = botao('Vantagem', () => HLDiceUI.alternarVantagem('kh'), { id: 'sheetAdv', 'aria-pressed': 'false', title: 'Rolar 2d20 e manter o maior' });
    const desvantagem = botao('Desvantagem', () => HLDiceUI.alternarVantagem('kl'), { id: 'sheetDis', 'aria-pressed': 'false', title: 'Rolar 2d20 e manter o menor' });
    const secreta = criar('label', undefined, 'dice-secret');
    const caixa = criar('input', undefined, '', { type: 'checkbox', id: 'sheetSecret' });
    caixa.onchange = () => { HLDiceUI.definirSecreta(caixa.checked); el('diceSecret').dispatchEvent(new Event('change')); };
    secreta.append(caixa, document.createTextNode(' Secreta'));
    const acoes = criar('span', undefined, 'sheet-actions', { id: 'sheetActions', role: 'group', 'aria-label': 'Ações do mestre sobre a ficha' });
    acoes.append(
      botao('Renomear', () => { const c = fichaEmFoco(); const nome = c && prompt('Nome do personagem', c.name); if (nome) dispatch('character:rename', { id: c.id, name: nome }); }, { id: 'sheetRename', title: 'Renomear a ficha em foco' }),
      botao('Duplicar', () => { const c = fichaEmFoco(); if (c) dispatch('character:duplicate', { id: c.id }); }, { id: 'sheetDuplicate', title: 'Criar uma cópia sem dono, útil como modelo' }),
      botao('Zerar valores', () => { const c = fichaEmFoco(); if (c && confirm('Zerar os valores de ' + c.name + '? A estrutura e a descrição ficam; recursos voltam ao máximo.')) dispatch('character:reset', { id: c.id }); }, { id: 'sheetReset', title: 'Limpa os valores dos campos e mantém a estrutura' }),
      botao('Excluir', () => excluirFicha(), { id: 'sheetDelete', class: 'danger', title: 'Excluir a ficha em foco (dá para desfazer por alguns segundos)' }),
    );
    const desfazer = criar('p', '', 'sheet-undo', { id: 'sheetUndo', role: 'status', hidden: '' });
    const ultima = criar('p', '', 'sheet-last-roll', { id: 'sheetLastRoll', 'aria-live': 'polite' });
    barra.append(
      grupo('Ficha', ampliar, imprimir, exportar, editar, acoes, fechar),
      grupo('Rolagens', vantagem, desvantagem, secreta),
      ultima,
    );
    painel.insertBefore(desfazer, el('characters'));
    painel.insertBefore(barra, el('characters'));
    document.addEventListener('hl-dice-mode', sincronizarDados);
    el('diceSecret').addEventListener('change', sincronizarDados);
    new MutationObserver(atualizarUltimaRolagem).observe(el('history'), { childList: true });
    sincronizarDados();
    atualizarUltimaRolagem();
    return barra;
  }
  function sincronizarDados() {
    if (!barra) return;
    const modo = HLDiceUI.modoVantagem();
    el('sheetAdv').setAttribute('aria-pressed', String(modo === 'kh'));
    el('sheetDis').setAttribute('aria-pressed', String(modo === 'kl'));
    el('sheetSecret').checked = HLDiceUI.secreta();
  }
  function atualizarUltimaRolagem() {
    if (!barra) return;
    const rolagens = (state.chat || []).filter((m) => m.kind === 'roll');
    const ultima = rolagens[rolagens.length - 1];
    el('sheetLastRoll').textContent = ultima ? ultima.name + ': ' + ultima.text : 'As rolagens da ficha aparecem aqui e no chat.';
  }

  // ── Ações sobre a ficha em foco (só o mestre) ──
  let temporizadorDesfazer = 0;
  function fichaEmFoco() {
    return hostMode ? state.characters.find((c) => c.id === focoId) || null : null;
  }
  function excluirFicha() {
    const c = fichaEmFoco();
    if (!c || !confirm('Excluir a ficha ' + c.name + '? Tokens ligados a ela perdem o vínculo.')) return;
    const copia = HLSheet.exportarFicha(c);
    dispatch('character:remove', { id: c.id });
    const aviso = el('sheetUndo');
    clearTimeout(temporizadorDesfazer);
    aviso.replaceChildren(document.createTextNode('Ficha "' + c.name + '" excluída. '));
    aviso.append(botao('Desfazer', () => {
      clearTimeout(temporizadorDesfazer);
      aviso.hidden = true;
      dispatch('character:import', { sheet: copia });
      announce('Ficha "' + c.name + '" restaurada (sem dono e sem vínculo com tokens).');
    }, { id: 'sheetUndoButton' }));
    aviso.hidden = false;
    temporizadorDesfazer = setTimeout(() => { aviso.hidden = true; }, 15000);
  }

  // ── Foco e visão ampla ──
  let totalAnterior = null;
  function aplicarFoco() {
    const cartoes = [...document.querySelectorAll('#characters .char')];
    montarBarra();
    // ficha recém-criada (ou restaurada) vira a ficha em foco e a área de criação recolhe
    if (hostMode && totalAnterior !== null && cartoes.length > totalAnterior) {
      focoId = cartoes[cartoes.length - 1].dataset.character;
      el('sheetNew').open = false;
    }
    totalAnterior = cartoes.length;
    el('sheetsPanel').classList.toggle('sheet-has-characters', cartoes.length > 0);
    if (cartoes.length && !cartoes.some((c) => c.dataset.character === focoId)) focoId = cartoes[0].dataset.character;
    for (const c of cartoes) c.classList.toggle('focused', c.dataset.character === focoId);
    const lista = el('sheetList');
    lista.replaceChildren();
    for (const c of state.characters) {
      if (!cartoes.some((x) => x.dataset.character === c.id)) continue;
      const chip = botao(c.name, () => { focoId = c.id; aplicarFoco(); }, { 'aria-pressed': String(c.id === focoId), 'data-sheet': c.id, title: c.system || 'Ficha livre' });
      if (c.system) chip.append(criar('small', c.system));
      lista.append(chip);
    }
    lista.hidden = !cartoes.length;
    el('sheetEmpty').hidden = cartoes.length > 0;
    if (!cartoes.length) el('sheetNew').open = true;
    el('sheetNew').hidden = !hostMode;
    el('sheetImportLabel').hidden = !hostMode;
    el('sheetActions').hidden = !hostMode || !cartoes.length;
    el('sheetToolbar').hidden = !cartoes.length;
    barra.classList.toggle('is-host', hostMode);
    if (!hostMode) el('sheetsPanel').classList.remove('sheet-editing');
    if (ampla && !cartoes.length) alternarAmpla(false);
  }
  window.applySheetFocus = aplicarFoco;

  function alternarAmpla(abrir) {
    montarBarra();
    ampla = abrir === undefined ? !ampla : abrir;
    el('layout').dataset.sheetWide = ampla ? '1' : '0';
    document.body.classList.toggle('sheet-wide-open', ampla);
    el('sheetWide').setAttribute('aria-pressed', String(ampla));
    el('sheetWide').textContent = ampla ? '⤡ Reduzir' : '⤢ Ampliar';
    if (ampla && typeof activateTablePanel === 'function' && el('sheetsPanel').hidden) activateTablePanel('sheets');
    if (ampla) el('sheetWide').focus({ preventScroll: true });
  }
  window.openSheetWide = function (id) {
    focoId = id;
    aplicarFoco();
    alternarAmpla(true);
  };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ampla && !e.defaultPrevented) {
      e.preventDefault();
      alternarAmpla(false);
    }
  });

  // ── Impressão ──
  function imprimirFicha() {
    aplicarFoco();
    if (!document.querySelector('#characters .char.focused')) return announce('Crie uma ficha antes de imprimir.');
    document.body.classList.add('sheet-printing');
    const limpar = () => { document.body.classList.remove('sheet-printing'); removeEventListener('afterprint', limpar); };
    addEventListener('afterprint', limpar);
    window.print();
  }

  // ── Exportar / importar ──
  function nomeDeArquivo(texto) {
    return String(texto || 'ficha').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'ficha';
  }
  window.exportSheetFile = function (id) {
    const c = state.characters.find((x) => x.id === id);
    if (!c) return;
    const blob = new Blob([JSON.stringify(HLSheet.exportarFicha(c), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nomeDeArquivo(c.name) + '.ficha.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    announce('Ficha exportada: ' + a.download);
  };
  async function importarFicha(input) {
    const arquivo = input.files[0];
    input.value = '';
    if (!arquivo) return;
    if (arquivo.size > 400000) return announce('Arquivo de ficha grande demais (máximo 400 KB).');
    let bruto;
    try {
      bruto = JSON.parse(await arquivo.text());
    } catch {
      return announce('Esse arquivo não é uma ficha válida (JSON ilegível).');
    }
    const resultado = HLSheet.importarFicha(bruto);
    if (resultado.erro) return announce(resultado.erro);
    if (state.characters.length >= 40) return announce('Limite de 40 fichas atingido.');
    dispatch('character:import', { sheet: bruto });
    announce('Ficha "' + resultado.ficha.name + '" importada.');
  }

  addEventListener('DOMContentLoaded', preencherModelos);
})();
