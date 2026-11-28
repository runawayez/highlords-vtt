# Política de segurança

## Reportar uma vulnerabilidade

Use o **[relato privado de vulnerabilidades do GitHub](https://github.com/runawayez/highlords-vtt/security/advisories/new)**. Não abra uma issue pública para falhas que permitam, por exemplo, ver dados de outros jogadores, se passar por outro participante ou executar código no navegador de alguém.

Inclua: o que você encontrou, passos para reproduzir, navegador/sistema e o impacto que você enxerga. Não anexe campanhas com dados pessoais.

## Modelo de ameaças (resumo)

- O navegador do **mestre é a autoridade**. Ele valida cada ação recebida dos jogadores e envia a cada participante apenas a *projeção* autorizada do estado.
- Não há servidor de campanhas: o serviço de sinalização do PeerJS só ajuda a abrir a conexão WebRTC.
- A identidade de jogador usa chaves ECDSA P-256 geradas no navegador (confiança no primeiro uso, TOFU).
- **TURN está desativado por decisão do projeto**; o tráfego é direto entre navegadores, com STUN público.

## Limites conhecidos

Os limites estão descritos no [README](README.md#limitações-conhecidas). Em especial: o projeto não passou por auditoria externa; conteúdo já enviado a um navegador (por exemplo, um mapa antes de ativar a névoa) não pode ser revogado; e não use a plataforma para segredos críticos.

## Versões suportadas

Apenas a versão publicada em [highlords-vtt.vercel.app](https://highlords-vtt.vercel.app) (última release do GitHub) recebe correções.
