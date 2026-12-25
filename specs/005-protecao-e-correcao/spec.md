# 005. Proteção do gabarito e correção

- **Situação:** concluída

## O que e por que

Corrigir o teste no navegador sem que a resposta possa ser descoberta no uso comum, como nas seções 2.7 e 8 do [produto](../../docs/product-spec.md) e nos ADRs 0006 e 0008.

## Critérios de aceite

1. O gabarito fica em arquivo próprio, sem texto legível, e só é requisitado depois de concluir a última seção.
2. A correção ocorre em um Web Worker, que devolve apenas theta, EP, QI, intervalo e percentil.
3. O mesmo conjunto de respostas gera sempre o mesmo resultado. Sem as 60 respostas, não há resultado.
4. A varredura do build falha com gabarito legível, campos proibidos no pacote público, geradores ou source maps.
5. No DOM, a alternativa correta tem a mesma estrutura das demais.
6. Falha ao baixar o gabarito mantém as respostas e oferece tentar de novo.
