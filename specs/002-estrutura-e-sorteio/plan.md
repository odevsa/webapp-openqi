# Plano

- `src/lib/domain/test/question-bank.ts`: formato público de item, alternativa, figura e banco, e verificação da estrutura.
- `src/lib/domain/test/draw.ts`: sorteio de um item por posição. Só conhece identificadores.
- `tools/items/source-item.ts`: item completo, com família, nível e erro de cada alternativa.
- `tools/items/assemble-bank.ts`: agrupa famílias em posições, embaralha, equilibra a posição da correta, cria identificadores opacos e separa pacote público, enunciados por idioma e gabarito.
- `tools/items/fictitious/generate-items.ts`: itens fictícios, com textos de `messages`.
- `tools/items/build-banks.ts`: comando `items:generate`. Grava em `static/banks`, que é gerado e não versionado.

Figuras são dados (formas e tokens), não SVG em texto. Assim o app as desenha com um componente, sem inserir HTML.

Enunciados que dependem de idioma ficam em `statements.<idioma>.json`, com a chave do item ou da alternativa. O pacote de questões não muda com o idioma.
