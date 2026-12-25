# Especificações

Cada funcionalidade tem uma pasta `NNN-nome` com três arquivos:

| Arquivo    | Responde                                                                |
| ---------- | ----------------------------------------------------------------------- |
| `spec.md`  | O que fazer, por que, critérios de aceite e o que fica fora             |
| `plan.md`  | Como fazer dentro da arquitetura: camadas, arquivos, contratos e testes |
| `tasks.md` | Lista de tarefas pequenas e verificáveis, marcadas ao concluir          |

## Divisão do escopo

Situação da divisão: **aprovada** em 2026-12-25. A 003 passou para depois da 006, para que o teste completo possa ser feito com a base fictícia antes da revisão das matrizes.

| Especificação              | Entrega                                                                 | Seções do produto |
| -------------------------- | ----------------------------------------------------------------------- | ----------------- |
| 000 Configurações          | Janela com idioma e tema, automáticos por padrão, e Select próprio      | 9.2 a 9.5         |
| 001 Pontuação              | TRI com EAP, conversão, arquivo de parâmetros, seis vetores e simulação | 2.5, 2.6          |
| 002 Estrutura e sorteio    | Estrutura do teste, 60 posições, sorteio e base fictícia de 300 itens   | 2.2, 2.10         |
| 003 Matrizes               | 100 itens com gerador, solucionador, validação do banco e revisor       | 2.4, 8            |
| 004 Aplicação das questões | Início, instruções, navegação, retomada e modo `/?test`                 | 2.1, 2.3, 2.10, 4 |
| 005 Proteção e correção    | Pacote público, gabarito ofuscado, Web Worker e varredura do build      | 2.7, 8            |
| 006 Resultado              | QI, intervalo, percentil, curva, avaliação breve e avisos               | 2.6, 2.8          |
| 007 Comparação com famosos | Base com tipo do dado e fonte conferida, e bloco no resultado           | 2.8               |
| 008 Séries                 | 75 itens de números e letras                                            | 2.4               |
| 009 Rotação espacial       | 75 itens calculados em 3D                                               | 2.4               |
| 010 Raciocínio lógico      | 50 itens equivalentes nos dois idiomas                                  | 2.4               |
| 011 Como funciona          | Página explicativa com referências conferidas                           | 2.9               |
| 012 Compartilhar resultado | Cartão quadrado em PNG para baixar ou compartilhar                      | 2.8               |

As especificações 003, 008, 009 e 010 só terminam com todos os itens aprovados pelo revisor ([ADR 0011](../docs/adr/0011-revisao-dos-itens-por-agente.md)).

## Fluxo

1. **Especificar:** escreva `spec.md` a partir de [product-spec.md](../docs/product-spec.md).
2. **Esclarecer:** resolva dúvidas que mudem o comportamento e registre as respostas em `spec.md`.
3. **Planejar:** escreva `plan.md`. Consulte os ADRs e crie um novo se houver decisão relevante.
4. **Dividir:** escreva `tasks.md`. Todo critério de aceite precisa de ao menos uma tarefa de teste.
5. **Implementar:** uma tarefa por vez, com testes.
6. **Conferir:** compare o código com `spec.md`, `plan.md` e a [constituição](../docs/constitution.md). Lacunas viram novas tarefas. Repita até não restar nenhuma.

`spec.md` começa com a situação: `rascunho`, `aprovada` ou `concluída`. Só especificações aprovadas são implementadas.
