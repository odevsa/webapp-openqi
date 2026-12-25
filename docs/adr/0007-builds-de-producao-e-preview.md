# 0007. Builds de produção e de preview, e modo de teste

- **Status:** aceito
- **Data:** 2026-12-25

## Contexto

O build de produção deve falhar enquanto o banco não tiver os 300 itens aprovados. Ao mesmo tempo, toda entrega precisa de um build que passe. Também é preciso testar o app publicado sem usar questões reais.

## Decisão

- `build`: produção. Falha com o banco incompleto e é o único que pode ser publicado.
- `build:preview`: usa a base fictícia, mostra um aviso em todas as telas e passa por todas as outras verificações. Vale para a CI e para a definição de pronto até o banco estar completo.
- **Base fictícia:** arquivo separado, com a mesma estrutura do banco real, Lorem Ipsum e alternativas "Correta" e "Errada N". O build de preview e o modo `/?test` usam a mesma base.
- `/?test` funciona também em produção. É uma exceção à regra de não publicar dados de teste, aprovada pelo responsável do projeto: a base só é baixada com a flag e não revela itens reais.

## Alternativas

- **CI vermelha até o último item:** esconderia falhas reais.
- **`/?test` só em desenvolvimento:** impediria testar o app publicado.

## Consequências

- **Critério para remover o `build:preview` da definição de pronto:** banco com 300 itens aprovados. A partir daí, a CI usa `build`.
- O modo de teste tem progresso separado e aviso fixo, para não ser confundido com um resultado real.
