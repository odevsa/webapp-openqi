# 0001. Arquitetura em camadas

- **Status:** aceito
- **Data:** 2026-12-25

## Contexto

O cálculo do QI e o sorteio precisam ser testáveis sem navegador e não podem depender de detalhes de interface. Os geradores de itens não podem chegar ao navegador.

## Decisão

Três partes separadas: ferramentas de itens (`tools/items`), domínio do teste (`src/lib/domain`) e interface. Em `src/lib`:

- `domain`: regras puras. Não importa nada de fora dele.
- `application`: casos de uso e portas. Importa só `domain`.
- `infrastructure`: adaptadores de armazenamento, rede e worker, que implementam as portas.
- `components`: interface em Atomic Design. Recebe dados por propriedades e não importa `infrastructure`.
- `routes`: páginas, que ligam adaptadores, casos de uso e componentes.

O ESLint impede importações que violem essas direções e qualquer importação de `tools/` pelo app.

## Alternativas

- **Tudo em componentes Svelte:** menos arquivos, mas acopla a pontuação à interface e dificulta os testes.
- **Monorepo com pacotes:** isolamento maior, com custo de configuração sem benefício para um único app.

## Consequências

Há mais arquivos pequenos. Em troca, o domínio roda em Node, no navegador e no Web Worker sem mudança.
