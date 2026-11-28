# Changelog

Formato inspirado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/). Notas completas em [docs/releases](docs/releases).

## [Não lançado]

- **Paredes e visão dinâmica:** ferramenta *Parede*, raio de visão por token e névoa revelada em tempo real, bloqueada pelas paredes (cálculo no mestre; jogadores não recebem as paredes). Lógica pura em `vision.js` com testes.
- **Primeiros passos do mestre:** cartão com 4 passos que se marcam sozinhos.
- **Limpeza:** removido CSS morto da antiga página inicial.

- **Novos modelos de ficha (8):** Cyberpunk RED, Pathfinder 2e, Savage Worlds, Shadowrun, Blades in the Dark, PbtA, Year Zero e GURPS (total de 17).
- **Ajuda de conexão:** "Testar minha conexão" na entrada, faixa com a causa provável quando a mesa não conecta, diagnóstico copiável sem dados pessoais, e aviso ao mestre ao fechar a aba com jogadores conectados.

- **PWA:** manifesto, ícones (incluindo mascarável), `theme-color` e service worker (rede primeiro, cache de reserva). O Highlords VTT pode ser instalado e a home abre sem rede; a mesa continua exigindo conexão P2P.
- **Celular:** botão de vista (mapa + painel, só painel, só mapa), zoom por pinça no mapa, alvos de toque de 44 px, campos com fonte de 16 px (sem zoom automático do iOS) e áreas seguras.

- Nova marca: hexágono com um H e uma gema, no lugar do cálice (navbar, favicon e README).

- Aba Fichas reorganizada: lista de fichas (uma por vez), barra única de ações agrupada em *Ficha* e *Rolagens*, criação/importação recolhidas em "Nova ficha" e botões duplicados removidos do cartão.

- O efeito CRT (scanlines) agora vem **desativado** por padrão; a escolha continua salva no navegador.
- Barra da ficha ganha ações do mestre sobre a ficha em foco: renomear, duplicar, exportar, **zerar valores**, **excluir** e **desfazer a exclusão** (15 s).
- Fluxograma "Como funciona" redesenhado: rótulo legível e caixa do mestre mais larga.

## [1.2.0] — 2026-11-28

### Adicionado
- Motor de dados universal, rolagem secreta, bandeja de dados e comandos `/r`, `/gr`, `/ajuda`.
- Modelos de ficha por sistema, campo *Rolagem*, fórmulas, visão ampla, impressão, exportar/importar e excluir ficha.
- Cor, imagem e condições de token; apontar no mapa.
- Nova página inicial com navbar, seções explicativas e FAQ.
- Licença MIT, guias, arquitetura, formato de arquivo, `CONTRIBUTING`, `SECURITY`, modelos de issue/PR.

### Alterado
- PeerJS passa a ser servido pelo próprio site. Limite de campos por ficha: 40 → 80.
- CI único com `npm ci`; scripts `npm start/check/test/test:e2e`.

### Removido
- Protótipo legado em Node (`server.js`, `public/`).

## [1.1.0] — 2026-10
Biblioteca de campanhas, rascunhos persistentes, dimensões por cena, preparação e combate. Veja [1.1](docs/releases/1.1.md).

## [1.0.0] — 2026-10-21
Lançamento do núcleo P2P. Veja [1.0](docs/releases/1.0.md).
