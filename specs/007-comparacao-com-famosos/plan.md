# Plano

- `data/famous-people.json`: fontes, com tipo do dado e escala, e pessoas ligadas a uma fonte.
- `domain/scoring/famous-people.ts`: escolhe as pessoas mais próximas.
- `infrastructure/famous-people/file-famous-people.ts`: lê e valida o arquivo no idioma atual.
- `components/organisms/FamousPeople.svelte`: recebe os textos prontos.
- `routes/result`: liga as partes.
