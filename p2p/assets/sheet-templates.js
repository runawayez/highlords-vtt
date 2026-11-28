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
      id: 'cyberpunk-red',
      nome: 'Cyberpunk RED',
      sistema: 'Cyberpunk RED / Cyberpunk 2020 (e derivados)',
      descricao: 'Dez estatísticas, perícias ligadas à estatística (1d10 explosivo + estatística + perícia), PV, humanidade, armadura e cyberware.',
      campos: [
        ...secao('Edgerunner', [retrato(), texto('Handle (apelido)'), texto('Função (Role)'), num('Nível da habilidade de função', 4), num('Reputação'), num('Dinheiro (eb)')]),
        ...secao('Estatísticas', ['INT', 'REF', 'DES', 'TEC', 'FRI', 'VON', 'SOR', 'MOV', 'COR', 'EMP'].map((n) => num(n, 5, { roll: '1d10!+{valor}' }))),
        ...secao('Estado', [rec('Pontos de vida', 35, 35), num('Limiar de ferimento grave', 18), rec('Humanidade', 50, 50), rec('Sorte', 5, 5), rolagem('Iniciativa', '1d10+{REF}'), rolagem('Salvaguarda de morte', '1d10')]),
        ...secao('Armadura', [num('PA da cabeça'), num('PA do corpo'), num('Penalidade de escudo')]),
        ...secao('Atenção', [['Concentração', 'VON'], ['Percepção', 'INT'], ['Rastrear', 'INT'], ['Leitura labial', 'INT'], ['Esconder ou revelar objeto', 'INT']].map(([n, e]) => num(n, 0, { roll: '1d10!+{valor}+{' + e + '}' }))),
        ...secao('Corpo', [['Atletismo', 'DES'], ['Furtividade', 'DES'], ['Dança', 'DES'], ['Contorcionismo', 'DES'], ['Resistência', 'VON'], ['Resistir a tortura e drogas', 'VON']].map(([n, e]) => num(n, 0, { roll: '1d10!+{valor}+{' + e + '}' }))),
        ...secao('Combate', [['Briga', 'DES'], ['Esquiva', 'DES'], ['Artes marciais', 'DES'], ['Arma branca', 'DES'], ['Pistola', 'REF'], ['Fuzil e escopeta', 'REF'], ['Fogo automático', 'REF'], ['Armas pesadas', 'REF'], ['Arco e flecha', 'REF']].map(([n, e]) => num(n, 0, { roll: '1d10!+{valor}+{' + e + '}' }))),
        ...secao('Social', [['Conversa', 'EMP'], ['Percepção humana', 'EMP'], ['Persuasão', 'FRI'], ['Interrogatório', 'FRI'], ['Suborno', 'FRI'], ['Conhecimento da rua', 'FRI'], ['Negociação', 'FRI'], ['Visual e estilo', 'FRI'], ['Atuação', 'EMP']].map(([n, e]) => num(n, 0, { roll: '1d10!+{valor}+{' + e + '}' }))),
        ...secao('Técnica', [['Tecnologia básica', 'TEC'], ['Cibertecnologia', 'TEC'], ['Eletrônica e segurança', 'TEC'], ['Primeiros socorros', 'TEC'], ['Paramédico', 'TEC'], ['Falsificação', 'TEC'], ['Arrombamento', 'TEC'], ['Furto', 'TEC'], ['Demolições', 'TEC'], ['Mecânica de veículos', 'TEC']].map(([n, e]) => num(n, 0, { roll: '1d10!+{valor}+{' + e + '}' }))),
        ...secao('Educação e controle', [['Dedução', 'INT'], ['Criptografia', 'INT'], ['Tática', 'INT'], ['Ciência', 'INT'], ['Pesquisa em biblioteca', 'INT'], ['Sobrevivência', 'INT'], ['Pilotar veículo terrestre', 'REF'], ['Pilotar veículo aéreo', 'REF'], ['Cavalgar', 'REF']].map(([n, e]) => num(n, 0, { roll: '1d10!+{valor}+{' + e + '}' }))),
        ...secao('Equipamento', [inv('Armas'), inv('Cyberware'), inv('Equipamento e itens')]),
        ...secao('Anotações', [nota('Estilo de vida e moradia'), nota('Contatos, aliados e inimigos'), nota('Notas')]),
      ],
    },
    {
      id: 'pathfinder2e',
      nome: 'Pathfinder 2ª edição',
      sistema: 'Pathfinder 2e (e Starfinder 2e)',
      descricao: 'Modificadores de atributo, CA, PV, testes de resistência, Percepção e 16 perícias (1d20 + bônus total digitado).',
      campos: [
        ...secao('Identidade', [retrato(), texto('Ancestralidade e herança'), texto('Antecedente'), texto('Classe'), num('Nível', 1)]),
        ...secao('Atributos (modificador)', ['Força', 'Destreza', 'Constituição', 'Inteligência', 'Sabedoria', 'Carisma'].map((n) => num(n, 0, { roll: '1d20+{valor}' }))),
        ...secao('Defesa e vida', [num('Classe de Armadura', 10), rec('Pontos de vida', 15, 15), num('PV temporários'), num('Pontos de heroísmo', 1), texto('Deslocamento', '7,5 m'), num('Condição: abatido'), num('Condição: amedrontado')]),
        ...secao('Testes e Percepção (bônus total)', ['Fortitude', 'Reflexos', 'Vontade', 'Percepção', 'Iniciativa'].map((n) => num(n, 0, d20))),
        ...secao('Perícias (bônus total)', ['Acrobacia', 'Arcanismo', 'Atletismo', 'Ofícios', 'Enganação', 'Diplomacia', 'Intimidação', 'Medicina', 'Natureza', 'Ocultismo', 'Atuação', 'Religião', 'Sociedade', 'Furtividade', 'Sobrevivência', 'Ladinagem'].map((n) => num(n, 0, d20))),
        ...secao('Ataques', [num('Bônus de ataque corpo a corpo', 0, d20), num('Bônus de ataque à distância', 0, d20), rolagem('Dano', '1d8+{Força}'), num('CD de classe', 10), num('CD de magia', 10)]),
        ...secao('Itens', [inv('Equipamento'), texto('Moedas')]),
        ...secao('Talentos e magias', [nota('Talentos'), nota('Magias e focos'), nota('Notas')]),
      ],
    },
    {
      id: 'savage-worlds',
      nome: 'Savage Worlds',
      sistema: 'Savage Worlds (e Deadlands, Rifts e afins)',
      descricao: 'Atributos e perícias como tipo de dado (digite 4, 6, 8, 10 ou 12): o dado do traço rola com explosão e há o dado selvagem à parte.',
      campos: [
        ...secao('Personagem', [retrato(), texto('Conceito'), texto('Raça'), texto('Posto')]),
        ...secao('Atributos (tipo de dado)', ['Agilidade', 'Astúcia', 'Espírito', 'Força', 'Vigor'].map((n) => num(n, 6, { roll: '1d{valor}!' }))),
        ...secao('Perícias (tipo de dado)', ['Atirar', 'Atletismo', 'Conhecimento comum', 'Furtividade', 'Lutar', 'Notar', 'Persuadir', 'Provocar', 'Intimidar'].map((n) => num(n, 4, { roll: '1d{valor}!' }))),
        ...secao('Dado selvagem', [rolagem('Dado selvagem', '1d6!'), num('Tipo do dado selvagem', 6)]),
        ...secao('Estado', [num('Aparar', 5), num('Resistência', 5), texto('Movimento', '6'), rec('Ferimentos', 0, 3), rec('Fadiga', 0, 2), rec('Bênçãos (Bennies)', 3, 3)]),
        ...secao('Traços', [nota('Complicações'), nota('Vantagens'), nota('Poderes e Pontos de Poder'), inv('Equipamento')]),
      ],
    },
    {
      id: 'shadowrun',
      nome: 'Shadowrun',
      sistema: 'Shadowrun (reserva de d6 com sucessos em 5 e 6)',
      descricao: 'Atributos, perícias comuns e rolagens de reserva (atributo + perícia) contando sucessos a partir de 5.',
      campos: [
        ...secao('Runner', [retrato(), texto('Alcunha'), texto('Metatipo'), texto('Arquétipo'), num('Reputação'), num('Notoriedade'), num('Nuyen')]),
        ...secao('Atributos', ['Corpo', 'Agilidade', 'Reação', 'Força', 'Vontade', 'Lógica', 'Intuição', 'Carisma'].map((n) => num(n, 3)).concat([num('Edge', 3), num('Essência', 6), num('Magia ou Ressonância', 1)])),
        ...secao('Rolagens (atributo + perícia)', [
          num('Armas de fogo', 0, { roll: '[{valor}+{Agilidade}]d6>=5' }),
          num('Combate corpo a corpo', 0, { roll: '[{valor}+{Agilidade}]d6>=5' }),
          num('Furtividade', 0, { roll: '[{valor}+{Agilidade}]d6>=5' }),
          num('Percepção', 0, { roll: '[{valor}+{Intuição}]d6>=5' }),
          num('Hackear', 0, { roll: '[{valor}+{Lógica}]d6>=5' }),
          num('Engenharia', 0, { roll: '[{valor}+{Lógica}]d6>=5' }),
          num('Pilotar', 0, { roll: '[{valor}+{Reação}]d6>=5' }),
          num('Negociar', 0, { roll: '[{valor}+{Carisma}]d6>=5' }),
          num('Conjurar', 0, { roll: '[{valor}+{Magia ou Ressonância}]d6>=5' }),
          rolagem('Iniciativa', '[{Reação}+{Intuição}]+1d6'),
          rolagem('Resistir a dano', '{Corpo}d6>=5'),
        ]),
        ...secao('Estado', [rec('Dano físico', 0, 10), rec('Dano atordoante', 0, 10), num('Defesa'), num('Armadura')]),
        ...secao('Equipamento', [inv('Armas'), inv('Cyberware e bioware'), inv('Equipamento'), nota('Contatos'), nota('Qualidades e magias'), nota('Notas')]),
      ],
    },
    {
      id: 'blades',
      nome: 'Blades in the Dark (e Forged in the Dark)',
      sistema: 'Blades in the Dark e outros Forged in the Dark',
      descricao: 'Doze ações com nível de 0 a 4 (rola a reserva e fica com o maior), estresse, trauma e dano. Para nível 0 use a rolagem à parte.',
      campos: [
        ...secao('Canalha', [retrato(), texto('Apelido'), texto('Cartilha'), texto('Herança'), texto('Histórico'), texto('Vício')]),
        ...secao('Ações (nível 0 a 4)', ['Atacar', 'Caçar', 'Estudar', 'Inspecionar', 'Manejar', 'Mover', 'Conectar', 'Consertar', 'Escrutinar', 'Sabotar', 'Surrupiar', 'Controlar'].map((n) => num(n, 1, { roll: '{valor}d6kh1' }))),
        ...secao('Rolagens especiais', [rolagem('Reserva zerada (2 dados, fica o menor)', '2d6kl1'), rolagem('Resistência', '1d6'), rolagem('Rolagem de vício', '2d6kh1')]),
        ...secao('Estado', [rec('Estresse', 0, 9), rec('Trauma', 0, 4), texto('Dano leve'), texto('Dano moderado'), texto('Dano severo'), num('Armadura'), num('Moedas'), num('Reserva da gangue')]),
        ...secao('Traços', [nota('Habilidades especiais'), nota('Amigos e rivais'), inv('Carga')]),
      ],
    },
    {
      id: 'pbta',
      nome: 'Powered by the Apocalypse',
      sistema: 'PbtA (Apocalypse World, Dungeon World e afins)',
      descricao: 'Cinco ou seis estatísticas (de −1 a +3) rolando 2d6 + valor, ferimentos, experiência, movimentos e equipamento.',
      campos: [
        ...secao('Personagem', [retrato(), texto('Cartilha / Classe'), texto('Olhar e histórico'), texto('Vínculos')]),
        ...secao('Estatísticas', ['Força', 'Destreza', 'Constituição', 'Inteligência', 'Sabedoria', 'Carisma'].map((n) => num(n, 0, { roll: '2d6+{valor}' }))),
        ...secao('Estado', [rec('Ferimentos (PV)', 10, 10), num('Armadura'), rec('Experiência', 0, 5), num('Nível', 1)]),
        ...secao('Movimentos', [rolagem('Rolagem simples', '2d6'), nota('Movimentos básicos'), nota('Movimentos da cartilha')]),
        ...secao('Equipamento', [inv('Equipamento'), texto('Dinheiro'), nota('Notas')]),
      ],
    },
    {
      id: 'year-zero',
      nome: 'Year Zero (Alien, Forbidden Lands e afins)',
      sistema: 'Year Zero Engine: reserva de d6 com sucessos em 6',
      descricao: 'Quatro atributos e perícias; a rolagem soma atributo + perícia em d6 contando 6 como sucesso. Inclui estresse e saúde.',
      campos: [
        ...secao('Personagem', [retrato(), texto('Carreira'), texto('Aparência'), texto('Agenda pessoal')]),
        ...secao('Atributos', ['Força', 'Agilidade', 'Astúcia', 'Empatia'].map((n) => num(n, 3))),
        ...secao('Perícias (nível 0 a 5)', [
          ['Maquinário pesado', 'Força'], ['Vigor', 'Força'], ['Combate corpo a corpo', 'Força'],
          ['Mobilidade', 'Agilidade'], ['Combate à distância', 'Agilidade'], ['Pilotagem', 'Agilidade'],
          ['Observação', 'Astúcia'], ['Tecnologia', 'Astúcia'], ['Sobrevivência', 'Astúcia'],
          ['Manipulação', 'Empatia'], ['Primeiros socorros', 'Empatia'], ['Comando', 'Empatia'],
        ].map(([n, a]) => num(n, 0, { roll: '[{valor}+{' + a + '}]d6>=6' }))),
        ...secao('Estado', [rec('Saúde', 3, 3), rec('Estresse', 0, 10), rec('Pontos de esperança', 0, 5), num('Armadura')]),
        ...secao('Itens e notas', [inv('Equipamento'), nota('Talentos e traços'), nota('Notas')]),
      ],
    },
    {
      id: 'gurps',
      nome: 'GURPS',
      sistema: 'GURPS (e sistemas 3d6 rolando abaixo)',
      descricao: 'ST, DX, IQ, HT, características secundárias e 3d6 para comparar com o nível. Perícias editáveis: o resultado deve ser menor ou igual ao nível.',
      campos: [
        ...secao('Personagem', [retrato(), texto('Conceito'), num('Pontos totais', 100), texto('Aparência')]),
        ...secao('Atributos', ['ST', 'DX', 'IQ', 'HT'].map((n) => num(n, 10, { roll: '3d6' }))),
        ...secao('Secundárias', [rec('PV', 10, 10), rec('PF', 10, 10), num('Vontade', 10, { roll: '3d6' }), num('Percepção', 10, { roll: '3d6' }), num('Velocidade básica', 5), num('Deslocamento básico', 5), texto('Dano de golpe e balanceio')]),
        ...secao('Perícias (nível)', [rolagem('Teste 3d6', '3d6'), nota('Perícias e níveis'), nota('Vantagens e desvantagens')]),
        ...secao('Equipamento', [inv('Equipamento'), texto('Dinheiro'), nota('Notas')]),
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
