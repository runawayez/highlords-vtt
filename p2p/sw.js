/* Service worker do Highlords VTT.
 * Estratégia: rede primeiro, cache como reserva. Assim nunca se serve uma versão velha
 * quando há conexão, e o app ainda abre (home, guias, mesa recém-aberta) sem rede.
 * Só trata GET do mesmo domínio: a sinalização do PeerJS e o WebRTC não passam por aqui. */
const CACHE = 'highlords-v1.2.0';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;
  const url = new URL(pedido.url);
  if (pedido.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  evento.respondWith(
    fetch(pedido)
      .then((resposta) => {
        if (resposta.ok && resposta.type === 'basic') {
          const copia = resposta.clone();
          caches.open(CACHE).then((c) => c.put(pedido.mode === 'navigate' ? '/' : pedido, copia));
        }
        return resposta;
      })
      .catch(() => caches.match(pedido.mode === 'navigate' ? '/' : pedido, { ignoreSearch: true })
        .then((guardada) => guardada || Response.error())),
  );
});
