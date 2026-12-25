# 0008. Repositório público com questões e respostas

- **Status:** aceito
- **Data:** 2026-12-25
- **Substitui em parte:** [ADR 0006](0006-protecao-do-gabarito.md), que exigia repositório privado

## Contexto

O projeto é open source por decisão do responsável. O repositório guarda geradores, sementes, itens e respostas em texto legível.

## Decisão

O repositório é público por inteiro. As proteções do ADR 0006 dentro do app continuam: pacote de questões sem pistas, gabarito em arquivo separado e ofuscado, baixado só ao concluir a última seção, e varredura do build.

## Alternativas

- **Itens e geradores em repositório privado:** esconderia o gabarito de quem procura no código, mas o app ainda o entrega ao navegador, e o banco perderia a revisão pública.

## Consequências

- Quem quiser ver as respostas consegue. O objetivo é que ninguém as descubra sem querer durante o uso. A página Como funciona informa isso.
- O banco pode ser auditado por qualquer pessoa.
- O banco não serve para seleção, diagnóstico ou qualquer uso em que a pessoa ganhe algo ao trapacear.
