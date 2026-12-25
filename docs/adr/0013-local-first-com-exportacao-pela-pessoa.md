# 0013. Local-first, com exportação decidida pela pessoa

- **Status:** aceito
- **Data:** 2026-12-25

## Contexto

A constituição dizia "Nada sai do navegador". Compartilhar o resultado como imagem contradiz essa frase, embora a decisão seja da pessoa e não do app.

## Decisão

- O app é local-first: funciona e guarda os dados no navegador, não envia nada por conta própria e não faz requisições a terceiros.
- Os dados são da pessoa. Eles só saem do navegador por uma ação explícita dela, como baixar ou compartilhar o resultado.
- A imagem é criada no navegador. O compartilhamento usa a janela do próprio aparelho, sem código de redes sociais.

## Alternativas

- **Manter a regra absoluta:** impediria a pessoa de usar o próprio resultado.
- **Gerar a imagem ou um link em servidor:** exigiria enviar a pontuação.
- **Link com a pontuação na URL:** poderia ser forjado e exporia o resultado em históricos e registros.

## Consequências

- Depois de compartilhada, a imagem fica fora do controle do app. Por isso ela leva o intervalo e o aviso de que não é um diagnóstico.
- Toda nova saída de dados precisa partir de uma ação explícita da pessoa. Envio automático continua proibido.
- Esta regra é permanente. Se o app deixar de oferecer exportação, a regra anterior pode voltar por outro ADR.
