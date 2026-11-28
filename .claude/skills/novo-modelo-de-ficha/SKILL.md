---
name: novo-modelo-de-ficha
description: Cria um modelo de ficha (template) de um sistema de RPG para o Highlords VTT. Use quando pedirem para adicionar um sistema, ficha ou modelo ao projeto.
---

# Novo modelo de ficha

1. Leia `docs/FICHAS_E_SISTEMAS.md` (tipos de campo, fórmulas) e os modelos existentes em `p2p/assets/sheet-templates.js`.
2. Pergunte (ou pesquise) apenas **nomes de atributos, perícias e a mecânica de rolagem** do sistema. **Não copie texto de livros de regras.**
3. Adicione um objeto em `MODELOS` com `id` único, `nome`, `sistema`, `descricao` e `campos` usando `secao`, `num`, `rec`, `texto`, `nota`, `inv`, `rolagem`, `retrato`.
   - Perícia/atributo rolável: `num(nome, 0, { roll: '1d20+{valor}' })`.
   - Atributo d20: `{ display: 'mod', roll: '1d20+{mod}' }`; percentil: `{ display: 'cthulhu', roll: '1d%' }`.
   - Nomes de campo únicos por ficha (o resolvedor procura pelo nome).
4. Rode `npm test`: `tests/sheet-model.test.js` valida campos e **resolve/rola toda fórmula**.
5. Atualize a tabela de modelos em `docs/FICHAS_E_SISTEMAS.md`, o CHANGELOG e, se for o caso, a lista em `p2p/index.html` (seção Sistemas).
