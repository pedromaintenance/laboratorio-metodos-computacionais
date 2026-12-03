/* One disposable worker per compilation. No host filesystem or environment is exposed to the compiled program. */
let busy=false;
self.onmessage=async ({data})=>{
 if(busy)return;busy=true;
 let phase="compile";const started=performance.now();
 const send=(type,extra={})=>self.postMessage({type,...extra});
 try{
  if(typeof data?.source!=="string"||!data.source.trim()||data.source.length>50000||typeof data.stdin!=="string"||data.stdin.length>16000)throw Error("Código ou entrada inválidos.");
  const {compile}=await import("../compiler/browsercc/index.js");
  const {module,compileOutput}=await compile({source:data.source,fileName:"main.c",flags:["-x","c","-std=c99","-O0","-Wall","-Wextra","-lm","-Wl,--max-memory=67108864"]});
  send("diagnostics",{text:String(compileOutput||"").slice(0,32000)});
  if(!module){send("done",{ok:false,phase,elapsed:performance.now()-started});return;}
  // Reject imports outside the WASI interface, before instantiation.
  if(WebAssembly.Module.imports(module).some(i=>i.module!=="wasi_snapshot_preview1"||i.kind!=="function"))throw Error("Importação WebAssembly não permitida.");
  send("compiled",{elapsed:performance.now()-started});phase="run";
  const {WASI,File,OpenFile,ConsoleStdout}=await import("../compiler/wasi.js");
  const decoders=[new TextDecoder(),new TextDecoder()];let bytes=0;
  const output=(index,chunk)=>{bytes+=chunk.byteLength;if(bytes>65536)throw Error("Limite de saída (64 KiB) atingido.");const text=decoders[index].decode(chunk,{stream:true});if(text)send("output",{stream:index===0?"stdout":"stderr",text});};
  const fds=[new OpenFile(new File(new TextEncoder().encode(data.stdin))),new ConsoleStdout(c=>output(0,c)),new ConsoleStdout(c=>output(1,c))];
  const wasi=new WASI(["main.c"],[],fds);
  const instance=await WebAssembly.instantiate(module,{wasi_snapshot_preview1:wasi.wasiImport});
  const code=wasi.start(instance);
  decoders.forEach((d,i)=>{const text=d.decode();if(text)send("output",{stream:i===0?"stdout":"stderr",text});});
  send("done",{ok:code===0||code===undefined,phase,exitCode:code??0,elapsed:performance.now()-started});
 }catch(e){send("failure",{phase,text:String(e?.message||e).slice(0,4000)});}
};