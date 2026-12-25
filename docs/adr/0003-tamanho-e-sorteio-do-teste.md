# 0003. Tamanho, distribuição e sorteio do teste

- **Status:** aceito
- **Data:** 2026-12-25

## Contexto

O teste precisa de precisão aceitável sem cansar a pessoa. O sorteio ocorre no navegador e não pode repetir família, mas a família não pode constar do pacote público.

## Decisão

- 60 questões por teste, de um banco de 300, em quatro seções e cinco níveis, nas quantidades da seção 2.2 da [especificação](../product-spec.md).
- 60 é o tamanho das Matrizes Progressivas Standard de Raven e do conjunto ICAR de 60 itens.
- O build divide o banco em **60 posições opacas de 5 itens**, todos da mesma seção e do mesmo nível. Cada família fica inteira em uma posição. O navegador sorteia um item por posição, com preferência pelos ainda não vistos.

Simulação do modelo da seção 2.5 com 20 mil pessoas de theta normal padrão (60 itens: faixa de cinco sementes; 20 itens, um por seção e nível: uma semente):

| Itens | r² entre theta real e estimado | Erro médio em pontos de QI |
| ----- | ------------------------------ | -------------------------- |
| 60    | 0,899 a 0,902                  | 4,74 a 4,75                |
| 20    | 0,745                          | 7,52                       |

## Alternativas

- **Publicar um identificador opaco de família:** mais combinações, mas revela quais itens compartilham regra.
- **Formulários prontos no build:** simples, mas com pouca variedade.
- **20 questões:** mais rápido, com precisão insuficiente.

## Consequências

- Quantidades e famílias ficam corretas por construção, e cinco tentativas seguidas não repetem questão.
- Cada família tem no máximo 5 itens, e nem toda combinação é possível.
