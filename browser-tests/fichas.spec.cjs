const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const { criarMesa } = require('./harness.cjs');
test.setTimeout(90000);

async function criarFicha(page, nome, modelo) {
  await page.locator('#tabSheets').click();
  if (!(await page.locator('#charName').isVisible())) await page.locator('#sheetNew > summary').click();
  await page.locator('#charName').fill(nome);
  await page.locator('#charTemplate').selectOption(modelo);
  await page.locator('#addChar').click();
  await expect(page.locator('.char strong', { hasText: nome })).toBeAttached();
}

test('modelo D&D cria atributos com modificador e rola pela ficha', async ({ browser }) => {
  const mesa = await criarMesa(browser, []);
  try {
    const { host } = mesa;
    await criarFicha(host, 'Lyra', 'dnd5e');
    await expect(host.locator('.char .system-tag')).toContainText('D&D 5');
    await expect(host.locator('.sheet-group .sheet-section', { hasText: /^Perícias$/i })).toBeVisible();
    const forca = host.getByLabel('Força', { exact: true });
    await forca.fill('16');
    await expect(host.locator('.sheet-block', { has: forca }).locator('.stat-badge')).toHaveText('+3');
    await forca.fill('8');
    await expect(host.locator('.sheet-block', { has: forca }).locator('.stat-badge')).toHaveText('−1');
    await forca.fill('16');
    // rola usando o valor digitado (rascunho), sem precisar salvar antes
    await host.getByRole('button', { name: 'Rolar Força', exact: true }).click();
    await host.locator('#tabChat').click();
    await expect(host.locator('#history .chat-roll').last()).toContainText('Lyra · Força · 1d20+3');
    // ataque combina vários campos
    await host.locator('#tabSheets').click();
    await host.getByRole('button', { name: 'Rolar Ataque 1', exact: true }).click();
    await host.locator('#tabChat').click();
    await expect(host.locator('#history .chat-roll').last()).toContainText('Lyra · Ataque 1 · 1d20+3+2');
    // vantagem vale para rolagens da ficha
    await host.locator('#diceAdv').click();
    await host.locator('#tabSheets').click();
    await host.getByRole('button', { name: 'Rolar Furtividade', exact: true }).click();
    await host.locator('#tabChat').click();
    await expect(host.locator('#history .chat-roll').last()).toContainText('2d20kh1');
  } finally { await mesa.fechar(); }
});

test('fórmula quebrada avisa o erro e não escreve no chat', async ({ browser }) => {
  const mesa = await criarMesa(browser, []);
  try {
    const { host } = mesa;
    await criarFicha(host, 'Kael', 'dnd5e');
    await host.locator('#sheetEdit').click();
    await host.getByLabel('Fórmula de Ataque 1', { exact: true }).fill('1d20+{Poder inexistente}');
    await host.getByRole('button', { name: 'Rolar Ataque 1', exact: true }).click();
    await expect(host.locator('#notice')).toContainText('não encontrado');
    await host.locator('#tabChat').click();
    await expect(host.locator('#history .chat-roll')).toHaveCount(0);
  } finally { await mesa.fechar(); }
});

test('jogador rola a própria ficha e não recebe campos do mestre', async ({ browser }) => {
  const mesa = await criarMesa(browser, ['Ana']);
  try {
    const { host, jogadores: [ana] } = mesa;
    await criarFicha(host, 'Goblin', 'npc');
    await host.locator('.char .owner-label select').selectOption({ label: 'Ana' });
    await ana.locator('#tabSheets').click();
    await expect(ana.locator('.char strong')).toHaveText('Goblin');
    await expect(ana.getByRole('button', { name: 'Rolar Ataque', exact: true })).toBeVisible();
    // o campo privado do mestre existe para o mestre e nunca chega ao jogador
    await expect(host.getByLabel('Notas do mestre', { exact: true })).toBeVisible();
    await expect(ana.getByLabel('Notas do mestre', { exact: true })).toHaveCount(0);
    expect(await ana.evaluate(() => JSON.stringify(state.characters))).not.toContain('Notas do mestre');
    await ana.getByRole('button', { name: 'Rolar Ataque', exact: true }).click();
    await host.locator('#tabChat').click();
    await expect(host.locator('#history .chat-roll').last()).toContainText('Goblin · Ataque');
    await expect(host.locator('#history .chat-roll').last()).toContainText('Ana:');
  } finally { await mesa.fechar(); }
});

