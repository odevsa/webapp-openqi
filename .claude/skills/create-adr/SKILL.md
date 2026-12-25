---
name: create-adr
description: Registra uma decisão de arquitetura em docs/adr. Use ao escolher tecnologia, mudar camadas, abrir exceção a uma regra, alterar o modelo de pontuação ou substituir uma decisão anterior.
argument-hint: '[título da decisão]'
---

1. Leia `docs/adr/README.md` e os ADRs relacionados. Se a decisão já existe, não a duplique.
2. Crie `docs/adr/NNNN-titulo-em-kebab-case.md` com o próximo número e as seções dos ADRs existentes: status, data, contexto, decisão, alternativas e consequências.
3. Comece com o status `proposto`. Só o responsável pelo projeto muda para `aceito`.
4. Para uma exceção à constituição, inclua o critério para removê-la.
5. Para substituir um ADR aceito, não altere o texto dele. Mude apenas o status para `substituído por NNNN` e cite o antigo no novo.
6. Acrescente a linha na tabela de `docs/adr/README.md`.
