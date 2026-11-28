# Fichas e sistemas

O Highlords **não impõe** atributos nem regras. Uma ficha é uma lista de **campos livres**; os modelos de sistema são apenas atalhos opcionais que criam campos prontos. Depois de criada, a ficha é toda sua.

## Tipos de campo

| Tipo | Uso |
| --- | --- |
| Texto, Notas | Texto curto ou longo |
| Número | Valor numérico; pode mostrar **modificador** e ter uma **fórmula de rolagem** |
| Recurso (atual/máximo) | Vida, mana, sanidade…; mostra uma barra e pode ser ligado a um token |
| Lista | Checklist |
| Inventário | Itens com quantidade e observações |
| Retrato | Imagem pequena (64 px) |
| **Rolagem** | Botão 🎲 com uma fórmula (ataques, danos, testes) |

Cada campo tem **seção**, **visibilidade** (*Jogador e mestre* ou *Só mestre*) e **edição** (jogador pode ou não editar). Campos *Só mestre* não entram no que é enviado ao jogador. Limite: 80 campos por ficha, 40 fichas por campanha.

## Exibição de número

| Exibição | Mostra |
| --- | --- |
| Número simples | só o valor |
| Modificador d20 | `⌊(valor − 10) / 2⌋` ao lado (D&D, Pathfinder…) |
| Metade e quinto | `½` e `⅕` do valor (Call of Cthulhu e sistemas percentis) |

## Fórmulas de rolagem

Uma fórmula é uma [expressão de dados](DADOS.md) que pode citar outros campos **numéricos** pelo nome (sem diferenciar maiúsculas e acentos):

| Escreva | Vira |
| --- | --- |
| `{Força}` | o valor do campo Força (em recurso, o valor atual) |
| `{Força:mod}` | modificador d20 de Força |
| `{Perícia:meio}` / `{Perícia:quinto}` | metade / quinto |
| `{Agilidade:pool}` | `N d20` mantendo o maior (`2d20kl1`, o menor, se N = 0), como em Ordem Paranormal |
| `{valor}` / `{mod}` | o próprio campo (só em campos numéricos) |
| `[{Destreza}+{Briga}]d10>=6` | colchetes somam antes de rolar (reservas de dados) |

Exemplos: `1d20+{Força:mod}+{Bônus de proficiência}` · `{Luta}+1d6` · `[{Atributo}+{Habilidade}]d10>=8`.

Ao rolar, o chat mostra `Personagem · Campo · expressão → resultado`. Vantagem/Desvantagem e *Secreta* valem também aqui, e o valor usado é o que está na tela (inclusive rascunhos ainda não enviados). Erros citam o campo problemático e **nada** vai ao chat.

## Modelos incluídos

| Modelo | Sistema |
| --- | --- |
| Ficha básica | qualquer |
| D&D 5ª edição | atributos com modificador, salvaguardas, 18 perícias, ataques, magias |
| Tormenta20 | atributos, PV/PM, 29 perícias, ataques |
| Ordem Paranormal | atributos em dados, 28 perícias com `{atributo:pool}`, PV/SAN/PE |
| Call of Cthulhu 7ª | características e perícias percentuais com ½ e ⅕, sanidade e sorte |
| Cyberpunk RED | 10 estatísticas, ~50 perícias ligadas à estatística (`1d10!+perícia+estatística`), PV, humanidade, armadura, cyberware |
| Pathfinder 2ª edição | modificadores, CA, PV, testes, Percepção, 16 perícias com bônus total |
| Savage Worlds | atributos e perícias como tipo de dado (`1d{valor}!`), dado selvagem, ferimentos, bênçãos |
| Shadowrun | atributos, perícias com reserva `[perícia+atributo]d6>=5`, dano físico e atordoante |
| Blades in the Dark | 12 ações (`{valor}d6kh1`), estresse, trauma, dano |
| Powered by the Apocalypse | estatísticas `2d6+valor`, ferimentos, experiência, movimentos |
| Year Zero (Alien e afins) | 4 atributos, 12 perícias com `[perícia+atributo]d6>=6`, estresse e saúde |
| GURPS | ST/DX/IQ/HT, secundárias, `3d6` para comparar com o nível |
| Fate | abordagens, `4dF`, estresse, consequências, destino |
| Reserva de d10 (Mundo das Trevas) | atributos, habilidades e reservas `…d10>=6` editáveis |
| OSR clássico | seis atributos, CA, jogadas de proteção |
| NPC / monstro | ficha rápida com campos **só do mestre** |

Os modelos contêm apenas nomes de campos e fórmulas; nenhum texto de livro de regras.

## Compartilhar fichas

*Exportar* gera um `.ficha.json` **sem IDs nem dono**. *Importar ficha* (mestre) valida o arquivo (tipos, tamanhos, retratos, fórmulas) e cria uma nova ficha. Vale como biblioteca pessoal de personagens e NPCs entre campanhas.

## Contribuindo com um modelo

É a contribuição mais simples e mais útil. Tudo fica em `p2p/assets/sheet-templates.js`:

1. Adicione um objeto à lista `MODELOS`:
   ```js
   {
     id: 'meu-sistema',            // único, minúsculas e hífens
     nome: 'Meu Sistema',          // aparece no seletor
     sistema: 'Meu Sistema 2ª ed.',
     descricao: 'Uma frase sobre o que o modelo traz.',
     campos: [
       ...secao('Atributos', [num('Vigor', 2, { roll: '2d6+{valor}' })]),
       ...secao('Estado', [rec('Pontos de vida', 10, 10)]),
     ],
   }
   ```
   Construtores: `texto`, `nota`, `num(nome, valor, {display, roll})`, `rec(nome, atual, max)`, `inv`, `rolagem(nome, formula)`, `retrato`, e `secao(nome, campos)` para agrupar.
2. Rode `npm test`. `tests/sheet-model.test.js` confere automaticamente que o modelo constrói campos válidos, sem nomes repetidos, **e que toda fórmula resolve e rola**.
3. Não copie texto de livros: use só nomes de campos e fórmulas.
4. Abra o PR descrevendo o sistema.

## Para desenvolvedores

- `p2p/assets/sheet-model.js`: validação de valores, `resolverFormula`, importar/exportar (puro, testado em Node).
- `p2p/assets/sheet-templates.js`: dados dos modelos.
- `p2p/assets/sheets.js`: editor, rascunhos e conflitos por campo. `sheet-view.js`: visão ampla, impressão e importação.
- Ações do host: `character:add` (com `template`), `character:import`, `character:remove`, `character:field:*`.

## Ações sobre a ficha em foco (mestre)

Na aba **Fichas**: a lista de fichas no topo escolhe qual aparece (só uma por vez), e a barra logo abaixo, dividida em *Ficha* e *Rolagens*, age sobre ela. O mestre pode **renomear**, **duplicar**, **exportar**, **zerar valores** (mantém a estrutura e a descrição; recursos voltam ao máximo) e **excluir**. Depois de excluir, o botão **Desfazer** aparece por 15 segundos e restaura a ficha (sem dono e sem vínculo com tokens). Jogadores não veem essas ações.
