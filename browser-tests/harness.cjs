// Utilitários compartilhados pelos testes com vários navegadores isolados.
// Cada contexto roda a aplicação real; só o transporte PeerJS é substituído por uma ponte local.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const tipos = { '.ttf': 'font/ttf', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };

function iniciarServidor() {
  const raiz = path.join(process.cwd(), 'p2p');
  const servidor = http.createServer((req, res) => {
    const caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const arquivo = path.join(raiz, caminho === '/' ? 'index.html' : caminho.slice(1));
    if (!arquivo.startsWith(raiz)) { res.writeHead(403); return res.end(); }
    fs.readFile(arquivo, (erro, dados) => {
      if (erro) { res.writeHead(404); return res.end('Não encontrado'); }
      res.setHeader('Content-Type', tipos[path.extname(arquivo)] || 'text/html; charset=utf-8');
      res.end(dados);
    });
  });
  return new Promise((resolve) => servidor.listen(0, '127.0.0.1', () => resolve({ servidor, origem: 'http://127.0.0.1:' + servidor.address().port + '/' })));
}

/** Liga a página à ponte de sinalização compartilhada. */
async function conectarPonte(page, pares) {
  await page.exposeFunction('__p2pBridge', async (mensagem) => {
    if (mensagem.kind === 'register') { pares.set(mensagem.id, page); return true; }
    if (mensagem.kind === 'relay') {
      const destino = pares.get(mensagem.to);
      if (!destino || destino.isClosed()) return false;
      void destino.evaluate((pacote) => window.__peerSignal?.(pacote), mensagem.packet).catch(() => {});
      return true;
    }
    return false;
  });
  const simulado = fs.readFileSync(path.join(process.cwd(), 'browser-tests/mock-p2p.js'), 'utf8');
  await page.route('**/assets/vendor/peerjs.min.js', (route) => route.fulfill({ status: 200, contentType: 'application/javascript', body: simulado }));
}

/**
 * Abre uma mesa com o mestre e N jogadores, cada um em um contexto de navegador isolado.
 * Devolve { host, jogadores, origem, fechar }.
 */
async function criarMesa(browser, nomesJogadores = ['Convidado']) {
  const { servidor, origem } = await iniciarServidor();
  const pares = new Map();
  const contextos = [];
  const novaPagina = async (nome) => {
    const contexto = await browser.newContext({ acceptDownloads: true });
    contextos.push(contexto);
    const page = await contexto.newPage();
    page.on('pageerror', (e) => console.log('ERRO NA PÁGINA (' + nome + '): ' + e.message));
    await conectarPonte(page, pares);
    return page;
  };
  const host = await novaPagina('mestre');
  await host.goto(origem);
  await host.locator('#entryTabHost').click();
  await host.locator('#hostName').fill('Mestre');
  await host.locator('#host').click();
  await host.locator('#game').waitFor({ state: 'visible', timeout: 10000 });
  const sala = (await host.locator('#roomLabel').textContent()).replace(/^Sala\s+/, '').trim();
  const jogadores = [];
  for (const nome of nomesJogadores) {
    const page = await novaPagina(nome);
    await page.goto(origem);
    await page.locator('#roomCode').fill(sala);
    await page.locator('#guestName').fill(nome);
    await page.locator('#join').click();
    await page.locator('#game').waitFor({ state: 'visible', timeout: 20000 });
    await page.locator('#status').filter({ hasText: 'sincronizada' }).waitFor({ timeout: 20000 });
    jogadores.push(page);
  }
  const fechar = async () => {
    for (const c of contextos) await c.close().catch(() => {});
    await new Promise((r) => servidor.close(r));
  };
  return { host, jogadores, origem, fechar };
}

module.exports = { criarMesa, iniciarServidor };
