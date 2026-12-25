---
name: create-item-family
description: Cria uma família de questões com gerador, solucionador independente, validação e revisão visual. Use ao acrescentar ou refazer questões do banco.
argument-hint: '[seção] [nível]'
---

1. Leia as seções 2.4 e 2.7 de `docs/product-spec.md` e o ADR 0005. Não use itens de testes protegidos.
2. Defina a regra, o nível e o erro de raciocínio que cada alternativa incorreta representa.
3. Escreva o gerador em `tools/items/generators`, com semente fixa e no máximo 5 itens por família.
4. Garanta que o solucionador em `tools/items/solvers` resolva o item sem importar o gerador e encontre exatamente uma resposta.
5. Execute a validação do banco e corrija a causa de cada falha no gerador, nunca no arquivo gerado.
6. Execute `npm run items:review`, que prepara os lotes de fichas em `.review`. Chame um agente `item-reviewer` para cada lote, informando só a pasta.
7. Execute `npm run items:record`. Corrija no gerador a causa de cada reprovação, anotada em `data/item-reviews.json`, e repita até não haver pendentes.
8. Peça ao agente `psychometrics-reviewer` que confira nível, distribuição e alternativas.
9. Informe ao usuário só quantidades e tipos de defeito, sem questões nem respostas.
