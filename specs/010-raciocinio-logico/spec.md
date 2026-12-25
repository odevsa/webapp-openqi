# 010. Raciocínio lógico

- **Situação:** concluída

## O que e por que

Criar as 50 questões de lógica do banco, como na seção 2.4 do [produto](../../docs/product-spec.md): ordenação, deduções condicionais e silogismos em textos curtos, com nomes inventados.

## Critérios de aceite

1. São 50 itens, 10 por nível, em famílias de no máximo 5, com 6 alternativas.
2. A dificuldade cresce com o número mínimo de afirmações necessárias para concluir, as negações e as deduções intermediárias.
3. Um solucionador que lê só os textos entende o mesmo problema em português e em inglês e encontra exatamente uma alternativa que decorre das afirmações.
4. A resposta não depende de supor que todo grupo tem membros, e o texto diz que "alguns" significa "pelo menos um".
5. As alternativas não revelam a correta: são três pares de opostos, e só um par é decidido pelas afirmações. Cada incorreta registra o erro que representa.
6. Os nomes são inventados e os textos não atribuem gênero às pessoas.
7. Cada afirmação aparece em uma linha.
8. Todo item é aprovado pelo revisor ([ADR 0011](../../docs/adr/0011-revisao-dos-itens-por-agente.md)).
