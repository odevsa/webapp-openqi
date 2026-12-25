# 012. Compartilhar resultado

- **Situação:** concluída

## O que e por que

Permitir que a pessoa baixe ou compartilhe o resultado como uma imagem quadrada, com visual de cartão comemorativo, sem servidor e sem perder a honestidade da medida.

## Critérios de aceite

1. O botão "Compartilhar resultado" fica junto da pontuação, no topo do resultado, e abre uma janela com a prévia do cartão e as opções de baixar e compartilhar.
2. O cartão é um PNG de 1080 × 1080, na proporção 1:1.
3. O cartão mostra logo e nome do app, título ("QI estimado" enquanto a calibração for provisória), pontuação, frase do percentil, intervalo de 95% e aviso de que não é um diagnóstico.
4. O cartão traz o gráfico da curva de Gauss, com a área preenchida, a linha da pontuação e a faixa do intervalo, iguais aos da página.
5. Uma marca d'água discreta e legível no canto inferior direito mostra o domínio em que o app está aberto. O domínio não fica fixo no código nem nos textos.
6. Fora dos limites, o cartão mostra "145 ou mais" ou "55 ou menos". Com questões fictícias, mostra em destaque que o resultado é fictício.
7. O cartão usa o tema e o idioma atuais, sem cortar textos.
8. Baixar salva o PNG. Compartilhar abre a janela do aparelho com a imagem e só aparece se o navegador compartilhar arquivos.
9. Cancelar o compartilhamento não mostra erro. Uma falha mostra um aviso, e o download continua disponível.
10. O app não envia nada por conta própria nem faz requisição a terceiros: a imagem só sai por ação da pessoa.
11. A janela funciona por teclado, cabe em 320 px, e a prévia tem descrição textual equivalente.

## Fora do escopo

- Nome da pessoa, pois o app não pede dados pessoais.
- A palavra "certificado", proibida pela [constituição](../../docs/constitution.md).
- Botões de redes específicas e link com a pontuação.

## Privacidade

O app é local-first, e a pessoa decide o que fazer com os dados dela ([ADR 0013](../../docs/adr/0013-local-first-com-exportacao-pela-pessoa.md)). Como funciona explica isso.
