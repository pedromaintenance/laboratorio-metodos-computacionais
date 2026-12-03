import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import "../src/academy.js";
const P=globalThis.PMAcademy;
assert.equal(P.bank.length,80);
assert.equal(new Set(P.bank.map(q=>q.id)).size,80);
for(const m of P.methods)assert.equal(P.choose(m[0],32).length,4);
assert.equal(P.choose("matrix",32).length,16);
for(const q of P.bank){assert.ok(P.evaluate(q,q.answer),q.id);assert.equal(P.evaluate(q,""),false);}
assert.equal(P.numberAnswer("1,25"),1.25);assert.equal(P.numberAnswer("-2e-3"),-.002);assert.ok(Number.isNaN(P.numberAnswer("1+2")));
const qs=P.choose("all",80,()=>0),answers=Object.fromEntries(qs.map(q=>[q.id,q.answer]));
const g=P.grade(qs,answers);assert.equal(g.correct,80);assert.equal(P.grade(qs,{}).correct,0);
const mem=new Map(),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
for(let i=0;i<101;i++)P.appendHistory(storage,g);
assert.equal(P.readHistory(storage).length,100);assert.equal(P.metrics(P.readHistory(storage)).correct,8000);
P.recordExperiment(storage,{date:"2026-12-03",method:"Jacobi",key:"jacobi",summary:[["Resíduo",0]]});
assert.equal(P.readHistory(storage,P.EXP).length,1);
const html=P.reportHTML({method:"<script>alert(1)</script>",parameters:[["f","<x>"]],summary:[["Raiz",2]],columns:["k"],rows:[[0]],code:"if (x < 2) return 0;"});
assert.ok(html.includes("&lt;script&gt;"));assert.ok(html.includes("if (x &lt; 2)"));assert.ok(!html.includes("<script>alert"));
for(const path of ["index.html","matrizes.html","estudos.html","unidade4.html","fundamentos.html"]){const h=readFileSync(new URL("../"+path,import.meta.url),"utf8");const js=h.split("<script>")[1].split("</script>")[0];new Function(js);const ids=[...h.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);for(const m of js.matchAll(/\$\("([^"]+)"\)/g))assert.ok(ids.includes(m[1])||m[1]==="compareModern",m[1]);}
console.log("OK: 80 questões, 20 filtros, notas, histórico, relatório e sintaxe das cinco páginas.");
