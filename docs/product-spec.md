# Teste de QI: especificação do produto

Web app somente front-end. As seções de regras valem durante todo o projeto, não só na primeira entrega. Os princípios permanentes têm origem única em [constitution.md](constitution.md); aqui ficam o produto e o escopo.

## 1. VISÃO DO PRODUTO

- Problema: a maioria dos testes de QI online usa poucas questões, fórmulas arbitrárias e não informa a margem de erro.
- Público: adultos (18 anos ou mais) curiosos sobre o próprio desempenho cognitivo, sem conhecimento técnico.
- Objetivo: aplicar um teste com os mesmos tipos de questão e o mesmo método de cálculo dos testes profissionais e mostrar, no final, a pontuação de QI sobre a curva de Gauss.
- Plataforma: web app estático, somente front-end, sem servidor, sem cadastro e sem coleta de dados pessoais.

## 2. ESCOPO INICIAL

### 2.1 Início

- Tela com uma explicação curta e um botão Iniciar em destaque. Nenhum dado é pedido.
- Informa antes de começar: 60 questões, de 45 a 60 minutos, ambiente silencioso, sem calculadora nem anotações, destinado a adultos, resultado estimado e sem valor de diagnóstico.
- Tem link para a página Como funciona.
- Não há formulário: idade, escolaridade e outros dados não são pedidos, pois sem normas próprias não alterariam o cálculo.

Critérios de aceite:

- Um clique em Iniciar leva à instrução da primeira seção, sem formulário.

### 2.2 Estrutura do teste

Cada teste tem exatamente 60 questões pontuadas, sorteadas de um banco de 300, em quatro seções:

- Matrizes: 20 questões por teste, 100 no banco, 8 alternativas cada.
- Séries numéricas e de letras: 15 por teste, 75 no banco, 6 alternativas cada.
- Rotação espacial: 15 por teste, 75 no banco, 6 alternativas cada.
- Raciocínio lógico: 10 por teste, 50 no banco, 6 alternativas cada.

Há cinco níveis de dificuldade, distribuídos igualmente:

- Matrizes: 4 questões por nível no teste e 20 por nível no banco.
- Séries: 3 por nível no teste e 15 por nível no banco.
- Rotação espacial: 3 por nível no teste e 15 por nível no banco.
- Raciocínio lógico: 2 por nível no teste e 10 por nível no banco.

Justificativa, que deve constar em ADR:

- 60 é o tamanho das Matrizes Progressivas Standard de Raven e do conjunto ICAR de 60 itens.
- Em simulação com o modelo da seção 2.5, 60 questões dão confiabilidade próxima de 0,90 e erro-padrão próximo de 5 pontos de QI. Com 20 questões, a confiabilidade cai para cerca de 0,75.

Regras do sorteio:

- É estratificado: respeita sempre as quantidades por seção e nível. Nunca sorteie livremente entre as 300.
- Questões da mesma família (mesma regra com aparência trocada) não aparecem no mesmo teste.
- O build divide os 300 itens em 60 posições opacas de 5 itens, todos da mesma seção e do mesmo nível. Cada família fica inteira em uma só posição, com no máximo 5 itens. O navegador sorteia um item por posição, sem conhecer a família.
- Em uma nova tentativa no mesmo navegador, priorize questões ainda não vistas.
- Dentro da seção, as questões vão da mais fácil para a mais difícil.

Critérios de aceite:

- Um teste automatizado gera 10 mil sorteios, e todos respeitam as quantidades, sem questão repetida nem duas da mesma família.

### 2.3 Aplicação das questões

- Cada seção começa com uma instrução curta e um exemplo resolvido, que não pontua e não pertence ao banco.
- Uma questão por tela, com suas alternativas, número da questão e barra de progresso.
- Não há cronômetro visível nem limite de tempo: o teste mede raciocínio, não velocidade, e não há normas para pontuar o tempo.
- Toda questão precisa de resposta para avançar. A instrução avisa que, na dúvida, a pessoa deve escolher a alternativa mais provável, pois não há desconto extra por erro.
- A pessoa pode voltar e mudar respostas dentro da seção atual. Ao concluir a seção, ela fica bloqueada.
- Nunca informa durante o teste se a resposta está certa ou errada.
- O progresso é salvo no navegador, para continuar após recarregar a página. São salvos somente os identificadores das questões, as alternativas escolhidas e os tempos.

