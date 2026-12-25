---
paths:
  - 'src/lib/components/**'
  - 'src/routes/**/*.svelte'
---

# Componentes

- Use a skill `reuse-component` antes de criar qualquer elemento.
- Cada componente tem `Nome.svelte`, `Nome.stories.svelte` e `Nome.svelte.spec.ts` na mesma pasta.
- Dados entram por propriedades e saem por callbacks. Sem acesso a armazenamento, rede ou `infrastructure`.
- Cores só pelas classes dos tokens (`bg-surface`, `text-muted`). Não existe paleta padrão do Tailwind neste projeto.
- Textos vêm de `#lib/paraglide/messages.js` ou de propriedades.
