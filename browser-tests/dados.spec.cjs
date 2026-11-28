const { test, expect } = require('@playwright/test');
const { criarMesa } = require('./harness.cjs');
test.setTimeout(90000);

test('mestre rola pela bandeja, por /r e a vantagem vira 2d20kh1', async ({ browser }) => {
  const mesa = await criarMesa(browser, []);
  try {
    const { host } = mesa;
    await host.locator('#tabChat').click();
    await host.locator('#diceTray button', { hasText: /^d6$/ }).click();
    await expect(host.locator('#history .chat-roll').last()).toContainText('1d6');
    await host.locator('#message').fill('/r 2d6+3 dano da lança');
    await host.locator('#send').click();
    await expect(host.locator('#history .chat-roll').last()).toContainText('dano da lança · 2d6+3');
    await expect(host.locator('#message')).toHaveValue('');
    await host.locator('#diceAdv').click();
    await expect(host.locator('#diceAdv')).toHaveAttribute('aria-pressed', 'true');
    await host.locator('#dice').fill('1d20+4');
    await host.locator('#roll').click();
    await expect(host.locator('#history .chat-roll').last()).toContainText('2d20kh1+4');
    // desvantagem desliga vantagem
    await host.locator('#diceDis').click();
    await expect(host.locator('#diceAdv')).toHaveAttribute('aria-pressed', 'false');
    // histórico recente: chips reaproveitáveis
    await expect(host.locator('#diceRecent button').first()).toBeVisible();
  } finally { await mesa.fechar(); }
});

test('expressão inválida avisa e não vai ao chat', async ({ browser }) => {
  const mesa = await criarMesa(browser, []);
  try {
    const { host } = mesa;
    await host.locator('#tabChat').click();
    const antes = await host.locator('#history p').count();
    await host.locator('#dice').fill('3d1000000');
    await host.locator('#roll').click();
    await expect(host.locator('#notice')).toContainText('faces');
    await host.locator('#message').fill('/xyz');
    await host.locator('#send').click();
    await expect(host.locator('#notice')).toContainText('Comando desconhecido');
    expect(await host.locator('#history p').count()).toBe(antes);
    await host.locator('#message').fill('/ajuda');
    await host.locator('#send').click();
    await expect(host.locator('#diceHelpText')).toBeVisible();
  } finally { await mesa.fechar(); }
});

test('rolagem secreta só aparece para o autor e o mestre', async ({ browser }) => {
  const mesa = await criarMesa(browser, ['Ana', 'Bruno']);
  try {
    const [ana, bruno] = mesa.jogadores;
    await ana.locator('#tabChat').click();
    await bruno.locator('#tabChat').click();
    await mesa.host.locator('#tabChat').click();
    await ana.locator('#message').fill('/gr 1d20+7 furtividade');
    await ana.locator('#send').click();
    await expect(ana.locator('#history .chat-secret')).toContainText('furtividade');
    await expect(mesa.host.locator('#history .chat-secret')).toContainText('secreta de Ana');
    await bruno.locator('#message').fill('olá a todos');
    await bruno.locator('#send').click();
    await expect(ana.locator('#history')).toContainText('olá a todos');
    // Bruno já recebeu o estado seguinte ao da rolagem de Ana e não vê a secreta.
    await expect(bruno.locator('#history')).not.toContainText('furtividade');
    expect(await bruno.evaluate(() => JSON.stringify(state.chat))).not.toContain('furtividade');
    // rolagem pública aparece para todos
    await ana.locator('#message').fill('/r 1d4 sorte');
    await ana.locator('#send').click();
    await expect(bruno.locator('#history')).toContainText('sorte · 1d4');
    // rolagem secreta do mestre não chega a nenhum jogador
    await mesa.host.locator('#diceSecret').check();
    await mesa.host.locator('#dice').fill('1d100 emboscada');
    await mesa.host.locator('#roll').click();
    await expect(mesa.host.locator('#history .chat-secret').last()).toContainText('emboscada');
    await mesa.host.locator('#diceSecret').uncheck();
    await mesa.host.locator('#message').fill('/r 1d2 aviso');
    await mesa.host.locator('#send').click();
    await expect(ana.locator('#history')).toContainText('aviso');
    expect(await ana.evaluate(() => JSON.stringify(state.chat))).not.toContain('emboscada');
    expect(await bruno.evaluate(() => JSON.stringify(state.chat))).not.toContain('emboscada');
  } finally { await mesa.fechar(); }
});
