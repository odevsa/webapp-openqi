---
paths:
  - 'src/lib/domain/**'
  - 'src/lib/application/**'
---

# Domínio e aplicação

- Funções puras e determinísticas. Aleatoriedade e relógio entram como parâmetro.
- `domain` não importa nada de fora dele. `application` importa só `domain`.
- Erros esperados são tipos do domínio, não strings.
- Arredondamento só ocorre na exibição.