test('mudar exibição e fórmula de um campo sincroniza com o jogador (delta)', async ({ browser }) => {
  const mesa = await criarMesa(browser, ['Ana']);
  try {
    const { host, jogadores: [ana] } = mesa;
    await criarFicha(host, 'Mira', 'basica');
    await host.locator('.char .owner-label select').selectOption({ label: 'Ana' });
    await ana.locator('#tabSheets').click();
    await expect(ana.locator('.char strong')).toHaveText('Mira');
    // o mestre adiciona um campo numérico e o configura com modificador + rolagem
    await host.locator('#sheetEdit').click();
    await host.locator('details.block-builder summary').click();
    await host.getByLabel('Novo campo da ficha').fill('Sorte');
    await host.getByLabel('Tipo de campo').selectOption('number');
    await host.getByRole('button', { name: '+ Campo' }).click();
    await expect(ana.getByLabel('Sorte', { exact: true })).toBeVisible();
    const blocoSorte = host.locator('.sheet-block', { has: host.getByLabel('Sorte', { exact: true }) });
    await blocoSorte.locator('summary', { hasText: 'Configurar campo' }).click();
    await host.getByLabel('Exibição de Sorte').selectOption('mod');
    await host.getByLabel('Fórmula de rolagem de Sorte').fill('1d20+{mod}');
    await blocoSorte.getByRole('button', { name: 'Aplicar configuração' }).click();
    await expect(ana.getByRole('button', { name: 'Rolar Sorte', exact: true })).toBeVisible();
    await ana.getByLabel('Sorte', { exact: true }).fill('14');
    await expect(ana.locator('.sheet-block', { has: ana.getByLabel('Sorte', { exact: true }) }).locator('.stat-badge')).toHaveText('+2');
    await ana.getByRole('button', { name: 'Rolar Sorte', exact: true }).click();
    await host.locator('#tabChat').click();
    await expect(host.locator('#history .chat-roll').last()).toContainText('Mira · Sorte · 1d20+2');
  } finally { await mesa.fechar(); }
});

test('ficha completa abre em tela ampla, fecha com Esc e imprime só a ficha', async ({ browser }) => {
  const mesa = await criarMesa(browser, []);
  try {
    const { host } = mesa;
    await criarFicha(host, 'Lyra', 'tormenta20');
    await criarFicha(host, 'Bruto', 'osr');
    await host.locator('#sheetList button', { hasText: 'Lyra' }).click();
    await host.locator('#sheetWide').click();
    await expect(host.locator('#layout')).toHaveAttribute('data-sheet-wide', '1');
    await expect(host.locator('.char.focused strong')).toHaveText('Lyra');
    await expect(host.locator('.char:not(.focused)')).toBeHidden();
    const colunas = await host.locator('.sheet-sections').first().evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(' ').length);
    expect(colunas).toBeGreaterThanOrEqual(3);
    await host.locator('#sheetList button', { hasText: 'Bruto' }).click();
    await expect(host.locator('.char.focused strong')).toHaveText('Bruto');
    await host.evaluate(() => { window.__impresso = 0; window.print = () => { window.__impresso++; }; });
    await host.locator('#sheetPrint').click();
    expect(await host.evaluate(() => window.__impresso)).toBe(1);
    await host.keyboard.press('Escape');
    await expect(host.locator('#layout')).toHaveAttribute('data-sheet-wide', '0');
    // tela de impressão: só a ficha em foco permanece visível
    await host.emulateMedia({ media: 'print' });
    await host.evaluate(() => document.body.classList.add('sheet-printing'));
    await expect(host.locator('#board')).toBeHidden();
    await expect(host.locator('.char:not(.focused)')).toBeHidden();
    await expect(host.locator('.char.focused')).toBeVisible();
  } finally { await mesa.fechar(); }
});

test('exporta uma ficha e importa em outra mesa sem trazer dono nem IDs', async ({ browser }) => {
  const mesa = await criarMesa(browser, []);
  try {
    const { host } = mesa;
    await criarFicha(host, 'Investigadora', 'cthulhu7e');
    await host.getByLabel('Briga', { exact: true }).fill('60');
    await expect(host.locator('.sheet-block', { has: host.getByLabel('Briga', { exact: true }) }).locator('.stat-badge')).toContainText('½ 30');
    await host.getByRole('button', { name: 'Salvar Briga', exact: true }).click();
    const [download] = await Promise.all([host.waitForEvent('download'), host.locator('#sheetExport').click()]);
    const caminho = await download.path();
    const conteudo = JSON.parse(fs.readFileSync(caminho, 'utf8'));
    expect(conteudo.format).toBe('highlords-sheet');
    expect(conteudo.name).toBe('Investigadora');
    expect(conteudo.fields.find((f) => f.name === 'Briga').value).toBe('60');
    expect(JSON.stringify(conteudo)).not.toMatch(/"(owner|id)":/);
    expect(conteudo.fields.every((f) => !("version" in f) && !("id" in f))).toBe(true);
    // importa o mesmo arquivo
    await host.locator('#sheetImport').setInputFiles(caminho);
    await expect(host.locator('.char strong', { hasText: 'Investigadora' })).toHaveCount(2);
    // um arquivo inválido é recusado com aviso
    await host.locator('#sheetImport').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"format":"outro"}') });
    await expect(host.locator('#notice')).toContainText('arquivo de ficha');
    await expect(host.locator('.char')).toHaveCount(2);
  } finally { await mesa.fechar(); }
});

