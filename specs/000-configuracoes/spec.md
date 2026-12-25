# 000. Configurações

- **Situação:** concluída

## O que e por que

Idioma e tema saem do cabeçalho e vão para uma janela de configurações. Os dois seguem o sistema operacional por padrão, para que o app já abra do jeito esperado.

## Critérios de aceite

1. Um botão no cabeçalho de todas as telas abre a janela de configurações.
2. Idioma oferece Automático e os idiomas suportados. Automático usa o idioma do sistema e cai para inglês.
3. Tema oferece Automático, Claro e Escuro. Automático acompanha o sistema, inclusive com o app aberto.
4. As escolhas são guardadas e aplicadas antes da primeira pintura.
5. A troca de idioma preserva a página e os parâmetros da URL.
6. A lista do Select tem a mesma largura, borda, raio e altura de linha do campo, com os textos alinhados.
7. Select e janela funcionam por teclado e seguem os padrões WAI-ARIA de combobox somente seleção e de diálogo modal. Esc fecha primeiro a lista e depois a janela, e o foco volta ao botão.
8. Com o armazenamento bloqueado, a escolha de tema vale até recarregar, sem erro.
9. Um botão apaga, após confirmação, o teste, o resultado e a lista de questões vistas. Idioma e tema são mantidos. Depois, o app volta ao Início com uma mensagem, para que a tela aberta não salve de novo o que foi apagado. Cancelar volta às configurações.

## Fora do escopo

Novos idiomas ou temas e outras preferências.
