# 0005. Origem e licença dos itens

- **Status:** aceito
- **Data:** 2026-12-25

## Contexto

Os itens de WAIS, Raven, Cattell e Mensa são sigilosos e protegidos por direitos autorais.

## Decisão

- Todos os itens são originais, criados por geradores com regras e semente fixa.
- Tipos de questão e regras gerais, descritos em pesquisa publicada, servem de base. Itens de testes protegidos não são copiados, redesenhados nem adaptados.
- Bancos abertos, como OMIB e MaRs-IB, são só referência. Incorporar itens deles exige conferir a licença na fonte oficial e um novo ADR.
- Nenhum item entra no banco sem revisão visual humana. A aprovação guarda o hash do item, e qualquer mudança exige nova revisão.

## Alternativas

- **Incorporar um banco aberto:** traria itens já estudados, mas com condições de licença a avaliar e respostas públicas.

## Consequências

Os itens não têm dados psicométricos prévios, o que reforça a situação `provisional` do [ADR 0004](0004-modelo-de-pontuacao.md).
