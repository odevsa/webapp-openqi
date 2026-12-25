# 0006. Proteção do gabarito e seus limites

- **Status:** aceito; substituído pelo [ADR 0008](0008-repositorio-publico.md) na parte sobre o repositório privado
- **Data:** 2026-12-25

## Contexto

A correção ocorre no navegador, que precisa receber o gabarito em algum momento.

## Decisão

- O pacote de questões é público e não traz pistas da resposta.
- O gabarito e a ligação de cada item com nível e parâmetros ficam em outro arquivo, ofuscado, baixado só ao concluir a última seção e lido por um Web Worker.
- Os parâmetros gerais por nível e seção são públicos, pois a página Como funciona os explica. A ordem das posições permite inferir a dificuldade aproximada de um item, mas não a resposta.
- O repositório, que contém as respostas em texto legível, permanece **privado**.
- Uma varredura do build falha ao encontrar campos proibidos, geradores ou source maps.

## Alternativas

- **Correção em servidor:** única proteção real. Está fora do escopo atual.
- **Gabarito embutido no pacote de questões:** simples, mas visível na rede desde o início.

## Consequências

**Limite conhecido:** quem tiver conhecimento técnico e intenção consegue baixar e decifrar o gabarito. Ofuscação não é criptografia. O objetivo é impedir a descoberta no uso comum, e a página Como funciona informa essa limitação.
