---
name: add-theme
description: Adiciona um tema visual. Use quando pedirem uma nova aparência, paleta ou modo de contraste.
argument-hint: '[identificador do tema]'
---

1. Em `src/lib/styles/themes.css`, crie o bloco `[data-theme='<id>']` com todos os tokens dos temas atuais.
2. Acrescente a entrada em `src/lib/styles/themes.ts`.
3. Acrescente o nome do tema em todos os arquivos de `messages`.
4. Execute `npm run verify`. Os testes de acessibilidade percorrem todos os temas do registro e verificam o contraste.

Se for preciso alterar um componente, ele usa uma cor que não é token. Corrija essa causa.
