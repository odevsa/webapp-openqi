---
paths:
  - 'tools/items/**'
---

# Itens

- Use a skill `create-item-family`.
- O solucionador não importa código dos geradores.
- Mesma semente, mesmos arquivos: não use `Math.random` nem data.
- Nunca edite `data/item-reviews.json` à mão. A decisão vem do agente `item-reviewer` ([ADR 0011](../../docs/adr/0011-revisao-dos-itens-por-agente.md)).
- Não mostre questões, regras de itens nem respostas ao usuário: ele vai fazer o teste.
