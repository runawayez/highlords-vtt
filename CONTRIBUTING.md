# Contribuindo com o Highlords VTT

Obrigado por querer ajudar! O Highlords VTT é software livre sob a [licença MIT](LICENSE).

## Princípios que não mudam

1. **Gratuito, sem conta e sem servidor de campanhas.** A campanha pertence ao mestre.
2. **Independente de sistema.** Regras de um RPG específico entram como *modelos opcionais*, nunca como imposição do núcleo.
3. **O mestre é a autoridade.** O host valida tudo; esconder um botão no cliente não é proteção.
4. **TURN permanece desativado** até decisão explícita do projeto.
5. **Sem dependências pesadas.** A aplicação é HTML/CSS/JavaScript puros, sem build. Dependências de produção entram *versionadas dentro do repositório* (veja `p2p/assets/vendor/`), nunca por CDN.

## Preparar o ambiente

Requisitos: **Node.js 20+**.

```bash
git clone https://github.com/runawayez/highlords-vtt.git
cd highlords-vtt
npm ci
npm start            # http://localhost:8000
```

Testes:

```bash
npm run check                      # sintaxe de todos os scripts
npm test                           # testes unitários (Node)
npx playwright install chromium    # uma vez
npm run test:e2e                   # testes de navegador (mesa completa)
```

## Fluxo de trabalho

1. Abra uma issue (ou comente em uma existente) descrevendo a situação de mesa que você quer resolver.
2. Crie uma branch a partir de `main`: `feat/…`, `fix/…`, `docs/…`.
3. Faça mudanças pequenas e focadas, **com testes**: lógica pura vai em `tests/` (Node); fluxos de interface vão em `browser-tests/` (Playwright).
4. Abra o PR preenchendo o checklist. O CI precisa passar.

Mensagens de commit: no imperativo, em português, descrevendo o *porquê* quando não for óbvio.

## Onde mexer

O mapa do código está em [docs/ARQUITETURA.md](docs/ARQUITETURA.md). Para adicionar um **modelo de ficha de um sistema de RPG**, veja [docs/FICHAS_E_SISTEMAS.md](docs/FICHAS_E_SISTEMAS.md) — é a contribuição mais simples e mais útil.

## Segurança e privacidade

Nunca inclua dados pessoais reais em issues, testes ou capturas de tela. Falhas de segurança: veja [SECURITY.md](SECURITY.md).
