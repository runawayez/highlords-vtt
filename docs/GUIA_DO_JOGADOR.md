# Guia do jogador

## Entrar

1. Abra o link que o mestre enviou (ou abra o site e cole o convite).
2. Escolha um apelido e clique em **Sentar à mesa**.
3. Aguarde a mensagem de sincronização. Pronto.

Sem conta. Se a conexão cair, o Highlords tenta reconectar sozinho e **seus rascunhos de ficha continuam neste navegador**.

## O que você vê e faz

- **Mapa**: arraste para mover a câmera, role para dar zoom. Você só move os tokens que o mestre atribuiu a você.
- **Apontar**: botão *Apontar* (ou `Alt` + clique) mostra um ponto no mapa para todos.
- **Chat e dados**: escreva uma mensagem ou role. `/r 1d20+5 ataque` rola; `/gr 1d20` faz uma rolagem **secreta** (só você e o mestre veem). A notação completa está em [Dados](DADOS.md).
- **Ficha**: aba *Fichas*. Edite os campos que o mestre liberou. As alterações são enviadas sozinhas após uma pausa na digitação (o `↵` envia na hora). Clique no 🎲 de uma perícia para rolar usando os valores da ficha.
  - **Ampliar** abre a ficha em tela ampla; **Imprimir** gera um PDF.
  - Se o mesmo campo mudou em outro lugar, o Highlords mostra um aviso e você escolhe entre *Aplicar meu rascunho* e *Usar valor recebido*.
- **Vantagem/Desvantagem**: ligue antes de rolar um d20; também vale para rolagens da ficha.

## Se algo der errado

| Sintoma | O que fazer |
| --- | --- |
| Não consigo entrar | Tente outra rede (dados móveis) ou outro navegador. Peça ao mestre para confirmar que a aba dele está aberta. |
| "Sem conexão" | Aguarde alguns segundos; o cliente reconecta sozinho. Seus rascunhos ficam guardados. |
| Não vejo minha ficha | O mestre precisa atribuí-la a você. Se você trocou de navegador, ele deve usar *Recuperar acesso*. |
| Perdi a identidade ao limpar os dados do navegador | Avise o mestre: ele transfere sua ficha para o novo navegador. |

## Privacidade

Você só recebe do mestre o que ele deixou você ver (cena atual, suas fichas, tokens visíveis). Ninguém precisa de conta e nada é guardado em servidor.

## No celular e como app

- **Vista:** o botão ao lado de "Início" alterna entre *Mapa + painel*, *Só painel* (chat e ficha em tela cheia) e *Só mapa*.
- **Mapa:** arraste com um dedo para mover e use dois dedos (pinça) para dar zoom.
- **Instalar:** no Chrome/Edge use "Instalar app"; no iPhone, Compartilhar → "Adicionar à Tela de Início". O app instalado abre em tela cheia e carrega mais rápido, mas **a mesa continua precisando de internet** (a conexão é direta com o mestre).

## Não consigo entrar na mesa

1. Na tela de entrada, clique em **Testar minha conexão**. Ele consulta servidores STUN públicos (os mesmos que a mesa já usa) e diz se a sua rede permite conexão direta.
2. Se a conexão falhar, uma faixa vermelha explica o provável motivo: mestre offline, sem internet, ou rede que bloqueia conexões entre pessoas (alguns planos 4G/5G, Wi-Fi de empresa ou escola, VPN). Troque de rede (Wi-Fi ↔ dados móveis) ou desligue a VPN e use **Tentar agora**.
3. **Copiar diagnóstico** gera um texto sem código de mesa e sem nomes, que pode ser colado numa issue ou enviado ao mestre.

O Highlords VTT não usa servidor de retransmissão (TURN): quando a rede bloqueia a conexão direta, a única saída é trocar de rede.
