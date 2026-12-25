# 004. Aplicação das questões

- **Situação:** concluída

## O que e por que

A pessoa faz o teste do início à última resposta, com retomada, nas condições das seções 2.1, 2.3, 2.10 e 4 do [produto](../../docs/product-spec.md).

## Critérios de aceite

1. Um clique em Iniciar leva à instrução da primeira seção, sem formulário. O Início informa quantidade de questões, duração, condições e limites, inclusive para leitores de tela.
2. Cada seção começa com instrução e um exemplo resolvido, que não pertence ao banco.
3. Uma questão por tela, com número, barra de progresso e alternativas. Só avança com resposta. É possível voltar dentro da seção; a seção concluída fica bloqueada.
4. Nada indica se uma resposta está certa ou errada.
5. Recarregar na questão 37 mantém a questão 37 e as 36 respostas anteriores. Trocar de idioma também.
6. O teste inteiro pode ser feito só com o teclado.
7. Com teste em andamento, o Início oferece continuar ou recomeçar. Recomeçar pede confirmação.
8. Dados salvos inválidos ou de outra versão do banco são descartados com aviso. Só identificadores, alternativas e tempos são salvos.
9. Falha ao baixar as questões mantém as respostas e oferece tentar de novo.
10. Com o armazenamento bloqueado, o teste funciona e avisa que não poderá ser retomado.
11. `/?test` usa a base fictícia, com faixa fixa e progresso separado. O modo permanece ao navegar e recarregar. Sem a flag, em produção, a base fictícia não é requisitada.

## Decisões

- O tempo de uma questão é a soma dos períodos em que ela ficou na tela.
- Uma questão conta como vista quando aparece na tela.

## Fora do escopo

Link para Como funciona, que chega com a página (011), e base real (003 em diante).
