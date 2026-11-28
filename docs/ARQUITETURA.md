# Arquitetura

O Highlords VTT é um **site estático** (HTML + CSS + JavaScript puros, sem build) servido da pasta `p2p/`. O navegador do **mestre** guarda o estado da campanha e é a autoridade; os jogadores se conectam a ele por **WebRTC** (PeerJS só faz o aperto de mão inicial).

```text
Jogador ──ação──▶ Mestre (valida, aplica, grava) ──projeção por jogador──▶ Jogadores
                      │
                      ├─ autosave (IndexedDB) e checkpoints
                      └─ exportação .highlords
```

## Mapa do código

| Arquivo (`p2p/`) | Responsabilidade |
| --- | --- |
| `index.html` | Markup da home e da mesa; **núcleo**: estado, `apply()` (todas as ações), `playerView()` (projeção), rede, identidade, persistência, ZIP |
| `assets/dice.js` | Motor de dados (puro) |
| `assets/dice-ui.js` | Bandeja de dados, comandos `/r`, vantagem, secreta |
| `assets/sheet-model.js` | Validação de campos, fórmulas, importar/exportar ficha (puro) |
| `assets/sheet-templates.js` | Modelos de ficha por sistema (dados puros) |
| `assets/sheets.js` | Editor de fichas, rascunhos, versões por campo e conflitos |
| `assets/sheet-view.js` | Visão ampla, impressão, importação/exportação de ficha |
| `assets/session-model.js` | Modelo puro: biblioteca, notas, marcadores, combate, grade, aparência de token |
| `assets/session-actions.js` | Ações atômicas da preparação (`table:*`) |
| `assets/session.js` | Interface de preparação e sessão (biblioteca, propriedades rápidas, combate) |
| `assets/token-style.js` | Cor, imagem e condições do token; apontar no mapa |
| `assets/vision.js` | Modelo puro: paredes, polígono de visão por ray casting e pertinência de ponto |
| `assets/conexao.js` | Ajuda de conexão: teste de rede (STUN), faixa de diagnóstico e aviso ao mestre |
| `assets/onboarding.js` | Cartão "Primeiros passos" do mestre |
| `assets/mobile.js` / `mobile.css` | Vistas do painel no celular e zoom por pinça |
| `assets/pwa.js` e `sw.js` | Registro do service worker (rede primeiro, cache de reserva) |
| `assets/sync.js` | Diferenças (deltas) por destinatário com recuperação por snapshot |
| `assets/workspace.js` · `release11.js` · `terminal.js` · `home.js` | Composição da mesa, interação do mapa, home e preferências visuais |
| `assets/vendor/peerjs.min.js` | PeerJS 1.5.5 (MIT), versionado |

Módulos "puros" (sem DOM) expõem `module.exports` e têm testes em `tests/`; os demais são scripts clássicos que compartilham o escopo global.

## Fluxo de uma ação

1. A interface chama `dispatch(action, payload)`.
2. **Mestre**: `apply()` direto. **Jogador**: envia `{kind:'action', action, payload}` ao host.
3. O host limita frequência e tamanho (`acceptGuestAction`) e `apply()` valida **quem** pode fazer **o quê** (dono do token, dono da ficha, camada travada, tipo e tamanho de cada campo). Esconder um botão não é proteção.
4. `update()` altera o estado, marca a revisão, agenda o autosave e envia a cada jogador a sua **projeção**.

### Ações principais

`token:*`, `move`, `draw*`, `fog:*`, `scene:*`, `chat`, `roll`, `ping`, `character:*` (`add`, `import`, `remove`, `update`, `field`, `field:add|configure|order|remove`, `assign`, `rename`, `duplicate`), `layer:*`, `grid:*`, `table:*` (biblioteca, notas, marcadores, combate), `identity:transfer`.

## Projeção por jogador (`playerView`)

O jogador **nunca** recebe o estado interno. Ele recebe: a cena ativa; tokens visíveis (e revelados, se houver névoa); desenhos/mapa conforme a névoa e as camadas privadas (com névoa ativa, uma **imagem rasterizada** só das áreas reveladas, nunca o mapa original); suas fichas sem campos *Só mestre*; o chat sem rolagens secretas alheias; e marcadores compartilhados. Notas privadas, biblioteca e cenas futuras ficam de fora.

## Sincronização

`sync.js` compara a projeção nova com a última enviada **àquela conexão** e envia só a diferença (tokens alterados, campos de ficha alterados). Há sequência por conexão e recuperação por snapshot completo em caso de lacuna ou incompatibilidade. As chaves sincronizáveis são listas brancas (`SYNC_FIELDS`, `CHARACTER_SYNC_KEYS`, `FIELD_SYNC_KEYS`): **ao criar uma propriedade nova de ficha ou campo, inclua-a ali**, senão ela não chega aos jogadores em deltas.

## Identidade

Cada navegador gera um par ECDSA P-256 (chave privada não exportável, em IndexedDB). Ao entrar, o jogador assina um desafio do mestre. A campanha guarda só chaves públicas (confiança no primeiro uso, TOFU). Trocar de navegador exige reatribuição pelo mestre (*Recuperar acesso*).

## Persistência

IndexedDB do mestre: último estado e até 5 checkpoints **por campanha**, rascunhos pendentes por campanha e identidade. O arquivo `.highlords` ([formato](FORMATO_HIGHLORDS.md)) é o backup independente.

## Rede

PeerJS Cloud para sinalização; STUN público; **TURN desativado** (`api/turn.js` responde sempre 503). Limites do host: 8 conexões simultâneas, 15 ações/s por conexão, 10–12 KB por ação.

## Testes

| Camada | Onde | O que cobre |
| --- | --- | --- |
| Unitários (Node) | `tests/` | dados, fórmulas e modelos de ficha, modelo de sessão, deltas, TURN desativado |
| Navegador | `browser-tests/*.spec.cjs` | mesa completa com Chromium; `harness.cjs` abre **mestre + N jogadores em contextos isolados** com uma ponte no lugar do PeerJS |
| WebRTC real | `webrtc-local.spec.cjs` | DataChannel entre dois contextos |

`npm run check` valida a sintaxe de todos os scripts, inclusive o `<script>` inline. O CI (`.github/workflows/ci.yml`) roda tudo a cada PR.

### O que os testes não provam

Eles não substituem a homologação entre redes físicas diferentes, a auditoria externa de segurança nem avaliação com leitores de tela.

## Decisões que não mudam sem discussão

Sem contas nem servidor de campanhas · TURN desativado · independente de sistema · paleta preta/vermelha (Orbitron + JetBrains Mono locais) · nenhuma dependência de produção por CDN.
