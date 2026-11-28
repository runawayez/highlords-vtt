const { test, expect } = require('@playwright/test');
const { criarMesa } = require('./harness.cjs');
test.setTimeout(60000);

async function prepararCena(host) {
  await host.evaluate(() => {
    apply('fog:toggle', { enabled: true }, myId, 'Mestre');
    for (const [nome, x] of [['Olheiro', 100], ['Aliado', 160], ['Escondido', 300]]) {
      apply('token:add', { name: nome }, myId, 'Mestre');
      const t = state.tokens[state.tokens.length - 1];
      t.x = x; t.y = 100;
    }
    state.tokens[0].vision = 250; // centro em (128,128)
  });
}
const nomesVisiveis = (pagina) => pagina.evaluate(() => state.tokens.map((t) => t.name).sort());

test('token com visão revela o que enxerga e a parede bloqueia o resto', async ({ browser }) => {
  const mesa = await criarMesa(browser, ['Ana']);
  try {
    const { host, jogadores } = mesa;
    await prepararCena(host);
    await host.evaluate(() => { dispatch('wall:add', { x1: 220, y1: 40, x2: 220, y2: 220 }); });
    await expect.poll(() => nomesVisiveis(jogadores[0])).toEqual(['Aliado', 'Olheiro']);
    // sem parede o token distante também é visto
    await host.evaluate(() => dispatch('wall:clear', {}));
    await expect.poll(() => nomesVisiveis(jogadores[0])).toEqual(['Aliado', 'Escondido', 'Olheiro']);
    // o jogador nunca recebe as paredes
    await host.evaluate(() => dispatch('wall:add', { x1: 220, y1: 40, x2: 220, y2: 220 }));
    expect(await jogadores[0].evaluate(() => (state.walls || []).length)).toBe(0);
    expect(await jogadores[0].evaluate(() => state.fog.polys.length)).toBe(1);
  } finally { await mesa.fechar(); }
});

test('ações de parede e visão validam entrada e só o mestre age', async ({ browser }) => {
  const mesa = await criarMesa(browser, ['Ana']);
  try {
    const { host, jogadores } = mesa;
    const resultado = await host.evaluate(() => {
      const total = () => state.walls.length;
      dispatch('wall:add', { x1: 10, y1: 10, x2: 10, y2: 10 });   // ponto, inválido
      dispatch('wall:add', { x1: -5, y1: 10, x2: 50, y2: 10 });   // fora do mapa
      dispatch('wall:add', { x1: 'a', y1: 10, x2: 50, y2: 10 });
      const invalidas = total();
      dispatch('wall:add', { x1: 10, y1: 10, x2: 100, y2: 10 });
      const valida = total();
      apply('wall:add', { x1: 20, y1: 20, x2: 80, y2: 20 }, 'jogador-qualquer', 'Intruso');
      const intruso = total();
      apply('wall:remove', { index: 0 }, 'jogador-qualquer', 'Intruso');
      const aposIntruso = total();
      apply('token:add', { name: 'T' }, myId, 'Mestre');
      const t = state.tokens[state.tokens.length - 1];
      dispatch('token:vision', { id: t.id, radius: 99999 });
      const aposRaioInvalido = t.vision;
      dispatch('token:vision', { id: t.id, radius: 120 });
      const aposRaioBom = t.vision;
      dispatch('token:vision', { id: t.id, radius: 0 });
      return { invalidas, valida, intruso, aposIntruso, aposRaioInvalido, aposRaioBom, aposZerar: t.vision };
    });
    expect(resultado).toEqual({ invalidas: 0, valida: 1, intruso: 1, aposIntruso: 1, aposRaioInvalido: undefined, aposRaioBom: 120, aposZerar: undefined });
    const jogadorTentou = await jogadores[0].evaluate(() => { dispatch('wall:add', { x1: 20, y1: 20, x2: 80, y2: 20 }); return (state.walls || []).length; });
    expect(jogadorTentou).toBe(0);
  } finally { await mesa.fechar(); }
});

test('desenhar parede com a ferramenta, apagar com a borracha e sobreviver à troca de cena', async ({ browser }) => {
  const mesa = await criarMesa(browser, []);
  try {
    const { host } = mesa;
    await host.locator('[data-tool=wall]').click();
    const quadro = await host.locator('#board').boundingBox();
    const x0 = quadro.x + 300, y0 = quadro.y + 250;
    await host.mouse.move(x0, y0); await host.mouse.down(); await host.mouse.move(x0 + 120, y0, { steps: 4 }); await host.mouse.up();
    await expect.poll(() => host.evaluate(() => state.walls.length)).toBe(1);
    await host.evaluate(() => { dispatch('scene:add', { title: 'Outra' }); });
    await expect.poll(() => host.evaluate(() => state.walls.length)).toBe(0);
    await host.evaluate(() => { dispatch('scene:switch', { id: state.scenes[0].id }); });
    await expect.poll(() => host.evaluate(() => state.walls.length)).toBe(1);
    // a borracha apaga a parede
    await host.evaluate(() => selectBoardTool('eraser'));
    const ponto = await host.evaluate(() => { const w = state.walls[0]; const r = document.getElementById('board').getBoundingClientRect(); return { x: r.left + offset.x + ((w[0] + w[2]) / 2) * zoom, y: r.top + offset.y + ((w[1] + w[3]) / 2) * zoom }; });
    await host.mouse.click(ponto.x, ponto.y);
    await expect.poll(() => host.evaluate(() => state.walls.length)).toBe(0);
  } finally { await mesa.fechar(); }
});
