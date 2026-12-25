# Plano

- `domain/test/session.ts`: estado do teste e transições puras. Transição inválida lança erro.
- `domain/test/session-parser.ts`: valida o que veio do armazenamento.
- `application/take-test.ts`: abre, retoma e recomeça, por meio das portas `SessionStore` e `QuestionSource`.
- `infrastructure/test`: adaptadores de armazenamento (com alternativa em memória) e de arquivos, e a escolha da base pela URL.
- `tools/items/examples`: exemplos resolvidos. As figuras vêm de coordenadas, com a projeção isométrica que a 009 reutilizará.
- Componentes: `Figure`, `ProgressBar`, `Skeleton`, `ContentView`, `OptionGroup`, `MessagePanel`, `ConfirmDialog`, `SectionIntro` e `QuestionPanel`.
- Rotas: `/`, `/test/` e `/result/` (006). O estado, e não a URL, decide a tela dentro de `/test/`.
- As alternativas são botões de rádio nativos dentro de um formulário: setas escolhem, Enter avança.
