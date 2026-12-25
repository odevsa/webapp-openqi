---
name: add-locale
description: Adiciona um idioma ao app. Use quando pedirem uma nova tradução ou localidade.
argument-hint: '[código BCP 47, como es ou fr-CA]'
---

1. Acrescente o código em `locales`, no arquivo `project.inlang/settings.json`.
2. Crie `messages/<código>.json` com todas as chaves de `messages/en.json`.
3. Traduza os enunciados das questões, se já existirem, com a mesma estrutura e dificuldade lógica.
4. Execute `npm run i18n:check` e `npm run build:preview`.
5. Confira as páginas em `/<código>/`, em 320 px.

Se for preciso alterar um componente, há um texto ou formato fixo no código. Corrija essa causa.
