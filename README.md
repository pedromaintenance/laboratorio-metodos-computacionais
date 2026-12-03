# Laboratório de Métodos Computacionais

Bancada de estudo de equações não lineares em C, com simulação local e visualização interativa.

**Site:** https://pedromaintenance.github.io/laboratorio-metodos-computacionais/

## Como usar

1. Selecione MMI (bissecção), MAS (ponto fixo), MS (secantes) ou MNR (Newton-Raphson).
2. Escolha um exemplo ou informe f(x), φ(x), f′(x), limites, chute inicial, tolerância e expressão iterativa. Use sintaxe C: `pow(x,3)`, `exp(x)`, `cos(x)`, ponto decimal e radianos.
3. Gere o código e execute. Na aba Código C, use **Modo Estudo** para leitura colorida e consulta por toque aos termos do glossário. Para alterar o algoritmo, selecione **Modo Edição**, edite o C e use **Executar código editado**.
4. Inspecione a tabela, selecione uma linha ou anime a geometria. Exporte CSV ou C.
5. Consulte o glossário; os termos detectados lexicalmente no editor são destacados.
6. Compare os quatro modelos padrão com os mesmos parâmetros; confira se φ e f′ correspondem à função escolhida.

## Critérios

- MMI: largura do intervalo ≤ ε ou zero exato. Pressupõe continuidade e mudança de sinal; sinais iguais não excluem raízes.
- MAS, MS, MNR: diferença absoluta entre aproximações consecutivas ≤ ε ou zero exato.
- O resíduo |f(x)| é mostrado separadamente; um passo pequeno não comprova por si só a existência de uma raiz.
- O limite de iterações é obrigatório. O motor detecta valores não finitos, derivada zero e secante degenerada nos modelos padrão.
- O gráfico geométrico descreve o método padrão; uma fórmula modificada pode não respeitar essa geometria. A tabela e o gráfico de convergência usam os valores efetivamente emitidos pelo programa.

## Execução e limites

O HTML mantém um motor numérico e gráficos Canvas locais. A interface v1.2 carrega opcionalmente Apache ECharts 6.1.0 e PrismJS 1.30.0 via jsDelivr (versões fixadas); se a rede falhar, continuam disponíveis os gráficos locais e o destaque léxico local. O editor executa um **subconjunto didático de C** traduzido e isolado em Web Worker com prazo de execução. Não é um compilador ISO C completo. Tipos numéricos são aproximados por Number (precisão dupla), sem semântica inteira integral, ponteiros, arrays, scanf, bibliotecas arbitrárias ou pré-processamento geral. PI, M_PI e E têm valores fixos no motor. O modelo gerado pode ser exportado para compilação nativa, por exemplo:

```sh
gcc -std=c99 mnr.c -lm -o mnr
./mnr
```

O protocolo de saída `ROW,k,a,b,x,next,fx,err` alimenta a tabela; `OK,raiz` encerra com sucesso e `FAIL,mensagem` indica falha. Preserve os marcadores se editar o algoritmo. A tolerância do gráfico é o valor do formulário; se editar eps diretamente no C, ajuste também o formulário sem regenerar o código.

## Testes do motor

Foram exercitados os quatro métodos em três equações (12 combinações): x³−x−2, x²−5 e 2x−cos(x). Todos atingiram o critério configurado. Também foram verificados intervalo sem mudança de sinal, derivada nula, denominador da secante nulo e divergência do ponto fixo. Uma alteração experimental de Newton de x−f/f′ para x−0,5f/f′ mudou a contagem de 3 para 9 passos no exemplo x²−5, ε=0,001.

Esses testes executaram o motor JavaScript do HTML; não substituem testes em navegador real ou compilação nativa.

## Publicação

O workflow `.github/workflows/pages.yml` publica index.html no GitHub Pages por push na branch main ou execução manual. Em Settings → Pages, a origem deve ser GitHub Actions.

## Referências didáticas

