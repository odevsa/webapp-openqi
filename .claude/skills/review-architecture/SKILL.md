---
name: review-architecture
description: Revisa se uma mudança respeita camadas, SOLID, fonte única da verdade e ausência de soluções ad hoc. Use antes de concluir uma especificação ou quando pedirem revisão de arquitetura.
---

1. Leia `docs/constitution.md` e os ADRs ligados à mudança.
2. Liste os arquivos alterados com `git diff --name-only` em relação ao branch principal.
3. Execute `npm run lint`. As regras de importação entre camadas estão em `eslint.config.js`.
4. Verifique o que o lint não alcança:
   - regra de negócio em componente, rota ou adaptador;
   - constante, tipo, texto ou token repetido;
   - porta com um só uso e sem razão externa, ou abstração que ninguém usa;
   - caso especial, valor fixo ou erro engolido;
   - comportamento sem especificação.
5. Informe cada problema com arquivo, linha, regra violada e correção. Não altere arquivos durante a revisão.