Critérios de aceite:

- Recarregar na questão 37 mantém a questão 37 e as 36 respostas anteriores.
- É possível fazer o teste inteiro só com o teclado.

### 2.4 Banco de questões

Use os mesmos tipos de questão dos testes profissionais, com itens originais. Não copie, redesenhe nem adapte itens de testes protegidos, como WAIS, Raven, Cattell ou Mensa: os itens são sigilosos e têm direitos autorais, e divulgá-los invalida os testes. Bancos abertos de pesquisa, como o Open Matrices Item Bank (OMIB) e o MaRs-IB, podem servir de referência. Só incorpore itens deles depois de conferir a licença na fonte oficial, avaliar o efeito dela no projeto e obter aprovação em ADR.

Geração:

- Os itens nascem de geradores por regras, com semente fixa, executados no build. Os geradores nunca vão para o navegador.
- Todo item guarda no repositório: identificador, seção, família, nível, regras usadas, semente, alternativa correta e o erro que cada alternativa incorreta representa.
- Figuras em SVG, legíveis a partir de 320 px de largura, distinguíveis sem depender só de cor e corretas nos temas light e dark.

Matrizes (3 por 3, com a última célula vazia):

- Regras: constante na linha, progressão quantitativa, adição ou subtração de figuras, distribuição de três valores, distribuição de dois valores e combinação lógica (E, OU, OU exclusivo).
- Atributos: forma, quantidade, tamanho, preenchimento, rotação e posição.
- Nível 1: uma regra simples. Nível 2: duas regras simples. Nível 3: duas regras, uma delas de distribuição ou adição. Nível 4: três regras. Nível 5: três ou quatro regras, com combinação lógica ou distribuição de dois valores.

Séries:

- Números ou letras, com continuação única e sem exigir conhecimento escolar além das quatro operações.
- Nível 1: diferença ou razão constante. Nível 2: diferença que varia de modo regular. Nível 3: duas operações alternadas. Nível 4: duas séries intercaladas. Nível 5: séries intercaladas com regras diferentes ou termos que dependem dos dois anteriores.
- Letras usam o alfabeto de 26 letras.

Rotação espacial:

- Um sólido formado por cubos, ou um cubo com faces marcadas, em projeção isométrica. A pessoa escolhe a única alternativa que mostra o mesmo objeto girado.
- As incorretas incluem imagens espelhadas e objetos com uma peça ou face alterada.
- A dificuldade cresce com o ângulo, o número de eixos de rotação, o número de cubos e a semelhança das incorretas.
- As projeções são calculadas a partir de coordenadas 3D, não desenhadas à mão. Nenhuma peça relevante pode ficar oculta a ponto de tornar a resposta ambígua.

Raciocínio lógico:

- Silogismos, ordenação e deduções condicionais em textos curtos, com nomes e categorias inventados, para reduzir o efeito de cultura e escolaridade.
- A dificuldade cresce com o número de premissas, as negações e as deduções intermediárias.
- As versões em inglês e português são equivalentes em estrutura e dificuldade.

Validação automática obrigatória, que faz o build falhar:

- Um solucionador independente do gerador resolve cada item e confirma que existe exatamente uma alternativa correta.
- Em séries, o solucionador testa também regras alternativas simples e rejeita o item se outra alternativa for defensável.
- Não há alternativas visualmente idênticas nem itens duplicados.
- A posição da correta é equilibrada dentro de cada seção.
- Cada incorreta corresponde a um erro plausível de raciocínio.
- A correta não pode ser descoberta só pelas alternativas. Exemplo: em matrizes, ela não pode ser sistematicamente a que reúne os atributos mais frequentes entre as opções.

Além disso, um agente revisor resolve cada item a partir de fichas em imagem, sem ver o gabarito, e aponta defeitos. Nenhum item entra no banco sem essa aprovação. Não mostre questões nem respostas ao responsável pelo projeto, que vai fazer o teste.

### 2.5 Cálculo do QI

Use Teoria de Resposta ao Item (TRI). Não use porcentagem de acertos, tabela inventada nem bônus por velocidade.

Modelo logístico de três parâmetros:

