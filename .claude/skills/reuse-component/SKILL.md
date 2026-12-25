---
name: reuse-component
description: Decide entre reutilizar, estender ou criar um componente de interface. Use sempre antes de criar ou alterar qualquer elemento visual, botão, campo, aviso, layout ou página.
argument-hint: '[elemento necessário]'
---

1. **Procure** em `src/lib/components` e nas stories, por nome e por função.
2. **Reutilize** se um componente atende como está.
3. **Estenda** se um é parecido: acrescente variante ou propriedade opcional sem mudar o comportamento atual. Se isso juntar responsabilidades sem relação, componha em vez de acumular propriedades.
4. **Crie** só se nada servir: genérico, no nível certo do Atomic Design:
   - `atoms`: um elemento, sem depender de outro componente;
   - `molecules`: combinação pequena de átomos com uma função;
   - `organisms`: bloco completo de uma tela;
   - `templates`: estrutura de página.
5. Entregue propriedades tipadas, story com as variantes e teste do comportamento.
6. Confira nos dois temas, nos dois idiomas, em 320 px e por teclado.

Diga qual dos quatro caminhos seguiu e por quê.
