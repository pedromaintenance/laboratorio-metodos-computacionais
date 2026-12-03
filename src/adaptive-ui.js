/* Adaptive Studio — local UI, common export and SVG helpers. */
(function(root){"use strict";
const A=root.PMAdaptive,P=root.PMUnit4,{panel,grid,field,num,button,metrics,table,outputs,plot,el}=root.PMSpectralUI.helpers;
function mount(host){
 const d=panel(host,"adaptiveLab","Pesquisa · integração e RK4 adaptativos","Experimentos complementares ao eBook. A tolerância controla estimativas locais, não garante um limite rigoroso para o erro global.");
 const controls=el("div",null,"actions"),sTab=button("Simpson adaptativo"),rTab=button("RK4 adaptativo");controls.append(sTab,rTab);d.append(controls);
 const sBox=el("div"),rBox=el("div");d.append(sBox,rBox);rBox.hidden=true;
 const g=grid(sBox),sf=field(g,"Integrando f(x)","exp(x)"),sa=field(g,"Limite a",0),sb=field(g,"Limite b",1),st=field(g,"Tolerância absoluta",1e-8),sd=field(g,"Profundidade máxima",20),sp=field(g,"Máximo de painéis",4096),sr=field(g,"Referência numérica (opcional)","1.718281828459045");
 const sRun=button("Integrar adaptativamente","adaptiveSimpsonRun");sBox.append(sRun);
 const h=grid(rBox),rf=field(h,"EDO y′ = f(x,y)","y"),ra=field(h,"x inicial",0),rb=field(h,"x final",1),ry=field(h,"y inicial",1),rt=field(h,"Tolerância absoluta",1e-8),rr=field(h,"Tolerância relativa",1e-6),rh=field(h,"Passo inicial (magnitude)",1),rm=field(h,"Máximo de tentativas",2000),ref=field(h,"Referência y(x) opcional","exp(x)");
 const rRun=button("Resolver EDO adaptativamente","adaptiveRKRun");rBox.append(rRun);
 const o=outputs(d,"adaptiveOutput","pm-adaptativo"),state={mode:"simpson"};
 const label={accepted:"Aceito",rejected:"Rejeitado",split:"Subdividido",limit:"Limite"};
 const expr=(i,allowY=false)=>{if(!allowY&&/\by\b/.test(i.value))throw Error("Use somente x nesta expressão.");return P.expr(i.value).f;};
 function change(mode){state.mode=mode;sBox.hidden=mode!=="simpson";rBox.hidden=mode!=="rk";sTab.classList.toggle("active",mode==="simpson");rTab.classList.toggle("active",mode==="rk");o.reset();}
 sTab.id="adaptiveSimpsonTab";rTab.id="adaptiveRKTab";sTab.onclick=()=>change("simpson");rTab.onclick=()=>change("rk");change("simpson");
 sRun.onclick=()=>{o.reset();try{
  const f=expr(sf),a=num(sa),b=num(sb),tol=num(st),maxDepth=num(sd),maxPanels=num(sp),reference=sr.value.trim()?num(sr):null,r=A.simpson(f,a,b,{tol,maxDepth,maxPanels});
  metrics(o.out,[["Estado",r.success?"Estimativa atendida":"Limite atingido"],["Integral",r.value],["Erro estimado",r.error],["Erro absoluto de referência",reference===null?null:Math.abs(r.value-reference)],["Avaliações",r.evaluations],["Painéis finais",r.leaves.length],["Subdivisões",r.split],["Painéis limitados",r.limited]]);
  const curve=Array.from({length:201},(_,i)=>{const x=a+(b-a)*i/200;return [x,f(x)];}).filter(v=>v.every(Number.isFinite));plot(o.chart,curve,"x","f(x)");
  plot(o.chart,r.leaves.map(p=>[(p[0]+p[1])/2,Math.abs(p[1]-p[0])]),"Centro do painel","Largura do painel",true);
  table(o.t,["Painel a","Painel b","Contribuição","Erro estimado"],r.leaves.slice(0,20));
  o.finish(["Profundidade","a","b","Integral corrigida","Erro estimado","Tolerância local","Estado"],r.rows.map(q=>[...q.slice(0,6),label[q[6]]]),A.simpsonCode(sf.value,a,b,tol,maxDepth,maxPanels),(r.success?"Estimativas locais atendidas.":"Limite atingido: resultado parcial em precisão, sem garantia de tolerância.")+" A regra pode não detectar picos estreitos, singularidades ou oscilações não amostradas. A tabela resumida mostra os primeiros 20 painéis finais.");
 }catch(e){o.reset();o.st.textContent=e.message;}};
 rRun.onclick=()=>{o.reset();try{
  const f=expr(rf,true),a=num(ra),b=num(rb),y0=num(ry),atol=num(rt),rtol=num(rr),h0=num(rh),maxAttempts=num(rm),r=A.adaptiveRK(f,a,b,y0,{atol,rtol,h0,maxAttempts});
  const reference=ref.value.trim()?expr(ref):null,errors=reference?r.data.map(([x,y])=>Math.abs(y-reference(x))):null;
  if(errors&&!errors.every(Number.isFinite))throw Error("Referência não finita nos pontos calculados.");
  metrics(o.out,[["Estado",r.success?"Intervalo concluído":r.reason==="resolution"?"Limite de resolução":"Limite de tentativas"],["x alcançado",r.x],["y final",r.y],["Aceitos",r.accepted],["Rejeitados",r.rejected],["Avaliações de f",r.evaluations],["Erro máx. de referência",errors?Math.max(...errors):null]]);
  plot(o.chart,r.data,"x","y(x)");plot(o.chart,r.rows.map(q=>[q[0],Math.abs(q[2])]),"Tentativa","Magnitude do passo",true);
  table(o.t,["x aceito","y aproximado","Erro de referência"],r.data.slice(0,20).map(([x,y],i)=>[x,y,errors?errors[i]:null]));
  o.finish(["Tentativa","x","h","y anterior","Candidato","Erro estimado","Orçamento","Razão","Estado"],r.rows.map(q=>[...q.slice(0,8),label[q[8]]]),A.rkCode(rf.value,a,b,y0,atol,rtol,h0,maxAttempts),(r.success?"Intervalo concluído.":"Integração interrompida antes do fim.")+" RK4 por duplicação de passo e correção de Richardson; 12 avaliações por tentativa. A estimativa local não garante erro global nem estabilidade para EDO rígida. A tabela resumida mostra os primeiros 20 pontos aceitos.");
 }catch(e){o.reset();o.st.textContent=e.message;}};
}
root.PMAdaptiveUI={mount};
})(globalThis);