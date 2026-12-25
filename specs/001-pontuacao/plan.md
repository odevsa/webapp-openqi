# Plano

Tudo em `src/lib/domain`, sem dependências:

- `test/blueprint.ts`: seções, níveis, quantidades e alternativas. Fonte única da estrutura do teste.
- `scoring/item-response.ts`: modelo de três parâmetros.
- `scoring/ability.ts`: estimador EAP. Os logaritmos de cada item são calculados uma vez, o que torna a simulação viável nos testes.
- `scoring/normal.ts`: distribuição acumulada da normal, por série.
- `scoring/score.ts`: conversão para QI, intervalo e percentil.
- `scoring/score-display.ts`: limites e arredondamento.
- `scoring/parameters.ts`: valida `data/item-parameters.json` e escolhe os parâmetros de um item.
- `scoring/rapid-responses.ts`: aviso de respostas rápidas.
- `random.ts`: gerador com semente, para testes e ferramentas.