- AMARO, Rafaela Rodrigues Oliveira; DIAS, Ariel da Silva. *Métodos Computacionais*. Grupo Ser Educacional, 2022. Unidades 2 e 3.
- SILVA, Adilson da. Slides das unidades 2 e 3 de Métodos Computacionais.
- Revisão para a prática, exercícios 3 e 4.

Implementação e textos originais; não inclui arquivos didáticos protegidos. Licença MIT do repositório.

## Versão 1.2 — visualização e estudo

- ECharts 6.1.0: zoom horizontal, inspeção, exportação PNG, geometria dos métodos, escala linear/logarítmica, seleção de iteração e comparação de resíduos. Valores inferiores a 10⁻¹⁶ são exibidos nesse piso na escala logarítmica.
- PrismJS 1.30.0: sintaxe C colorida no Modo Estudo, com glossário clicável; o código original permanece no editor. O destaque local preserva a leitura quando a CDN falha.
- A identidade visual segue PMDS v1.0.0. As bibliotecas são carregadas somente no navegador, sem envio de código ou parâmetros ao servidor de cálculo.
- Testes desta versão: sintaxe JS, referências HTML, opções dos gráficos para os quatro métodos, execução numérica dos quatro modelos e preservação textual do código pelo destaque local. Não foi realizada auditoria visual em navegador real.


## Versão 1.3 — ambiente de programação

- CodeMirror 6 (gramática C/C++): edição com sintaxe colorida, números de linha, busca, histórico de edição, fechamento de pares e sugestões de comandos do glossário. O editor simples é mantido como fallback.
- KaTeX: fórmulas padrão dos quatro métodos, com notação matemática acessível. As expressões experimentais continuam em sintaxe C.
- Resultados → Variáveis: valores registrados em ROW por iteração, mudanças destacadas, substituição numérica na fórmula padrão, comparação com a aproximação registrada e trecho do primeiro marcador ROW. Valores auxiliares são reavaliados após a execução. Não é um depurador instrução por instrução.
- Geometria: trajetória dos valores anteriores ao longo do eixo x, quando ECharts está disponível.
- Experimento → Salvar ou recuperar: armazenamento local de uma sessão, exportação e importação JSON (inclui código e parâmetros; não executa automaticamente na recuperação).
- Build: `npm install`, `npm run build` (gera o módulo em _site), copia CSS/fontes KaTeX no workflow Pages. Dependências diretas fixadas; dependências transitivas ainda sem lockfile versionado.
- Teste: `node tests/smoke.mjs` verifica sintaxe, referências de IDs, doze combinações de equações/métodos, dois casos de falha, dados de iteração e opções dos gráficos. O workflow executa o teste antes do build. Ainda não foi feita auditoria visual real, teste da integração CodeMirror/KaTeX em navegador ou confirmação do deploy.

## Roadmap

- v1.4: bancada de sistemas lineares (Gauss, LU, Jacobi, Seidel), antecipada por solicitação. Depuração real por instrução permanece no roadmap.
- v1.5: derivação automática, mapas de convergência e benchmarks com contagens comparáveis.
- v1.6: glossário com exemplos executáveis.
- v1.7: exercícios, desafios, simulados e relatórios.
- v1.8: PWA offline e histórico de sessões.
- v2.0: investigar compilação C via WebAssembly e modularizar o restante.


## Versão 1.4 — matrizes e sistemas lineares

