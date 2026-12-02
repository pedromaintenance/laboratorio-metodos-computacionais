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
function cCode(A,b,method,x0,eps,max,stop,pivotTol=1e-12){
 const n=A.length,c=v=>Number(v).toExponential(16),row=r=>"{"+r.map(c).join(", ")+"}",mat=A.map(row).join(",\n    ");
 let s="#include <stdio.h>\n#include <math.h>\n#define N "+n+"\n\nint main(void) {\n    double A[N][N] = {\n    "+mat+"\n    };\n    double b[N] = "+row(b)+";\n    double x[N] = "+row(method==="gauss"||method==="lu"?zeros(n):x0)+";\n    double tol = "+c(pivotTol)+";\n    double scale = 0;\n    for (int i=0; i<N; i++)\n        for (int j=0; j<N; j++)\n            scale = fmax(scale, fabs(A[i][j]));\n";
 if(method==="gauss"||method==="lu"){
 s+="    double U[N][N], L[N][N] = {{0}}, pb[N], y[N];\n    for (int i=0; i<N; i++) {\n        pb[i] = b[i]; L[i][i] = 1.0;\n        for (int j=0; j<N; j++) U[i][j] = A[i][j];\n    }\n    /* Eliminacao com pivotamento parcial. */\n    for (int k=0; k<N; k++) {\n        int p=k;\n        for (int i=k+1; i<N; i++)\n            if (fabs(U[i][k]) > fabs(U[p][k])) p=i;\n        if (fabs(U[p][k]) <= tol*(scale>0?scale:1)) {\n            puts(\"Sistema sem solucao unica ou pivo pequeno\"); return 1;\n        }\n        if (p!=k) {\n            for (int j=0; j<N; j++) { double t=U[k][j]; U[k][j]=U[p][j]; U[p][j]=t; }\n            double t=pb[k]; pb[k]=pb[p]; pb[p]=t;\n            for (int j=0; j<k; j++) { double q=L[k][j]; L[k][j]=L[p][j]; L[p][j]=q; }\n        }\n        for (int i=k+1; i<N; i++) {\n            double m=U[i][k]/U[k][k]; L[i][k]=m;\n            for (int j=k; j<N; j++) U[i][j]-=m*U[k][j];\n            U[i][k]=0;\n"+(method==="gauss"?"            pb[i]-=m*pb[k];\n":"")+"        }\n    }\n";
 if(method==="lu")s+="    /* P A = L U; resolver L y = P b. */\n    for (int i=0; i<N; i++) {\n        y[i]=pb[i];\n        for (int j=0; j<i; j++) y[i]-=L[i][j]*y[j];\n    }\n";
 s+="    /* Retrossubstituicao. */\n    for (int i=N-1; i>=0; i--) {\n        double z="+(method==="lu"?"y[i]":"pb[i]")+";\n        for (int j=i+1; j<N; j++) z-=U[i][j]*x[j];\n        x[i]=z/U[i][i];\n    }\n";
 }else{
 s+="    double eps="+c(eps)+", old[N], next[N];\n    for (int i=0; i<N; i++) {\n        double rowmax=0;\n        for (int j=0; j<N; j++) rowmax=fmax(rowmax,fabs(A[i][j]));\n        if (fabs(A[i][i])<=tol*(rowmax>0?rowmax:1)) return 1;\n    }\n    for (int k=1; k<="+max+"; k++) {\n        for (int i=0; i<N; i++) old[i]=next[i]=x[i];\n        double err=0, res=0;\n        for (int i=0; i<N; i++) {\n            double sum=0;\n            for (int j=0; j<N; j++) if (j!=i)\n                sum += A[i][j] * "+(method==="seidel"?"(j<i?next[j]:old[j])":"old[j]")+";\n            next[i]=(b[i]-sum)/A[i][i];\n            if (!isfinite(next[i])) return 1;\n            err=fmax(err,fabs(next[i]-old[i]));\n        }\n        for (int i=0; i<N; i++) x[i]=next[i];\n        for (int i=0; i<N; i++) {\n            double ax=0; for (int j=0; j<N; j++) ax+=A[i][j]*x[j];\n            res=fmax(res,fabs(ax-b[i]));\n        }\n        printf(\"k=%d erro=%.8g residuo=%.8g\\n\",k,err,res);\n"+(stop==="fixed"?"":stop==="step"?"        if (err<=eps) break;\n":"        if (err<=eps && res<=eps) break;\n")+"    }\n";
 }
 return s+"    double res=0;\n    for (int i=0; i<N; i++) {\n        double ax=0; for (int j=0; j<N; j++) ax+=A[i][j]*x[j];\n        res=fmax(res,fabs(ax-b[i]));\n        printf(\"x[%d] = %.12g\\n\",i,x[i]);\n    }\n    printf(\"Residuo infinito = %.12g\\n\",res);\n    return 0;\n}\n";
}
root.PMMatrix={solve,eliminate,matvec,residual,cCode};
})(typeof globalThis!=="undefined"?globalThis:this);
