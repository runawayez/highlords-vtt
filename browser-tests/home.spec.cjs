const { test, expect } = require('@playwright/test');
const { iniciarServidor } = require('./harness.cjs');
test.setTimeout(60000);

let srv;
test.beforeAll(async () => { srv = await iniciarServidor(); });
test.afterAll(async () => { await new Promise((r) => srv.servidor.close(r)); });
async function abrir(page) {
  await page.route('**/assets/vendor/peerjs.min.js', (r) => r.fulfill({ contentType: 'application/javascript', body: 'window.Peer=class{}' }));
  await page.goto(srv.origem);
  await page.evaluate(() => document.fonts.ready);
}

test('navbar leva a cada seção e destaca a seção visível', async ({ page }) => {
  await abrir(page);
  const nav = page.getByRole('navigation', { name: 'Seções da página' });
  for (const [nome, id] of [['Como funciona', 'como-funciona'], ['Recursos', 'recursos'], ['Sistemas', 'sistemas'], ['Privacidade', 'privacidade'], ['Perguntas', 'faq']]) {
    await nav.getByRole('link', { name: nome }).click();
    await expect(page.locator('#' + id)).toBeInViewport();
    await expect(nav.getByRole('link', { name: nome })).toHaveAttribute('aria-current', 'true');
  }
  await expect(page.getByRole('heading', { level: 1 })).toContainText('A aventura começa');
  // links externos abrem com rel seguro
  for (const a of await page.locator('#home a[target=_blank]').all()) await expect(a).toHaveAttribute('rel', /noopener/);
});

test('menu do celular abre, fecha com Esc e ao escolher uma seção', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await abrir(page);
  const nav = page.locator('#homeNav');
  await expect(nav).toBeHidden();
  await page.locator('#navToggle').click();
  await expect(nav).toBeVisible();
  await expect(page.locator('#navToggle')).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(nav).toBeHidden();
  await page.locator('#navToggle').click();
  await nav.getByRole('link', { name: 'Recursos' }).click();
  await expect(nav).toBeHidden();
  await expect(page.locator('#recursos')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('perguntas frequentes abrem e a página não tem rolagem horizontal em 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await abrir(page);
  const pergunta = page.locator('#faq summary', { hasText: 'Quantas pessoas' });
  await pergunta.scrollIntoViewIfNeeded();
  await pergunta.click();
  await expect(page.locator('#faq details[open] p')).toContainText('Até 8 jogadores');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
