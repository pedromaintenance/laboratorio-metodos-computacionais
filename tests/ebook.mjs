import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import "../src/ebook-examples.js";
import "../src/unit4.js";
import "../src/matrix-engine.js";
const E=globalThis.PMEbook,U=globalThis.PMUnit4,M=globalThis.PMMatrix;
assert.equal(E.roots.length+E.matrix.length+E.unit4.length,30);
const close=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<=t,a+" != "+b);
const u=new Map();
for(const e of E.unit4){const r=U.solve(e[3],e[4]);assert.ok(r.rows.length);assert.ok(r.summary.every(x=>x[1]===null||typeof x[1]!=="number"||Number.isFinite(x[1])));u.set(e[0],r);}
close(u.get("u4-mmq8").summary[0][1],-.36);
close(u.get("u4-mmq8").summary[1][1],1.538181818181818);
close(u.get("u4-trap8").summary.at(-1)[1],7398);
close(u.get("u4-s1310").summary.at(-1)[1],4162.333333333333);
close(u.get("u4-s3812").summary.at(-1)[1],.5643975);
for(const e of E.matrix){const r=M.solve(e[4],e[5],["gauss","lu","jacobi","seidel"][e[3]],e[6],.001,e[8],e[7]);assert.ok(r.x.every(Number.isFinite),e[0]);if(e[3]<2)assert.ok(M.residual(e[4],e[5],r.x)<1e-9);}
const js=readFileSync(new URL("../index.html",import.meta.url),"utf8").split("<script>")[1].split("</script>")[0];let out;const self={postMessage:r=>out=r};const make=new Function("self",js.slice(js.indexOf("const iterations="),js.indexOf("const workerURL="))+";engine();return makeCode;")(self);
for(const e of E.roots){const p={f:e[4],phi:e[5],df:e[6],a:e[7],b:e[8],x0:e[9],eps:e[10],max:500};self.onmessage({data:{source:make(e[3],p),range:[p.a,p.b]}});assert.ok(out.success,e[0]);}
console.log("OK: 30 configurações do eBook, resultados de referência e resíduos dos sistemas diretos.");

for(const m of ["ng","lag"]){
 const p={points:[[-1,1],[0,1],[1,0]],target:.5};
 const d=U.interpolationDetails(m,p);
 assert.deepEqual(d.coefficients,[1,-.5,-.5]);
 close(d.targetValue,.625);
 close(d.maxNodeError,0);
}
