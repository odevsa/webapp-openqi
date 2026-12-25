# Plano

- `routes/how-it-works`: textos, sumário e `references.ts`.
- `SolvedExample` (molécula): extraído de `SectionIntro` e usado nas duas telas. `TextLink` (átomo): extraído de `FamousPeople`.
- `routes/describe-curve.ts` e `format-number.ts`: compartilhados com o resultado.
- `domain/scoring`: exporta a grade do cálculo e a largura do intervalo.
- `infrastructure/scoring/general-parameters.ts`: importa só os parâmetros gerais.
- Portas: `SessionStore.eraseAll` e `QuestionSource.loadExampleStatements`.
