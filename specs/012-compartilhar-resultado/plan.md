# Plano

- `domain/scoring/normal-curve.ts`: geometria da curva, extraída de `NormalCurve.svelte` e usada pela página e pelo cartão.
- `components/organisms/ResultCard.svelte` e `draw-result-card.ts`: desenham o cartão em canvas, com os tokens e as fontes do app, e entregam o PNG por callback. Recebem textos e domínio prontos. O canvas é a própria prévia, pois a política de conteúdo não permite imagens `blob:`.
- `infrastructure/sharing/browser-file-sharing.ts`: baixa, informa se há suporte a arquivos e compartilha. Devolve `shared`, `cancelled` ou `failed`.
- `routes/result`: liga as partes com `Dialog`, `Button` e `Notice`. O domínio vem de `page.url.host`.
- O PNG é gerado ao abrir a janela, antes do clique em compartilhar, porque o navegador exige que a ação siga o clique de imediato.
- Sem dependência nova nem mudança na política de conteúdo.
