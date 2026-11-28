const { test, expect } = require('@playwright/test');
const { criarMesa } = require('./harness.cjs');
test.setTimeout(60000);

test('celular: alterna entre mapa, painel e os dois, e o jogador alcança a ficha', async ({ browser }) => {
  const mesa = await criarMesa(browser, ['Ana']);
  try {
    const { host, jogadores } = mesa;
    const ana = jogadores[0];
    await host.locator('#tabSheets').click();
    await host.fill('#charName', 'Lyra');
    await host.locator('#addChar').click();
    await host.locator('.char .owner-label select').selectOption({ label: 'Ana' });
    await ana.setViewportSize({ width: 390, height: 844 });
    const botao = ana.locator('#mobileView');
    await expect(botao).toBeVisible();
    await expect(ana.locator('#collapseSidebar')).toBeHidden();
    await expect(ana.locator('#layout')).toHaveAttribute('data-mobile-view', 'split');
    await botao.click();
    await expect(ana.locator('#layout')).toHaveAttribute('data-mobile-view', 'panel');
    await expect(ana.locator('#board')).toBeHidden();
    await ana.locator('#tabSheets').click();
    await expect(ana.locator('.char strong', { hasText: 'Lyra' })).toBeVisible();
    // a ficha usa a largura toda do celular, sem rolagem horizontal
    expect(await ana.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await botao.click();
    await expect(ana.locator('#layout')).toHaveAttribute('data-mobile-view', 'map');
    await expect(ana.locator('#tableSidebar')).toBeHidden();
    await expect(ana.locator('#board')).toBeVisible();
    await botao.click();
    await expect(ana.locator('#layout')).toHaveAttribute('data-mobile-view', 'split');
  } finally { await mesa.fechar(); }
});

test('desktop não mostra o botão de vista do celular', async ({ browser }) => {
  const mesa = await criarMesa(browser, []);
  try {
    await expect(mesa.host.locator('#mobileView')).toBeHidden();
    await expect(mesa.host.locator('#collapseSidebar')).toBeVisible();
  } finally { await mesa.fechar(); }
});

test('pinça com dois dedos dá zoom no mapa sem mover token nem criar traços', async ({ browser }) => {
  const mesa = await criarMesa(browser, []);
  try {
    const { host } = mesa;
    await host.setViewportSize({ width: 390, height: 844 });
    const antes = await host.evaluate(() => zoom);
    const resultado = await host.evaluate(() => {
      const quadro = document.getElementById('board');
      const r = quadro.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const evento = (tipo, id, x, y) => quadro.dispatchEvent(new PointerEvent(tipo, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true, isPrimary: id === 1, buttons: 1 }));
      evento('pointerdown', 1, cx - 40, cy); evento('pointerdown', 2, cx + 40, cy);
      evento('pointermove', 1, cx - 80, cy); evento('pointermove', 2, cx + 80, cy);
      const durante = zoom;
      evento('pointerup', 2, cx + 80, cy); evento('pointerup', 1, cx - 80, cy);
      return { durante, depois: zoom, tracos: state.drawings.length };
    });
    expect(resultado.durante).toBeGreaterThan(antes * 1.8);
    expect(resultado.depois).toBe(resultado.durante);
    expect(resultado.tracos).toBe(0);
  } finally { await mesa.fechar(); }
});