- P(theta) = c + (1 - c) / (1 + exp(-a * (theta - b)))
- a é a discriminação, b é a dificuldade e c é a chance de acerto ao acaso.
- Não inclua a constante 1,7 na fórmula.

Parâmetros iniciais, provisórios:

- a = 1,3 para todos os itens.
- b por nível: nível 1 = -2; nível 2 = -1; nível 3 = 0; nível 4 = 1; nível 5 = 2.
- c = 1/8 em matrizes e 1/6 nas demais seções.

Estimativa por EAP (média a posteriori):

- Grade de 81 pontos de theta, de -4 a 4, com passo 0,1.
- Peso a priori normal padrão, exp(-theta² / 2), normalizado na grade.
- Verossimilhança: produto de P nos acertos e de (1 - P) nos erros. Calcule com a soma dos logaritmos e subtraia o máximo antes de exponenciar.
- theta estimado = média da distribuição a posteriori. Erro-padrão (EP) = desvio-padrão dessa distribuição.

Conversão:

- QI = 100 + 15 * theta, na escala de média 100 e desvio-padrão 15.
- Intervalo de 95% = 100 + 15 * (theta ± 1,96 * EP).
- Percentil = função de distribuição acumulada da normal padrão em theta, vezes 100.
- Arredonde somente na exibição.
- Exiba o QI entre 55 e 145. Fora disso, mostre "55 ou menos" ou "145 ou mais". Limite o percentil exibido a 0,1 e 99,9 e o intervalo à mesma faixa de 55 a 145.

Vetores de referência, com os parâmetros iniciais e a distribuição da seção 2.2. A tolerância é 0,01 em theta e EP e 0,1 em QI:

- Todas certas: theta 3,2081; EP 0,4145; QI 148,12 (exibir "145 ou mais").
- Todas erradas: theta -3,3217; EP 0,3803; QI 50,17 (exibir "55 ou menos").
- Certas só as do nível 1 (12 acertos): theta -1,7320; EP 0,3115; QI 74,02.
- Certas as dos níveis 1 e 2 (24 acertos): theta -0,6280; EP 0,2787; QI 90,58.
- Certas as dos níveis 1 a 3 (36 acertos): theta 0,3823; EP 0,2772; QI 105,73.
- Certas as dos níveis 1 a 4 (48 acertos): theta 1,4672; EP 0,2997; QI 122,01.

Critérios de aceite:

- Os seis vetores passam nos testes unitários.
- Uma simulação com 20 mil pessoas de theta normal padrão e semente fixa resulta em: correlação ao quadrado entre theta real e estimado de pelo menos 0,88; erro médio (raiz da média de EP², vezes 15) de até 5 pontos; e intervalo de 95% contendo o valor real em 94% a 96% dos casos.
- Quem responde tudo ao acaso obtém, em média, QI entre 55 e 59 antes dos limites de exibição.

### 2.6 Honestidade da medida

Este ponto é uma regra de produto, não um detalhe de texto.

- Um QI só é plenamente válido quando as questões foram calibradas e normatizadas com uma amostra representativa da população, por faixa etária. O cálculo desta especificação é o correto, mas os parâmetros iniciais são estimativas teóricas. A simulação comprova a matemática, não a calibração.
- Os parâmetros ficam em um arquivo único e versionado, com o campo de situação "provisional" ou "calibrated".
- Enquanto a situação for "provisional", o resultado se chama "QI estimado" e mostra um aviso curto e visível de que as questões ainda não foram normatizadas.
- Não escreva "teste oficial", "validado", "certificado" ou "equivalente ao WAIS" em nenhuma tela.
- Trocar para "calibrated" exige parâmetros vindos de dados reais, relatório em docs e ADR aprovado. Deve bastar trocar o arquivo de parâmetros, sem alterar código.
- Se 12 ou mais das 60 respostas forem dadas em menos de 3 segundos, o resultado avisa que o padrão sugere respostas ao acaso e pode não ser representativo.

### 2.7 Proteção das respostas

Nenhuma aplicação somente front-end consegue esconder o gabarito de forma absoluta, pois o navegador precisa dele para corrigir. O objetivo é que não seja possível descobrir a resposta inspecionando elementos, rede, armazenamento, console ou código durante o uso comum. Registre essa limitação em ADR.

