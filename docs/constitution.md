# Constituição

Fonte única dos princípios e das regras permanentes do projeto. O produto e o escopo estão em [product-spec.md](product-spec.md); as decisões, em [adr/](adr/). Se outro documento contradisser esta constituição, ela prevalece.

## 1. Arquitetura

- **Clean Architecture.** As dependências apontam para dentro: `domain` ← `application` ← `infrastructure` e interface. O domínio não conhece framework, armazenamento, rede nem interface. Detalhes externos entram por portas e adaptadores.
- **SOLID**, para manter o código coeso e testável, sem abstrações que ninguém usa.
- **Fonte única da verdade.** Cada regra, tipo, constante, texto, token visual e configuração tem um só lugar de origem. O restante importa ou é gerado a partir dele. Antes de criar algo, procure se já existe.
- **Sem soluções ad hoc.** Nada de remendos, casos especiais, scripts avulsos, valores fixos ou atalhos. Se uma exceção for necessária: pare, explique o motivo e as alternativas, peça aprovação e registre em ADR com o critério para removê-la.
- **Simplicidade.** Implemente o que a especificação pede, sem extras nem dependências sem justificativa.
- **Clareza.** Identificadores em inglês, nomes explícitos, arquivos pequenos e com uma responsabilidade.
- **Erros** tipados e tratados. Nada de falhas silenciosas.
- **Segurança.** Valide entradas nas bordas, inclusive o que vem do armazenamento do navegador. Política de segurança de conteúdo restrita. O app não precisa de segredos e nenhum é versionado.

## 2. Honestidade da medida

- Um QI só é plenamente válido com questões calibradas e normatizadas em amostra representativa, por faixa etária. A simulação comprova a matemática, não a calibração.
- Enquanto os parâmetros forem `provisional`, o resultado se chama "QI estimado" e mostra um aviso visível. Trocar para `calibrated` exige dados reais, relatório em `docs/psychometrics` e ADR aprovado.
- Nenhuma tela diz "teste oficial", "validado", "certificado" ou "equivalente ao WAIS".
- A pontuação usa somente TRI. Sem porcentagem de acertos, tabela inventada nem pontos por rapidez.
- O resultado nunca afirma a causa do QI de uma pessoa e sempre traz o aviso de que não é diagnóstico.
- Nenhuma referência, número, citação ou QI de pessoa famosa é inventado. Tudo tem fonte conferida.
- Tom neutro e respeitoso em toda a faixa de resultados.

## 3. Proteção das respostas

- O pacote público de questões não contém gabarito, regra, semente, família, nível nem campo que indique a correta.
- DOM, SVG, nomes de arquivo e textos alternativos não trazem pistas.
- O gabarito só é baixado ao concluir a última seção, e a correção ocorre em um Web Worker.
- O app nunca informa quais questões a pessoa acertou.
- Geradores, solucionador e fichas de revisão nunca chegam ao navegador. Produção não tem source maps nem logs.
- Itens de testes protegidos (WAIS, Raven, Cattell, Mensa) não são copiados, redesenhados nem adaptados.
- Nenhum item real entra no banco sem a aprovação do revisor, que o resolve sem ver o gabarito ([ADR 0011](adr/0011-revisao-dos-itens-por-agente.md)). Questões e respostas não são mostradas ao responsável pelo projeto, que vai fazer o teste.

## 4. Privacidade

- **Local-first.** O app funciona e guarda os dados no navegador da pessoa. Ele não envia nada por conta própria, não faz requisições a terceiros nem pede dados pessoais.
- **A pessoa decide.** Os dados são dela e só saem do navegador por uma ação explícita, como exportar ou compartilhar o resultado ([ADR 0013](adr/0013-local-first-com-exportacao-pela-pessoa.md)).

## 5. Interface

- **Reuso.** Antes de criar um elemento: procure nos componentes e no Storybook, reutilize, estenda e só então crie. Nunca duplique componentes nem marcação.
- Todo componente tem propriedades tipadas, story com suas variantes e teste do comportamento relevante.
- Componentes e figuras usam somente tokens semânticos. Sem cores literais, paleta padrão do Tailwind ou regras por tema.
- Nenhum texto visível fica fixo no código.
- WCAG 2.2 AA, teclado completo e respeito a `prefers-reduced-motion`.
- Projete primeiro para celular, a partir de 320 px.

## 6. Processo

- **Spec-driven development**, com arquivos Markdown e sem framework. Nada é implementado sem especificação. Se o comportamento mudar, a especificação muda primeiro. O fluxo está em [specs/README.md](../specs/README.md).
- Decisões relevantes viram ADR. Um ADR aceito não é reescrito: outro o substitui.
- Sempre que possível, uma regra vira verificação automática.
- Commits pequenos, no padrão Conventional Commits.

## Definição de pronto

Uma funcionalidade só está pronta quando:

- atende aos critérios de aceite da especificação;
- respeita as camadas, sem duplicação nem solução ad hoc não aprovada;
- passa em formatação, lint, tipos, testes e build, com execução real e não presumida. O `build` exige os 300 itens aprovados ([ADR 0012](adr/0012-publicar-so-o-banco-completo.md));
- reutiliza ou estende os componentes existentes;
- funciona nos temas light e dark, em inglês e português, no celular e no desktop, e por teclado;
- não expõe gabarito nem pistas no build;
- tem especificação, ADRs e documentação atualizados quando afetados.
