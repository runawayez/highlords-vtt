# Análise de lançamento

Este documento responde: **o que significa "lançado" para o Highlords VTT, o que faltava e o que ainda falta?** Ele é honesto de propósito: lançar não é declarar perfeição.

## Critérios de "lançado"

Uma mesa gratuita e sem conta está lançada quando **mestre e jogadores completam uma sessão inteira sem ajuda técnica**, com a campanha segura nas mãos do mestre, para o sistema que escolherem.

| Critério | Estado na 1.2 |
| --- | --- |
| Entrar na mesa sem conta, por convite | ✅ |
| Conduzir sessão: mapa, cenas, névoa, tokens, chat, combate | ✅ |
| **Servir a qualquer sistema** (dados e fichas) | ✅ novo na 1.2 |
| Campanha do mestre portátil e recuperável | ✅ `.highlords` + autosave + checkpoints |
| Sem dependência de terceiros para abrir a página | ✅ PeerJS agora é local; sinalização continua externa |
| Home que explica o produto e seus limites | ✅ novo na 1.2 |
| Documentação para mestres, jogadores e contribuidores | ✅ novo na 1.2 |
| Licença livre | ✅ MIT |
| Testes automatizados de regressão | ✅ unitários + navegador com vários clientes |
| Homologação em redes físicas independentes | ❌ pendente |
| Auditoria externa de segurança e acessibilidade | ❌ pendente |

## Lacunas encontradas na análise e como foram tratadas

| Lacuna | Gravidade | Tratamento na 1.2 |
| --- | --- | --- |
| Dados só aceitavam `NdX±K` (sem vantagem, Fate, percentil, reservas) | Alta (bloqueia sistemas) | Motor de dados universal ([Dados](DADOS.md)) |
| Sem rolagem secreta do mestre | Alta | `/gr` e caixa *Secreta*, filtrada na projeção |
| Ficha era só um construtor de blocos, sem modelos nem rolagem, ilegível com muitos campos | Alta (ficha pendente) | Modelos por sistema, fórmulas, visão ampla, impressão, importar/exportar |
| Não era possível excluir uma ficha | Média | `character:remove` com desvínculo de tokens |
| Tokens eram só círculos | Média | Cor, imagem, condições |
| Sem como apontar um lugar no mapa | Média | Apontar (efêmero) |
| PeerJS carregado de CDN, sem SRI | Média (cadeia de suprimentos e disponibilidade) | Versionado em `p2p/assets/vendor` |
| Protótipo legado confundia `npm test` | Baixa | Removido (histórico do Git preserva) |
| Sem licença | Alta para uso livre | MIT |
| Home sem explicação e sem navegação | Média | Navbar e seções |
| Documentação dispersa e histórica | Média | Índice e guias |

## O que ainda falta (não bloqueia o uso, mas é honesto dizer)

1. **Conectividade**: sem TURN, redes restritivas podem impedir a entrada. Reavaliar só por decisão explícita do projeto.
2. **Homologação real**: sessões com jogadores em operadoras e redes diferentes, documentadas.
3. **Acessibilidade**: foco, nomes e teclado foram cuidados e testados, mas falta teste com leitor de tela e revisão de contraste formal.
4. **Auditoria de segurança** independente do modelo de autoridade, do TOFU e dos parsers (ZIP, fichas).
5. **Mapa**: paredes e iluminação dinâmica; ordenação de objetos por camada.
6. **Escala**: campanhas muito grandes e mapas pesados não foram medidos.
7. **Mais modelos de sistema**: contribuições da comunidade.
8. **Idiomas**: a interface está em português do Brasil.

## Como decidir o próximo passo

Prioridade para o que **evita perda de dados** e o que **impede alguém de entrar na mesa**, depois o que amplia sistemas, depois o resto.
