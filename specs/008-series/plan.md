# Plano

- `generators/series.ts`: 15 famílias (3 por nível). Letras são números de 1 a 26 até serem escritas.
- `solvers/series.ts`: tenta cada regra simples e informa o nível dela.
- `series/create-series-items.ts`: usa a primeira semente que dá um item válido.
- `random-tools.ts`: sorteio e busca de semente, comuns às seções.
- `create-items.spec.ts`: quantidades, catálogo e aprovações de todas as seções.

A quantidade de incorretas menores que a correta varia de 0 a 5 em partes iguais. Assim, a posição da correta na ordem numérica não dá pista.