test('excluir ficha remove o vínculo dos tokens', async ({ browser }) => {
  const mesa = await criarMesa(browser, []);
  try {
    const { host } = mesa;
    await criarFicha(host, 'Fulano', 'basica');
    await host.evaluate(() => {
      apply('token:add', { name: 'Fulano' }, myId, 'Mestre');
      apply('token:bind', { id: state.tokens[0].id, characterId: state.characters[0].id, resourceFieldId: state.characters[0].fields.find((f) => f.type === 'resource').id }, myId, 'Mestre');
    });
    expect(await host.evaluate(() => state.tokens[0].characterId)).not.toBe('');
    host.once('dialog', (d) => d.accept());
    await host.locator('#sheetDelete').click();
    await expect(host.locator('.char')).toHaveCount(0);
    expect(await host.evaluate(() => [state.tokens[0].characterId, state.tokens[0].resourceFieldId])).toEqual(['', '']);
  } finally { await mesa.fechar(); }
});

test('todos os modelos criam fichas válidas que sobrevivem à validação da campanha', async ({ browser }) => {
  const mesa = await criarMesa(browser, []);
  try {
    const { host } = mesa;
    const resultado = await host.evaluate(() => {
      const ids = HLSheet.MODELOS.map((m) => m.id);
      for (const id of ids) apply('character:add', { name: id.slice(0, 20), template: id }, myId, 'Mestre');
      return { criadas: state.characters.length, esperadas: ids.length, valido: isValidState(JSON.parse(JSON.stringify(state))) };
    });
    expect(resultado.criadas).toBe(resultado.esperadas);
    expect(resultado.valido).toBe(true);
  } finally { await mesa.fechar(); }
});

test('barra da ficha: renomear, duplicar, zerar, excluir e desfazer a exclusão', async ({ browser }) => {
  const mesa = await criarMesa(browser, []);
  try {
    const { host } = mesa;
    await criarFicha(host, 'Lyra', 'dnd5e');
    await expect(host.locator('#sheetActions')).toBeVisible();
    await host.getByLabel('Força', { exact: true }).fill('16');
    await host.locator('.char').first().getByRole('button', { name: 'Salvar ficha' }).click();
    await expect.poll(() => host.evaluate(() => state.characters[0].fields.find((f) => f.name === 'Força').value)).toBe('16');
    // zerar valores mantém a estrutura
    host.once('dialog', (d) => d.accept());
    await host.locator('#sheetReset').click();
    await expect.poll(() => host.evaluate(() => state.characters[0].fields.find((f) => f.name === 'Força').value)).toBe('');
    expect(await host.evaluate(() => state.characters[0].fields.length)).toBeGreaterThan(5);
    // duplicar
    await host.locator('#sheetDuplicate').click();
    await expect.poll(() => host.evaluate(() => state.characters.length)).toBe(2);
    // excluir a ficha em foco e desfazer
    host.once('dialog', (d) => d.accept());
    await host.locator('#sheetDelete').click();
    await expect.poll(() => host.evaluate(() => state.characters.length)).toBe(1);
    await expect(host.locator('#sheetUndo')).toBeVisible();
    await host.locator('#sheetUndoButton').click();
    await expect.poll(() => host.evaluate(() => state.characters.length)).toBe(2);
    await expect(host.locator('#sheetUndo')).toBeHidden();
  } finally { await mesa.fechar(); }
});

test('jogador não vê as ações de excluir da barra da ficha', async ({ browser }) => {
  const mesa = await criarMesa(browser, ['Ana']);
  try {
    const { host, jogadores } = mesa;
    await criarFicha(host, 'Lyra', 'basica');
    await host.locator('.char .owner-label select').selectOption({ label: 'Ana' });
    const ana = jogadores[0];
    await ana.locator('#tabSheets').click();
    await expect(ana.locator('.char')).toHaveCount(1);
    await expect(ana.locator('#sheetActions')).toBeHidden();
  } finally { await mesa.fechar(); }
});
