# 009. Rotação espacial

- **Situação:** concluída

## O que e por que

Criar as 75 questões de rotação do banco, como na seção 2.4 do [produto](../../docs/product-spec.md). O produto permite sólidos de cubos ou um cubo com faces marcadas. São usados só os sólidos, em que uma figura basta para conhecer o objeto.

## Critérios de aceite

1. São 75 itens, 15 por nível, em famílias de no máximo 5, com 6 alternativas.
2. A dificuldade cresce com o número de cubos (5 a 7), os eixos de giro, as imagens espelhadas e o giro diferente em cada alternativa.
3. As figuras são projeções isométricas calculadas a partir de coordenadas 3D, todas na mesma escala dentro do item.
4. Um solucionador que lê só o desenho encontra exatamente uma alternativa possível, mesmo supondo cubos escondidos, em objetos de até 7 cubos.
5. Todo cubo mostra ao menos um terço dos seus três lados visíveis, no máximo um mostra menos da metade, e cada desenho tem uma única leitura mais simples.
6. As alternativas não revelam a correta: são o mesmo corpo com um cubo em lugares diferentes, sozinho ou em pares com a imagem espelhada.
7. A correta nunca parece igual ao modelo. Cada incorreta registra o erro que representa.
8. A instrução da seção informa que os cubos formam uma só peça e que nenhum está escondido.
9. Todo item é aprovado pelo revisor ([ADR 0011](../../docs/adr/0011-revisao-dos-itens-por-agente.md)).