- O pacote das questões não contém gabarito, regra, semente, família nem qualquer campo que indique a correta.
- As alternativas têm identificadores aleatórios e opacos, e a ordem no arquivo não tem relação com a correta.
- O DOM e o SVG não trazem pistas em id, classe, atributo data, title, desc, comentário, nome de arquivo, texto alternativo ou ordem dos elementos. Todas as alternativas têm a mesma estrutura e recebem a mesma normalização.
- O gabarito e a ligação de cada item com seu nível e seus parâmetros ficam em um arquivo separado e ofuscado, baixado somente quando a pessoa conclui a última seção. Só os parâmetros gerais por nível e seção são públicos, para a página Como funciona. A correção ocorre em um Web Worker, que devolve apenas theta, EP, QI, intervalo e percentil.
- Não informe quais questões a pessoa acertou.
- O projeto é open source: o repositório é público e contém questões, geradores e respostas em texto legível. A proteção abaixo vale para o app em uso, não para quem procura o gabarito no repositório.
- Produção sem source maps, sem logs e sem dados de teste, exceto a base fictícia da seção 2.10. Geradores, solucionador e fichas de revisão ficam fora do pacote. O Storybook usa só itens fictícios e não é publicado com o app.

Critérios de aceite:

- Um teste examina o build de produção e falha se encontrar gabarito em texto legível, campos proibidos, geradores ou source maps.
- Um teste de ponta a ponta confirma que o arquivo do gabarito não é requisitado antes de concluir a última seção, com as 60 respostas dadas.
- Um teste compara a estrutura do DOM da correta com a das demais e não encontra diferença sistemática.

### 2.8 Resultado

- Mostra a pontuação de QI em destaque, o intervalo de 95% e o percentil, com uma frase simples, como "acima de cerca de 64% das pessoas".
- Mostra a curva de Gauss em SVG, calculada pela fórmula da normal com média 100 e desvio-padrão 15. O eixo vai de 55 a 145, com marcas a cada 15 pontos, a área à esquerda da pontuação preenchida, uma linha no valor da pessoa e uma faixa suave para o intervalo de 95%.
- Traz o aviso da seção 2.6, quando aplicável, e mostra sempre: "Este resultado é apenas para curiosidade e não é um diagnóstico. Para uma avaliação completa, procure um psicólogo ou neuropsicólogo. Se tiver preocupações com a saúde, procure também um médico."
- Informa que o QI não é ajustado por idade e é uma estimativa de raciocínio, sem os índices de velocidade, memória de trabalho e compreensão verbal que compõem o QI total de testes como o WAIS.
- Traz uma avaliação breve: a faixa do QI em linguagem neutra, o que ela significa e fatores gerais que podem influenciar um resultado (genética, escolaridade, saúde, sono, ansiedade, atenção, prática e margem de erro). Deixa claro que o teste não revela a causa do resultado de uma pessoa.
- Traz uma comparação com pessoas famosas, vinda de um arquivo próprio com nome, QI, tipo do dado (teste relatado, autodeclarado ou estimativa histórica), escala e fonte. Só entra quem tiver fonte conferida, e o tipo do dado é sempre visível. Sem nome confiável próximo do resultado, a comparação não aparece.
- Botões: compartilhar o resultado, refazer o teste e entender o cálculo. Ao refazer, avisa que repetir testes tende a elevar a pontuação por prática.
- Compartilhar gera um cartão quadrado em PNG, com a pontuação, o intervalo, a curva, o aviso de que não é diagnóstico e o domínio do site, para baixar ou compartilhar.
- Tom neutro e respeitoso em toda a faixa, sem rótulos nem comparações depreciativas.

Critérios de aceite:

- A posição da linha e a área preenchida correspondem ao QI e ao percentil exibidos.
- O gráfico tem descrição textual equivalente e não corta rótulos em 320 px.
- A validação falha se um registro de pessoa famosa não tiver tipo do dado, escala ou fonte.

### 2.9 Página Como funciona

Página própria, acessível do início e do resultado, em linguagem simples, com as seções:

