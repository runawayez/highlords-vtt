# Guia do mestre

Você é a **autoridade** da mesa: a campanha vive no seu navegador, você valida tudo o que os jogadores fazem e escolhe o que cada um vê.

## 1. Criar a mesa

1. Abra o site e escolha a aba **Mestre**.
2. Dê um nome à campanha e clique em **Preparar minha mesa**.
3. Clique em **Copiar convite** e envie o link ao grupo.

Para continuar uma campanha: na mesma aba, use **Importar campanha .highlords** (arquivo) ou **Campanhas neste navegador** (autosave).

> Mantenha a aba aberta durante a sessão. Se ela fechar, a sessão online termina; basta reabrir a campanha e enviar um novo convite.

## 2. Preparar a cena

Painel lateral → aba **Mestre**:

- **Adicionar mapa** (PNG/JPEG/WebP até 6 MB). Cada cena tem as próprias dimensões (240–4096 px) e pode usar as da imagem.
- **Grade**: quadrada ou hexagonal; use *Grade* na barra inferior para alinhá-la a um mapa impresso (marque dois pontos e informe a distância em células).
- **Ferramentas** (barra à esquerda do mapa): mover, pincel, linha, retângulo, elipse, apagar, régua, revelar. Atalhos: `V B L R O E M F`.
- **Camadas**: mostre/oculte desenhos, tokens e grade; trave ou torne privada cada camada.
- **Cenas**: *+ Cena* cria outra; jogadores só recebem a cena ativa.
- **Preparar** (barra inferior) abre a biblioteca de mapas, modelos de token e encontros.

### Névoa de guerra
Ative a névoa **antes** de mostrar a cena e use *Revelar* para abrir áreas. Com a névoa ativa, o jogador só recebe a parte revelada do mapa. O que já foi enviado antes de ativar não pode ser desfeito.

## 3. Tokens

*Adicionar token* e arraste. Selecione um token para abrir as **propriedades rápidas**: nome, tamanho, controlador (quem pode movê-lo), **cor**, **imagem**, **condições**, ficha e recurso vinculados. `Shift` + clique seleciona vários para alinhar, distribuir ou excluir.

Um token vinculado a uma ficha mostra o retrato e uma barra do recurso escolhido (por exemplo, pontos de vida). Duplo clique abre a ficha. O vínculo **não** dá ao jogador acesso à ficha de outro.

## 4. Fichas

Aba **Fichas**: escolha um **modelo** (ou *Em branco*), dê um nome e **Criar ficha**. Atribua a ficha a um jogador no seletor da ficha. Detalhes, fórmulas e modelos em [Fichas e sistemas](FICHAS_E_SISTEMAS.md).

- **Ampliar**: visão ampla (Esc fecha). **Imprimir**: PDF da ficha.
- **Editar estrutura**: mostra as configurações de cada campo (renomear, mover, excluir, exibição, fórmula, "só mestre", "jogador pode editar").
- Campos *Só mestre* nunca são enviados ao jogador.
- **Exportar** (na barra da ficha) gera um `.ficha.json` que você pode importar em outra campanha.

## 5. Conduzir a sessão

- **Chat e dados** (aba Chat): bandeja de dados, `Vantagem`/`Desvantagem`, `Secreta` e comandos `/r`, `/gr`. Veja [Dados](DADOS.md).
- **Combate** (barra inferior): inclua tokens, role a iniciativa, avance turnos e rodadas.
- **Notas** e **Marcadores** privados por cena (compartilhe um marcador quando quiser).
- **Visão**: prévia exata do que um jogador específico recebe.
- **Apontar** (ou `Alt` + clique): mostra um ponto no mapa para todos.
- `Ctrl` + `K` busca qualquer comando.

## 6. Guardar a campanha

- O **autosave** salva no navegador, com checkpoints. O estado aparece no rodapé do painel.
- **Exportar** (cabeçalho) baixa o arquivo `.highlords`. **Faça isso ao fim de cada sessão** e guarde cópias fora do navegador: limpar os dados do site apaga o autosave.
- Ao trocar de navegador/domínio, as chaves de identidade dos jogadores não acompanham; use *Recuperar acesso* (aba Grupo) para transferir fichas e tokens com a confirmação da identidade por outro canal.

## Problemas comuns

| Sintoma | O que tentar |
| --- | --- |
| Jogador não consegue entrar | Confirme o convite; peça que tente outra rede (dados móveis). Não há servidor de retransmissão. |
| "Sem conexão com o mestre" para o jogador | Verifique se a sua aba continua aberta e online; o jogador reconecta sozinho em instantes. |
| Mapa não carrega | Use PNG/JPEG/WebP de até 6 MB. |
| Rolagem de ficha dá erro | Veja a mensagem (ela cita o campo); confira as fórmulas em *Editar estrutura*. |

## Paredes e visão dinâmica

1. **Névoa:** ative a névoa de guerra (aba *Mestre*).
2. **Paredes:** escolha a ferramenta **▮ Parede** (atalho `W`) e arraste para desenhar segmentos. Só você vê as paredes; os jogadores nunca as recebem. A **borracha** apaga uma parede e *Limpar paredes* apaga todas da cena (limite de 300 por cena).
3. **Visão:** selecione um token e informe o **Raio de visão** (em pixels do mapa, 0 a 2000). Com a névoa ativa, a área que o token enxerga é revelada em tempo real para os jogadores e as paredes bloqueiam a luz. Tokens de jogadores fora dessa área ficam ocultos.

Limites desta versão: a visão é compartilhada por todos os jogadores (não há visão individual), não acumula "exploração" (o que sai do campo de visão volta a ficar coberto; use *Revelar* para áreas permanentes) e não há portas ou luzes coloridas.

## Primeiros passos do mestre

Ao abrir uma mesa vazia aparece o cartão **Primeiros passos** (mapa, convite, ficha e token). Os passos se marcam sozinhos e **Dispensar** o esconde neste navegador.
