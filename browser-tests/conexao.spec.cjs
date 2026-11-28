const { test, expect } = require('@playwright/test');
const { criarMesa } = require('./harness.cjs');
const { criarServidor } = require('../scripts/dev-server.js');
test.setTimeout(60000);

test('jogador vê ajuda clara por tipo de erro e o aviso some ao reconectar', async ({ browser }) => {
  const mesa = await criarMesa(browser, ['Ana']);
  try {
    const ana = mesa.jogadores[0];
    await ana.evaluate(() => HLConexao.erro('peer-unavailable'));
    await expect(ana.locator('#connectionHelp')).toBeVisible();
    await expect(ana.locator('#connectionHelpText')).toContainText('O mestre não está online');
    await ana.evaluate(() => HLConexao.ok());
    await expect(ana.locator('#connectionHelp')).toBeHidden();
    await ana.evaluate(() => HLConexao.tentativa(3));
    await expect(ana.locator('#connectionHelpText')).toContainText('bloqueiam conexões');
    await ana.locator('#connectionDismiss').click();
    await expect(ana.locator('#connectionHelp')).toBeHidden();
  } finally { await mesa.fechar(); }
});

test('diagnóstico copiável não contém o código da mesa nem dados pessoais', async ({ browser }) => {
  const mesa = await criarMesa(browser, ['Ana']);
  try {
    const ana = mesa.jogadores[0];
    const { texto, sala, nome } = await ana.evaluate(() => { HLConexao.erro('webrtc'); return { texto: HLConexao.diagnostico(), sala: roomId, nome: nickname }; });
    expect(texto).toContain('Erros: webrtc ×1');
    expect(texto).toContain('Papel: jogador');
    expect(texto).not.toContain(sala);
    expect(texto).not.toContain(nome);
  } finally { await mesa.fechar(); }
});

test('mestre é avisado ao fechar a aba com jogadores conectados', async ({ browser }) => {
  const mesa = await criarMesa(browser, ['Ana']);
  try {
    const bloqueou = await mesa.host.evaluate(() => { const e = new Event('beforeunload', { cancelable: true }); dispatchEvent(e); return e.defaultPrevented; });
    expect(bloqueou).toBe(true);
  } finally { await mesa.fechar(); }
});

test('teste de conexão da home avalia endereço público', async ({ page }) => {
  const servidor = criarServidor();
  await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
  const origem = 'http://127.0.0.1:' + servidor.address().port;
  try {
    for (const [tipo, esperado, marca] of [['srflx', 'conexões diretas devem funcionar', '1'], ['host', 'Não conseguimos um endereço público', '0']]) {
      await page.goto(origem + '/');
      await page.evaluate((tipoCandidato) => {
        HLConexao.criarConexaoRtc = () => ({
          onicecandidate: null,
          createDataChannel() {},
          async createOffer() { return {}; },
          async setLocalDescription() {
            setTimeout(() => { this.onicecandidate({ candidate: { candidate: 'candidate:1 1 udp 1 1.2.3.4 5000 typ ' + tipoCandidato } }); this.onicecandidate({ candidate: null }); }, 10);
          },
          close() {},
        });
      }, tipo);
      await page.locator('#netTestButton').click();
      await expect(page.locator('#netTestResult')).toContainText(esperado);
      await expect(page.locator('#netTestResult')).toHaveAttribute('data-ok', marca);
    }
  } finally { servidor.close(); }
});
