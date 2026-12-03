/* Spectral Studio: radix-2 FFT and symmetric Jacobi eigensolver.
 * No CDN. Both algorithms use double precision, not the editable C runtime. */
(function(root){"use strict";
const finite=Number.isFinite;
function fft(input){
 const n=input.length;if(n<2||n>4096||(n&(n-1))||!input.every(finite))throw Error("Use 2–4096 amostras finitas, em potência de dois.");
 const re=input.slice(),im=Array(n).fill(0);
 // Bit reversal: put the samples in the order required by the butterfly stages.
 for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j)[re[i],re[j]]=[re[j],re[i]];}
 // Each stage combines two transforms of half its length.
 for(let len=2;len<=n;len*=2){for(let j=0;j<len/2;j++){const angle=-2*Math.PI*j/len,c=Math.cos(angle),s=Math.sin(angle);for(let i=j;i<n;i+=len){const k=i+len/2,r=c*re[k]-s*im[k],v=s*re[k]+c*im[k];re[k]=re[i]-r;im[k]=im[i]-v;re[i]+=r;im[i]+=v;}}}
 if(!re.every(finite)||!im.every(finite))throw Error("FFT excedeu a faixa numérica.");
 return {re,im};
}
function spectrum(input,fs,{window="hann",removeMean=false}={}){
 const n=input.length;if(!finite(fs)||fs<=0||!finite(fs/n)||fs/n===0||!["hann","rect"].includes(window)||n<2||n>4096||(n&(n-1))||!input.every(finite))throw Error("Taxa positiva e 2–4096 amostras finitas em potência de dois.");
 const mean=input.reduce((s,v)=>s+v/n,0),scale=Math.max(...input.map(Math.abs)),rms=scale?scale*Math.sqrt(input.reduce((s,v)=>s+(v/scale)**2/n,0)):0;
 // Periodic Hann window: coherent gain is 0.5 for n >= 2.
 const weights=input.map((_,i)=>window==="hann"?.5-.5*Math.cos(2*Math.PI*i/n):1),gain=weights.reduce((s,v)=>s+v/n,0),data=input.map((v,i)=>(v-(removeMean?mean:0))*weights[i]);
 const {re,im}=fft(data),rows=[];
 for(let k=0;k<=n/2;k++){const amplitude=Math.hypot(re[k]/n,im[k]/n)/gain*(k===0||k===n/2?1:2);if(!finite(amplitude))throw Error("Amplitude fora da faixa numérica.");rows.push([k,k*fs/n,amplitude,re[k],im[k],Math.atan2(im[k],re[k])]);}
 const peaks=rows.slice(1).filter((r,i,a)=>r[2]>0&&r[2]>(a[i-1]?.[2]??rows[0][2])&&r[2]>=(a[i+1]?.[2]??-1)).sort((a,b)=>b[2]-a[2]).slice(0,10);
 const highest=rows.slice(1).reduce((a,b)=>b[2]>a[2]?b:a);
 return {rows,peaks,highest:highest[2]>0?highest:null,mean,rms,gain,resolution:fs/n,nyquist:fs/2,n,fs,window,removeMean};
}
function symmetricEigen(input,{eps=1e-12,max=500}={}){
 const n=input.length;if(n<2||n>8||!input.every(r=>r.length===n&&r.every(finite))||!finite(eps)||eps<=0||eps>=1||!Number.isInteger(max)||max<1||max>5000)throw Error("Use matriz real simétrica 2–8, tolerância entre 0 e 1.");
 const scale=Math.max(...input.flat().map(Math.abs))||1,A=input.map(r=>r.map(v=>v/scale)),V=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j))),history=[];
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(Math.abs(A[i][j]-A[j][i])>1e-14)throw Error("Matriz não simétrica. Este método não cobre matrizes gerais.");
 // Average only tiny symmetry differences attributable to decimal representation.
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)A[i][j]=A[j][i]=(A[i][j]+A[j][i])/2;
 let converged=false,rotations=0;
 for(let k=0;k<=max;k++){
  let p=0,q=1,largest=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=Math.abs(A[i][j]);if(a>largest){largest=a;p=i;q=j;}}
  history.push([k,largest,p+1,q+1]);if(largest<=eps){converged=true;break;}if(k===max)break;
  // Rotate the largest off-diagonal entry to zero using an orthogonal similarity.
  const app=A[p][p],aqq=A[q][q],apq=A[p][q],theta=.5*Math.atan2(2*apq,aqq-app),c=Math.cos(theta),s=Math.sin(theta);
  for(let i=0;i<n;i++)if(i!==p&&i!==q){const a=A[i][p],b=A[i][q];A[i][p]=A[p][i]=c*a-s*b;A[i][q]=A[q][i]=s*a+c*b;}
  A[p][p]=c*c*app-2*s*c*apq+s*s*aqq;A[q][q]=s*s*app+2*s*c*apq+c*c*aqq;A[p][q]=A[q][p]=0;
  for(let i=0;i<n;i++){const a=V[i][p],b=V[i][q];V[i][p]=c*a-s*b;V[i][q]=s*a+c*b;}rotations++;
 }
 const pairs=Array.from({length:n},(_,j)=>{const v=V.map(r=>r[j]),lambda=A[j][j]*scale,residual=Math.hypot(...input.map((r,i)=>r.reduce((s,a,k)=>s+(a/scale)*v[k],0)-A[j][j]*v[i]));if(!finite(lambda))throw Error("Autovalor fora da faixa numérica.");return {lambda,v,residual};}).sort((a,b)=>a.lambda-b.lambda);
 const orthogonality=Math.max(...pairs.flatMap((p,i)=>pairs.map((q,j)=>Math.abs(p.v.reduce((s,v,k)=>s+v*q.v[k],0)-+(i===j)))));
 return {pairs,history,converged,rotations,orthogonality,scale,maxResidual:Math.max(...pairs.map(p=>p.residual))};
}
const lit=v=>{const s=String(v);return /[.eE]/.test(s)?s:s+".0";};
function fftCode(input,fs,window,removeMean){spectrum(input,fs,{window,removeMean});return '#include <stdio.h>\n#include <math.h>\n#define N '+input.length+'\n#define PI 3.14159265358979323846\nint main(void){\n    // Amostras uniformes e componentes real/imaginaria.\n    double re[N]={'+input.map(lit).join(", ")+'}, im[N]={0};\n    double fs='+lit(fs)+', mean=0, gain=0;\n    for(int i=0;i<N;i++) mean+=re[i]/N;\n    // Janela e ganho coerente para corrigir a amplitude de tons alinhados.\n    for(int i=0;i<N;i++){\n        double w='+ (window==="hann"?'0.5-0.5*cos(2*PI*i/N)':'1.0')+';\n        re[i]=(re[i]'+(removeMean?'-mean':'')+')*w; gain+=w/N;\n    }\n    // Permutacao bit-reversal antes das borboletas.\n    for(int i=1,j=0;i<N;i++){\n        int bit=N>>1; for(;j&bit;bit>>=1)j^=bit; j^=bit;\n        if(i<j){double tmp=re[i];re[i]=re[j];re[j]=tmp;}\n    }\n    // Combinar transformadas menores em estagios radix-2.\n    for(int len=2;len<=N;len*=2) for(int j=0;j<len/2;j++){\n        double angle=-2*PI*j/len,c=cos(angle),s=sin(angle);\n        for(int i=j;i<N;i+=len){\n            int k=i+len/2; double r=c*re[k]-s*im[k],v=s*re[k]+c*im[k];\n            re[k]=re[i]-r;im[k]=im[i]-v;re[i]+=r;im[i]+=v;\n        }\n    }\n    // Espectro unilateral: DC e Nyquist nao recebem fator 2.\n    for(int k=0;k<=N/2;k++){\n        double amp=hypot(re[k]/N,im[k]/N)/gain*(k==0||k==N/2?1:2);\n        printf("f=%.12g amplitude=%.12g\\n",k*fs/N,amp);\n    }\n    return 0;\n}\n';}
function eigenCode(input,eps=1e-12,max=500){symmetricEigen(input,{eps,max});const n=input.length;return '#include <stdio.h>\n#include <math.h>\n#define N '+n+'\nint main(void){\n    // A deve ser real simetrica. V acumula as rotacoes ortogonais.\n    double A[N][N]={'+input.map(r=>"{"+r.map(lit).join(", ")+"}").join(", ")+'},V[N][N]={{0}};\n    double scale=0;for(int i=0;i<N;i++)for(int j=0;j<N;j++)scale=fmax(scale,fabs(A[i][j]));if(scale==0)scale=1;\n    for(int i=0;i<N;i++){V[i][i]=1;for(int j=0;j<N;j++)A[i][j]/=scale;}\n    for(int i=0;i<N;i++)for(int j=i+1;j<N;j++){if(fabs(A[i][j]-A[j][i])>1e-14)return 1;A[i][j]=A[j][i]=(A[i][j]+A[j][i])/2;}\n    int converged=0;\n    // Selecionar maior elemento fora da diagonal e anula-lo.\n    for(int k=0;k<='+max+';k++){\n        int p=0,q=1;double largest=0;\n        for(int i=0;i<N;i++)for(int j=i+1;j<N;j++)if(fabs(A[i][j])>largest){largest=fabs(A[i][j]);p=i;q=j;}\n        if(largest<='+lit(eps)+'){converged=1;break;}if(k=='+max+')break;\n        double app=A[p][p],aqq=A[q][q],apq=A[p][q];\n        double t=.5*atan2(2*apq,aqq-app),c=cos(t),s=sin(t);\n        for(int i=0;i<N;i++)if(i!=p&&i!=q){double a=A[i][p],b=A[i][q];A[i][p]=A[p][i]=c*a-s*b;A[i][q]=A[q][i]=s*a+c*b;}\n        A[p][p]=c*c*app-2*s*c*apq+s*s*aqq;A[q][q]=s*s*app+2*s*c*apq+c*c*aqq;A[p][q]=A[q][p]=0;\n        for(int i=0;i<N;i++){double a=V[i][p],b=V[i][q];V[i][p]=c*a-s*b;V[i][q]=s*a+c*b;}\n    }\n    // Ordenar pares por autovalor, preservando a coluna de V correspondente.\n    for(int i=0;i<N;i++)for(int j=i+1;j<N;j++)if(A[j][j]<A[i][i]){double tmp=A[i][i];A[i][i]=A[j][j];A[j][j]=tmp;for(int k=0;k<N;k++){tmp=V[k][i];V[k][i]=V[k][j];V[k][j]=tmp;}}\n    for(int i=0;i<N;i++){printf("lambda=%.12g",A[i][i]*scale);for(int j=0;j<N;j++)printf(" %.12g",V[j][i]);puts("");}\n    return converged?0:1;\n}\n';}
root.PMSpectral={fft,spectrum,symmetricEigen,fftCode,eigenCode};
})(globalThis);