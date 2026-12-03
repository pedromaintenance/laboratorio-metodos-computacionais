/* Install/update/offline status; no dependency on optional CDN resources. */
(function(){
"use strict";
const mk=(tag,t)=>{const e=document.createElement(tag);if(t)e.textContent=t;return e;};
let prompt=null,registration=null,refreshing=false;
const panel=mk("details");panel.className="pm-tools pm-pwa";
const summary=mk("summary","Aplicativo e acesso offline");const status=mk("p");status.setAttribute("role","status");const help=mk("p","O núcleo local inclui as quatro bancadas, algoritmos, gráficos alternativos, glossário, questões e editor empacotado. Bibliotecas externas de geometria 3D, Excel e matemática simbólica podem exigir internet. O compilador C real é grande e não integra o cache obrigatório.");
const actions=mk("div");actions.className="actions";const install=mk("button","Instalar aplicativo"),update=mk("button","Aplicar atualização"),check=mk("button","Verificar cache");install.type=update.type=check.type="button";install.hidden=update.hidden=true;actions.append(install,update,check);panel.append(summary,status,help,actions);document.querySelector("header")?.after(panel);
const prefix="pm-computational-lab-";
async function inspect(){const connection=navigator.onLine?"Conectado":"Sem conexão";if(!("serviceWorker" in navigator)||!window.isSecureContext){status.textContent=connection+" · instalação offline indisponível neste contexto.";return;}
 try{const worker=registration?.active;if(!worker){status.textContent=connection+" · preparando cache inicial; mantenha a conexão até concluir.";return;}const names=(await caches.keys()).filter(x=>x.startsWith(prefix));let complete=false,count=0;for(const name of names){const cache=await caches.open(name),base=registration.scope;const r=await cache.match(new URL("precache.json",base).href);if(!r)continue;const files=await r.json();if(!Array.isArray(files))continue;const checks=await Promise.all(files.map(p=>cache.match(new URL(p,base).href)));if(checks.every(Boolean)){complete=true;count=files.length;break;}}status.textContent=connection+" · "+(complete?"Núcleo offline pronto ("+count+" arquivos).":"Cache ainda incompleto. Reconecte e recarregue.");}
 catch(e){status.textContent=connection+" · não foi possível verificar o cache: "+e.message;}}
window.addEventListener("online",inspect);window.addEventListener("offline",inspect);check.onclick=inspect;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();prompt=e;install.hidden=false;});
install.onclick=async()=>{if(!prompt)return;try{await prompt.prompt();await prompt.userChoice;}finally{prompt=null;install.hidden=true;}};
window.addEventListener("appinstalled",()=>{prompt=null;install.hidden=true;status.textContent="Aplicativo instalado. Verifique o cache antes de sair da conexão.";});
function watch(){update.hidden=!registration?.waiting;registration?.addEventListener("updatefound",()=>{const w=registration.installing;w?.addEventListener("statechange",()=>{update.hidden=!registration.waiting;inspect();});});}
update.onclick=()=>{if(registration?.waiting&&confirm("Aplicar atualização e recarregar? Salve experimentos e sessões antes de continuar.")){refreshing=true;registration.waiting.postMessage({type:"PM_ACTIVATE"});}};
if("serviceWorker" in navigator&&window.isSecureContext){navigator.serviceWorker.addEventListener("controllerchange",()=>{if(refreshing)location.reload();else inspect();});navigator.serviceWorker.register("./sw.js",{scope:"./"}).then(r=>{registration=r;watch();inspect();return navigator.serviceWorker.ready;}).then(inspect).catch(e=>status.textContent="Não foi possível preparar acesso offline: "+e.message);}else inspect();
if(/iPhone|iPad|iPod/.test(navigator.userAgent)&&!navigator.standalone)help.append(document.createTextNode(" No iOS, use Compartilhar → Adicionar à Tela de Início."));
else help.append(document.createTextNode(" No Chrome/Edge, a instalação também pode aparecer no menu do navegador."));
})();