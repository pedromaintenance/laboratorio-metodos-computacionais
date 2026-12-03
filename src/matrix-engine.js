/* PM Lab: sistemas lineares. Motor numérico independente da interface. */
(function(root){
"use strict";
const copy=A=>A.map(row=>row.slice()),zeros=n=>Array(n).fill(0),identity=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j)));
const norm=v=>Math.max(0,...v.map(Math.abs));
const matvec=(A,x)=>A.map(row=>row.reduce((s,a,j)=>s+a*x[j],0));
const residual=(A,b,x)=>norm(matvec(A,x).map((v,i)=>v-b[i]));
const finite=v=>v.every(Number.isFinite);
function validate(A,b){const n=A.length;if(n<2||n>8||!A.every(r=>r.length===n&&finite(r))||b.length!==n||!finite(b))throw Error("Use um sistema quadrado de 2 a 8 incógnitas com valores finitos.");if(A.some(r=>r.some(v=>Math.abs(v)>1e100))||b.some(v=>Math.abs(v)>1e100))throw Error("Valores acima de 10^100 não são aceitos.");}
function eliminate(A,b,pivotTol=1e-12){
 validate(A,b);const n=A.length,M=A.map((r,i)=>[...r,b[i]]),L=identity(n),P=identity(n),steps=[],pivots=[];let rank=0,swaps=0;
 const scale=Math.max(...A.map(norm)),threshold=pivotTol*(scale||1);
 const snapshot=(label,rows=[],pivot=null,mult=null)=>steps.push({label,rows,pivot,mult,M:copy(M),L:copy(L),P:copy(P)});
 snapshot("Matriz aumentada inicial [A | b]");
 for(let col=0;col<n&&rank<n;col++){
   let p=rank;for(let i=rank+1;i<n;i++)if(Math.abs(M[i][col])>Math.abs(M[p][col]))p=i;
   if(Math.abs(M[p][col])<=threshold){snapshot("Coluna "+(col+1)+": sem pivô acima da tolerância.",[],null);continue;}
   if(p!==rank){[M[p],M[rank]]=[M[rank],M[p]];[P[p],P[rank]]=[P[rank],P[p]];for(let j=0;j<rank;j++)[L[p][j],L[rank][j]]=[L[rank][j],L[p][j]];swaps++;snapshot("L"+(rank+1)+" ↔ L"+(p+1),[rank,p],[rank,col]);}
   pivots.push(col);
   snapshot("Pivô a"+(rank+1)+","+(col+1)+" = "+M[rank][col],[rank],[rank,col]);
   for(let i=rank+1;i<n;i++){
     const m=M[i][col]/M[rank][col];if(m===0)continue;
     L[i][rank]=m;for(let j=col;j<=n;j++)M[i][j]-=m*M[rank][j];M[i][col]=0;
     if(!finite(M[i]))throw Error("Overflow durante eliminação.");
     snapshot("L"+(i+1)+" ← L"+(i+1)+" − ("+m.toPrecision(7)+") L"+(rank+1),[i,rank],[rank,col],m);
   }
   rank++;
 }
 const tolB=pivotTol*(Math.max(norm(b),...M.map(r=>Math.abs(r[n])))||1);
 const inconsistent=M.some(row=>norm(row.slice(0,n))<=threshold&&Math.abs(row[n])>tolB);
 const kind=inconsistent?"SI":rank<n?"SPI":"SPD";
 const U=M.map(r=>r.slice(0,n)),det=rank<n?0:(swaps%2?-1:1)*U.reduce((p,row,i)=>p*row[i],1);
 return {M,L,P,U,steps,rank,rankAug:rank+(inconsistent?1:0),kind,det,threshold,pivots};
}
function solve(A,b,method,x0=zeros(A.length),eps=1e-6,max=100,stop="both",pivotTol=1e-12){
 validate(A,b);const n=A.length;if(!["gauss","lu","jacobi","seidel"].includes(method))throw Error("Método desconhecido.");if(!Number.isFinite(eps)||eps<=0||!Number.isInteger(max)||max<1||max>500||!Number.isFinite(pivotTol)||pivotTol<=0||pivotTol>=1||x0.length!==n||!finite(x0))throw Error("Parâmetros inválidos.");
 const e=eliminate(A,b,pivotTol),out={...e,method,x:null,iterations:[],status:"",success:false,dominance:A.map((r,i)=>Math.abs(r[i])-r.reduce((s,v,j)=>s+(i===j?0:Math.abs(v)),0))};
 if(e.kind!=="SPD"){out.status=e.kind==="SI"?"Sistema impossível: não há solução.":"Sistema possível e indeterminado: infinitas soluções.";return out;}
 if(method==="gauss"||method==="lu"){
   const x=zeros(n),y=zeros(n),rhs=method==="lu"?matvec(e.P,b):e.M.map(r=>r[n]);
   if(method==="lu"){for(let i=0;i<n;i++){y[i]=rhs[i]-e.L[i].slice(0,i).reduce((s,v,j)=>s+v*y[j],0);out.steps.push({label:"Substituição direta: y"+(i+1)+" = "+y[i].toPrecision(8),M:copy(e.M),L:copy(e.L),P:copy(e.P),y:y.slice(),rows:[i]});}}
   const z=method==="lu"?y:rhs;
   for(let i=n-1;i>=0;i--){let s=z[i];for(let j=i+1;j<n;j++)s-=e.U[i][j]*x[j];x[i]=s/e.U[i][i];out.steps.push({label:"Retrossubstituição: x"+(i+1)+" = "+x[i].toPrecision(8),M:copy(e.M),L:copy(e.L),P:copy(e.P),x:x.slice(),y:method==="lu"?y.slice():null,rows:[i]});}
   out.x=x;out.residual=residual(A,b,x);out.success=finite(x)&&Number.isFinite(out.residual);out.status=out.success?"Solução por método direto.":"Resultado não finito.";return out;
 }
 out.steps=[];let x=x0.slice();out.iterations.push({k:0,x:x.slice(),error:null,residual:residual(A,b,x),components:[]});
 if(A.some((r,i)=>Math.abs(r[i])<=pivotTol*(norm(r)||1))){out.x=x;out.status="Diagonal nula ou numericamente pequena: reorganize as equações.";out.residual=out.iterations[0].residual;return out;}
 for(let k=1;k<=max;k++){
   const old=x.slice(),next=old.slice(),components=[];
   for(let i=0;i<n;i++){let sum=0;const terms=[];for(let j=0;j<n;j++)if(j!==i){const fresh=method==="seidel"&&j<i,v=fresh?next[j]:old[j];sum+=A[i][j]*v;terms.push({j,a:A[i][j],v,fresh});}next[i]=(b[i]-sum)/A[i][i];components.push({i,terms,sum,diagonal:A[i][i],b:b[i],value:next[i]});}
   const error=norm(next.map((v,i)=>v-old[i])),res=residual(A,b,next);
   if(!finite(next)||!Number.isFinite(error)||!Number.isFinite(res)){out.status="Divergência/overflow: valor não finito.";break;}
   x=next;out.iterations.push({k,x:x.slice(),error,residual:res,components});
   if(stop!=="fixed"&&error<=eps&&(stop==="step"||res<=eps)){out.success=true;out.status="Critério de parada atingido.";break;}
 }
 out.x=x;out.residual=residual(A,b,x);if(!out.status){out.status=stop==="fixed"?"Número solicitado de iterações concluído.":"Limite de iterações atingido sem satisfazer o critério.";out.success=stop==="fixed"&&out.residual<=eps;}return out;
}

