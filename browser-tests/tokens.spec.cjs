const { test, expect } = require('@playwright/test');
const { criarMesa } = require('./harness.cjs');
test.setTimeout(90000);

const PNG_1X1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

test('cor, condições e imagem do token chegam aos jogadores', async ({ browser }) => {
  const mesa = await criarMesa(browser, ['Ana']);
  try {
    const { host, jogadores: [ana] } = mesa;
    await host.evaluate(() => apply('token:add', { name: 'Goblin' }, myId, 'Mestre'));
    await host.locator('.piece', { hasText: 'Goblin' }).click();
    const inspetor = host.locator('#quickInspector');
    await expect(inspetor).toBeVisible();
    await inspetor.getByRole('button', { name: 'Cor Azul' }).click();
    await expect(ana.locator('.piece', { hasText: 'Goblin' })).toHaveCSS('background-color', 'rgb(45, 108, 179)');
    await inspetor.getByRole('button', { name: 'Envenenado' }).click();
    await inspetor.getByRole('button', { name: 'Em chamas' }).click();
    await expect(ana.locator('.piece .token-conditions')).toHaveAttribute('aria-label', 'Condições: Envenenado, Em chamas');
    await expect(inspetor.getByRole('button', { name: 'Envenenado' })).toHaveAttribute('aria-pressed', 'true');
    await inspetor.getByRole('button', { name: 'Envenenado' }).click();
    await expect(ana.locator('.piece .token-conditions')).toHaveAttribute('aria-label', 'Condições: Em chamas');
    await inspetor.getByLabel('Enviar imagem do token').setInputFiles({ name: 't.png', mimeType: 'image/png', buffer: PNG_1X1 });
    await expect(ana.locator('.piece img.token-image')).toHaveCount(1);
    await expect(host.locator('.piece.has-image')).toHaveCount(1);
    await inspetor.getByRole('button', { name: 'Remover imagem' }).click();
    await expect(ana.locator('.piece img.token-image')).toHaveCount(0);
  } finally { await mesa.fechar(); }
});

test('jogador não altera aparência e valores inválidos são recusados pelo host', async ({ browser }) => {
  const mesa = await criarMesa(browser, ['Ana']);
  try {
    const { host, jogadores: [ana] } = mesa;
    await host.evaluate(() => apply('token:add', { name: 'Goblin' }, myId, 'Mestre'));
    await expect(ana.locator('.piece', { hasText: 'Goblin' })).toBeVisible();
    const tokenId = await host.evaluate(() => state.tokens[0].id);
    await ana.evaluate((id) => {
      hostLink.send({ kind: 'action', action: 'token:condition', payload: { id, condition: 'dead', enabled: true } });
      hostLink.send({ kind: 'action', action: 'token:appearance', payload: { id, color: '#b8272f' } });
    }, tokenId);
    await host.waitForTimeout(300);
    expect(await host.evaluate(() => state.tokens[0].conditions)).toBeUndefined();
    // mesmo o mestre não consegue gravar valores fora da lista
    const resultado = await host.evaluate((id) => {
      apply('token:appearance', { id, color: 'url(x)' }, myId, 'Mestre');
      apply('token:appearance', { id, image: 'data:image/svg+xml;base64,AAAA' }, myId, 'Mestre');
      apply('token:condition', { id, condition: 'hack', enabled: true }, myId, 'Mestre');
      return state.tokens[0];
    }, tokenId);
    expect(resultado.color).toBeUndefined();
    expect(resultado.image).toBeUndefined();
    expect(resultado.conditions).toBeUndefined();
  } finally { await mesa.fechar(); }
});

test('apontar no mapa aparece para todos, respeita o limite e ignora pontos fora do mapa', async ({ browser }) => {
  const mesa = await criarMesa(browser, ['Ana', 'Bruno']);
  try {
    const { host, jogadores: [ana, bruno] } = mesa;
    // Ana aponta com o botão "Apontar" (toque/clique no mapa)
    await ana.getByRole('button', { name: 'Apontar' }).click();
    await expect(ana.getByRole('button', { name: 'Apontar' })).toHaveAttribute('aria-pressed', 'true');
    const caixa = await ana.locator('#board').boundingBox();
    await ana.mouse.click(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
    await expect(ana.getByRole('button', { name: 'Apontar' })).toHaveAttribute('aria-pressed', 'false');
    await expect(host.locator('.map-ping span')).toHaveText('Ana');
    await expect(bruno.locator('.map-ping span')).toHaveText('Ana');
    // o mestre aponta com Alt + clique
    await host.locator('#board').click({ modifiers: ['Alt'], position: { x: 300, y: 300 } });
    await expect(ana.locator('.map-ping span', { hasText: 'Mestre' })).toBeVisible();
    // pontos não entram no estado da campanha
    expect(await host.evaluate(() => JSON.stringify(state))).not.toContain('"ping"');
    // fora do mapa é ignorado
    const antes = await bruno.locator('.map-ping').count();
    await ana.evaluate(() => hostLink.send({ kind: 'action', action: 'ping', payload: { x: -50, y: 99999 } }));
    await ana.waitForTimeout(800);
    expect(await bruno.locator('.map-ping').count()).toBeLessThanOrEqual(antes);
    // limite de frequência: o segundo ponto imediato do mesmo jogador é descartado
    const total = await host.evaluate(() => {
      let n = 0;
      const original = showPing;
      showPing = (m) => { n++; return original(m); };
      apply('ping', { x: 10, y: 10 }, 'jogador-x', 'Teste');
      apply('ping', { x: 20, y: 20 }, 'jogador-x', 'Teste');
      showPing = original;
      return n;
    });
    expect(total).toBe(1);
  } finally { await mesa.fechar(); }
});
