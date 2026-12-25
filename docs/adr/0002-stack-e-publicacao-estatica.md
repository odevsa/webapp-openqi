# 0002. Stack e publicação estática

- **Status:** aceito; substituído pelo [ADR 0009](0009-idioma-e-tema-automaticos.md) na parte sobre a escolha do idioma
- **Data:** 2026-12-25

## Contexto

O app não tem servidor, cadastro nem coleta de dados. As versões devem ser as estáveis mais recentes, conferidas no registro de pacotes.

## Decisão

- SvelteKit 3 e Svelte 5 com runes, TypeScript estrito, Tailwind CSS 4, Paraglide, Storybook, Vitest e Playwright, com npm e versões fixadas no `package-lock.json`.
- `adapter-static`, com todas as páginas pré-renderizadas e `trailingSlash: 'always'`, para funcionar em qualquer hospedagem estática.
- Idioma definido somente pela URL (`/` em inglês e `/pt-BR/` em português), sem cookie.
- Ferramentas em TypeScript executadas diretamente pelo Node, que remove os tipos sem etapa extra.
- **TypeScript 6.0 em vez de 7.1:** o `typescript-eslint` 8.77 exige versão abaixo de 6.1. Reavaliar quando ele aceitar a 7.

## Alternativas

- **SPA com fallback único:** perde HTML pré-renderizado e páginas por idioma.
- **TypeScript 7 sem `typescript-eslint`:** perde o lint com tipos.

## Consequências

A política de segurança de conteúdo vai em uma tag `<meta>`, que não aceita `frame-ancestors`. A hospedagem deve enviar esse cabeçalho se for preciso impedir a exibição em iframes.
