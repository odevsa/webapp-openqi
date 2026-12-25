# 003. Matrizes

- **Situação:** concluída

## O que e por que

Criar as 100 matrizes do banco, a validação automática e o processo de revisão que as seções 008 a 010 vão reaproveitar, como na seção 2.4 do [produto](../../docs/product-spec.md).

## Critérios de aceite

1. São 100 itens, 20 por nível, em famílias de no máximo 5, com 8 alternativas e as regras de cada nível.
2. Um solucionador que não conhece o gerador encontra exatamente uma alternativa defensável, por linhas ou por colunas. Se duas regras simples justificam alternativas diferentes, o item é rejeitado.
3. Não há itens repetidos nem alternativas visualmente iguais.
4. Cada incorreta registra o erro de raciocínio que representa.
5. As alternativas não revelam a correta: cada valor de um atributo aparece o mesmo número de vezes, e escolher a mais parecida com as outras acerta perto do acaso.
6. A mesma semente gera os mesmos itens. Regras, semente, correta e erros ficam em um catálogo versionado.
7. As figuras são legíveis a partir de 320 px, nos temas claro e escuro, sem depender de cor.
8. Todo item é aprovado pelo agente revisor, que o resolve sem ver o gabarito ([ADR 0011](../../docs/adr/0011-revisao-dos-itens-por-agente.md)). A aprovação vale para o hash do item: qualquer mudança exige nova revisão.
9. O banco real só é gerado com os 300 itens aprovados.

## Fora do escopo

Séries (008), rotação (009) e lógica (010).
