# Plano

- `logic/statement.ts`: afirmações sem idioma e a escrita delas em cada idioma.
- `generators/logic.ts`: 10 famílias (2 por nível), que criam afirmações, conclusão e duas armadilhas.
- `solvers/logic.ts`: lê os textos com gramática própria nos dois idiomas. Uma alternativa decorre quando nenhuma situação torna as afirmações verdadeiras e ela falsa: tenta ordenar as pessoas, todos os estados das lâmpadas e todos os tipos de indivíduo. Também mede o menor número de afirmações que bastam.
- `logic/create-logic-items.ts`: usa a primeira semente válida.
- `Prompt.svelte` e a ficha de revisão: respeitam a quebra de linha.
