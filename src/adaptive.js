/* Adaptive integration and scalar initial value problems.
 * Local error estimates are indicators, not certified global bounds. */
(function(root){"use strict";
const finite=Number.isFinite,checked=v=>{if(!finite(v))throw Error("Valor não finito: verifique domínio e escala.");return v;};
function interval(a,b){if(!finite(a)||!finite(b)||a===b||!finite(b-a))throw Error("Use extremos distintos e finitos.");}
function tolerance(v){if(!finite(v)||v<1e-14||v>1)throw Error("Tolerância deve estar entre 1e-14 e 1.");}
function simpson(f,a,b,{tol=1e-8,maxDepth=20,maxPanels=4096}={}){
 interval(a,b);tolerance(tol);if(!Number.isInteger(maxDepth)||maxDepth<1||maxDepth>24||!Number.isInteger(maxPanels)||maxPanels<1||maxPanels>4096)throw Error("Limites de subdivisão inválidos.");
 let evaluations=0;const evalF=x=>{evaluations++;return checked(f(x));},S=(a,b,fa,fm,fb)=>checked((b-a)/6*(fa+4*fm+fb));
 const m=a+(b-a)/2,fa=evalF(a),fm=evalF(m),fb=evalF(b),stack=[{a,b,fa,fm,fb,s:S(a,b,fa,fm,fb),tol,depth:0}],rows=[],leaves=[];
 let value=0,error=0,split=0,limited=0;
 while(stack.length){
  const p=stack.pop(),{a,b,fa,fm,fb,s,tol,depth}=p,m=a+(b-a)/2,l=a+(m-a)/2,r=m+(b-m)/2;
  const fl=evalF(l),fr=evalF(r),sl=S(a,m,fa,fl,fm),sr=S(m,b,fm,fr,fb),d=checked(sl+sr-s),err=Math.abs(d)/15,estimate=checked(sl+sr+d/15);
  let state="accepted";
  if(err>tol){if(depth>=maxDepth||split+1>=maxPanels||l===a||l===m||r===m||r===b){state="limit";limited++;}else{state="split";split++;}}
  rows.push([depth,a,b,estimate,err,tol,state]);
  if(state==="split"){stack.push({a:m,b,fa:fm,fm:fr,fb,s:sr,tol:tol/2,depth:depth+1},{a,b:m,fa,fm:fl,fb:fm,s:sl,tol:tol/2,depth:depth+1});}
  else{value=checked(value+estimate);error=checked(error+err);leaves.push([a,b,estimate,err]);}
 }
 return {value,error,evaluations,rows,leaves,split,limited,success:limited===0};
}
function rk4(f,x,y,h){const k1=checked(f(x,y)),k2=checked(f(x+h/2,checked(y+h*k1/2))),k3=checked(f(x+h/2,checked(y+h*k2/2))),k4=checked(f(x+h,checked(y+h*k3)));return checked(y+h*(k1+2*k2+2*k3+k4)/6);}
function adaptiveRK(f,a,b,y0,{atol=1e-8,rtol=1e-6,h0=.1,maxAttempts=2000}={}){
 interval(a,b);tolerance(atol);if(!finite(rtol)||rtol<0||rtol>1||!finite(y0)||!finite(h0)||h0<=0||!Number.isInteger(maxAttempts)||maxAttempts<1||maxAttempts>2000)throw Error("Parâmetros de EDO inválidos.");
 const dir=Math.sign(b-a),data=[[a,y0]],rows=[];let x=a,y=y0,h=dir*Math.min(h0,Math.abs(b-a)),accepted=0,rejected=0,evals=0,reason="limit";
 const F=(x,y)=>{evals++;return checked(f(x,y));};
 for(let i=0;i<maxAttempts;i++){
  if(x===b){reason="complete";break;}const remaining=b-x;h=dir*Math.min(Math.abs(h),Math.abs(remaining));const next=Math.abs(h)===Math.abs(remaining)?b:x+h;
  h=next-x;if(next===x||x+h/2===x||x+h/2===next){reason="resolution";break;}
  const full=rk4(F,x,y,h),half=rk4(F,x,y,h/2),two=rk4(F,x+h/2,half,h/2),d=checked((two-full)/15),candidate=checked(two+d),err=Math.abs(d),budget=checked(atol+rtol*Math.max(Math.abs(y),Math.abs(candidate))),ratio=err/budget;
  const ok=ratio<=1;rows.push([i+1,x,h,y,candidate,err,budget,ratio,ok?"accepted":"rejected"]);
  if(ok){x=next;y=candidate;data.push([x,y]);accepted++;if(x===b){reason="complete";break;}}else rejected++;
  h*=Math.min(5,Math.max(.2,ratio===0?5:.9*ratio**(-.2)));
 }
 return {x,y,rows,data,accepted,rejected,evaluations:evals,success:reason==="complete",reason};
}
const lit=v=>{const s=String(v);return /[.eE]/.test(s)?s:s+".0";};
function simpsonCode(raw,a,b,tol,maxDepth=20,maxPanels=4096){
 const f=root.PMUnit4.expr(raw).c;
 return '#include <stdio.h>\n#include <math.h>\n\n// Simpson adaptativo: reutilizar as avaliacoes e dividir a tolerancia.\ndouble f(double x){return '+f+';}\ndouble S(double a,double b,double fa,double fm,double fb){return (b-a)/6*(fa+4*fm+fb);}\nint splits=0,limited=0,evals=3;double error=0;\ndouble integrate(double a,double b,double fa,double fm,double fb,double s,double tol,int depth){\n    double m=a+(b-a)/2,l=a+(m-a)/2,r=m+(b-m)/2;\n    double fl=f(l),fr=f(r);evals+=2;\n    double sl=S(a,m,fa,fl,fm),sr=S(m,b,fm,fr,fb),d=sl+sr-s;\n    // Estimativa de Richardson: erro local aproximadamente |d|/15.\n    double e=fabs(d)/15;\n    if(!isfinite(e))return NAN;\n    if(e<=tol || depth>='+maxDepth+' || splits+1>='+maxPanels+' || l==a||l==m||r==m||r==b){\n        if(e>tol)limited++;\n        error+=e;return sl+sr+d/15;\n    }\n    // Cada metade recebe metade do orcamento de erro absoluto.\n    splits++;\n    double left=integrate(a,m,fa,fl,fm,sl,tol/2,depth+1);\n    double right=integrate(m,b,fm,fr,fb,sr,tol/2,depth+1);\n    return left+right;\n}\nint main(void){\n    double a='+lit(a)+',b='+lit(b)+',fa=f(a),fm=f(a+(b-a)/2),fb=f(b);\n    double value=integrate(a,b,fa,fm,fb,S(a,b,fa,fm,fb),'+lit(tol)+',0);\n    printf("Integral=%.12g erro_estimado=%.12g avaliacoes=%d limites=%d\\n",value,error,evals,limited);\n    return limited||!isfinite(value)?1:0;\n}\n';
}
function rkCode(raw,a,b,y0,atol,rtol,h0,maxAttempts=2000){
 const f=root.PMUnit4.expr(raw).c;
 return '#include <stdio.h>\n#include <math.h>\n\ndouble f(double x,double y){return '+f+';}\n// Um passo RK4 classico.\ndouble rk(double x,double y,double h){\n    double k1=f(x,y),k2=f(x+h/2,y+h*k1/2),k3=f(x+h/2,y+h*k2/2),k4=f(x+h,y+h*k3);\n    return y+h*(k1+2*k2+2*k3+k4)/6;\n}\nint main(void){\n    double x='+lit(a)+',b='+lit(b)+',y='+lit(y0)+',atol='+lit(atol)+',rtol='+lit(rtol)+';\n    double dir=b>x?1:-1,h=dir*fmin('+lit(h0)+',fabs(b-x));int accepted=0,rejected=0;\n    for(int i=0;i<'+maxAttempts+' && x!=b;i++){\n        double rem=b-x;h=dir*fmin(fabs(h),fabs(rem));double next=fabs(h)==fabs(rem)?b:x+h;h=next-x;\n        if(next==x||x+h/2==x||x+h/2==next)break;\n        // Comparar um passo completo com dois meios passos.\n        double full=rk(x,y,h),half=rk(x,y,h/2),two=rk(x+h/2,half,h/2);\n        double d=(two-full)/15,candidate=two+d;\n        double budget=atol+rtol*fmax(fabs(y),fabs(candidate)),ratio=fabs(d)/budget;\n        if(!isfinite(candidate)||!isfinite(budget)||!isfinite(d))return 1;\n        // Aceitar somente se a estimativa local estiver dentro da tolerancia.\n        if(ratio<=1){x=next;y=candidate;accepted++;}else rejected++;\n        h*=fmin(5,fmax(.2,ratio==0?5:.9*pow(ratio,-.2)));\n    }\n    printf("x=%.12g y=%.12g aceitos=%d rejeitados=%d\\n",x,y,accepted,rejected);\n    return x==b?0:1;\n}\n';
}
root.PMAdaptive={simpson,adaptiveRK,simpsonCode,rkCode};
})(globalThis);