- O que é QI: posição relativa a uma população de referência, com média 100 e desvio-padrão 15.
- O que este teste mede: principalmente raciocínio fluido e visuoespacial. O que não mede: vocabulário, memória de trabalho, velocidade de processamento, criatividade ou valor pessoal.
- Os quatro tipos de questão, com um exemplo de cada que não pertença ao banco.
- Por que 60 questões e como funciona o sorteio equilibrado do banco de 300.
- Como o QI é calculado: explicação da TRI sem fórmula e, em uma área expansível, as fórmulas e os parâmetros.
- Como ler o resultado: percentil, intervalo de 95% e curva de Gauss.
- O tempo: por que não há limite nem pontos por rapidez e como testes profissionais usam o tempo.
- Limitações: calibração provisória, ausência de normas por idade, aplicação sem supervisão, efeito de prática e limites da proteção do gabarito.
- Diferença para uma avaliação profissional: testes como o WAIS são aplicados individualmente por profissional habilitado, com subtestes variados e normas por idade.
- Privacidade: o app é local-first, e a pessoa decide o que fazer com os dados dela, como exportar o resultado. Indica onde apagar os dados salvos.
- Referências com links conferidos na fonte: Condon e Revelle (2014), sobre o ICAR; Raven, sobre as Matrizes Progressivas; Carpenter, Just e Shell (1990), sobre as regras das matrizes; Koch e colaboradores (2022), sobre o OMIB; e uma obra de referência sobre TRI. Não invente referências, números ou citações.

Critérios de aceite:

- Quantidades e parâmetros exibidos vêm da mesma configuração usada pelo teste, sem valores repetidos no texto.

### 2.10 Modo de teste

- Abrir o app com ?test na URL usa uma base fictícia, em arquivo separado, inclusive em produção. Ela só é baixada com a flag.
- Tem a mesma estrutura da base real (300 itens, 60 posições, quatro seções, cinco níveis) e passa pelo mesmo código. Só muda o arquivo carregado.
- Os enunciados são Lorem Ipsum com semente fixa, com seção e nível visíveis. As alternativas são uma "Correta" e as demais "Errada 1", "Errada 2" etc., em posições variadas. Em matrizes e rotação espacial, os textos ficam dentro de figuras SVG.
- O progresso é salvo separadamente do teste real. O modo permanece ativo ao navegar e recarregar.
- Uma faixa fixa de "Modo de teste" aparece em todas as telas, e o resultado avisa que não tem significado.

Critérios de aceite:

- Acertar só os níveis 1 a 3 resulta em QI 105,73, exibido como 106.
- Usar o modo de teste não altera um teste real em andamento.
- Sem a flag, nenhum arquivo da base fictícia é requisitado. Nenhum item real aparece nela.

## 3. DOMÍNIO

- Entidades e relações:
  - Item: identificador, seção, enunciado visual ou textual e alternativas opacas.
  - ItemKey: identificador do item, alternativa correta e parâmetros a, b e c. Fica no arquivo protegido.
  - TestBlueprint: seções, níveis e quantidades. Fonte única da estrutura do teste.
  - TestSession: itens sorteados, seção atual, respostas, tempos e situação.
  - Response: item, alternativa escolhida e tempo.
  - ScoreResult: theta, erro-padrão, QI, intervalo, percentil, situação da calibração e aviso de respostas rápidas.
- Regras e invariantes:
  - Um teste tem sempre 60 itens distintos, na distribuição definida.
  - Só existe resultado com as 60 respostas dadas.
  - O sorteio não muda depois de iniciado, nem ao recarregar ou trocar de idioma.
  - O mesmo conjunto de respostas gera sempre o mesmo resultado.
  - O domínio não conhece o gabarito antes do fim do teste.
- Perfis e permissões: não se aplica.
- Integrações externas: nenhuma. O app não faz requisições a terceiros; fontes e recursos são servidos com ele.

## 4. TELAS E FLUXOS

- Telas: Início, Instrução da seção com exemplo, Questão, Transição entre seções, Calculando, Resultado e Como funciona.
- Fluxo principal: Início, instrução da seção 1, questões, transição, demais seções, cálculo, resultado.
- Fluxo de retomada: se houver teste em andamento, o Início oferece continuar ou recomeçar. Recomeçar pede confirmação.
- Carregamento: esqueleto na primeira questão. As próximas são pré-carregadas para troca imediata.
- Vazio: abrir o resultado sem teste concluído leva ao Início com uma mensagem.
- Erro: falha ao baixar questões ou gabarito mantém as respostas salvas e oferece tentar de novo. Dados salvos inválidos ou de versão antiga são descartados com aviso.
- Armazenamento bloqueado pelo navegador: o teste funciona em memória e avisa que não poderá ser retomado.

