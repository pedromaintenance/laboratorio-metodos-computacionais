/* Spectral Studio: offline UI and exports. */
(function(root){
"use strict";
const P=root.PMSpectral;
const el=(tag,t,cls)=>{const e=document.createElement(tag);if(t!=null)e.textContent=t;if(cls)e.className=cls;return e;};
const fmt=v=>typeof v==="number"?(Number.isFinite(v)?String(Number(v.toPrecision(9))):"—"):String(v??"—");
function field(host,label,value,options){
 const l=el("label",label),i=el(options?"select":"input");
 if(options)for(const [v,t] of options){const o=el("option",t);o.value=v;i.append(o);}
 i.value=String(value);if(!options)i.inputMode="decimal";l.append(i);host.append(l);return i;
}
function num(i){const s=i.value.trim().replace(",",".");if(!s||!Number.isFinite(Number(s)))throw Error("Informe números finitos.");return Number(s);}
function button(t,id){const b=el("button",t);b.type="button";if(id)b.id=id;return b;}
function panel(host,id,title,description){
 const d=el("details",null,"pm-tools research-panel");d.id=id;d.append(el("summary",title),el("p",description,"muted"));host.prepend(d);return d;
}
function grid(host){const g=el("div",null,"research-fields");host.append(g);return g;}
function metrics(node,rows){node.replaceChildren();for(const [k,v] of rows){const d=el("div",null,"research-metric");d.append(el("small",k),el("strong",fmt(v)));node.append(d);}}
function table(node,headers,rows){
 const t=el("table"),h=t.createTHead().insertRow();headers.forEach(v=>h.append(el("th",v)));
 const b=t.createTBody();for(const row of rows){const r=b.insertRow();row.forEach(v=>r.insertCell().textContent=fmt(v));}node.replaceChildren(t);
}
function download(filename,content,type){const u=URL.createObjectURL(new Blob([content],{type})),a=el("a");a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function outputs(d,id,filename){
 const st=el("p",null,"muted");st.setAttribute("role","status");
 const out=el("div",null,"research-metrics");out.id=id;
 const chart=el("div",null,"spectral-chart");chart.hidden=true;
 const t=el("div",null,"research-vector spectral-table"),detail=el("details"),dt=el("div",null,"research-vector spectral-table");detail.append(el("summary","Tabela completa"),dt);
 const actions=el("div",null,"actions"),csv=button("Exportar CSV"),c=button("Baixar modelo C");csv.disabled=c.disabled=true;actions.append(csv,c);
 const codePanel=el("details"),code=el("textarea",null,"spectral-code");code.spellcheck=false;code.setAttribute("aria-label","Modelo C editável");codePanel.append(el("summary","Código C99 comentado"),code);
 d.append(st,out,chart,t,detail,actions,codePanel);let saved=null;
 csv.onclick=()=>{if(saved)download(filename+".csv",saved.map(r=>r.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(";")).join("\n"),"text/csv;charset=utf-8");};
 c.onclick=()=>download(filename+".c",code.value,"text/plain");
 return {st,out,chart,t,dt,code,reset(){saved=null;out.replaceChildren();chart.replaceChildren();chart.hidden=true;t.replaceChildren();dt.replaceChildren();code.value="";csv.disabled=c.disabled=true;st.textContent="";},finish(headers,rows,source,message){table(dt,headers,rows);saved=[headers,...rows];code.value=source;csv.disabled=c.disabled=false;st.textContent=message;}};
}
function plot(host,pts,xlabel,ylabel,stems=false){
 if(!pts.length||pts.some(p=>!p.every(Number.isFinite)))return;
 let xmin=Math.min(...pts.map(p=>p[0])),xmax=Math.max(...pts.map(p=>p[0])),ymin=Math.min(...pts.map(p=>p[1])),ymax=Math.max(...pts.map(p=>p[1]));
 if(stems)ymin=Math.min(0,ymin);if(xmin===xmax)xmax=xmin+1;if(ymin===ymax)ymax=ymin+1;
 const X=x=>60+275*(x-xmin)/(xmax-xmin),Y=y=>210-175*(y-ymin)/(ymax-ymin),ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");
 svg.setAttribute("viewBox","0 0 350 252");svg.setAttribute("role","img");svg.setAttribute("aria-label",xlabel+" × "+ylabel);
 function add(tag,attrs,t){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(t!=null)e.textContent=t;svg.append(e);}
 for(let i=0;i<=4;i++){const x=xmin+(xmax-xmin)*i/4,y=ymin+(ymax-ymin)*i/4;add("line",{x1:X(x),x2:X(x),y1:35,y2:210,stroke:"#303A46"});add("line",{x1:60,x2:335,y1:Y(y),y2:Y(y),stroke:"#303A46"});add("text",{x:X(x),y:225,fill:"#AAB4C0","font-size":9,"text-anchor":"middle"},Number(x.toPrecision(4)));add("text",{x:55,y:Y(y)+3,fill:"#AAB4C0","font-size":9,"text-anchor":"end"},Number(y.toPrecision(4)));}
 add("text",{x:200,y:245,fill:"#AAB4C0","font-size":10,"text-anchor":"middle"},xlabel);add("text",{x:60,y:12,fill:"#AAB4C0","font-size":10},ylabel);
 if(stems){pts.forEach(p=>add("line",{x1:X(p[0]),x2:X(p[0]),y1:Y(0),y2:Y(p[1]),stroke:"#D4AF37","stroke-width":1.4}));}
 else add("polyline",{points:pts.map(p=>X(p[0])+","+Y(p[1])).join(" "),fill:"none",stroke:"#82B8EF","stroke-width":1.5});
 host.append(svg);host.hidden=false;
}
function mountFFT(host){
 const d=panel(host,"fftLab","Pesquisa · FFT e análise de vibrações","Sinal sintético ou amostras uniformes digitadas. Amplitude de pico unilateral, não PSD nem diagnóstico de falhas.");
 const g=grid(d),mode=field(g,"Fonte","synthetic",[["synthetic","Gerador de dois tons"],["samples","Amostras digitadas"]]),fs=field(g,"Taxa de amostragem (Hz)",1024),w=field(g,"Janela","hann",[["hann","Hann periódica"],["rect","Retangular"]]),dc=field(g,"Remover média","yes",[["yes","Sim"],["no","Não"]]);
 const synth=grid(d),n=field(synth,"Amostras N",1024,[256,512,1024,2048,4096].map(v=>[v,v])),f1=field(synth,"Frequência 1 (Hz)",32),a1=field(synth,"Amplitude 1",2),f2=field(synth,"Frequência 2 (Hz)",96),a2=field(synth,"Amplitude 2",.5);
 const l=el("label","Amostras: uma por linha ou separadas por ; (N em potência de dois)"),samples=el("textarea",null,"spectral-code");samples.rows=5;samples.placeholder="1\n0\n-1\n0";l.append(samples);l.hidden=true;d.append(l);
 mode.onchange=()=>{synth.hidden=mode.value!=="synthetic";l.hidden=!synth.hidden;};
 const run=button("Calcular FFT","fftRun");d.append(run);const o=outputs(d,"fftOutput","pm-fft");
 run.onclick=()=>{o.reset();try{
 const rate=num(fs);if(rate<=0)throw Error("Taxa deve ser positiva.");let x;
 if(mode.value==="synthetic"){const count=num(n),f=num(f1),g=num(f2),a=num(a1),b=num(a2);if(f<0||g<0||f>=rate/2||g>=rate/2)throw Error("No gerador, frequências devem estar em [0, Nyquist).");x=Array.from({length:count},(_,i)=>a*Math.sin(2*Math.PI*(f/rate)*i)+b*Math.sin(2*Math.PI*(g/rate)*i));}
 else{x=samples.value.trim().split(/[;\n\r]+/).filter(v=>v.trim()).map(v=>Number(v.trim().replace(",",".")));}
 const win=w.value,remove=dc.value==="yes",r=P.spectrum(x,rate,{window:win,removeMean:remove});
 metrics(o.out,[["Amostras",r.n],["Resolução (Hz)",r.resolution],["Nyquist (Hz)",r.nyquist],["Média original",r.mean],["RMS original",r.rms],["Ganho coerente",r.gain],["Maior bin não DC (Hz)",r.highest?.[1]],["Amplitude desse bin",r.highest?.[2]]]);
 plot(o.chart,x.map((v,i)=>[i/rate,v]),"Tempo (s)","Sinal original");plot(o.chart,r.rows.map(v=>[v[1],v[2]]),"Frequência (Hz)","Amplitude de pico",true);
 table(o.t,["Bin","Frequência (Hz)","Amplitude"],r.peaks.map(v=>v.slice(0,3)));
 o.finish(["Bin","Hz","Amplitude","Real","Imaginário","Fase (rad)"],r.rows,P.fftCode(x,rate,win,remove),"Cálculo concluído. A janela Hann reduz vazamento, mas alarga picos. O ganho corrige tons alinhados e isolados; fora dos bins os resultados são aproximações. O maior bin pode ser ruído numérico. Aliasing não é corrigido.");
 }catch(e){o.st.textContent=e.message;}};
}
function mountEigen(host,get){
 const d=panel(host,"eigenLab","Pesquisa · autovalores e autovetores","Rotações de Jacobi para matrizes reais simétricas. Não é Gauss-Jacobi de sistemas lineares. Não cobre matrizes gerais nem problemas generalizados Kφ=λMφ.");
 const g=grid(d),mode=field(g,"Matriz","example",[["example","Exemplo massa-mola (2×2)"],["current","Matriz A atual"]]),eps=field(g,"Tolerância normalizada",1e-12),max=field(g,"Limite de rotações",500);
 const run=button("Calcular autovalores","eigenRun");d.append(run);const o=outputs(d,"eigenOutput","pm-autovalores");
 run.onclick=()=>{o.reset();try{
 const example=mode.value==="example",A=example?[[2,-1],[-1,2]]:get().A,e=num(eps),m=num(max),r=P.symmetricEigen(A,{eps:e,max:m});
 metrics(o.out,[["Estado",r.converged?"Convergiu":"Limite de rotações"],["Rotações",r.rotations],["Maior resíduo normalizado",r.maxResidual],["Erro de ortogonalidade",r.orthogonality],["Menor λ",r.pairs[0].lambda],["Maior λ",r.pairs.at(-1).lambda]]);
 const heads=["λ",...A.map((_,i)=>"v"+(i+1)),"Resíduo normalizado",...(example?["ω (rad/s)"]:[])];table(o.t,heads,r.pairs.map(p=>[p.lambda,...p.v,p.residual,...(example?[Math.sqrt(Math.max(0,p.lambda))]:[])]));
 plot(o.chart,r.history.map(q=>[q[0],Math.log10(Math.max(q[1],1e-16))]),"Rotação","log10 máx. fora diagonal");
 o.finish(["Rotação","Máx. normalizado fora diagonal","p","q"],r.history,P.eigenCode(A,e,m),(r.converged?"Cálculo concluído.":"Limite atingido; solução não confirmada.")+" Autovetores têm sinal arbitrário; valores repetidos admitem bases diferentes. Frequências só são exibidas no exemplo com matriz de massa identidade e unidades coerentes.");
 }catch(e){o.st.textContent=e.message;}};
}
root.PMSpectralUI={mountFFT,mountEigen,helpers:{el,fmt,field,num,button,panel,grid,metrics,table,outputs,plot}};
})(globalThis);