/* PM Lab — research tools. Standard damped Newton and normwise linear-system sensitivity.
   These experiments are independent of the editable C model. */
(function(root){"use strict";
const finite=Number.isFinite, norm=v=>Math.max(0,...v.map(Math.abs)), matNorm=A=>Math.max(...A.map(r=>r.reduce((s,v)=>s+Math.abs(v),0)));
function newton(f,df,x0,{lambda=1,eps=1e-8,max=100,offset=0}={}){
 if(![x0,lambda,eps,offset].every(finite)||lambda<=0||lambda>2||eps<=0||!Number.isInteger(max)||max<1||max>500)throw Error("Parâmetros de Newton inválidos.");
 let x=x0,steps=0,res=null;const out=status=>({status,x,steps,residual:res});
 for(let i=0;i<=max;i++){
  const fx=f(x)+offset;res=Math.abs(fx);
  if(!finite(fx))return out("domain");
  if(res<=eps)return out("converged");
  if(i===max)return out("limit");
  const d=df(x);if(!finite(d))return out("domain");if(d===0)return out("derivative");
  const next=x-lambda*fx/d;if(!finite(next))return out("domain");
  if(next===x)return out("stagnation");x=next;steps++;
 }
}
function sweep(f,df,{lo,hi,lmin=.2,lmax=1.8,nx=81,ny=17,eps=1e-8,max=80}){
 if(![lo,hi,lmin,lmax,eps].every(finite)||lo>=hi||!finite(hi-lo)||lmin<=0||lmax>2||lmin>lmax||!Number.isInteger(nx)||nx<2||nx>121||!Number.isInteger(ny)||ny<1||ny>25||!Number.isInteger(max)||max<1||max>200||eps<=0)throw Error("Faixa ou resolução inválida.");
 const cells=[],counts={converged:0,limit:0,domain:0,derivative:0,stagnation:0};
 for(let j=0;j<ny;j++){const lambda=ny===1?lmin:lmax-(lmax-lmin)*j/(ny-1);for(let i=0;i<nx;i++){const x0=lo+(hi-lo)*i/(nx-1),r=newton(f,df,x0,{lambda,eps,max});counts[r.status]++;cells.push({x0,lambda,...r});}}
 return {cells,counts,nx,ny,lo,hi,lmin,lmax,eps,max};
}
function rootSensitivity(f,df,x0,delta,eps=1e-10,max=100){
 if(!finite(delta)||delta===0)throw Error("Perturbação δ deve ser finita e não nula.");
 const base=newton(f,df,x0,{eps,max});if(base.status!=="converged")throw Error("A raiz de referência não convergiu.");
 const d=df(base.x);if(!finite(d)||d===0)throw Error("Derivada nula ou não finita: aproximação linear indisponível.");
 const predicted=-delta/d,perturbed=newton(f,df,base.x,{eps,max,offset:delta});
 return {base,perturbed,derivative:d,sensitivity:1/Math.abs(d),predicted,actual:perturbed.status==="converged"?perturbed.x-base.x:null,warning:Math.abs(delta)<=eps?"A perturbação não supera a tolerância de resíduo; a diferença pode ficar indistinguível.":""};
}
function matrixAnalysis(A,b,{relative=1e-4,index=0,tol=1e-14}={}){
 const E=root.PMMatrix,n=A.length;if(!E||n<2||n>8||!A.every(r=>r.length===n&&r.every(finite))||b.length!==n||!b.every(finite)||!finite(relative)||relative===0||Math.abs(relative)>1||!Number.isInteger(index)||index<0||index>=n)throw Error("Dados matriciais inválidos.");
 const scale=Math.max(...A.map(norm));if(!scale)throw Error("Matriz nula.");
 const M=A.map(r=>r.map(v=>v/scale)),bn=norm(b);if(!bn)throw Error("Vetor b nulo: perturbação relativa de b indefinida.");
 const rhs=b.map(v=>v/bn);
 const solve=v=>{const r=E.solve(M,v,"gauss",Array(n).fill(0),1e-10,100,"both",tol);if(!r.success)throw Error("Matriz numericamente singular para a tolerância de pivô utilizada.");return r.x;};
 const cols=Array.from({length:n},(_,i)=>solve(Array.from({length:n},(_,j)=>+(i===j)))),inv=Array.from({length:n},(_,i)=>cols.map(c=>c[i]));
 const kappa=matNorm(M)*matNorm(inv);if(!finite(kappa))throw Error("Condicionamento fora da faixa numérica.");
 const x=solve(rhs),q=rhs.slice();q[index]+=relative;const xp=solve(q),dx=xp.map((v,i)=>v-x[i]),relB=Math.abs(q[index]-rhs[index]),relX=norm(dx)/norm(x);
 const factor=bn/scale,actual=x.map(v=>v*factor),actualP=xp.map(v=>v*factor);
 if(!actual.every(finite)||!actualP.every(finite))throw Error("Solução fora da faixa numérica.");
 const residual=E.residual(M,rhs,x),den=matNorm(M)*norm(x)+norm(rhs);
 const jacobi=M.some((r,i)=>r[i]===0)?null:Math.max(...M.map((r,i)=>r.reduce((s,v,j)=>s+(j===i?0:Math.abs(v/r[i])),0)));
 return {kappa,logDigits:Math.log10(kappa),relativeB:relB,relativeX:relX,bound:kappa*relB,amplification:relB?relX/relB:null,actual,actualP,backward:residual/den,jacobiBound:finite(jacobi)?jacobi:null,dominance:M.map((r,i)=>Math.abs(r[i])-r.reduce((s,v,j)=>s+(j===i?0:Math.abs(v)),0)),inverseResidual:matNorm(M.map((r,i)=>cols.map((c,j)=>r.reduce((s,v,k)=>s+v*c[k],0)-+(i===j))))};
}
root.PMResearch={newton,sweep,rootSensitivity,matrixAnalysis};
})(globalThis);