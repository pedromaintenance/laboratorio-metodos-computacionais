# Auditoria curricular — Métodos Computacionais (v2.2)

Base: Amaro, Rafaela Rodrigues Oliveira; Dias, Ariel da Silva. Métodos Computacionais. Grupo SER Educacional, 2022. Paginação impressa do eBook fornecido pelo estudante. Este documento é um mapa original de cobertura, não uma reprodução da apostila.

| Unidade / páginas | Conteúdo | Cobertura na v2.2 |
|---|---|---|
| 1 / 13–20 | Computadores, arquitetura, bits e bytes | Fundamentos: texto introdutório e conversor de capacidade |
| 1 / 20–30 | Algoritmos, sintaxe, semântica, fluxogramas, tipos, variáveis e operações | Conceitos, exemplos C e fluxogramas dos oito métodos anteriores; sem editor genérico de fluxogramas |
| 1 / 31–39 | Erros de origem, truncamento, arredondamento, absoluto, relativo e percentual | Conceitos, calculadora de erros, Taylor de exp, arredondamento decimal exato |
| 1 / 40–41 | Algarismos significativos | Contagem e quatro operações |
| 1 / 41–50 | Sistemas decimal, binário, octal e hexadecimal, mudança de bases | Conversão inteira e fracionária por racional exato; dízimas sinalizadas |
| 1 / 50–55 | Sistema F, mantissa, expoentes, normalização, overflow e underflow | Simulador F normalizado e quatro operações com quantização |
| 1 / 55–68 | Linguagens, paradigmas, alto/baixo nível | Síntese conceitual; não há ambientes de execução de todos os paradigmas |
| 2 / 73–85 | C, variáveis, constantes, entrada/saída, operadores | Oito exemplos editáveis; compilador experimental |
| 2 / 86–97 | if, switch, for, while, do-while, funções, vetores e matrizes | Exemplos C editáveis |
| 3 / 101–119 | Bolzano, MMI, MAS, MS, MNR, comparação | Bancada de raízes |
| 3 / 120–132 | Classificação, eliminação gaussiana, LU | Bancada matricial |
| 4 / 135–144 | Gauss-Jacobi e Gauss-Seidel | Bancada matricial (o título da seção do livro é inconsistente com o conteúdo linear) |
| 4 / 145–150 | Ajuste MMQ discreto linear e contínuo | Unidade 4: duas modalidades |
| 4 / 151–159 | Interpolação linear/quadrática, Newton-Gregory e Lagrange | Interpoladores gerais; não há bancada separada de determinação direta dos coeficientes monomiais |
| 4 / 160–168 | EDO escalar, Euler e RK4 | Solução para frente/para trás; para condição inicial interna, execute dois segmentos separadamente |
| 4 / 169–178 | Trapézio, Simpson 1/3 e 3/8 | Funções e dados tabulados igualmente espaçados |
| 4 / 170 | Menção à quadratura gaussiana | Contexto conceitual, não método desenvolvido no eBook; não implementado |

## Observações de rigor

- 16 métodos nomeados, 17 modalidades contando as duas modalidades de MMQ. Não confundir número de métodos com quantidade de ferramentas.
- O texto usa o título “Equações não lineares – métodos iterativos” para Jacobi/Seidel, embora trate de sistemas lineares. A aplicação mantém os métodos na bancada matricial.
- Modelo F usa mantissa fracionária normalizada e expoentes assinados, sem subnormais IEEE 754. O menor valor é o menor positivo normalizado, não o menor número negativo.
- Empate decimal para par é simulado com BigInt e frações exatas. Erro percentual é magnitude relativa em porcentagem, não porcentagem de precisão. Referência nula deixa erro relativo indefinido.
- A regra de significativos segue a convenção de arredondar os operandos em adição/subtração apresentada na p. 40, com política explícita para zeros finais ambíguos.
- n subintervalos correspondem a n+1 nós; a quadratura tabulada verifica passo uniforme e restrições de Simpson.
- As questões Academy são originais: 80 questões (16 fundamentos, 16 raízes, 16 sistemas lineares, 32 Unidade 4 complementar), quatro por tema. Não são questões oficiais.
- Pendências: reprodução de exemplos numéricos específicos da apostila, comparações analíticas e estimativas de erro sistemáticas em todos os métodos, fluxogramas Unidade 4, simulação de propagação de incerteza de instrumentos, representação IEEE 754, depuração por instrução, testes reais de navegador e compilador. Não se afirma cobertura integral de todos os exemplos ou de toda a prática da disciplina.