## 5. FORA DO ESCOPO, SUPOSIÇÕES E DÚVIDAS

- Fora do escopo: servidor, login, coleta de dados, ranking, certificado, pagamento, anúncios, teste para crianças, limite de tempo e diagnóstico.
- Suposições:
  - O público é adulto, pois nenhum dado é pedido e testes profissionais usam normas por idade.
  - O teste mede raciocínio fluido e visuoespacial, sem subtestes que exigem aplicador.
  - O app será publicado como site estático.
- Perguntas em aberto:
  - Haverá um estudo com participantes para calibrar as questões?
  - Qual será o nome e o domínio do produto?
- Ideias para depois:
  - Estudo de calibração com consentimento, com amostra representativa, ao menos 500 respostas por item como ponto de partida, normas por idade e comparação com um teste profissional, sob orientação de psicometrista.
  - Correção em servidor, única forma de proteger de verdade o gabarito.
  - Teste adaptativo, depois da calibração.

## 6. PRINCÍPIOS OBRIGATÓRIOS

Veja [constitution.md](constitution.md).

## 7. STACK

- Use a versão estável mais recente de cada ferramenta. Confira na documentação oficial e no registro de pacotes, não na memória. Fixe as versões nos arquivos de lock.
- Front-end: SvelteKit e Svelte na versão estável mais nova, com TypeScript estrito e a sintaxe de runes. Crie o projeto com a CLI oficial sv.
- Publicação: adaptador estático oficial do SvelteKit, com todas as páginas geradas no build e sem rotas de servidor.
- Estilo: Tailwind CSS, com tokens definidos no CSS.
- Internacionalização: Paraglide, pelo add-on oficial da CLI sv.
- Catálogo de componentes: Storybook.
- Testes: Vitest e Playwright.
- Geradores e solucionador de itens: TypeScript, executados em Node durante o build.

## 8. BANCO DE ITENS E BUILD

- Separe três partes: ferramentas de itens (geradores, solucionador e validação), domínio do teste (estrutura, sorteio e pontuação) e interface.
- O build gera dois artefatos a partir da mesma fonte: o pacote público de questões e o arquivo protegido com gabarito e parâmetros. Nenhum deles é editado à mão.
- Uma regra de lint impede que o código do navegador importe as ferramentas de itens.
- A geração é determinística: a mesma semente produz os mesmos arquivos.
- O pacote de questões tem versão, para tratar testes salvos em versões anteriores.

## 9. FRONT-END

### 9.1 Arquitetura

- Separe interface, casos de uso e acesso a dados. Componentes visuais não leem arquivos de questões nem o armazenamento diretamente.
- A pontuação é uma função pura do domínio, executada no Web Worker por meio de uma porta.

### 9.2 Componentes com Atomic Design

- Mantenha src/lib/components com as pastas atoms, molecules, organisms e templates. As páginas são as rotas do SvelteKit.
- Antes de criar qualquer elemento de interface, siga esta ordem:
  1. Procure na pasta de componentes e no Storybook.
  2. Se um componente atende, reutilize-o.
  3. Se um componente é parecido, crie uma variante ou extensão dele, sem quebrar os usos atuais.
  4. Só se nada servir, crie um componente novo, genérico e reutilizável, no nível correto do Atomic Design.
- Exemplo: se já existe um Select e surge a necessidade de busca, estenda o Select com um campo de busca opcional. Não crie um segundo select.
- Se a extensão obrigar o componente a assumir responsabilidades sem relação entre si, prefira composição a acumular propriedades.
- Nunca duplique componentes nem repita marcação que já exista como componente.
- Todo componente tem propriedades tipadas, story com suas variantes e teste do comportamento relevante.

### 9.3 Design

