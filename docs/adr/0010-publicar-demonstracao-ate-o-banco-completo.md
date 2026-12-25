# 0010. Publicar a demonstração até o banco estar completo

- **Status:** substituído pelo [ADR 0012](0012-publicar-so-o-banco-completo.md)
- **Data:** 2026-12-25
- **Substitui em parte:** [ADR 0007](0007-builds-de-producao-e-preview.md), que fazia o `build` falhar com o banco incompleto

## Contexto

A hospedagem publica a `main` com `npm run build`. Como esse comando falhava até existirem 300 itens aprovados, nenhuma versão era publicada.

## Decisão

- `build` publica o que existe: com o banco real gerado, faz o build de produção; sem ele, faz a versão de demonstração, com a base fictícia e o aviso em todas as telas.
- `items:generate` só grava o banco real quando os 300 itens estão aprovados e válidos. Essa é a única condição, e a troca é automática.
- Um banco incompleto nunca é publicado como real.
- `build:preview` continua: sempre usa a base fictícia, para os testes de ponta a ponta.

## Alternativas

- **Mudar o comando na hospedagem para `build:preview`:** funciona, mas exige lembrar de desfazer a mudança quando o banco estiver completo.
- **Publicar só depois das 300 questões:** impede testar o app publicado.

## Consequências

- Antes do lançamento, um build que passa não prova que o banco está completo. O registro do build diz qual versão foi feita.
- **Critério para remover a exceção:** banco com 300 itens aprovados. A partir daí, `build` deve voltar a falhar sem o banco real, para que o site não volte à demonstração por engano.
