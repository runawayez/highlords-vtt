const { test, expect } = require('@playwright/test');
const { criarMesa } = require('./harness.cjs');
test.setTimeout(60000);

test('primeiros passos aparecem só para o mestre, se marcam sozinhos e podem ser dispensados', async ({ browser }) => {
  const mesa = await criarMesa(browser, ['Ana']);
  try {
    const { host, jogadores } = mesa;
    await expect(host.locator('#onboarding')).toBeVisible();
    await expect(host.locator('[data-passo=convite]')).toHaveAttribute('data-feito', '1');
    await expect(host.locator('[data-passo=ficha]')).toHaveAttribute('data-feito', '0');
    await expect(jogadores[0].locator('#onboarding')).toHaveCount(0);
    await host.evaluate(() => apply('character:add', { name: 'Lyra' }, myId, 'Mestre'));
    await host.evaluate(() => HLOnboarding.atualizar());
    await expect(host.locator('[data-passo=ficha]')).toHaveAttribute('data-feito', '1');
    await host.locator('[data-passo=ficha] button').click();
    await expect(host.locator('#charName')).toBeFocused();
    await host.locator('#onboardingClose').click();
    await expect(host.locator('#onboarding')).toBeHidden();
    expect(await host.evaluate(() => localStorage.getItem('hl-onboarding-off'))).toBe('1');
  } finally { await mesa.fechar(); }
});
