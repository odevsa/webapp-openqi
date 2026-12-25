# 0009. Idioma e tema automáticos em um site estático

- **Status:** aceito
- **Data:** 2026-12-25
- **Substitui em parte:** [ADR 0002](0002-stack-e-publicacao-estatica.md), que definia o idioma somente pela URL

## Contexto

Idioma e tema devem seguir o sistema operacional por padrão, com escolha manual guardada. As páginas são HTML pré-renderizado por idioma, e não há servidor para negociar o idioma.

## Decisão

Um script pequeno, embutido no `<head>` e liberado na CSP por hash, roda antes da primeira pintura:

- **Tema:** aplica a escolha guardada ou o esquema de cores do sistema e acompanha as mudanças do sistema.
- **Idioma:** cada idioma mantém sua URL. O script lê os endereços equivalentes nos `<link rel="alternate" hreflang>` da página e troca de URL quando:
  - há um idioma escolhido e a página está em outro; ou
  - não há escolha, a URL é a do idioma base e o sistema pede outro idioma suportado.
- Sem idioma suportado, vale o inglês.

Esse script é a única implementação da regra. A janela de configurações só guarda a escolha e avisa o script.

## Alternativas

- **Só JavaScript, sem URL por idioma:** o HTML em inglês apareceria antes da tradução.
- **Redirecionar sempre pelo sistema, também a partir de `/pt-BR/`:** quebraria links compartilhados e a indexação da versão em português.

## Consequências

Quem abre um link para `/pt-BR/` sem ter escolhido idioma vê a página em português, mesmo com o sistema em inglês.
