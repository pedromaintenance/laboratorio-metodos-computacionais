import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import "../src/vault.js";
const V=globalThis.PMVault;
const fields=Object.fromEntries(["f","phi","df","iter","a","b","x0","eps","max","digits","xmin","xmax"].map(k=>[k,"1"]));
const roots={schema:"pm-lab-session-v1",method:3,fields,code:"double f(double x){return x*x-5;}"};
const matrix={schema:"pm-matrix-session-v1",method:2,A:[[4,1],[2,5]],b:[6,12],x0:[0,0],fields:{eps:"1e-8",max:"100",stop:"both",pivot:"1e-12",digits:"6"},code:"int main(void){return 0;}"};
const date="2026-12-03T00:00:00Z";
for(const [kind,payload] of [["roots",roots],["matrix",matrix]]){const d=V.create(kind,"Teste",payload,"test-"+kind,date);assert.deepEqual(V.validate(JSON.parse(JSON.stringify(d))).payload,payload);}
assert.throws(()=>V.create("matrix","Teste",{...matrix,A:[[1,2],[3]]},"bad",date));
assert.throws(()=>V.create("matrix","Teste",{...matrix,b:[1,Infinity]},"bad",date));
assert.throws(()=>V.create("roots","Teste",{...roots,method:4},"bad",date));
assert.throws(()=>V.create("roots","Teste",{...roots,code:"a".repeat(50001)},"bad",date));
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const manifest=JSON.parse(read("manifest.webmanifest"));assert.equal(manifest.scope,"./");assert.equal(manifest.start_url,"./index.html");assert.equal(manifest.display,"standalone");assert.ok(manifest.icons.some(i=>i.sizes==="192x192"));assert.ok(manifest.icons.some(i=>i.sizes==="512x512"));
new Function(read("sw.js"));new Function(read("src/pwa.js"));
for(const p of ["index.html","matrizes.html","estudos.html"]){const html=read(p);assert.ok(html.includes('href="./manifest.webmanifest"'));assert.ok(html.includes('src="./src/pwa.js"'));assert.ok(html.includes('src="./src/vault.js"'));new Function(html.split("<script>")[1].split("</script>")[0]);}
console.log("OK: sessões de raízes e matrizes, rejeição de dados inválidos, manifesto e integração PWA.");
