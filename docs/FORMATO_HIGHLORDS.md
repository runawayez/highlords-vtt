# Formato `.highlords`

O arquivo de campanha é um **ZIP versionado e portátil**, sem compressão, que reconstrói a campanha sem nuvem. O importador também aceita ZIP v2 e o JSON da Alpha.

```text
cronicas.highlords  (ZIP v3, entradas "stored")
├── manifest.json            versão, cenas, imagens, data de criação
├── campaign.json            estado geral (grade, camadas, chat, identidades públicas, biblioteca…)
├── characters/characters.json   fichas
├── scenes/scene-0.json …    uma por cena (tokens, desenhos, névoa, dimensões)
└── assets/asset-0.png|jpeg|webp …  imagens deduplicadas (mapas e biblioteca)
```

## Validações na importação

- Tamanho total até **15 MB**; até 60 entradas; até 25 cenas; até 30 imagens distintas; cada entrada até 12 MB.
- Nomes de entrada por lista branca (sem `..`, sem diretórios inesperados); apenas PNG, JPEG e WebP em `assets/`.
- Estrutura ZIP estrita (diretório central, cabeçalhos locais, sem entradas extras) e **CRC32** de cada arquivo.
- O estado inteiro passa pela mesma validação do autosave: tamanhos, IDs únicos, tipos de campo e de token, cores/condições/imagens de token, fórmulas de ficha, limites de chat.
- **Chaves privadas nunca são exportadas.** Somente chaves públicas de identidade vão no arquivo.

## Compatibilidade

Campanhas antigas continuam abrindo: campos novos (`system`, `display`, `roll`, `color`, `image`, `conditions`) são opcionais. Campanhas exportadas por versões novas podem conter campos que versões antigas ignoram; **exporte um backup antes de migrar**.

## Ficha avulsa (`.ficha.json`)

```json
{ "format": "highlords-sheet", "version": 1, "name": "Lyra", "text": "", "system": "D&D 5ª edição",
  "fields": [ { "name": "Força", "type": "number", "value": "16", "section": "Atributos",
                "visibility": "owner", "editableByOwner": true, "display": "mod", "roll": "1d20+{mod}" } ] }
```

Sem IDs, dono ou versões. Importação: até 80 campos, tipos e valores validados campo a campo.
