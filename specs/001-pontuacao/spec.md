# 001. Pontuação

- **Situação:** concluída

## O que e por que

Transformar acertos e erros em QI estimado, intervalo de 95% e percentil, por TRI com EAP, como definido nas seções 2.5 e 2.6 do [produto](../../docs/product-spec.md). É a base de honestidade do app e não depende de interface.

## Critérios de aceite

1. Os seis vetores de referência passam, com tolerância de 0,01 em theta e EP e de 0,1 em QI.
2. Em uma simulação com 20 mil pessoas de theta normal padrão e semente fixa: r² de pelo menos 0,88; erro médio de até 5 pontos; intervalo de 95% com cobertura de 94% a 96%.
3. Quem responde tudo ao acaso obtém, em média, QI entre 55 e 59, antes dos limites de exibição.
4. A exibição limita QI e intervalo a 55 e 145 e o percentil a 0,1 e 99,9, e só ela arredonda.
5. Os parâmetros ficam em um único arquivo versionado, com situação `provisional` ou `calibrated`. Parâmetros por item, quando existirem, têm prioridade sobre os gerais. Trocar o arquivo não exige mudar código.
6. Um arquivo de parâmetros inválido é recusado com um erro que diz o motivo. `calibrated` exige parâmetros por item.
7. O aviso de respostas rápidas aparece com 12 ou mais respostas em menos de 3 segundos.

## Fora do escopo

Web Worker e gabarito (005) e telas (006).
