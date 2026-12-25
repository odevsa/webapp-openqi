# 008. Séries

- **Situação:** concluída

## O que e por que

Criar as 75 séries de números e letras do banco, como na seção 2.4 do [produto](../../docs/product-spec.md).

## Critérios de aceite

1. São 75 itens, 15 por nível, em famílias de no máximo 5, com 6 alternativas e as regras de cada nível.
2. Só exigem as quatro operações, com números inteiros de 1 a 400, ou o alfabeto de 26 letras.
3. Um solucionador que lê só o texto exibido encontra exatamente uma alternativa defensável. Ele testa também regras que o gerador não usa.
4. Nenhuma regra de nível mais fácil resolve o item.
5. Cada incorreta registra o erro que representa.
6. As alternativas não revelam a correta: escolher a menor, a maior ou a mais próxima das outras acerta perto do acaso.
7. A série cabe em duas linhas em uma tela de 320 px.
8. Todo item é aprovado pelo revisor ([ADR 0011](../../docs/adr/0011-revisao-dos-itens-por-agente.md)).
