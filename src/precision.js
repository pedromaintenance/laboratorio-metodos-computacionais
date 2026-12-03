/* Complementos de engenharia: IEEE 754 e propagação de incerteza (primeira ordem).
   Codificação decimal exata por BigInt, arredondamento direto ao formato alvo. */
(function(root){"use strict";
const formats={32:{p:23,e:8,bias:127},64:{p:52,e:11,bias:1023}};
const abs=n=>n<0n?-n:n;
function gcd(a,b){a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a||1n;}
function rational(n,d=1n){const g=gcd(n,d);return {n:n/g,d:d/g};}
function input(raw){
 const s=String(raw).trim().replace(",",".");
 if(s.length>240)throw Error("Entrada longa demais (240 caracteres).");
 if(/^[+-]?(?:inf(?:inity)?|nan)$/i.test(s))return {special:/nan/i.test(s)?"nan":"inf",negative:s.startsWith("-")};
 const m=s.match(/^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/);
 if(!m)throw Error("Use número decimal, notação científica, Infinity ou NaN.");
 const frac=m[3]??m[4]??"",whole=m[2]||"0",e=Number(m[5]||0)-frac.length;
 if(!Number.isSafeInteger(e)||Math.abs(e)>1200)throw Error("Expoente decimal fora do limite didático (±1200).");
 const n=BigInt(whole+frac),r=e>=0?rational(n*10n**BigInt(e)):rational(n,10n**BigInt(-e));
 return {...r,negative:m[1]==="-"};
}
function formatInfo(width){const f=formats[width];if(!f)throw Error("Formato deve ser 32 ou 64 bits.");return f;}
function scaledRound(n,d,k){
 if(k>=0)n<<=BigInt(k);else d<<=BigInt(-k);
 const q=n/d,r=n%d;return 2n*r>d||2n*r===d&&q%2n===1n?q+1n:q;
}
function floorLog2(n,d){
 let e=n.toString(2).length-d.toString(2).length;
 if(e>=0?n<(d<<BigInt(e)):(n<<BigInt(-e))<d)e--;
 return e;
}
function bitsOf(raw,width){
 const a=input(raw),{p,e,bias}=formatInfo(width),ones=(1n<<BigInt(e))-1n,hidden=1n<<BigInt(p),sign=a.negative?1n<<BigInt(width-1):0n,pack=(ex,fr)=>sign|(BigInt(ex)<<BigInt(p))|fr;
 if(a.special)return pack(ones,a.special==="nan"?hidden>>1n:0n);
 if(!a.n)return sign;
 let k=floorLog2(a.n,a.d),min=1-bias,max=bias;
 if(k>max)return pack(ones,0n);
 if(k<min){
  const q=scaledRound(a.n,a.d,p-min);
  return q>=hidden?pack(1,0n):pack(0,q);
 }
 let q=scaledRound(a.n,a.d,p-k);
 if(q===hidden*2n){q=hidden;k++;}
 if(k>max)return pack(ones,0n);
 return pack(k+bias,q-hidden);
}
function decode(bits,width){
 const {p,e,bias}=formatInfo(width);bits=BigInt(bits);
 if(bits<0n||bits>=1n<<BigInt(width))throw Error("Bits fora do formato.");
 const binary=bits.toString(2).padStart(width,"0"),sign=Number(binary[0]),exp=Number(BigInt("0b"+binary.slice(1,1+e))),fraction=BigInt("0b"+binary.slice(1+e)),all=2**e-1;
 const kind=exp===all?(fraction===0n?"infinito":"NaN"):exp===0?(fraction===0n?"zero":"subnormal"):"normal";
 const power=kind==="normal"?exp-bias:kind==="subnormal"?1-bias:null;
 let exact=null;if(kind==="zero")exact=rational(0n);else if(power!==null){let n=(exp===0?fraction:(1n<<BigInt(p))+fraction)*(sign?-1n:1n),k=power-p;exact=k>=0?rational(n<<BigInt(k)):rational(n,1n<<BigInt(-k));}
 const dv=new DataView(new ArrayBuffer(width/8));if(width===32)dv.setUint32(0,Number(bits));else dv.setBigUint64(0,bits);const value=width===32?dv.getFloat32(0):dv.getFloat64(0);
 return {width,bits,hex:bits.toString(16).toUpperCase().padStart(width/4,"0"),binary,sign,exponentBits:binary.slice(1,1+e),fractionBits:binary.slice(1+e),exp,bias,power,kind,exact,value,hiddenBit:kind==="normal"?1:kind==="subnormal"||kind==="zero"?0:null};
}
function scientific(r,digits=12){
 if(!r||!r.n)return r?"0":"—";
 const n=abs(r.n),d=r.d;let e=n.toString().length-d.toString().length;
 if(e>=0?n<d*10n**BigInt(e):n*10n**BigInt(-e)<d)e--;
 const k=digits-1-e;let q=k>=0?n*10n**BigInt(k)/d:n/(d*10n**BigInt(-k));
 const s=q.toString().padStart(digits,"0");return (r.n<0n?"-":"")+s[0]+"."+s.slice(1)+"e"+(e>=0?"+":"")+e;
}
function encode(raw,width){const a=input(raw),r=decode(bitsOf(raw,width),width);
 if(!a.special&&r.exact){const n=a.negative?-a.n:a.n;const diff=rational(r.exact.n*a.d-n*r.exact.d,r.exact.d*a.d);r.error=rational(abs(diff.n),diff.d);r.signedError=diff;r.relative=n?rational(r.error.n*a.d,r.error.d*abs(n)):null;r.exactMatch=diff.n===0n;}
 return r;
}
function fromHex(raw,width){formatInfo(width);const s=String(raw).trim().replace(/^0x/i,"");if(!new RegExp("^[0-9a-fA-F]{"+(width/4)+"}$").test(s))throw Error("Informe exatamente "+width/4+" dígitos hexadecimais.");return decode(BigInt("0x"+s),width);}
function uncertainty({a,b,ua,ub,rho=0,k=2,op}){
 if(![a,b,ua,ub,rho,k].every(Number.isFinite)||ua<0||ub<0||rho<-1||rho>1||k<=0)throw Error("Use valores finitos, u≥0, −1≤ρ≤1 e k>0.");
 let y,ca,cb;switch(op){case "+":y=a+b;ca=1;cb=1;break;case "-":y=a-b;ca=1;cb=-1;break;case "*":y=a*b;ca=b;cb=a;break;case "/":if(b===0)throw Error("Denominador nulo.");y=a/b;ca=1/b;cb=-y/b;break;default:throw Error("Operação inválida.");}
 const A=ca*ua,B=cb*ub,u=Math.hypot(A+rho*B,Math.sqrt(Math.max(0,1-rho*rho))*B),U=k*u;
 if(![y,ca,cb,A,B,u,U,y-U,y+U].every(Number.isFinite))throw Error("Resultado fora da faixa numérica.");
 const notes=[];if(op==="/"&&Math.abs(b)<=k*ub)notes.push("A faixa b ± k·u(b) alcança zero; a aproximação linear pode ser inadequada.");
 if(op==="*"&&ua*ub>0.1*Math.max(u,Number.MIN_VALUE))notes.push("O termo de segunda ordem pode ser relevante; a aproximação linear pode subestimar a incerteza.");
 return {y,ca,cb,A,B,u,U,relative:y===0?null:u/Math.abs(y),lower:y-U,upper:y+U,covariance:rho*ua*ub,cross:2*rho*A*B,notes};
}
root.PMPrecision={encode,fromHex,scientific,uncertainty};
})(globalThis);