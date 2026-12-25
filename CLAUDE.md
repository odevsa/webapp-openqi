# Teste de QI

Web app estático (SvelteKit 3, Svelte 5, TypeScript) que aplica 60 questões sorteadas de um banco de 300 e estima o QI por TRI. Sem servidor e sem coleta de dados.

## Leia antes de mudar algo

- [Constituição](docs/constitution.md): princípios, regras permanentes e definição de pronto.
- [Especificação do produto](docs/product-spec.md): escopo e critérios de aceite.
- [ADRs](docs/adr/README.md): consulte antes de propor mudança de arquitetura.
- [Fluxo de especificações](specs/README.md): nada é implementado sem especificação aprovada.

## Mapa

| Pasta                    | Conteúdo                                                               |
| ------------------------ | ---------------------------------------------------------------------- |
| `src/lib/domain`         | Regras puras: estrutura do teste, sorteio e pontuação                  |
| `src/lib/application`    | Casos de uso e portas                                                  |
| `src/lib/infrastructure` | Adaptadores do navegador e configuração                                |
| `src/lib/components`     | Atomic Design: `atoms`, `molecules`, `organisms`, `templates`          |
| `src/lib/styles`         | Tokens, temas e registro de temas                                      |
| `src/routes`             | Páginas, que ligam as camadas                                          |
| `messages`               | Textos por idioma                                                      |
| `data`                   | Parâmetros dos itens, versionados                                      |
| `tools`                  | Código de Node: itens, verificações e build. Nunca importado por `src` |
| `tests`                  | Integração e ponta a ponta                                             |

`src/lib/paraglide`, `static/banks`, `build` e `.svelte-kit` são gerados: não edite.

## Comandos

| Ação                 | Comando                                                                 |
| -------------------- | ----------------------------------------------------------------------- |
| Preparar             | `npm run setup`                                                         |
| Executar             | `npm run dev` ou `npm run storybook`                                    |
| Gerar questões       | `npm run items:generate`                                                |
| Revisar questões     | `npm run items:review`, agente `item-reviewer`, `npm run items:record`  |
| Testar               | `npm run test:unit`, `npm run test:e2e`                                 |
| Verificação rápida   | `npm run verify:quick`                                                  |
| Verificação completa | `npm run verify`                                                        |
| Compilar             | `npm run build` (publicação) ou `npm run build:preview` (base fictícia) |

Até o banco ter 300 itens aprovados, o `build` gera a versão de demonstração ([ADR 0010](docs/adr/0010-publicar-demonstracao-ate-o-banco-completo.md)).

## Trabalho

- Documentação em português; identificadores de código em inglês.
- Commits pequenos no padrão Conventional Commits.
- Ao terminar, informe o que foi feito, o resultado real das verificações e o que ficou pendente.
