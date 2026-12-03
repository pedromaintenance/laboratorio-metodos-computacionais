import assert from "node:assert/strict";
import {writeFileSync,mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {execFileSync} from "node:child_process";
import "../src/unit4.js";
import "../src/advanced.js";
const A=globalThis.PMAdvanced,P=globalThis.PMUnit4,close=(a,b,t=1e-10)=>assert.ok(Math.abs(a-b)<=t,a+" != "+b);
for(let n=2;n<=5;n++)for(let k=0;k<2*n;k++){const r=A.gauss(x=>x**k,-1,1,n);close(r.value,k%2?0:2/(k+1));assert.equal(r.evaluations,n);}
close(A.gauss(x=>x**4,1,0,3,2).value,-.2);
const comp=A.compare(x=>x**4,0,1,6,3,1,.2);assert.equal(comp.length,4);assert.equal(comp[0].evaluations,7);assert.equal(comp[3].evaluations,3);close(comp[3].error,0);
assert.throws(()=>A.compare(x=>x,0,1,5,3,1));
assert.throws(()=>A.gauss(Math.log,-2,-1,3));
assert.throws(()=>P.expr("z"));
close(P.expr("sin(z)+x*y",true).f(2,3,0),6);
const f=P.expr("z",true).f,g=P.expr("-y",true).f;
const r=A.coupled(f,g,0,Math.PI/2,1,0,100),e=A.coupled(f,g,0,Math.PI/2,1,0,100,"euler");
close(r.y,0,1e-8);close(r.z,-1,1e-8);assert.equal(r.evaluations,800);assert.equal(e.evaluations,200);
assert.ok(Math.hypot(r.y,r.z+1)<Math.hypot(e.y,e.z+1));
assert.ok(r.rows.every(row=>row.length===r.columns.length));assert.ok(e.rows.every(row=>row.length===e.columns.length));
const one=A.coupled(f,g,0,.1,1,0,1,"euler");close(one.y,1);close(one.z,-.1);
const back=A.coupled(f,g,Math.PI/2,0,0,-1,100);close(back.y,1,1e-8);close(back.z,0,1e-8);
assert.throws(()=>A.coupled(f,g,0,1,1,0,0));
const dir=mkdtempSync(join(tmpdir(),"pm-advanced-"));
try{
 const run=source=>{const file=join(dir,"main.c"),out=join(dir,"main");writeFileSync(file,source);execFileSync("gcc",["-std=c99",file,"-lm","-o",out]);return execFileSync(out,{encoding:"utf8"});};
 close(Number(run(A.gaussCode("x^4",0,1,3,1)).match(/Integral=([^\s]+)/)[1]),.2);
 for(const method of ["euler","rk4"]){const q=A.coupled(f,g,0,1,1,0,10,method),out=run(A.coupledCode("z","-y",0,1,1,0,10,method)).trim().split("\n").at(-1);close(Number(out.match(/ y=([^\s]+)/)[1]),q.y);close(Number(out.match(/ z=([^\s]+)/)[1]),q.z);}
}finally{rmSync(dir,{recursive:true,force:true});}
console.log("OK: Gauss-Legendre ordens 2–5, quadraturas comparadas, EDO acoplada Euler/RK4 e 3 modelos C nativos.");
