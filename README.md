# Laboratório de Métodos Computacionais

Bancada de estudo de equações não lineares em C, com simulação local e visualização interativa.

**Site:** https://pedromaintenance.github.io/laboratorio-metodos-computacionais/

## Como usar

1. Selecione MMI (bissecção), MAS (ponto fixo), MS (secantes) ou MNR (Newton-Raphson).
2. Escolha um exemplo ou informe f(x), φ(x), f′(x), limites, chute inicial, tolerância e expressão iterativa. Use sintaxe C: `pow(x,3)`, `exp(x)`, `cos(x)`, ponto decimal e radianos.
3. Gere o código e execute. Para alterar o algoritmo, edite o C diretamente e use **Executar código editado**.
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

O HTML é autocontido e não usa bibliotecas de terceiros. O editor executa um **subconjunto didático de C** traduzido e isolado em Web Worker com prazo de execução. Não é um compilador ISO C completo. Tipos numéricos são aproximados por Number (precisão dupla), sem semântica inteira integral, ponteiros, arrays, scanf, bibliotecas arbitrárias ou pré-processamento geral. PI, M_PI e E têm valores fixos no motor. O modelo gerado pode ser exportado para compilação nativa, por exemplo:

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
