# 007. Comparação com famosos

- **Situação:** concluída

## O que e por que

Mostrar no resultado pessoas conhecidas com pontuação próxima, como curiosidade, conforme a seção 2.8 do [produto](../../docs/product-spec.md).

## Critérios de aceite

1. Os dados vêm de `data/famous-people.json`, com nome, QI, tipo do dado (teste relatado, autodeclarado ou estimativa histórica), escala e fonte.
2. Só entra quem tem o número conferido na fonte citada. A validação falha sem tipo, escala ou fonte.
3. Aparecem até 3 pessoas a no máximo 5 pontos do QI exibido, da mais próxima para a mais distante. No empate, testes vêm antes de estimativas.
4. Sem ninguém próximo, ou com o resultado fora dos limites ("145 ou mais", "55 ou menos"), o bloco não aparece.
5. Cada pessoa mostra o tipo do dado, a escala e o link da fonte. O texto avisa que as escalas são diferentes e que as estimativas históricas não vêm de testes.
6. O app não faz requisição às fontes: só há links.

## Escolhas

- As estimativas históricas são as impressas por Cox (1926) para os 17 a 26 anos, não as "corrigidas", mais altas, que circulam na internet.
- Não há nomes abaixo de 104, pois não achamos fonte confiável.
- Ficam de fora pessoas cuja fama está ligada a ideias racistas sobre inteligência, mesmo com fonte.