- A interface deve ser moderna, bonita e com identidade própria, coerente com o público. Evite aparência de modelo genérico.
- Direção visual: calma, precisa e confiável, próxima de um instrumento científico bem desenhado. Muito espaço livre, tipografia legível, poucas cores e nenhuma distração durante as questões. O momento de maior expressão visual é a curva no resultado, com animação discreta.
- Antes das telas, defina tipografia, espaçamento, raios, sombras, cores e movimento como tokens.
- Projete primeiro para celular e garanta boa experiência em telas maiores. No celular, a figura e as alternativas devem caber com o mínimo de rolagem.
- Os componentes são polidos e concordantes entre si. Partes do mesmo controle compartilham largura, borda, raio, altura e alinhamento: a lista aberta de um Select tem o mesmo desenho do campo que a abre.
- Trate estados de carregamento, vazio, erro, sucesso, foco e desabilitado.
- Atenda a WCAG 2.2 AA: contraste, teclado, foco visível, rótulos e respeito a prefers-reduced-motion.
- Exceção a documentar: as questões visuais não têm descrição completa para leitor de tela, pois ela alteraria o que é medido ou revelaria a resposta. Use rótulos neutros, como "Alternativa 3", e informe essa limitação no Início e na página Como funciona.

### 9.4 Configurações e temas

- Idioma e tema ficam em uma janela de configurações, aberta por um botão no cabeçalho de todas as telas. Abri-la durante o teste não perde o progresso.
- A janela tem um botão para apagar os dados dos testes, com confirmação.

- Comece com exatamente dois temas: light e dark.
- Paleta inicial: proponha uma coerente com a direção visual.
- Use tokens semânticos, como background, surface, foreground, muted, border, primary, success, warning e danger. Defina-os como variáveis CSS por tema e exponha-os ao Tailwind.
- Componentes e figuras das questões usam somente tokens semânticos. Não use cores literais, cores da paleta padrão do Tailwind nem regras por tema dentro de componentes.
- Mantenha um registro único de temas. Adicionar um tema deve exigir apenas os valores dos tokens e uma entrada no registro, sem tocar em componentes.
- A pessoa escolhe entre Automático, Claro e Escuro. Automático é o padrão e acompanha o sistema operacional, inclusive quando ele muda com o app aberto. A escolha é guardada e aplicada sem piscar o tema errado no carregamento.

### 9.5 Internacionalização

- Comece com exatamente dois idiomas: inglês (en, base) e português do Brasil (pt-BR).
- Por padrão, o idioma é automático: segue o do sistema operacional, informado pelo navegador, e usa inglês se ele não for suportado. A pessoa pode fixar um idioma, e a escolha é guardada.
- Nenhum texto visível fica fixo no código, incluindo erros, títulos, validações, textos alternativos, rótulos de acessibilidade e enunciados das questões.
- Formate datas, números e plurais conforme o idioma.
- Adicionar um idioma deve exigir apenas os arquivos de mensagens e de enunciados e uma entrada na configuração, sem tocar em componentes.
- A verificação automática deve falhar se faltar alguma chave de tradução ou enunciado.

## 10. DESENVOLVIMENTO COM IA (AI-FIRST E AI-FRIENDLY)

O repositório deve permitir que uma IA entenda, altere e valide o projeto com segurança. Confira o formato atual de cada arquivo na documentação oficial do Claude Code antes de criá-lo.

### 10.1 CLAUDE.md

- Curto e objetivo: visão do projeto, mapa de pastas, comandos, fluxo de trabalho e links para a constituição, os ADRs e as specs.
- Não copie nele as regras da constituição: aponte para elas. Instruções de um assunto específico ficam em .claude/rules, limitadas por caminho quando possível.

### 10.2 Skills em .claude/skills

Crie as que se aplicam, com descrição clara de quando usar:

- create-adr: registra uma decisão de arquitetura.
- review-architecture: verifica camadas, SOLID, duplicação e soluções ad hoc.
- reuse-component: executa a ordem procurar, reutilizar, estender e só então criar.
- add-locale: adiciona um idioma.
- add-theme: adiciona um tema.
- create-item-family: cria uma família de questões com gerador, solucionador, validação e revisão visual.

### 10.3 Agentes em .claude/agents

Cada um com responsabilidade única e somente as ferramentas necessárias. Revisores não editam arquivos.

- architecture-reviewer
- security-reviewer: inclui a busca por vazamento do gabarito no build.
- test-engineer
- svelte-frontend
- ui-reviewer: design, acessibilidade, reuso de componentes, temas e traduções.
- psychometrics-reviewer: itens, distribuição, cálculo, vetores de referência e textos sobre validade.

### 10.4 Hooks em .claude/settings.json

