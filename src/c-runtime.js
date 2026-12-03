/* C Runtime UI, shared by both benches. The numerical result panels are deliberately independent. */
(function(root){
"use strict";
const limits={source:50000,stdin:16000,compile:180000,run:5000};
function mount(host,getSource){
 const mk=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
 const panel=mk("details",null,"pm-tools pm-runtime"),summary=mk("summary","Compilador C real · Clang / WebAssembly (experimental)");
 const intro=mk("p","Compila o código atual em C99 e executa o binário no navegador. Primeira execução: download pesado do compilador (cerca de 95 MB sem compressão). Não envia o código a um servidor de compilação. O terminal não altera as tabelas e os gráficos da bancada.");
 const label=mk("label","Entrada padrão (stdin) · valores para scanf");const input=mk("textarea");input.rows=3;input.maxLength=limits.stdin;input.placeholder="Ex.: 2 3";input.setAttribute("aria-label","Entrada padrão do programa");label.append(input);
 const actions=mk("div",null,"actions"),run=mk("button","Compilar e executar C99","primary"),stop=mk("button","Interromper"),clear=mk("button","Limpar terminal"),copy=mk("button","Copiar saída");for(const b of [run,stop,clear,copy])b.type="button";stop.disabled=true;actions.append(run,stop,clear,copy);
 const status=mk("p","Pronto para compilar.","pm-status");status.setAttribute("role","status");const title=mk("h3","Terminal · stdout / stderr"),term=mk("pre","", "pm-terminal");term.tabIndex=0;term.setAttribute("aria-label","Saída do compilador e programa");
 panel.append(summary,intro,label,actions,status,title,term,mk("small","Limites: 180 s para compilação/download, 5 s para execução, 64 KiB de saída e até 64 MiB de memória linear do programa. Sem arquivos do dispositivo, rede ou entrada interativa durante a execução. O próprio compilador pode consumir mais memória."));host.append(panel);
 let worker=null,timer=null,started=0;
 function append(text){term.textContent+=text;term.scrollTop=term.scrollHeight;}
 function finish(message){if(timer)clearTimeout(timer);timer=null;if(worker)worker.terminate();worker=null;run.disabled=false;stop.disabled=true;status.textContent=message;}
 function arm(ms,message){clearTimeout(timer);timer=setTimeout(()=>{append("\n[PM Lab] "+message+"\n");finish(message);},ms);}
 stop.onclick=()=>{if(worker){append("\n[PM Lab] Interrompido pelo usuário.\n");finish("Execução interrompida.");}};
 clear.onclick=()=>{term.textContent="";};
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(term.textContent);status.textContent="Saída copiada.";}catch{status.textContent="Selecione e copie a saída manualmente.";}};
 run.onclick=()=>{if(worker)return;try{
  const source=String(getSource()||"");if(!source.trim()||source.length>limits.source)throw Error("Informe código com até 50.000 caracteres.");
  if(!root.WebAssembly||!root.Worker)throw Error("WebAssembly ou Web Worker indisponível neste navegador.");
  term.textContent="$ clang -std=c99 -O0 -Wall -Wextra main.c -lm\n";status.textContent="Carregando e compilando…";run.disabled=true;stop.disabled=false;started=performance.now();
  const w=new Worker("./src/c-runtime-worker.js",{type:"module"});worker=w;
  w.onmessage=({data:d})=>{if(w!==worker)return;
   if(d.type==="diagnostics"&&d.text)append(d.text+"\n");
   if(d.type==="compiled"){append("[PM Lab] Compilação concluída. Executando…\n");status.textContent="Executando programa…";arm(limits.run,"Tempo de execução excedido.");}
   if(d.type==="output")append(d.text);
   if(d.type==="failure"){append("\n[PM Lab] "+d.phase+": "+d.text+"\n");finish("Falha na etapa "+(d.phase==="run"?"de execução":"de compilação")+".");}
   if(d.type==="done"){const seconds=((performance.now()-started)/1000).toFixed(2);append("\n[PM Lab] "+(d.phase==="compile"?"Compilação não concluída.":"Código de saída: "+d.exitCode)+" · "+seconds+" s\n");finish(d.ok?"Programa concluído.":d.phase==="compile"?"Verifique os diagnósticos de compilação.":"Programa terminou com código diferente de zero.");}
  };
  w.onerror=e=>{if(w!==worker)return;append("\n[PM Lab] "+(e.message||"Não foi possível carregar o worker.")+"\n");finish("Falha ao carregar compilador; confira a conexão e a memória disponível.");};
  arm(limits.compile,"Limite de tempo da compilação/download atingido.");w.postMessage({source,stdin:input.value});
 }catch(e){finish(e.message);append("\n[PM Lab] "+e.message+"\n");}};
 window.addEventListener("pagehide",()=>{if(worker)finish("Execução interrompida ao sair da página.");});
 return {stop:()=>finish("Execução interrompida.")};
}
root.PMCRuntime={mount,limits};
})(globalThis);