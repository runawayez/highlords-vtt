/* Modelos de ficha por sistema de RPG — OPCIONAIS.
 *
 * Cada modelo é só uma lista de campos prontos (nomes de atributos, perícias e fórmulas de rolagem).
 * Depois de criada, a ficha é totalmente editável pelo mestre: renomear, apagar, adicionar, reordenar.
 * Nenhum texto de livro de regras é reproduzido; apenas nomes de campos e fórmulas.
 *
 * Para contribuir com um sistema novo, veja docs/FICHAS_E_SISTEMAS.md.
 */
(function (raiz) {
  'use strict';
  const modelo = raiz.HLSheet || (typeof require === 'function' ? require('./sheet-model.js') : null);

  // ── Construtores de campo ──
  const texto = (nome, valor = '') => ({ name: nome, type: 'text', value: valor });
  const nota = (nome, extra) => ({ name: nome, type: 'notes', value: '', ...extra });
  const num = (nome, valor = 0, extra) => ({ name: nome, type: 'number', value: String(valor), ...extra });
  const rec = (nome, atual, maximo) => ({ name: nome, type: 'resource', value: JSON.stringify([atual, maximo]) });
  const inv = (nome) => ({ name: nome, type: 'inventory', value: '[]', format: 'items' });
  const rolagem = (nome, formula) => ({ name: nome, type: 'roll', value: formula });
  const retrato = (nome = 'Retrato') => ({ name: nome, type: 'portrait', value: '' });
  const d20 = { roll: '1d20+{valor}' };
  const secao = (nome, campos) => campos.map((c) => ({ ...c, section: nome }));

  const D20_ATRIBUTOS = ['Força', 'Destreza', 'Constituição', 'Inteligência', 'Sabedoria', 'Carisma'];

  const MODELOS = [
    {
      id: 'basica',
      nome: 'Ficha básica',
      sistema: 'Qualquer sistema',
      descricao: 'Poucos campos para começar rápido: conceito, vida, inventário e notas.',
      campos: [
        ...secao('Personagem', [retrato(), texto('Conceito'), rec('Pontos de vida', 10, 10)]),
        ...secao('Mochila', [inv('Inventário')]),
        ...secao('Anotações', [nota('Notas')]),
      ],
    },
    {
      id: 'dnd5e',
      nome: 'D&D 5ª edição',
      sistema: 'Dungeons & Dragons 5e',
      descricao: 'Atributos com modificador automático, salvaguardas, 18 perícias, ataques e magias. Clique no dado para rolar.',
      campos: [
        ...secao('Identidade', [retrato(), texto('Classe e nível'), texto('Raça'), texto('Antecedente'), texto('Alinhamento'), num('Experiência')]),
        ...secao('Atributos', D20_ATRIBUTOS.map((n) => num(n, 10, { display: 'mod', roll: '1d20+{mod}' }))),
        ...secao('Combate', [
          num('Classe de Armadura', 10),
          num('Iniciativa', 0, d20),
          texto('Deslocamento', '9 m'),
          rec('Pontos de vida', 10, 10),
          num('PV temporários'),
          num('Bônus de proficiência', 2),
          texto('Dados de vida'),
          num('Inspiração'),
        ]),
        ...secao('Salvaguardas', D20_ATRIBUTOS.map((n) => num('Salvaguarda de ' + n, 0, d20))),
        ...secao('Perícias', [
          'Acrobacia', 'Adestrar Animais', 'Arcanismo', 'Atletismo', 'Atuação', 'Enganação', 'Furtividade', 'História', 'Intimidação',
          'Intuição', 'Investigação', 'Medicina', 'Natureza', 'Percepção', 'Persuasão', 'Prestidigitação', 'Religião', 'Sobrevivência',
        ].map((n) => num(n, 0, d20))),
        ...secao('Ataques', [
          rolagem('Ataque 1', '1d20+{Força:mod}+{Bônus de proficiência}'),
          rolagem('Dano 1', '1d8+{Força:mod}'),
          rolagem('Ataque 2', '1d20+{Destreza:mod}+{Bônus de proficiência}'),
          rolagem('Dano 2', '1d6+{Destreza:mod}'),
        ]),
        ...secao('Magias', [
          texto('Atributo de conjuração'), num('CD das magias', 8),
          num('Bônus de ataque mágico', 0, d20), nota('Espaços de magia'), nota('Magias conhecidas e preparadas'),
        ]),
        ...secao('Equipamento', [inv('Inventário'), texto('Moedas')]),
        ...secao('História', [nota('Características e talentos'), nota('História do personagem')]),
      ],
    },
    {
      id: 'tormenta20',
      nome: 'Tormenta20',
      sistema: 'Tormenta20',
      descricao: 'Atributos como modificadores, PV e PM, 29 perícias rolando 1d20 e espaço para poderes e magias.',
      campos: [
        ...secao('Identidade', [retrato(), texto('Raça'), texto('Origem'), texto('Classe e nível'), texto('Divindade')]),
        ...secao('Atributos', D20_ATRIBUTOS.map((n) => num(n, 0, d20))),
        ...secao('Combate', [num('Defesa', 10), rec('Pontos de vida', 10, 10), rec('Pontos de mana', 3, 3), texto('Deslocamento', '9 m'), num('Meio nível')]),
        ...secao('Perícias', [
          'Acrobacia', 'Adestramento', 'Atletismo', 'Atuação', 'Cavalgar', 'Conhecimento', 'Cura', 'Diplomacia', 'Enganação', 'Fortitude',
          'Furtividade', 'Guerra', 'Iniciativa', 'Intimidação', 'Intuição', 'Investigação', 'Jogatina', 'Ladinagem', 'Luta', 'Misticismo',
          'Nobreza', 'Ofício', 'Percepção', 'Pilotagem', 'Pontaria', 'Reflexos', 'Religião', 'Sobrevivência', 'Vontade',
        ].map((n) => num(n, 0, d20))),
        ...secao('Ataques', [
          rolagem('Ataque corpo a corpo', '1d20+{Luta}'), rolagem('Dano corpo a corpo', '1d8+{Força}'),
          rolagem('Ataque à distância', '1d20+{Pontaria}'), rolagem('Dano à distância', '1d6+{Destreza}'),
        ]),
        ...secao('Poderes e magias', [nota('Poderes'), nota('Magias')]),
        ...secao('Equipamento', [inv('Inventário'), num('Tibares'), texto('Carga')]),
        ...secao('História', [nota('História do personagem')]),
      ],
    },
    {
      id: 'ordem-paranormal',
      nome: 'Ordem Paranormal',
      sistema: 'Ordem Paranormal RPG',
      descricao: 'Perícias rolam o atributo em dados (maior de N d20; menor de 2 se o atributo for 0) mais o bônus.',
      campos: [
        ...secao('Identidade', [retrato(), texto('Origem'), texto('Classe'), texto('Trilha'), texto('NEX', '5%'), texto('Patente')]),
        ...secao('Atributos', ['Agilidade', 'Força', 'Intelecto', 'Presença', 'Vigor'].map((n) => num(n, 1))),
        ...secao('Status', [rec('Pontos de vida', 10, 10), rec('Sanidade', 10, 10), rec('Pontos de esforço', 3, 3), num('Defesa', 10), texto('Deslocamento', '9 m')]),
        ...secao('Perícias', [
          ['Acrobacia', 'Agilidade'], ['Adestramento', 'Presença'], ['Artes', 'Presença'], ['Atletismo', 'Força'], ['Atualidades', 'Intelecto'],
          ['Ciências', 'Intelecto'], ['Crime', 'Agilidade'], ['Diplomacia', 'Presença'], ['Enganação', 'Presença'], ['Fortitude', 'Vigor'],
          ['Furtividade', 'Agilidade'], ['Iniciativa', 'Agilidade'], ['Intimidação', 'Presença'], ['Intuição', 'Presença'], ['Investigação', 'Intelecto'],
          ['Luta', 'Força'], ['Medicina', 'Intelecto'], ['Ocultismo', 'Intelecto'], ['Percepção', 'Presença'], ['Pilotagem', 'Agilidade'],
          ['Pontaria', 'Agilidade'], ['Profissão', 'Intelecto'], ['Reflexos', 'Agilidade'], ['Religião', 'Presença'], ['Sobrevivência', 'Intelecto'],
          ['Tática', 'Intelecto'], ['Tecnologia', 'Intelecto'], ['Vontade', 'Presença'],
        ].map(([n, a]) => num(n, 0, { roll: '{' + a + ':pool}+{valor}' }))),
        ...secao('Ataques', [
          rolagem('Ataque corpo a corpo', '{Força:pool}+{Luta}'), rolagem('Ataque à distância', '{Agilidade:pool}+{Pontaria}'), rolagem('Dano', '1d6'),
        ]),
        ...secao('Poderes e rituais', [nota('Habilidades de classe e trilha'), nota('Poderes paranormais'), nota('Rituais')]),
        ...secao('Inventário', [inv('Inventário'), texto('Carga'), texto('Patrimônio')]),
        ...secao('História', [nota('História do personagem')]),
      ],
    },
    {
      id: 'cthulhu7e',
      nome: 'Call of Cthulhu 7ª',
      sistema: 'Call of Cthulhu 7e (e sistemas percentis)',
      descricao: 'Características e perícias em percentual, com metade e quinto calculados. A rolagem é 1d% (compare com o valor).',
      campos: [
        ...secao('Investigador', [retrato(), texto('Ocupação'), texto('Idade'), texto('Residência')]),
        ...secao('Características', ['Força', 'Constituição', 'Tamanho', 'Destreza', 'Aparência', 'Inteligência', 'Poder', 'Educação'].map((n) => num(n, 50, { display: 'cthulhu', roll: '1d%' }))),
        ...secao('Estado', [rec('Pontos de vida', 10, 10), rec('Sanidade', 50, 99), rec('Pontos de magia', 10, 10), rec('Sorte', 50, 99), num('Movimento', 8), texto('Bônus de dano'), texto('Corpulência')]),
        ...secao('Perícias', [
          ['Antropologia', 1], ['Arqueologia', 1], ['Armas de fogo (pistolas)', 20], ['Armas de fogo (rifles)', 25], ['Arremessar', 20], ['Briga', 25],
          ['Charme', 15], ['Ciência', 1], ['Cavalgar', 5], ['Consertos elétricos', 10], ['Consertos mecânicos', 10], ['Contabilidade', 5],
          ['Direito', 5], ['Disfarce', 5], ['Dirigir automóvel', 20], ['Encontrar', 25], ['Escalar', 20], ['Escutar', 20], ['Esquivar', 25],
          ['Furtividade', 20], ['História', 5], ['Intimidação', 15], ['Lábia', 5], ['Mitos de Cthulhu', 0], ['Medicina', 1], ['Natação', 20],
          ['Ocultismo', 5], ['Persuasão', 10], ['Primeiros socorros', 30], ['Psicologia', 10], ['Rastrear', 10], ['Saltar', 20],
        ].map(([n, v]) => num(n, v, { display: 'cthulhu', roll: '1d%' }))),
        ...secao('Pertences', [inv('Equipamento'), texto('Dinheiro'), nota('Ferimentos e sequelas')]),
        ...secao('Antecedentes', [nota('Descrição pessoal'), nota('Ideologia e crenças'), nota('Pessoas importantes'), nota('Locais significativos')]),
      ],
    },
    {
      id: 'fate',
      nome: 'Fate',
      sistema: 'Fate Core / Fate Acelerado',
      descricao: 'Aspectos, abordagens ou perícias com 4dF + nível, estresse, consequências e pontos de destino.',
      campos: [
        ...secao('Aspectos', [retrato(), texto('Conceito'), texto('Dificuldade'), nota('Outros aspectos')]),
        ...secao('Abordagens', ['Cuidadosa', 'Esperta', 'Estilosa', 'Poderosa', 'Rápida', 'Sorrateira'].map((n) => num(n, 0, { roll: '4dF+{valor}' }))),
        ...secao('Perícias (Fate Core)', [nota('Pirâmide de perícias'), rolagem('Rolagem simples', '4dF')]),
        ...secao('Estresse e consequências', [rec('Estresse físico', 0, 3), rec('Estresse mental', 0, 3), texto('Consequência leve (2)'), texto('Consequência moderada (4)'), texto('Consequência severa (6)')]),
        ...secao('Destino', [num('Pontos de destino', 3), num('Recarga', 3), nota('Façanhas e extras')]),
      ],
    },
    {
      id: 'storyteller',
      nome: 'Reserva de d10 (Mundo das Trevas)',
      sistema: 'Storyteller / Mundo das Trevas (V20, V5 e afins)',
      descricao: 'Atributos e habilidades em pontos; a rolagem soma atributo + habilidade e conta sucessos (8 a 10 conforme a edição; ajuste a fórmula).',
      campos: [
        ...secao('Conceito', [retrato(), texto('Natureza'), texto('Comportamento'), texto('Clã / Tribo / Companhia')]),
        ...secao('Físicos', [num('Força', 1), num('Destreza', 1), num('Vigor', 1)]),
        ...secao('Sociais', [num('Carisma', 1), num('Manipulação', 1), num('Aparência', 1)]),
        ...secao('Mentais', [num('Percepção', 1), num('Inteligência', 1), num('Raciocínio', 1)]),
        ...secao('Habilidades', [num('Briga'), num('Esquiva'), num('Armas brancas'), num('Armas de fogo'), num('Furtividade'), num('Empatia'), num('Persuasão'), num('Lábia'), num('Prontidão'), num('Investigação'), num('Ocultismo'), num('Medicina')]),
        ...secao('Rolagens (edite as fórmulas)', [
          rolagem('Briga (Destreza + Briga)', '[{Destreza}+{Briga}]d10>=6'),
          rolagem('Armas de fogo (Destreza + Armas de fogo)', '[{Destreza}+{Armas de fogo}]d10>=6'),
          rolagem('Persuasão (Carisma + Persuasão)', '[{Carisma}+{Persuasão}]d10>=6'),
          rolagem('Percepção (Percepção + Prontidão)', '[{Percepção}+{Prontidão}]d10>=6'),
          rolagem('Iniciativa', '1d10+{Destreza}+{Raciocínio}'),
        ]),
        ...secao('Estado', [rec('Vitalidade', 7, 7), rec('Força de Vontade', 5, 5), rec('Reserva de sangue / energia', 10, 10), num('Humanidade / Trilha', 7)]),
        ...secao('Anotações', [nota('Disciplinas, dons e poderes'), nota('Antecedentes e vantagens'), inv('Posses')]),
      ],
    },
    {
      id: 'osr',
      nome: 'OSR clássico',
      sistema: 'B/X, Old Dragon, OSE e similares',
      descricao: 'Seis atributos, classe de armadura, jogadas de proteção e equipamento. Testes de atributo rolam 1d20.',
      campos: [
        ...secao('Identidade', [retrato(), texto('Classe'), num('Nível', 1), num('Experiência'), texto('Alinhamento')]),
        ...secao('Atributos', D20_ATRIBUTOS.map((n) => num(n, 10, { roll: '1d20' }))),
        ...secao('Combate', [num('Classe de Armadura', 10), num('Bônus de ataque'), rec('Pontos de vida', 4, 4), texto('Movimento', '12 m'), rolagem('Ataque', '1d20+{Bônus de ataque}'), rolagem('Dano', '1d6')]),
        ...secao('Jogadas de proteção', ['Morte e veneno', 'Varinhas', 'Paralisia e petrificação', 'Sopro', 'Magias e cajados'].map((n) => num(n, 14, { roll: '1d20' }))),
        ...secao('Equipamento', [inv('Equipamento'), num('Ouro')]),
        ...secao('Anotações', [nota('Habilidades de classe'), nota('Notas')]),
      ],
    },
    {
      id: 'npc',
      nome: 'NPC / Monstro (rápida)',
      sistema: 'Qualquer sistema',
      descricao: 'Ficha enxuta para o mestre: defesa, vida, ataques editáveis e notas privadas.',
      campos: [
        ...secao('Estatísticas', [retrato(), num('Defesa / CA', 10), rec('Pontos de vida', 10, 10), texto('Deslocamento'), num('Iniciativa', 0, d20)]),
        ...secao('Ações', [rolagem('Ataque', '1d20+3'), rolagem('Dano', '1d6+2'), nota('Habilidades especiais')]),
        ...secao('Segredos do mestre', [nota('Notas do mestre', { visibility: 'master' }), nota('Tesouro', { visibility: 'master' })]),
      ],
    },
  ];

  /** Cria os campos (com IDs novos) de um modelo. Devolve null se o modelo não existir. */
  function construirCampos(id, novoId) {
    const m = MODELOS.find((x) => x.id === id);
    if (!m) return null;
    return m.campos.map((c) => {
      const limpo = modelo.limparCampo({ section: '', visibility: 'owner', editableByOwner: true, ...c });
      return { id: novoId(), ...limpo, version: 0 };
    });
  }

  modelo.MODELOS = MODELOS;
  modelo.construirCampos = construirCampos;
  modelo.modelo = (id) => MODELOS.find((x) => x.id === id) || null;
})(typeof globalThis !== 'undefined' ? globalThis : this);
