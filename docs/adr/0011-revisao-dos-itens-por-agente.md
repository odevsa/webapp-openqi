# 0011. Revisão dos itens por um agente, sem ver o gabarito

- **Status:** aceito
- **Data:** 2026-12-25
- **Substitui em parte:** [ADR 0005](0005-origem-e-licenca-dos-itens.md), que exigia revisão visual humana

## Contexto

O responsável pelo projeto quer fazer o teste, então não pode ver as questões antes, e prefere não julgar se estão certas. A revisão humana de cada item ficou inviável.

## Decisão

- Toda questão criada ou alterada passa pelo agente `item-reviewer`, em lotes.
- O agente recebe só imagens com um código neutro e alternativas embaralhadas. Não recebe regra, nível nem resposta.
- A questão é aprovada quando ele chega à resposta do gabarito, não acha outra alternativa defensável e não aponta defeito. A comparação é feita por código, não pelo agente.
- A aprovação guarda o hash do item. Qualquer mudança exige nova revisão.
- Questões reprovadas são corrigidas no gerador. A decisão nunca é editada à mão.
- Quem trabalha no projeto não mostra questões nem respostas ao responsável.

## Alternativas

- **Revisão humana de cada item:** daria spoiler e dependeria de quem não quer julgar as questões.
- **Só o solucionador automático:** ele confirma a lógica, mas não vê defeitos do desenho.

## Consequências

- A revisão confere se a questão tem uma única resposta e está legível. Não mede a dificuldade para pessoas: isso continua dependendo de dados reais, e a situação segue `provisional` ([ADR 0004](0004-modelo-de-pontuacao.md)).
- O agente só é instruído a não abrir o gabarito, que está no mesmo repositório. As ferramentas dele se limitam a ler e escrever arquivos.
