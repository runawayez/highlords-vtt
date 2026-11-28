const { test, expect } = require('@playwright/test');
const { criarServidor } = require('../scripts/dev-server.js');
test.use({ serviceWorkers: 'allow' });
let servidor, origem;
test.beforeAll(async () => {
  servidor = criarServidor();
  await new Promise((resolver) => servidor.listen(0, '127.0.0.1', resolver));
  origem = 'http://127.0.0.1:' + servidor.address().port;
});
test.afterAll(() => new Promise((resolver) => servidor.close(resolver)));

test('manifesto é válido e os ícones existem', async ({ page, request }) => {
  await page.goto(origem + '/');
  const href = await page.locator('link[rel=manifest]').getAttribute('href');
  const resposta = await request.get(origem + href);
  expect(resposta.headers()['content-type']).toContain('manifest+json');
  const m = await resposta.json();
  expect(m.display).toBe('standalone');
  expect(m.lang).toBe('pt-BR');
  expect(m.icons.some((i) => i.sizes === '192x192')).toBe(true);
  expect(m.icons.some((i) => i.purpose === 'maskable')).toBe(true);
  for (const i of m.icons) expect((await request.get(origem + i.src)).ok()).toBe(true);
  await expect(page.locator('link[rel=apple-touch-icon]')).toHaveCount(1);
});

test('service worker registra, guarda a home e abre sem rede', async ({ page, context }) => {
  await page.goto(origem + '/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await page.evaluate(async () => { await Promise.all([...document.querySelectorAll('script[src],link[rel=stylesheet]')].map((n) => fetch(n.src || n.href))); });
  await context.setOffline(true);
  await page.goto(origem + '/?sala=abc');
  await expect(page.locator('#entrada')).toBeVisible();
  await context.setOffline(false);
});

test('service worker não intercepta chamadas de outro domínio nem /api', async ({ page }) => {
  await page.goto(origem + '/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  const fonte = await (await page.request.get(origem + '/sw.js')).text();
  expect(fonte).toContain("url.origin !== self.location.origin");
  expect(fonte).toContain("/api/");
});
