# 0012. Publicar só o banco completo

- **Status:** aceito
- **Data:** 2026-12-25
- **Substitui:** [ADR 0010](0010-publicar-demonstracao-ate-o-banco-completo.md), que chegou ao seu critério de remoção

## Contexto

O banco tem os 300 itens aprovados. Enquanto o `build` aceitasse um banco incompleto, uma questão alterada e ainda sem aprovação faria o site voltar à demonstração sem aviso.

## Decisão

- `build` falha sem o banco real, como previa o [ADR 0007](0007-builds-de-producao-e-preview.md).
- A CI executa `build`, além dos testes de ponta a ponta sobre `build:preview`, que precisam das respostas visíveis da base fictícia.

## Consequências

- Uma questão alterada bloqueia a publicação até ser aprovada pelo revisor. O site mantém a última versão publicada.
