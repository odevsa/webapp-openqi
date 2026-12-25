# Plano

Tudo em `tools/items`, fora do pacote do app. Muda o banco, não o código do navegador.

- `matrices/cell.ts`: descrição de uma célula por atributos. É a única coisa que gerador, solucionador e desenho compartilham.
- `generators/matrices.ts`: 20 famílias (4 por nível), regras por linha e alternativas incorretas.
- `solvers/matrices.ts`: tenta todas as regras simples em cada atributo, por linhas e colunas. O ESLint impede que importe o gerador.
- `matrices/draw-cell.ts`: transforma a célula em figura.
- `matrices/create-matrix-items.ts`: usa a primeira semente que dá um item válido.
- `item-problems.ts`, `item-reviews.ts` e `catalog.ts`: validação, aprovações e catálogo, comuns a todas as seções.
- `review/`: `prepare-batches.ts` desenha as fichas com o componente `Figure` e os temas do app, sem pistas, e `record-answers.ts` compara as respostas do revisor com o gabarito e grava `data/item-reviews.json`.
- `build-banks.ts`: valida os itens e grava o banco real quando estiver completo ([ADR 0010](../../docs/adr/0010-publicar-demonstracao-ate-o-banco-completo.md)).

As alternativas combinam valores certos e errados de cada atributo em quantidades iguais. Assim, reunir os valores mais comuns não leva à correta.
