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

- v1.4: depuração real por instrução (instrumentação e limites do interpretador).
- v1.5: derivação automática, mapas de convergência e benchmarks com contagens comparáveis.
- v1.6: glossário com exemplos executáveis.
- v1.7: exercícios, desafios, simulados e relatórios.
- v1.8: PWA offline e histórico de sessões.
- v2.0: investigar compilação C via WebAssembly e modularizar o restante.
