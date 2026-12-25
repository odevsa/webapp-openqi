# 006. Resultado

- **Situação:** concluída

## O que e por que

Mostrar o QI estimado sobre a curva normal, com margem de erro, avaliação breve e avisos, como nas seções 2.6 e 2.8 do [produto](../../docs/product-spec.md).

## Critérios de aceite

1. Mostra QI em destaque, intervalo de 95%, percentil e uma frase simples.
2. A curva vai de 55 a 145, com marcas a cada 15 pontos, área à esquerda preenchida, linha no QI e faixa do intervalo. Linha e área correspondem aos valores exibidos.
3. O gráfico tem descrição textual e não corta rótulos em 320 px.
4. Com parâmetros `provisional`, o título é "QI estimado" e há um aviso visível.
5. Sempre mostra que é só curiosidade, não é diagnóstico e quem procurar, e que não há ajuste por idade nem os outros índices do QI total.
6. Traz a faixa do QI em linguagem neutra e fatores gerais, sem afirmar a causa.
7. Avisa quando 12 ou mais respostas levaram menos de 3 segundos.
8. Refazer avisa sobre o efeito de prática antes de apagar o resultado.
9. Abrir o resultado sem teste concluído leva ao Início com uma mensagem.
10. Na base fictícia, acertar só os níveis 1 a 3 exibe QI 106, e a tela avisa que o resultado não tem significado.

## Fora do escopo

Comparação com famosos (007) e link para o cálculo, que chega com a página Como funciona (011).
