# 002. Estrutura do teste e sorteio

- **Situação:** concluída

## O que e por que

Definir o formato do banco de questões, montar as 60 posições de 5 itens ([ADR 0003](../../docs/adr/0003-tamanho-e-sorteio-do-teste.md)), sortear um teste e gerar a base fictícia da seção 2.10 do [produto](../../docs/product-spec.md). Com isso, a aplicação das questões pode ser construída antes de existirem itens reais.

## Critérios de aceite

1. Em 10 mil sorteios, todos têm 60 itens distintos, nas quantidades por seção e nível, sem duas questões da mesma família.
2. Novas tentativas priorizam itens não vistos: cinco testes seguidos não repetem questão.
3. Dentro de cada seção, a ordem vai do nível 1 ao 5.
4. A base fictícia tem 300 itens na mesma estrutura do banco real. Cada enunciado mostra seção e nível, e as alternativas são uma "Correta" e as demais "Errada N", nos idiomas do app. Em matrizes e rotação espacial, os textos ficam em figuras.
5. O pacote público não contém gabarito, família, nível, seção por item, semente ou identificador de origem.
6. A posição da alternativa correta é equilibrada em cada seção: a diferença entre a posição mais e a menos usada é de no máximo 1.
7. A geração é determinística: a mesma entrada produz os mesmos arquivos.
8. Uma família com mais de 5 itens, ou um conjunto que não preenche as posições, é recusado com o motivo.

## Fora do escopo

Arquivo ofuscado do gabarito (005), leitura do pacote pelo app e modo `/?test` (004), itens reais (003 em diante).