/* Insere explicacoes no C exportado, preservando o algoritmo original. */
function annotateMatrixCode(source,method,stop){
 const direct=method==="gauss"||method==="lu",lu=method==="lu",seidel=method==="seidel";
 const title={gauss:"ELIMINACAO GAUSSIANA",lu:"FATORACAO LU COM PIVOTAMENTO PARCIAL",jacobi:"GAUSS-JACOBI",seidel:"GAUSS-SEIDEL"}[method];
 const intro=direct?(lu?"Decompor PA=LU e resolver Ly=Pb e Ux=y.":"Transformar o sistema em Ux=c e resolver de baixo para cima."):(seidel?"Reutilizar imediatamente as componentes novas na mesma iteracao.":"Calcular todas as componentes novas usando somente o vetor anterior.");
 const rules=[
 [/^#include <stdio.h>/,["stdio.h declara printf e puts, usados para exibir resultados e mensagens."]],
 [/^#include <math.h>/,["math.h fornece fabs (modulo), fmax (maximo) e isfinite (teste de finitude)."]],
 [/^#define N /,["N representa a ordem do sistema: N equacoes e N incognitas.","O preprocessador substitui N por seu valor antes da compilacao."]],
 [/^int main\(void\)/,["Ponto de entrada do programa. void indica ausencia de argumentos.","Retornar 0 indica termino normal; retornar 1 sinaliza uma falha."]],
 [/^double A\[N\]\[N\] = /,["Matriz A: guarda os coeficientes de Ax=b; A[i][j] e o coeficiente da incognita j na equacao i.","Em C, os indices comecam em 0: A[0][0] corresponde a a11 na notacao matematica.","Cada linha entre chaves representa uma equacao; double oferece precisao dupla."]],
 [/^double b\[N\]/,["Vetor independente b: b[i] e o valor do lado direito da equacao i."]],
 [/^double x\[N\]/,[direct?"Vetor solucao x, inicialmente zerado; sera preenchido na retrossubstituicao.":"Vetor inicial x: as aproximacoes sucessivas partem destes valores."]],
 [/^double tol = /,["Tolerancia relativa para detectar pivos ou diagonais pequenos.","Nao se trata da tolerancia de convergencia eps dos metodos iterativos."]],
 [/^double scale = /,["Inicializa a escala da matriz com zero. O maior modulo dos coeficientes sera a referencia."]],
 [/^for \(int i=0; i<N; i\+\+\)$/ ,["Percorre os indices i de 0 ate N-1. i++ acrescenta uma unidade."]],
 [/^for \(int j=0; j<N; j\+\+\)$/ ,["Para a linha i, percorre todas as colunas j. Os dois lacos visitam toda a matriz."]],
 [/^scale = fmax/,["Compara a escala atual com |A[i][j]| e conserva o maior valor encontrado."]],
 [/^double U\[N\]\[N\]/,[lu?"U recebe uma copia de A e se torna triangular superior; L guarda os multiplicadores.":"U recebe uma copia de A e se torna triangular superior; L registra multiplicadores auxiliares.","pb armazena o vetor independente "+(lu?"permutado por P.":"transformado pelas mesmas operacoes de linha."),"y e o vetor intermediario utilizado em LU."]],
 [/^for \(int i=0; i<N; i\+\+\) \{$/,["Percorre todas as equacoes do sistema, uma linha por vez."]],
 [/^pb\[i\] = b\[i\]/,["Copia o lado direito original e inicializa a diagonal de L com 1.","{{0}} inicializou todos os demais elementos de L com zero."]],
 [/^for \(int j=0; j<N; j\+\+\) U\[i\]\[j\]/,["Copia cada coeficiente de A para U; A permanece intacta para calcular o residuo final."]],
 [/^for \(int k=0; k<N; k\+\+\)/,["Etapa k da eliminacao: escolhe o pivo da coluna k e elimina os elementos abaixo.","As colunas anteriores ja foram processadas; o pivo fica na diagonal U[k][k]."]],
 [/^int p=k;/,["p representa o indice da melhor linha candidata a pivo. Comecamos pela linha k."]],
 [/^for \(int i=k\+1; i<N; i\+\+\)$/ ,["Pesquisa somente as linhas abaixo do pivo atual."]],
 [/^if \(fabs\(U\[i\]\[k\]\)/,["Pivotamento parcial: escolhe o maior modulo na coluna ativa.","Isso reduz o risco de dividir por um numero muito pequeno e melhora a estabilidade."]],
 [/^if \(fabs\(U\[p\]\[k\]\)/,["Compara o pivo com tol vezes a escala da matriz; usa 1 se a escala for zero.","Pivo numericamente pequeno impede este algoritmo de obter uma solucao unica confiavel."]],
 [/^puts\("Sistema/,["Exibe a mensagem e encerra; o teste nao distingue por si so SPI de SI.","O laboratorio visual realiza a classificacao de postos separadamente."]],
 [/^if \(p!=k\)/,["Se a linha candidata nao e a atual, troca as linhas para posicionar o melhor pivo."]],
 [/^for \(int j=0; j<N; j\+\+\) \{ double t=U/,["Troca todos os coeficientes das linhas k e p em U.","A variavel temporaria t evita perder o valor antigo durante a troca."]],
 [/^double t=pb\[k\]/,["Aplica a mesma troca ao vetor independente, mantendo a correspondencia das equacoes."]],
 [/^for \(int j=0; j<k; j\+\+\)/,["Troca somente os multiplicadores de L ja calculados nas colunas anteriores.","Assim, as permutacoes acumuladas continuam consistentes com PA=LU."]],
 [/^for \(int i=k\+1; i<N; i\+\+\) \{$/,["Elimina cada elemento abaixo do pivo, na linha i, mantendo a linha k como referencia."]],
 [/^double m=U\[i\]\[k\]/,["Multiplicador m=U[i][k]/U[k][k].","A operacao Li <- Li - m*Lk torna o coeficiente da coluna k igual a zero.","Guarda m em L[i][k] para a fatoracao."]],
 [/^for \(int j=k; j<N; j\+\+\) U/,["Aplica a operacao de linha aos coeficientes da coluna k em diante.","-= significa subtrair do valor atual e atribuir o resultado ao mesmo elemento."]],
 [/^U\[i\]\[k\]=0;/,["Define explicitamente o elemento eliminado como zero, evitando residuos de arredondamento."]],
 [/^pb\[i\]-=m\*pb\[k\]/,["Aplica a mesma eliminacao ao lado direito: c[i] <- c[i] - m*c[k].","Sem essa operacao, Ux=c nao seria equivalente ao sistema original."]],
 [/^y\[i\]=pb\[i\]/,["Substituicao direta em Ly=Pb: comeca pelo termo independente permutado.","Como L tem diagonal unitaria, nao e necessario dividir por L[i][i]."]],
 [/^for \(int j=0; j<i; j\+\+\) y/,["Subtrai as contribuicoes de y[0] ate y[i-1], que ja foram determinadas."]],
 [/^for \(int i=N-1; i>=0; i--\)/,["Retrossubstituicao: percorre as linhas da ultima ate a primeira.","Comeca pela equacao que possui somente uma incognita ainda desconhecida."]],
 [/^double z=/,[lu?"z recebe y[i], o lado direito de Ux=y.":"z recebe o termo independente transformado pb[i], de Ux=pb."]],
 [/^for \(int j=i\+1; j<N; j\+\+\) z/,["Subtrai as contribuicoes das incognitas x[j] que ja foram calculadas."]],
 [/^x\[i\]=z\/U/,["Isola a incognita x[i] dividindo o termo restante pelo coeficiente diagonal U[i][i]."]],
 [/^double eps=/,["eps e a tolerancia absoluta de parada. old e next guardam dois estados do vetor.","Manter uma copia de old e essencial para medir o tamanho da atualizacao."]],
 [/^double rowmax=0;/,["Escala de referencia da linha i: maior modulo entre seus coeficientes."]],
 [/^for \(int j=0; j<N; j\+\+\) rowmax/,["Calcula o maior coeficiente em modulo para avaliar se a diagonal e utilizavel."]],
 [/^if \(fabs\(A\[i\]\[i\]\)<=tol/,["Verifica se a diagonal e numericamente nula, evitando divisao por zero.","Pode ser necessario reordenar as equacoes; isso nao significa que o sistema nao tenha solucao."]],
 [/^for \(int k=1; k<=/,["Laco de iteracoes: k=1 corresponde a primeira atualizacao do vetor inicial.","O limite impede repeticoes indefinidas caso o metodo nao convirja."]],
 [/^for \(int i=0; i<N; i\+\+\) old/,["Congela a aproximacao anterior em old e inicializa next com os mesmos valores.","Isso permite comparar o vetor novo com o anterior e controlar quais valores sao reutilizados."]],
 [/^double err=0, res=0;/,["Reinicia as medidas desta iteracao: err e a norma infinito de next-old; res e a norma infinito de Ax-b."]],
 [/^double sum=0;/,["Acumulador das contribuicoes das outras incognitas na equacao i."]],
 [/^for \(int j=0; j<N; j\+\+\) if \(j!=i\)/,["Percorre todas as colunas, excluindo j=i, pois a incognita diagonal sera isolada."]],
 [/^sum \+= A\[i\]\[j\]/,seidel?["Gauss-Seidel: usa next[j] quando j<i, pois essa componente ja foi atualizada.","Para j>i usa old[j]. O operador ternario escolhe entre os dois vetores."]:["Gauss-Jacobi: usa somente old[j], mesmo quando next[j] ja foi calculado.","Todas as componentes novas dependem do mesmo vetor anterior."]],
 [/^next\[i\]=\(b\[i\]-sum\)\/A/,["Isola x[i] na equacao i: (b[i] - soma dos demais termos)/A[i][i].","Esse e o calculo central do metodo iterativo."]],
 [/^if \(!isfinite\(next\[i\]\)\)/,["Interrompe se a componente nova for infinita ou NaN; pode indicar divergencia numerica."]],
 [/^err=fmax/,["Atualiza o maior modulo da diferenca entre a componente nova e a anterior.","Essa medida nao e o erro verdadeiro em relacao a solucao exata."]],
 [/^for \(int i=0; i<N; i\+\+\) x\[i\]=next/,["Consolida o vetor novo: toda a iteracao foi calculada, agora x recebe next."]],
 [/^double ax=0; for/,["Calcula a componente i do produto Ax, somando A[i][j]*x[j] para todas as colunas."]],
 [/^res=fmax/,["Calcula |(Ax)[i]-b[i]| e conserva a maior discrepancia entre as equacoes."]],
 [/^printf\("k=%d/,["Mostra a iteracao k, o tamanho do passo e o residuo.","%d formata o inteiro; %.8g imprime ate oito algarismos significativos."]],
 [/^if \(err<=eps && res<=eps\)/,["Criterio duplo: && exige que o passo e o residuo sejam menores ou iguais a eps.","break encerra apenas o laco de iteracoes; o programa ainda imprime o vetor final."]],
 [/^if \(err<=eps\)/,["Criterio apenas pelo passo: pode parar mesmo com residuo ainda elevado.","Examine o residuo final antes de aceitar a aproximacao como solucao."]],
 [/^double res=0;/,["Verificacao final independente: usa a matriz A e o vetor b originais.","Compara Ax com b para avaliar se todas as equacoes sao satisfeitas."]],
 [/^printf\("x\[%d\]/,["Imprime cada componente de x. %.12g preserva ate 12 algarismos significativos.","Os indices exibidos comecam em 0, conforme a convencao de C."]],
 [/^printf\("Residuo infinito/,["Imprime ||Ax-b|| infinito: o maior residuo absoluto entre todas as equacoes."]],
 [/^return 0;/,["Termino normal do programa; examine o residuo para julgar a qualidade da solucao."]]
 ];
 const header=["/*"," * PEDRO MAINTENANCE LAB | "+title," * Objetivo: "+intro," * Entrada: matriz A, vetor b e, quando aplicavel, chute inicial x."," * C99: gcc -std=c99 sistema.c -lm -o sistema"," * O laboratorio calcula em JavaScript; este C pode ser compilado externamente."," * "+(direct?"O modelo em C resolve sistemas com solucao unica.":stop==="fixed"?"Parada: numero fixo de iteracoes; isso nao garante convergencia.":stop==="step"?"Parada: tamanho do passo menor ou igual a eps.":"Parada: tamanho do passo E residuo menores ou iguais a eps.")," */",""].join("\n");
 return header+source.split("\n").map(line=>{const t=line.trim(),rule=rules.find(([re])=>re.test(t));if(!rule)return line;const indent=line.match(/^\s*/)[0];return rule[1].map(c=>indent+"// "+c).join("\n")+"\n"+line;}).join("\n");
}

function cCode(A,b,method,x0,eps,max,stop,pivotTol=1e-12){
 const n=A.length,c=v=>{const x=Number(v),t=String(x);return Object.is(x,-0)?'-0.0':/[.eE]/.test(t)?t:t+'.0';},row=r=>"{"+r.map(c).join(", ")+"}",mat=A.map(row).join(",\n    ");
 let s="#include <stdio.h>\n#include <math.h>\n#define N "+n+"\n\nint main(void) {\n    double A[N][N] = {\n    "+mat+"\n    };\n    double b[N] = "+row(b)+";\n    double x[N] = "+row(method==="gauss"||method==="lu"?zeros(n):x0)+";\n    double tol = "+c(pivotTol)+";\n    double scale = 0;\n    for (int i=0; i<N; i++)\n        for (int j=0; j<N; j++)\n            scale = fmax(scale, fabs(A[i][j]));\n";
 if(method==="gauss"||method==="lu"){
 s+="    double U[N][N], L[N][N] = {{0}}, pb[N], y[N];\n    for (int i=0; i<N; i++) {\n        pb[i] = b[i]; L[i][i] = 1.0;\n        for (int j=0; j<N; j++) U[i][j] = A[i][j];\n    }\n    /* Eliminacao com pivotamento parcial. */\n    for (int k=0; k<N; k++) {\n        int p=k;\n        for (int i=k+1; i<N; i++)\n            if (fabs(U[i][k]) > fabs(U[p][k])) p=i;\n        if (fabs(U[p][k]) <= tol*(scale>0?scale:1)) {\n            puts(\"Sistema sem solucao unica ou pivo pequeno\"); return 1;\n        }\n        if (p!=k) {\n            for (int j=0; j<N; j++) { double t=U[k][j]; U[k][j]=U[p][j]; U[p][j]=t; }\n            double t=pb[k]; pb[k]=pb[p]; pb[p]=t;\n            for (int j=0; j<k; j++) { double q=L[k][j]; L[k][j]=L[p][j]; L[p][j]=q; }\n        }\n        for (int i=k+1; i<N; i++) {\n            double m=U[i][k]/U[k][k]; L[i][k]=m;\n            for (int j=k; j<N; j++) U[i][j]-=m*U[k][j];\n            U[i][k]=0;\n"+(method==="gauss"?"            pb[i]-=m*pb[k];\n":"")+"        }\n    }\n";
 if(method==="lu")s+="    /* P A = L U; resolver L y = P b. */\n    for (int i=0; i<N; i++) {\n        y[i]=pb[i];\n        for (int j=0; j<i; j++) y[i]-=L[i][j]*y[j];\n    }\n";
 s+="    /* Retrossubstituicao. */\n    for (int i=N-1; i>=0; i--) {\n        double z="+(method==="lu"?"y[i]":"pb[i]")+";\n        for (int j=i+1; j<N; j++) z-=U[i][j]*x[j];\n        x[i]=z/U[i][i];\n    }\n";
 }else{
 s+="    double eps="+c(eps)+", old[N], next[N];\n    for (int i=0; i<N; i++) {\n        double rowmax=0;\n        for (int j=0; j<N; j++) rowmax=fmax(rowmax,fabs(A[i][j]));\n        if (fabs(A[i][i])<=tol*(rowmax>0?rowmax:1)) return 1;\n    }\n    for (int k=1; k<="+max+"; k++) {\n        for (int i=0; i<N; i++) old[i]=next[i]=x[i];\n        double err=0, res=0;\n        for (int i=0; i<N; i++) {\n            double sum=0;\n            for (int j=0; j<N; j++) if (j!=i)\n                sum += A[i][j] * "+(method==="seidel"?"(j<i?next[j]:old[j])":"old[j]")+";\n            next[i]=(b[i]-sum)/A[i][i];\n            if (!isfinite(next[i])) return 1;\n            err=fmax(err,fabs(next[i]-old[i]));\n        }\n        for (int i=0; i<N; i++) x[i]=next[i];\n        for (int i=0; i<N; i++) {\n            double ax=0; for (int j=0; j<N; j++) ax+=A[i][j]*x[j];\n            res=fmax(res,fabs(ax-b[i]));\n        }\n        printf(\"k=%d erro=%.8g residuo=%.8g\\n\",k,err,res);\n"+(stop==="fixed"?"":stop==="step"?"        if (err<=eps) break;\n":"        if (err<=eps && res<=eps) break;\n")+"    }\n";
 }
 return annotateMatrixCode(s+"    double res=0;\n    for (int i=0; i<N; i++) {\n        double ax=0; for (int j=0; j<N; j++) ax+=A[i][j]*x[j];\n        res=fmax(res,fabs(ax-b[i]));\n        printf(\"x[%d] = %.12g\\n\",i,x[i]);\n    }\n    printf(\"Residuo infinito = %.12g\\n\",res);\n    return 0;\n}\n",method,stop);
}
root.PMMatrix={solve,eliminate,matvec,residual,cCode};
})(typeof globalThis!=="undefined"?globalThis:this);