- Antes de editar: bloquear alteração de segredos e de arquivos gerados.
- Antes de executar comandos: bloquear operações destrutivas.
- Depois de editar: formatar e verificar o arquivo alterado.
- Ao concluir: executar as verificações rápidas e impedir a conclusão se falharem, com proteção contra repetição infinita.
- Scripts pequenos, rápidos, versionados em .claude/hooks e testados com um caso permitido e um bloqueado.

### 10.5 Automação

- Um comando único para cada ação: preparar, executar, gerar itens, testar, verificar e compilar. Hooks, CI e pessoas usam os mesmos comandos.
- Configure permissões mínimas e só adicione servidores MCP com utilidade comprovada.
- Sempre que possível, transforme regra em verificação automática (lint, tipo, teste ou CI), em vez de depender só de instrução escrita.

## 11. ADR

- Registre decisões relevantes em docs/adr, numeradas, com status, contexto, decisão, alternativas e consequências.
- Não reescreva um ADR aceito. Crie outro que o substitua e ligue os dois.
- Crie os primeiros para: arquitetura; stack e publicação estática; tamanho e distribuição do teste; modelo de pontuação e parâmetros provisórios; origem e licença dos itens; proteção do gabarito e seus limites.
- Consulte os ADRs antes de propor mudanças de arquitetura.

## 12. FLUXO: SPEC-DRIVEN DEVELOPMENT

Sem framework: apenas arquivos Markdown versionados. Não use o GitHub Spec Kit.

- docs/constitution.md é a fonte única dos princípios e das regras permanentes.
- Cada funcionalidade tem uma pasta specs/NNN-nome com spec.md (o que, por que e critérios de aceite), plan.md (como, dentro da arquitetura) e tasks.md (tarefas pequenas e verificáveis).
- Fluxo: especificar, esclarecer dúvidas, planejar, dividir em tarefas, implementar e conferir com a especificação, repetindo até não restarem lacunas.
- Não implemente funcionalidade sem especificação. Se o comportamento mudar, atualize a especificação primeiro.
- Divida o escopo em especificações pequenas, cada uma com valor próprio.

## 13. QUALIDADE

- Teste domínio e casos de uso com testes unitários, adaptadores com testes de integração e fluxos principais de ponta a ponta.
- Configure CI com formatação, lint, tipos, testes, validação do banco de itens, busca por vazamento do gabarito, build e auditoria de dependências.
- Use commits pequenos no padrão Conventional Commits.
- Mantenha o README com instruções de instalação e uso que funcionem em uma máquina limpa.

## 14. ESTRUTURA INICIAL SUGERIDA

```text
CLAUDE.md
README.md
.claude/
  agents/
  hooks/
  rules/
  skills/
  settings.json
.github/
  workflows/
specs/
docs/
  adr/
  psychometrics/
tools/
  items/
    generators/
    solvers/
    validation/
    contact-sheet/
messages/
src/
  lib/
    domain/
    application/
    infrastructure/
    workers/
    components/
      atoms/
      molecules/
      organisms/
      templates/
    styles/
  routes/
tests/
  integration/
  e2e/
```

## 15. ORDEM DE EXECUÇÃO

1. Leia tudo e liste contradições ou dúvidas que impeçam o início. Para o restante, siga as suposições da seção 5.
2. Prepare o repositório, a constituição, o CLAUDE.md, as skills, os agentes, os hooks e os primeiros ADRs.
3. Monte a base executável: interface com tokens, dois temas, dois idiomas e componentes básicos; build estático; CI. Confirme que tudo executa.
4. Apresente a divisão do escopo em especificações, nesta ordem de prioridade: pontuação com vetores e simulação; estrutura do teste e sorteio; matrizes; aplicação das questões com retomada; proteção do gabarito e correção no Web Worker; resultado com a curva; séries; rotação espacial; raciocínio lógico; página Como funciona. Aguarde aprovação.
5. Implemente uma especificação por vez, como fatia completa e testada.
6. Ao fim de cada uma, informe o que foi feito, o resultado das verificações e o que ficou pendente.
   O comando build publica e falha se o banco não tiver os 300 itens aprovados na distribuição definida. O comando build:preview sempre usa a base fictícia.

## 16. DEFINIÇÃO DE PRONTO

Veja a seção "Definição de pronto" em [constitution.md](constitution.md).
