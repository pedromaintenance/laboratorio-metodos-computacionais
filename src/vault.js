/* Local experiment library. Stores drafts and exact input/code, not an executable snapshot. */
(function(root){
"use strict";
const DB="pm-lab-vault",STORE="experiments",SCHEMA="pm-lab-vault-v1",LIMIT=100,MAX=250000;
const rootFields=["f","phi","df","iter","a","b","x0","eps","max","digits","xmin","xmax"];
const matrixFields=["eps","max","stop","pivot","digits"];
const validString=(v,n)=>typeof v==="string"&&v.length<=n;
const finite=v=>typeof v==="number"&&Number.isFinite(v)&&Math.abs(v)<=1e100;
function validate(d){
 if(!d||d.schema!==SCHEMA||!["roots","matrix","unit4"].includes(d.kind)||!validString(d.title,120)||!d.title.trim()||!validString(d.id,100)||!/^[a-zA-Z0-9-]+$/.test(d.id)||!validString(d.date,40)||!Number.isFinite(Date.parse(d.date)))throw Error("Sessão inválida.");
 const p=d.payload;if(!p||(d.kind==="unit4"?!["mmq","mmqc","ng","lag","euler","rk4","trap","s13","s38"].includes(p.method):!Number.isInteger(p.method)||p.method<0||p.method>3)||!validString(p.code,50000)||!p.fields)throw Error("Dados do experimento inválidos.");
 if(d.kind==="roots"){if(p.schema!=="pm-lab-session-v1"||rootFields.some(k=>!validString(p.fields[k],10000)))throw Error("Campos de raízes inválidos.");}
 else if(d.kind==="unit4"){if(p.schema!=="pm-unit4-session-v1"||["points","target","f","a","b","n","y0","degree","quadMode"].some(k=>!validString(p.fields[k],k==="points"?100000:10000))||!["function","table"].includes(p.fields.quadMode))throw Error("Campos da Unidade 4 inválidos.");}
 else{const n=p.A?.length;if(p.schema!=="pm-matrix-session-v1"||!Number.isInteger(n)||n<2||n>8||!p.A.every(r=>Array.isArray(r)&&r.length===n&&r.every(finite))||!Array.isArray(p.b)||p.b.length!==n||!p.b.every(finite)||!Array.isArray(p.x0)||p.x0.length!==n||!p.x0.every(finite)||matrixFields.some(k=>!validString(p.fields[k],100))||!["both","step","fixed"].includes(p.fields.stop))throw Error("Campos matriciais inválidos.");}
 if(JSON.stringify(d).length>MAX)throw Error("Sessão muito grande.");return d;
}
function create(kind,title,payload,id,date){return validate({schema:SCHEMA,id:id||crypto.randomUUID(),kind,title:title.trim().slice(0,120),date:date||new Date().toISOString(),payload});}
let dbPromise;
function db(){if(!root.indexedDB)return Promise.reject(Error("IndexedDB indisponível neste navegador."));if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE,{keyPath:"id"});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error("Banco bloqueado por outra aba."));}).catch(e=>{dbPromise=null;throw e;});return dbPromise;}
async function transact(mode,fn){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction(STORE,mode),s=t.objectStore(STORE);let value;try{fn(s,v=>value=v);}catch(e){t.abort();reject(e);}t.oncomplete=()=>resolve(value);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error("Transação cancelada."));});}
const list=()=>transact("readonly",(s,set)=>{const r=s.getAll();r.onsuccess=()=>set(r.result.sort((a,b)=>b.date.localeCompare(a.date)));});
const get=id=>transact("readonly",(s,set)=>{const r=s.get(id);r.onsuccess=()=>set(r.result||null);});
const remove=id=>transact("readwrite",s=>s.delete(id));
async function save(d){validate(d);return transact("readwrite",(s,set)=>{const r=s.count();r.onsuccess=()=>{if(r.result>=LIMIT){const exists=s.get(d.id);exists.onsuccess=()=>{if(!exists.result){set(false);return;}s.put(d);set(true);};}else{s.put(d);set(true);}};}).then(ok=>{if(!ok)throw Error("Limite de 100 sessões. Exclua uma sessão antes de salvar outra.");return d;});}
function exportFile(d){validate(d);const blob=new Blob([JSON.stringify(d,null,2)],{type:"application/json"}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="pm-experimento-"+d.id+".json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
async function importFile(file){if(!file||file.size>MAX*4)throw Error("Selecione um JSON de sessão válido.");const d=validate(JSON.parse(await file.text()));return save(create(d.kind,d.title,d.payload));}
async function loadRequested(kind,restore,status){const id=new URLSearchParams(location.search).get("session");if(!id)return;try{const d=await get(id);if(!d||d.kind!==kind)throw Error("Sessão não encontrada neste dispositivo.");validate(d);restore(d.payload);status.textContent="Sessão recuperada: "+d.title+". Execute novamente para recalcular.";const u=new URL(location.href);u.searchParams.delete("session");history.replaceState(null,"",u);}catch(e){status.textContent=e.message;}}
root.PMVault={validate,create,list,get,save,remove,exportFile,importFile,loadRequested,SCHEMA,LIMIT};
})(globalThis);