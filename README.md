# OpenQI

Teste de raciocínio com 60 questões que estima o QI por Teoria de Resposta ao Item e mostra a margem de erro. Web app estático: sem servidor, sem cadastro e sem coleta de dados. "OpenQI" é um nome provisório.

**Situação:** base do projeto pronta. O teste ainda não pode ser feito.

## Requisitos

- Node.js 22.18 ou mais recente
- npm

## Instalação e uso

```sh
npm run setup   # dependências e navegador dos testes
npm run dev     # http://localhost:5173
```

No Linux, se o navegador dos testes não abrir, instale as bibliotecas dele com `npx playwright install-deps chromium`.

| Ação                                                                 | Comando                                     |
| -------------------------------------------------------------------- | ------------------------------------------- |
| Catálogo de componentes                                              | `npm run storybook`                         |
| Verificação rápida (formato, lint, tipos, textos e testes unitários) | `npm run verify:quick`                      |
| Verificação completa (inclui ponta a ponta e Storybook)              | `npm run verify`                            |
| Gerar os arquivos de questões                                        | `npm run items:generate`                    |
| Build com questões fictícias                                         | `npm run build:preview` e `npm run preview` |
| Build de produção                                                    | `npm run build`                             |

O build de produção falha de propósito até o banco ter as 300 questões aprovadas.

## Documentação

- [Especificação do produto](docs/product-spec.md)
- [Constituição](docs/constitution.md)
- [Decisões de arquitetura](docs/adr/README.md)
- [Fluxo de especificações](specs/README.md)

O projeto é open source, e o repositório inclui as questões e as respostas. Se pretende fazer o teste, não as leia antes.
