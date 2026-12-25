# 0004. Modelo de pontuação e parâmetros provisórios

- **Status:** aceito
- **Data:** 2026-12-25

## Contexto

Testes online costumam usar fórmulas arbitrárias. Não há dados de calibração nem normas por idade para este banco.

## Decisão

- TRI com modelo logístico de três parâmetros e estimativa EAP, exatamente como na seção 2.5 da [especificação](../product-spec.md). QI = 100 + 15 × theta.
- Os parâmetros iniciais são teóricos e ficam em um arquivo único e versionado, com situação `provisional` ou `calibrated`. O formato aceita parâmetros por item, para que a calibração troque só o arquivo.
- **Sem tempo na pontuação.** Testes profissionais usam tempo em algumas tarefas, comparando com normas obtidas nas mesmas condições. Não temos essas normas.
- **Sem idade nem escolaridade.** Sem normas próprias, qualquer ajuste seria inventado.

Os seis vetores de referência e os limites da simulação foram conferidos em uma implementação independente antes deste ADR.

## Alternativas

- **Porcentagem de acertos com tabela:** simples e sem fundamento.
- **Máxima verossimilhança:** não tem estimativa finita quando tudo está certo ou tudo está errado.

## Consequências

- O resultado se chama "QI estimado" e mostra um aviso enquanto a situação for `provisional`.
- Como o raciocínio fluido tende a cair com a idade, o app pode subestimar pessoas mais velhas em relação a um teste com normas etárias. O resultado informa isso.