- Acesse [a bancada matricial](https://pedromaintenance.github.io/laboratorio-metodos-computacionais/matrizes.html) ou selecione Sistemas lineares na página inicial.
- Sistemas quadrados 2×2 a 8×8; edição de A, b e chute inicial. Exemplos próprios para SPD, SPI, SI, pivotamento, dominância diagonal e divergência.
- Métodos diretos: eliminação gaussiana com pivotamento parcial e fatoração PA=LU, com registro de trocas, pivôs, multiplicadores e substituições.
- Métodos iterativos: Gauss-Jacobi (vetor anterior) e Gauss-Seidel (componentes recém-atualizadas), com parada por norma infinito da diferença, por diferença e resíduo, ou por quantidade fixa de iterações.
- Classificação numérica por postos, determinante aproximado, resíduo infinito e verificação de dominância diagonal. Sistemas mal condicionados podem exigir outras tolerâncias ou algoritmos.
- Visualização: matriz aumentada por operação, L/P/U, tabela de iterações, substituição das componentes, mapa de coeficientes, retas em 2D para sistemas 2×2, curvas de convergência e comparação. ECharts com SVG local de contingência.
- Código C99 gerado e editável, com arrays reais, exportação e glossário clicável em modo Estudo. O motor matricial é JavaScript; editar C não altera o cálculo visual. Compile externamente com GCC. Os modelos C focam sistemas com solução única.
- Referência: Unidade 3 do eBook Métodos Computacionais, páginas 120–143. O texto chama o caso sem solução de “sistema indeterminado”; a interface adota a nomenclatura habitual “sistema impossível” (SI), explicitando a diferença.
- Testes executados no motor: 12 combinações método/sistema, verificação PA=LU, quatro casos de classificação, divergência, diagonal nula e reutilização de componentes em Seidel. O arquivo tests/matrices.mjs acrescenta compilação e execução dos 12 programas C via GCC no CI; execução desse CI ainda não confirmada.
- Limites: não há compilador C no navegador para este módulo, depuração por instrução nem geometria de hiperplanos em 3D. Para n>2, mostramos componentes do vetor. Auditoria visual em navegador real pendente.

## Versão 1.4.1 — código didático comentado

- Os oito geradores de código C agora incluem comentários por etapa: objetivo, entrada, tipos, variáveis, laços, equações, operações, verificações de estabilidade, critérios de parada e interpretação da saída.
- Nos métodos matriciais, as constantes são emitidas com a representação decimal mais curta que preserva o valor de precisão dupla; inteiros em arrays double usam sufixo decimal .0. Isso evita sequências desnecessárias como 1.0000000000000000e+1.
- Comentários integram o código copiado e exportado. Para atualizar um código já editado manualmente, regenere o modelo (substitui as edições).
- Validação: execução dos quatro métodos de raízes antes e depois da anotação com saídas idênticas; geração dos quatro modelos matriciais e solução do caso 3×3. A compilação C nativa permanece coberta pelo workflow de testes, ainda sem confirmação de execução desta revisão.


## Versão 1.6 — PM Studio

A interface compartilhada `src/studio.css` preserva o PMDS e acrescenta hierarquia visual, ícones, controles responsivos e realce dos comentários. `src/studio.js` contém extensões opcionais; os oito algoritmos e a execução C didática mantêm sua independência.

- **Lucide:** ícones da navegação e dos comandos.
- **Web Awesome:** tooltips dos novos controles, com fallback nativo.
- **Motion:** transições breves entre telas, respeitando preferência por movimento reduzido.
- **Floating UI:** glossário contextual ancorado ao código em telas grandes; no celular permanece a janela de definição. Se a biblioteca falhar, mantém-se a definição original.
- **MathLive + Math.js:** assistente de expressão em x com teclado matemático, importação de expressão C suportada, conversão validada para C, primeira e segunda derivadas quando suportadas. O conversor aceita uma lista limitada de operadores, constantes e funções; não avalia atribuições, comandos ou funções arbitrárias. Literais inteiros são emitidos como doubles para evitar divisão inteira em C. A derivada é aplicada somente por solicitação.
- **JSXGraph:** geometria experimental em raízes, com pontos arrastáveis sobre f(x); aplica limites/chute ao formulário mediante comando explícito. A geometria da execução registrada permanece no gráfico ECharts.
- **Plotly.js:** visualização sob demanda dos três planos de sistemas 3×3; o ponto de interseção única usa a solução direta. Sistemas sem solução única não recebem marcador de raiz.
- **Math.js matricial:** transposta, inversa, determinante e verificação independente via LU; não substitui os quatro métodos.
- **Colagem TSV:** importe a matriz aumentada de uma planilha, com dimensão de 2 a 8. Não exige biblioteca de grid.
- **CodeMirror 6:** edição avançada também em matrizes, quando o bundle está disponível; não transforma a simulação matricial em compilação real de C.

Bibliotecas externas são opcionais e fixadas por versão. As ferramentas que precisam delas avisam quando não carregam; o cálculo existente não depende dessas extensões. A publicação copia os dois arquivos Studio. Os testes `tests/studio.mjs` verificam conversão de AST, divisão real, rejeição de expressões arbitrárias, colagem, planos 3D e derivação real com Math.js no CI.

Validação realizada nesta revisão: sintaxe HTML/JS e IDs, 12 casos de raízes e 2 falhas, 12 combinações de sistemas lineares, conversão AST, importação e equações dos planos. A integração real de bibliotecas no navegador, a compilação nativa no CI e o deploy ainda não foram confirmados. Tabulator, SheetJS, compilador C/WASM, terminal, PWA e demais etapas do roadmap não fazem parte desta entrega.


## Versão 1.8 — planilhas e estudo visual

- **Tabulator 6.6.1:** grade editável dos coeficientes e de b, com desfazer/refazer. A grade é uma cópia; a ação Aplicar valida os valores e verifica se a matriz principal mudou. A tabela anterior continua disponível.
- **SheetJS CE 0.20.3:** importação local de arquivos XLSX/XLS de até 5 MB, seleção de aba, matriz aumentada de 2 a 8 linhas, cabeçalho opcional x1…b. Fórmulas não são avaliadas: somente valores armazenados. Arquivos exportados de matrizes incluem parâmetros, resultado, operações/iterações, fatores LU e comparação quando disponíveis. Raízes exportam parâmetros, resultado, iterações e código C efetivamente executado.
- **Mermaid 11.12.0:** oito fluxogramas dos modelos padrão, disponíveis nos formulários. Sequência textual de contingência. Não representa código editado manualmente.
- **Fuse.js 7.1.0:** pesquisa aproximada no glossário com normalização de acentos, mantendo filtros existentes e busca literal quando a biblioteca não carregar.
- Bibliotecas sob demanda, sem alteração dos motores. O tema PMDS está aplicado às novas ferramentas.
- Testes: estrutura dos oito diagramas, importação de coeficientes e rejeição de células inválidas, busca sem acentos, abas de exportação matricial, 12 regressões de raízes e dois casos de falha. A renderização Mermaid, a edição Tabulator, a busca fuzzy com Fuse e a leitura/escrita real de XLSX ainda requerem teste em navegador. Deploy não confirmado nesta sessão.
- Próximas etapas: tutoriais guiados, histórico de experimentos, PWA, relatórios e execução real de C.


## Versão 1.9 — PM Academy

- Terceira bancada: `estudos.html`, com navegação responsiva entre Raízes, Matrizes e Estudos.
- Banco original de 32 questões complementares, quatro para cada um dos oito métodos. Questões conceituais e numéricas com resposta explicada; não são questões oficiais de avaliação.
- Prática com correção imediata e simulado com correção ao final. Seleção aleatória das questões por método, família ou banco completo; revisão apenas dos erros.
- Histórico local (até 100 sessões e 100 experimentos), acertos por método, exportação JSON e limpeza mediante confirmação. Não há sincronização de aparelhos; o histórico não é enviado ao servidor.
- Relatórios de prática nas duas bancadas: HTML imprimível com objetivo, parâmetros, resultado, tabelas e código C. Para PDF, abra o arquivo e use Imprimir / salvar PDF. Raízes incluem o código executado pelo interpretador; matrizes incluem o modelo C correspondente, não executado no navegador. Não é preenchimento automático do modelo acadêmico institucional.
- Registro manual do resumo dos experimentos na tela de resultados. O histórico não restaura o experimento completo.
- Testes realizados: 32 respostas, filtros, correção, armazenamento simulado, métricas, escape HTML e sintaxe/IDs das três páginas; 12 regressões de raízes, 2 casos de falha e 4 casos matriciais. `tests/academy.mjs` integra o CI. Auditoria visual, teste de impressão em navegador e deploy ainda não confirmados.
- Próximas etapas: PWA offline, histórico com recuperação completa, compilador C real e depurador.


## Versão 2.0 — aplicativo offline e biblioteca de experimentos

- Manifesto PWA relativo ao subdiretório do GitHub Pages, modo standalone, ícones PNG 192/512 gerados no build e atalhos para as três bancadas.
- Service Worker com inventário de todos os arquivos locais do build (incluindo CodeMirror, KaTeX e fontes). Instalação atômica: se um arquivo faltar, o cache novo é descartado. Revisão por SHA do commit; recursos de outras origens não são interceptados. Atualizações aguardam até o usuário aplicar ou fechar as abas antigas.
- Em Aplicativo e acesso offline, verifique o cache após a primeira visita online. O botão de instalação depende do navegador. No iOS, use Adicionar à Tela de Início.
- Núcleo offline: algoritmos, três bancadas, gráficos locais, destaque local, glossário, exercícios, histórico e relatórios HTML. Bibliotecas carregadas de CDN (ECharts, MathLive, Math.js, JSXGraph, Plotly, Mermaid, Tabulator, SheetJS, Fuse etc.) não são garantidas offline.
- Biblioteca IndexedDB de até 100 sessões nomeadas. Salva os campos atuais e o código de raízes ou matrizes. Reabertura na bancada correspondente sem executar o código automaticamente. A sessão não representa um snapshot dos resultados; execute novamente para recalculá-los.
- Exportação e importação individual por JSON. Importação cria uma nova sessão após validação. Não há sincronização automática entre aparelhos. Os históricos anteriores da Academy e o salvamento de sessão antiga de raízes continuam independentes.
- Testes: serialização de sessões dos dois tipos, validação de dimensão, campos, código e valores; manifesto, sintaxe e referências PWA; 12 casos de raízes, 2 falhas e 4 casos matriciais. Testes de IndexedDB real, instalação, modo avião, cache e atualização em navegador e execução do build ainda pendentes de confirmação.
- Próximo passo: ambiente de compilação real de C, isolamento, terminal e depuração. Nenhum compilador real foi introduzido nesta versão.


## Versão 2.1 — Unidade 4 e C Runtime experimental

Bancada [Unidade 4](https://pedromaintenance.github.io/laboratorio-metodos-computacionais/unidade4.html), com os oito métodos adicionais da Unidade 4 do eBook (pp. 145–178). Gauss-Jacobi e Gauss-Seidel já estavam na bancada matricial. Total: 16 métodos e 17 modalidades, contando as duas de MMQ.

- MMQ discreto: ajuste linear por dados centrados, com tabela de produtos, quadrados e resíduos.
- MMQ contínuo: projeção em polinômios de grau 0–4, momentos analíticos, termos independentes por Simpson composto e solução do sistema normal com pivotamento.
- Newton-Gregory: diferenças progressivas, nós igualmente espaçados e ordenados. Lagrange: nós distintos, espaçamento livre.
- Euler explícito e Runge-Kutta clássico de quarta ordem: PVI escalar, integração para frente ou para trás, tabela das inclinações.
- Trapézio composto e Simpson 1/3 e 3/8 compostos: integração de expressão f(x), pesos, soma ponderada e verificação do número de subintervalos.
- Editor de expressões local restrito a operações e funções matemáticas suportadas; sem eval de código do usuário. Gráficos ECharts e SVG local, teste de mesa, C99 comentado, modos Estudo/Edição, glossário clicável, CSV, Excel e relatório HTML. Integração e EDO usam funções, não tabelas ou sistemas acoplados. O banco Academy e a biblioteca IndexedDB ainda não incluem a Unidade 4.
- Compilador experimental: browsercc 0.1.1 (Clang/LLVM) e browser_wasi_shim 0.4.2. Os binários são publicados no mesmo site, carregados em Web Worker somente por solicitação, sem envio de código a um compilador remoto. Stdin pré-configurado, diagnósticos e saída em terminal. Limites de tempo, saída e memória linear do programa; nenhuma promessa de isolamento completo contra vulnerabilidades do compilador. Não altera a simulação numérica. Binários do compilador não integram o precache.
- Testes executados nesta revisão: nove casos numéricos, quatro condições inválidas e integração reversa RK4; sintaxe e IDs da nova página. CI inclui compilação GCC dos nove modelos. Build e execução real Clang/WASI, renderização no navegador e deploy ainda não confirmados.

Referência: eBook Métodos Computacionais, Unidade 4, pp. 134–178. Não substitui a leitura da disciplina.


## Versão 2.2 — fundamentos e auditoria curricular

- Nova área [Fundamentos](https://pedromaintenance.github.io/laboratorio-metodos-computacionais/fundamentos.html): síntese das unidades 1 e 2, conversões inteiras/fracionárias entre bases 2, 8, 10 e 16, bits/bytes, simulador F normalizado, aritmética quantizada, arredondamento para par e truncamento, erros absoluto/relativo/percentual, algarismos significativos e série de Taylor de exp. Os cálculos posicionais e decimais usam BigInt/racionais; Taylor usa precisão dupla.
- Oito exemplos C básicos editáveis cobrindo tipos, constantes, printf, scanf, operadores, if/else, switch, for, while, do-while, funções, arrays e matrizes. Execução real depende do compilador experimental da versão anterior.
- Quadratura tabulada em Trapézio, Simpson 1/3 e 3/8, com validação de nós igualmente espaçados, tabela de pesos, código C e exportações.
- PM Academy: 80 questões originais em 20 temas; 16 questões de fundamentos, 32 de raízes e matrizes e 32 da Unidade 4 complementar. Filtros e histórico ampliados.
- Unidade 4 integrada à biblioteca de sessões IndexedDB e registro de experimentos, com JSON e reabertura sem execução automática.
- [Auditoria curricular](docs/AUDITORIA_CURRICULAR.md): mapa por páginas, cobertura e pendências; não equivale à reprodução completa dos exemplos.
- Testes executados: testes de fundamentos, validação de quadratura tabulada e sessão Unidade 4, testes das 80 questões e histórico, sintaxe e IDs das cinco páginas, 12 regressões de raízes e 2 falhas, 4 métodos matriciais. CI atualizado. Deploy, navegador real, impressão e compilação Clang/WASI continuam sem confirmação.


## Versão 2.3 — Textbook Edition

- Catálogo de 30 configurações do eBook (pp. 106–178), distribuídas pelas bancadas de raízes, matrizes e Unidade 4. O RK4 com condição inicial interna é separado em dois segmentos. Os dados tabulados foram transcritos das páginas renderizadas; os alvos adicionais e as escolhas computacionais estão indicados nas notas.
- Comparação opcional com referência numérica ou função de referência para EDOs; apresenta erro absoluto, relativo e máximo nos nós, quando aplicável. As referências são informadas pelo usuário ou preset e não são verificadas simbolicamente.
- Newton-Gregory e Lagrange: expansão algébrica do polinômio, contribuições dos termos, coeficientes e desvio máximo nos nós. Avaliação principal conserva o algoritmo original.
- Fluxogramas didáticos das nove modalidades da Unidade 4, totalizando 17 fluxogramas com os anteriores.
- Diferenças em relação ao livro: contagem de nós/subintervalos nos exemplos de quadratura; secantes com dois pontos móveis, ao contrário das tabelas que conservam um extremo; arredondamento em precisão dupla; pivotamento parcial. No primeiro sistema de Gauss (pp. 125–126), a solução verificada (1,-2,1) satisfaz as equações originais, ao contrário da resposta publicada (-5,-2,7). A quadratura de ln(x) por Simpson 1/3 no intervalo [1,1.6] com seis subintervalos fornece 0.15200498085, não 0.1525.
- Validação realizada: execução numérica das 30 configurações, comparação de resultados selecionados, sintaxe e IDs das três bancadas e teste dos coeficientes de Newton-Gregory e Lagrange. O teste tests/ebook.mjs foi incorporado ao CI. Ainda não há confirmação da publicação nem da execução real das bibliotecas no navegador. A referência opcional da Unidade 4 não integra o salvamento de sessão.


## Versão 2.4 — Precision Studio

- Em Fundamentos → Bases: inspeção IEEE 754 binary32/binary64. Conversão decimal direta por inteiros arbitrários (BigInt), arredondamento para mais próximo com empate para par, sem arredondamento intermediário em double. Entrada decimal/científica e decodificação hexadecimal. Campos de sinal, expoente e fração; normal, subnormal, zero com sinal, infinito e NaN; erro absoluto/relativo por frações exatas (exibição científica abreviada). O NaN gerado é canônico; a decodificação aceita outros padrões. O modelo normalizado F do eBook continua independente.
- Em Fundamentos → Erros: propagação de incertezas padrão de duas grandezas por soma, diferença, produto e quociente. Derivadas de sensibilidade analíticas, correlação rho, termo cruzado, incerteza padrão combinada, relativa, expandida e intervalo y ± U. Aproximação de primeira ordem; não fornece probabilidade de abrangência garantida. Advertências para denominador próximo de zero e termo de segunda ordem do produto. Referência complementar: NIST TN 1297, apêndice A e seção 6.
- Ambas as ferramentas funcionam sem CDN. Integração com precache e testes Chromium. Testes de motor: 402 comparações nativas IEEE, limites, empates exatos, subnormais, erro racional, quatro operações de propagação e correlações.
- Na v2.3.1, execução 131 do Actions confirmou Chromium em 1280/390 px sem CDN, navegação e cálculo offline, build, deploy e revisão das cinco páginas no endereço público. A v2.4 exige as mesmas verificações mais os testes específicos de precisão.


## Versão 2.5 — Stability Studio

- Painel Pesquisa na bancada de raízes: grade real de 81 chutes iniciais × 17 fatores de relaxação (0,2–1,8), Newton padrão com amortecimento x seguinte = x − λ f/f′, critério de resíduo absoluto. Mapa por número de passos e estados de falha, seleção por toque ou linha/coluna. Não utiliza o C editado nem comprova a convergência global ou a existência de raiz.
- Sensibilidade da raiz à perturbação aditiva f(x)+δ: comparação da previsão −δ/f′(r) com deslocamento numérico; exige raiz de referência convergida e derivada não nula. A tolerância de resíduo não é erro direto.
- Painel Pesquisa na bancada matricial: estimativa de κ∞ por inversa calculada com Gauss e pivotamento, matriz escalonada internamente, perturbação de uma componente de b em unidades de ‖b‖∞. Compara solução original e perturbada, amplificação, limite de erro direto relativo para A fixa, erro retroativo e residual da inversa. Usa tolerância de pivô do formulário; pode rejeitar matrizes numericamente singulares. Norma infinito da matriz de iteração de Jacobi fornece condição suficiente quando menor que 1.
- Sem dependências externas nas novas ferramentas; Canvas e DOM locais. Análises independentes das simulações e do C, não salvas nas sessões.
- Testes locais: 1377 configurações Newton, estados de falha, sensibilidade analítica, identidade, diagonal, matriz quase singular, invariância por escala e rejeição de dados inválidos. Testes Chromium foram ampliados; publicação depende do workflow.


## Versão 2.6 — Advanced Numerical Studio

- Pesquisa complementar em Unidade 4: Gauss-Legendre composto de ordem 2 a 5 (até 200 painéis), nós/pesos transformados, tabela de contribuições, gráfico local e modelo C99 comentado. Exatidão polinomial até grau 2q−1 em aritmética exata; não é garantia de precisão para toda função.
- Comparação Trapézio, Simpson 1/3, 3/8 e Gauss-Legendre: integral, quantidade de avaliações de f por regra e erro absoluto frente a referência opcional. Custo é contagem de avaliações, não medição de tempo; métodos podem ter orçamentos diferentes.
- Sistemas de duas EDOs escalares acopladas y′=f(x,y,z), z′=g(x,y,z), Euler explícito e RK4 clássico. Passo com sinal, atualização simultânea de componentes, tabela dos estágios, gráficos e comparação com referências opcionais e custo em avaliações escalares. Exemplo de oscilador harmônico. Não inclui sistemas de dimensão arbitrária, métodos implícitos ou adaptativos.
- CSV, modelo C editável e exportável e terminal experimental. Cálculos visuais independentes do código editado. Ferramentas locais, sem CDN; sessões e Academy dos complementos ainda não integradas.
- Correção da regressão de interface da execução 151: navegação de raízes duplicada em desktop/mobile, seletor agora restringe-se a elementos visíveis. CI preservado.
- Testes de motor: exatidão polinomial Gauss, integral reversa, comparação de custo, Euler/RK4 e oscilador com solução analítica, validação de parâmetros. CI inclui três modelos C com GCC e testes Chromium desktop/mobile/offline.


## Versão 2.7 — Spectral Studio

- Unidade 4 → Pesquisa FFT: transformada radix-2 de sinais reais com 2–4096 amostras uniformes em potência de dois, gerador de dois tons ou colagem de amostras, janelas retangular/Hann periódica, remoção opcional da média, ganho coerente, espectro unilateral de amplitude de pico, componentes real/imaginária e fase. Resolução fs/N, Nyquist fs/2, RMS e média originais. Gráficos de tempo e frequência e até 10 máximos locais. Não é PSD, não corrige aliasing, não diagnostica falhas; picos podem ser ruído e tons fora dos bins têm amplitude aproximada.
- Matrizes → Pesquisa autovalores: rotações de Jacobi para matrizes simétricas reais de ordem 2–8, maior elemento fora da diagonal, tolerância relativa à escala, autovalores ordenados, vetores normalizados, resíduos e ortogonalidade. Exemplo de duas massas unitárias e matriz de rigidez [[2,-1],[-1,2]], frequências angulares sqrt(lambda). Não resolve matrizes gerais ou problemas generalizados com massa arbitrária; valores repetidos admitem bases diferentes.
- Gráficos SVG locais, CSV de etapas/bins e modelos C99 editáveis e exportáveis. Não integrados à biblioteca de sessões ou Academy. A execução do C exportado não alimenta os gráficos.
- Testes locais: FFT contra DFT direta, tons conhecidos, DC, Nyquist, RMS, autovalores analíticos, resíduos e ortogonalidade. CI inclui dois modelos C compilados com GCC, Chromium desktop/mobile e cálculo FFT offline. A v2.6 teve build e deploy confirmados; a v2.7 depende do resultado da execução de publicação.


## Versão 2.8 — Adaptive Studio

- Unidade 4 → Pesquisa adaptativa: Simpson adaptativo por subdivisão binária, reaproveitamento de avaliações, correção de Richardson e divisão do orçamento absoluto. Até 4096 painéis e profundidade 24; indica limites atingidos. Soma de indicadores locais não é garantia rigorosa de erro global (picos estreitos, singularidades e oscilações podem escapar).
- RK4 escalar adaptativo por duplicação de passo e correção de Richardson; comparação de um passo completo com dois meios passos, erro local estimado por diferença/15, orçamento atol + rtol*max(|y|,|candidato|). Controlador de potência 1/5 com segurança e limites de crescimento. Até 2000 tentativas, passos aceitos/rejeitados, integração reversa, referência opcional. Não é Dormand-Prince, não se destina a EDOs rígidas; tolerâncias locais não certificam erro global.
- Gráficos locais, tabelas de decisões, CSV, dois modelos C99 comentados editáveis/exportáveis. Os complementos não integram Academy/vault, e a simulação visual não usa o C editado. CI inclui regressões, execução dos modelos em GCC e testes de interface/offline.
- Versão 2.7: build, deploy e verificação pública das cinco páginas aprovados na execução 171.
