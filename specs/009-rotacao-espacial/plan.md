# Plano

- `generators/rotation.ts`: 15 famílias (3 por nível). Sorteia um corpo e põe mais um cubo em lugares diferentes.
- `solvers/rotation.ts`: monta uma tabela com o desenho de todos os objetos de até 7 cubos, em todas as orientações, e procura nela cada figura. Tem projeção e giros próprios, sem usar `figures/solids.ts`.
- `rotation/create-rotation-items.ts`: escolhe a escala, exige clareza e usa a primeira semente válida.
- `figures/solids.ts`: ganha a medida do alcance do desenho, para calcular a escala.
- `messages`: a descrição da seção informa que nenhum cubo está escondido.
