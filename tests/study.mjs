import assert from "node:assert/strict";
import "../src/study.js";
import "../src/matrix-engine.js";
const P=globalThis.PMStudy,E=globalThis.PMMatrix;
assert.equal(Object.keys(P.diagrams).length,8);
for(const [name,flow] of Object.entries(P.diagrams)){assert.ok(flow[1].length>=6,name);assert.ok(flow[2].startsWith("flowchart TD"),name);}
assert.deepEqual(P.matrixFromRows([[4,"1,5",6],[2,5,12]]),{A:[[4,1.5],[2,5]],b:[6,12]});
for(const bad of [[[1,2],[3,4]],[[1,2,3],[4,5,null]],[[1,2,3],[4,5,"=2+2"]],[[1,2,3],[4,5,Infinity]]])assert.throws(()=>P.matrixFromRows(bad));
assert.ok(P.matching([["pivô","eliminar"],["derivada","tangente"]],"pivo").has("pivô"));
assert.equal(P.matching([["pivô","eliminar"]],"tangente").size,0);
const config={A:[[4,1],[2,5]],b:[6,12],x0:[0,0],eps:1e-8,max:100,stop:"both",tol:1e-12};
for(const method of ["gauss","lu","jacobi","seidel"]){const r=E.solve(config.A,config.b,method,config.x0,config.eps,config.max,config.stop,config.tol);assert.ok(r.success);const sheets=new Map(P.resultSheets(config,r,null));assert.deepEqual(sheets.get("Matriz").slice(1),[[4,1,6],[2,5,12]]);assert.ok(sheets.has("Resultado"));assert.ok(sheets.has(method==="gauss"||method==="lu"?"Operações":"Iterações"));if(method==="lu")for(const k of ["L","U","P"])assert.ok(sheets.has(k));}
console.log("OK: oito fluxos, matriz e validação de células, pesquisa sem acentos, estrutura Excel dos quatro métodos.");
