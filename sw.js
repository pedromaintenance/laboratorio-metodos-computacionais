/* Build substitutes the revision. Only this application's same-origin assets are cached. */
const VERSION="__PM_BUILD_ID__",PREFIX="pm-computational-lab-",CACHE=PREFIX+VERSION;
const scope=new URL(self.registration.scope);
const url=p=>new URL(p,scope).href;
let known=null;
async function inventory(cache){if(!known){const r=await cache.match(url("precache.json"));if(!r)throw Error("Inventário indisponível");known=new Set((await r.json()).map(url));}return known;}
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{const response=await fetch(url("precache.json"),{cache:"reload"});if(!response.ok)throw Error("Inventário indisponível");const list=await response.clone().json();if(!Array.isArray(list)||!list.includes("index.html")||!list.includes("estudos.html")||!list.includes("matrizes.html")||!list.includes("unidade4.html")||!list.includes("fundamentos.html"))throw Error("Inventário incompleto");
 await cache.addAll(list.map(p=>new Request(url(p),{cache:"reload"})));await cache.put(url("precache.json"),response);known=new Set(list.map(url));
 }catch(e){await caches.delete(CACHE);throw e;}
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener("message",event=>{if(event.data?.type==="PM_ACTIVATE")self.skipWaiting();});
self.addEventListener("fetch",event=>{
 const req=event.request,u=new URL(req.url);if(req.method!=="GET"||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE),assets=await inventory(cache);const clean=new URL(u.href);clean.search="";clean.hash="";if(clean.pathname===scope.pathname)clean.pathname+="index.html";
 if(assets.has(clean.href)){const saved=await cache.match(clean.href);if(saved)return saved;}
 try{return await fetch(req);}catch(e){if(req.mode==="navigate")return new Response("Página não disponível offline. Abra uma das bancadas salvas.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});throw e;}
 })());
});