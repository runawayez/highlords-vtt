# Highlords VTT — contexto para agentes de código

Mesa virtual de RPG gratuita, sem conta, independente de sistema, P2P (WebRTC). Português do Brasil. Licença MIT.

## Princípios inegociáveis
- Sem login, sem banco central, sem servidor de campanhas. **A campanha pertence ao mestre.**
- **TURN desativado** (`api/turn.js` → 503). Não ativar sem decisão explícita.
- **O mestre é a autoridade**: toda ação é validada em `apply()` (index.html); esconder botão não é proteção. Jogadores recebem só a projeção (`playerView`).
- Independente de sistema: regras de um RPG só entram como **modelos opcionais** (`sheet-templates.js`).
- Sem build e sem dependências de produção por CDN; bibliotecas ficam em `p2p/assets/vendor/`.
- Paleta preta/vermelha (#ed1742), Orbitron + JetBrains Mono locais. Nada de laranja/roxo na identidade.

## Comandos
`npm start` (http://localhost:8000) · `npm run check` · `npm test` · `npm run test:e2e` (precisa de `npx playwright install chromium`).

## Onde está o quê
Veja `docs/ARQUITETURA.md`. Núcleo e ações em `p2p/index.html` (linhas muito longas: edite por substrings únicas). Lógica pura (testável em Node): `dice.js`, `sheet-model.js`, `sheet-templates.js`, `session-model.js`, `sync.js`.

## Ao mudar dados persistidos
1. Valide na ação **e** em `isValidState` (autosave/importação).
2. Se for propriedade de ficha/campo/personagem, inclua nas listas de `sync.js` (`CHARACTER_SYNC_KEYS`, `FIELD_SYNC_KEYS`) e no `playerView`.
3. Campos novos devem ser **opcionais** (campanhas antigas precisam abrir).
4. Teste unitário (lógica) + teste de navegador (`browser-tests/harness.cjs` abre mestre + jogadores isolados).

## Estilo
Identificadores novos em português quando naturais; mensagens de UI em pt-BR; commits no imperativo em português. Não registre PII em logs, testes ou docs.

## Relato de resultados
Não afirme homologação em redes reais nem auditoria: os testes usam uma ponte local (e um teste WebRTC local). Diga o que foi e o que não foi verificado.
