# Dados

O motor de dados (`p2p/assets/dice.js`) é independente de sistema. O **mestre sorteia** (gerador criptográfico, sem viés de módulo) e publica o resultado no chat para todos.

## Como rolar

- **Bandeja**: d4, d6, d8, d10, d12, d20, d% e dF (4dF) rolam na hora.
- **Campo de expressão** + *Rolar dados*: qualquer expressão abaixo.
- **Chat**: `/r expressão rótulo`. Exemplo: `/r 1d20+5 furtividade`.
- **Ficha**: o 🎲 de uma perícia ou ataque rola a fórmula do campo (veja [Fichas e sistemas](FICHAS_E_SISTEMAS.md)).
- **Vantagem / Desvantagem**: botões ao lado do campo; transformam um `1d20` isolado em `2d20kh1` / `2d20kl1`.
- **Secreta**: caixa *Secreta* ou `/gr`. Só o autor e o mestre recebem a mensagem. Uma rolagem secreta do **mestre** não chega a nenhum jogador.
- `/ajuda` mostra um resumo no próprio chat.

## Notação

| Escreva | Significa | Exemplo |
| --- | --- | --- |
| `XdY` | X dados de Y faces | `3d6` |
| `dY` | um dado | `d20` |
| `d%` | percentil (1–100) | `d%` |
| `XdF` | dados Fate/Fudge (−1, 0, +1) | `4dF` |
| `+ − * /` e `( )` | contas (a divisão arredonda para baixo) | `(1d4+1)*2` |
| `khN` ou `kN` | mantém os N maiores | `2d20kh1` (vantagem) |
| `klN` | mantém os N menores | `2d20kl1` (desvantagem) |
| `dhN` / `dlN` | descarta os N maiores / menores | `4d6dl1` |
| `!` | explode no valor máximo | `3d6!` |
| `!>=N` | explode a partir de N | `5d10!>=9` |
| `rN` | refaz uma vez os dados com valor ≤ N | `4d6r1` |
| `>=N` `<=N` `>N` `<N` `=N` | conta sucessos | `6d10>=8` |
| `fN` | com sucessos, cada dado ≤ N subtrai 1 | `8d10>=6f1` |

Depois da expressão, o texto que sobra vira **rótulo**: `1d20+5 ataque com a espada`.

## Como o resultado aparece

```text
🎲 ataque · 2d20kh1+5 → [(7), 18] + 5 = 23
🎲 4d6dl1 → [3, 5, 6, (1)] = 14
🎲 6d10>=8 → [9, 8, 2, 10, 1, 7] = 3 sucessos
🎲 1d20 → [20] = 20 · 20 natural!
```

Dados entre parênteses foram descartados; `!` marca dado extra de explosão. Um único d20 mantido com 20 ou 1 recebe a marca *natural*.

## Limites

100 dados por termo, 300 no total (explosões incluídas), 2 a 1000 faces, números até 1.000.000, expressão com até 120 caracteres. Expressões fora dos limites mostram um aviso e **não** vão ao chat.

## Para desenvolvedores

`HLDice.rolar(texto, rng?)` nunca lança: devolve `{ ok, total, expressao, rotulo, detalhe, … }` ou `{ ok:false, erro }`. O `rng` é injetável (veja `tests/dice.test.js`). O host recebe a ação `roll` com `{ expr, label?, secret? }`, valida a expressão com o mesmo motor e publica `HLDice.formatar(resultado)`.
