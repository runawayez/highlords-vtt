<div align="center">

<img src="p2p/assets/highlords-mark.svg" alt="Highlords VTT" width="96">

# Highlords VTT

**Sua mesa. Suas regras. Suas histórias.**

Mesa virtual de RPG **gratuita**, **sem conta** e **para qualquer sistema**, direto no navegador.

[**▶ Abrir a mesa**](https://highlords-vtt.vercel.app) · [Guia do mestre](docs/GUIA_DO_MESTRE.md) · [Guia do jogador](docs/GUIA_DO_JOGADOR.md) · [Documentação](docs/README.md) · [Reportar problema](https://github.com/runawayez/highlords-vtt/issues/new/choose)

[![CI](https://github.com/runawayez/highlords-vtt/actions/workflows/ci.yml/badge.svg)](https://github.com/runawayez/highlords-vtt/actions/workflows/ci.yml)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-ed1742)](LICENSE)
[![Versão](https://img.shields.io/github/v/release/runawayez/highlords-vtt?color=ed1742&label=vers%C3%A3o)](https://github.com/runawayez/highlords-vtt/releases)

<img src="docs/img/mesa.png" alt="Mesa do Highlords VTT com mapa, tokens, chat e rolagens" width="860">

</div>

---

## Em 30 segundos

| Quem | O que fazer |
| --- | --- |
| **Mestre** | Abra o [site](https://highlords-vtt.vercel.app) → aba **Mestre** → dê um nome à campanha → **Preparar minha mesa** → **Copiar convite** e mande ao grupo. |
| **Jogador** | Abra o link do mestre → escolha um apelido → **Sentar à mesa**. |

Sem cadastro, sem instalação. O navegador do mestre precisa ficar aberto durante a sessão, e a campanha é dele: **exporte um arquivo `.highlords`** de vez em quando para guardar a história.

## O que tem na mesa

- **Mapas e cenas**: várias cenas, grade quadrada ou hexagonal calibrável, zoom, régua, desenho livre e formas, camadas com visibilidade/bloqueio/privacidade, *apontar no mapa* (Alt + clique).
- **Névoa de guerra**: com a névoa ativa, o jogador recebe só a parte revelada do mapa.
- **Tokens**: cor, imagem, 12 condições genéricas, barra de recurso ligada à ficha, seleção em grupo, alinhar/distribuir, transferir entre cenas, controle por jogador.
- **Fichas para qualquer sistema**: campos livres (texto, número, recurso, lista, inventário, retrato, **rolagem**), com [modelos opcionais](docs/FICHAS_E_SISTEMAS.md) de D&D 5e, Pathfinder 2e, Cyberpunk RED, Tormenta20, Ordem Paranormal, Call of Cthulhu 7e, Shadowrun, Savage Worlds, Blades in the Dark, PbtA, Year Zero, GURPS, Fate, Mundo das Trevas, OSR e NPC. Clique no dado da perícia para rolar. Visão ampla, impressão/PDF, exportar e importar ficha.
- **Dados universais**: `2d20kh1`, `4d6dl1`, `d%`, `4dF`, `6d10>=8`, `3d6!`… com **rolagem secreta** e comandos `/r`. [Notação completa](docs/DADOS.md).
- **Combate**: iniciativa, turnos e rodadas sem regras de sistema.
- **Preparação**: biblioteca de mapas, modelos de token e encontros; notas privadas e marcadores por cena; prévia do que cada jogador vê; busca de comandos (Ctrl + K).
- **Backup e portabilidade**: autosave com checkpoints no navegador e arquivo `.highlords` (ZIP com cenas, fichas e imagens).

<details>
<summary><b>Mais imagens</b></summary>

<img src="docs/img/ficha.png" alt="Ficha de D&D 5e em tela ampla" width="860">
<img src="docs/img/home.png" alt="Página inicial" width="860">

</details>

## Dados em uma tabela

| Escreva | Significa |
| --- | --- |
| `1d20+5 ataque` | rola e coloca o rótulo "ataque" |
| `2d20kh1` / `2d20kl1` | vantagem / desvantagem |
| `4d6dl1` | descarta o menor dado |
| `d%` | percentil |
| `4dF` | dados Fate |
| `6d10>=8` | conta sucessos (reserva de dados) |
| `3d6!` | dados que explodem |
| `/gr 1d20` | rolagem **secreta** (só você e o mestre veem) |

## Como funciona

```text
        Navegador do mestre
   (guarda a campanha e valida tudo)
                │
   WebRTC (conexão direta, P2P)
      ┌─────────┼─────────┐
 Jogador A   Jogador B   Jogador C
```

- **Frontend estático** (HTML, CSS e JavaScript puros, sem build), publicado na Vercel a partir de [`p2p/`](p2p).
- **PeerJS** só para o primeiro aperto de mão; os dados trafegam por WebRTC. O PeerJS é versionado dentro do repositório.
- **Sem TURN** (decisão do projeto): apenas STUN público. Em redes muito restritivas a conexão direta pode falhar.
- **O mestre é a autoridade**: cada ação é validada por ele e cada jogador recebe apenas a projeção do que pode ver.
- **Sem login e sem banco central**: a campanha vive no navegador do mestre (IndexedDB) e no arquivo que ele exporta.

Detalhes: [Arquitetura](docs/ARQUITETURA.md) · [Formato `.highlords`](docs/FORMATO_HIGHLORDS.md).

## Limitações conhecidas

- **Conectividade**: sem relay, certas combinações de NAT/firewall impedem a conexão. Tente outra rede (por exemplo, dados móveis).
- **Sessão**: se o mestre fechar a aba, a sessão online termina (a campanha continua salva).
- **Capacidade**: até 8 jogadores conectados ao mesmo tempo, além do mestre.
- **Identidade**: confiança no primeiro uso (TOFU). Ao trocar de navegador, o mestre reatribui as fichas (há ferramenta assistida).
- **Privacidade do mapa**: ative a névoa **antes** de mostrar a cena; o que já foi enviado não pode ser revogado.
- **Armazenamento local**: o navegador pode apagar dados. **Exporte backups.**
- **Maturidade**: a suíte automatizada é ampla, mas o projeto **não passou por auditoria externa** de segurança/acessibilidade nem por homologação em muitas redes físicas. Evite material sigiloso. Veja a [análise de lançamento](docs/ANALISE_LANCAMENTO.md).

## Desenvolvimento

```bash
git clone https://github.com/runawayez/highlords-vtt.git
cd highlords-vtt
npm ci
npm start              # http://localhost:8000
```

```bash
npm run check          # sintaxe de todos os scripts
npm test               # testes unitários (Node 20+)
npx playwright install chromium
npm run test:e2e       # testes de navegador (mestre e jogadores isolados)
```

### Mapa do repositório

```text
p2p/                  aplicação publicada (a Vercel serve esta pasta)
  index.html          núcleo: estado, autoridade do mestre, rede, persistência
  assets/             módulos: dice, sheet-model, sheet-templates, sheets, session…
  assets/vendor/      PeerJS (MIT), versionado
tests/                testes unitários (lógica pura)
browser-tests/        testes de navegador (Playwright)
docs/                 guias, arquitetura, formatos e notas de versão
api/turn.js           endpoint de TURN, mantido desligado (503)
scripts/              servidor de desenvolvimento e verificação de sintaxe
```

## Documentação

Tudo está em **[docs/README.md](docs/README.md)**: guias do mestre e do jogador, dados, fichas e sistemas, arquitetura, formato de arquivo, direção visual e histórico de versões.

## Contribuir

Contribuições são bem-vindas: **um modelo de ficha do seu sistema favorito** é a forma mais simples e útil de começar ([como](docs/FICHAS_E_SISTEMAS.md#contribuindo-com-um-modelo)). Leia [CONTRIBUTING.md](CONTRIBUTING.md). Vulnerabilidades: [SECURITY.md](SECURITY.md). **Não publique campanhas com dados privados em issues.**

## Roadmap

- [x] 1.0: núcleo P2P, cenas, tokens, fichas, ZIP v3, identidade assinada
- [x] 1.1: biblioteca de campanhas, rascunhos persistentes, preparação e combate
- [x] **1.2**: dados universais, fichas por sistema, tokens com condições, nova home e documentação
- [ ] Paredes e iluminação dinâmica · ordenação de objetos por camada
- [ ] Mais modelos de sistema (contribuições bem-vindas)
- [ ] Testes em redes reais independentes e auditoria de acessibilidade

## Licença

[MIT](LICENSE): use, copie, modifique e distribua livremente. O PeerJS (`p2p/assets/vendor/`) mantém a própria licença MIT e as fontes (`p2p/assets/fonts/`) a licença OFL.

<div align="center">

**Abra a mesa. Convide seus amigos. Jogue.**

[**Jogar gratuitamente**](https://highlords-vtt.vercel.app)

</div>
