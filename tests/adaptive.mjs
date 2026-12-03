import assert from "node:assert/strict";
import {writeFileSync,mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {execFileSync} from "node:child_process";
import "../src/unit4.js";
import "../src/adaptive.js";
const A=globalThis.PMAdaptive,close=(a,b,t=1e-10)=>assert.ok(Math.abs(a-b)<=t,a+" != "+b);
const s=A.simpson(Math.exp,0,1,{tol:1e-10});
assert.ok(s.success);close(s.value,Math.expm1(1));assert.ok(s.error<=1e-10);assert.equal(s.evaluations,3+2*s.rows.length);assert.equal(s.leaves.length,s.split+1);
const q=A.simpson(x=>x**3,0,1);close(q.value,.25);assert.equal(q.evaluations,5);
close(A.simpson(Math.exp,1,0,{tol:1e-10}).value,-Math.expm1(1));
const limited=A.simpson(Math.exp,0,1,{tol:1e-14,maxPanels:1});assert.equal(limited.success,false);assert.equal(limited.limited,1);
const loose=A.simpson(Math.exp,0,1,{tol:1e-3});assert.ok(s.evaluations>loose.evaluations);
assert.throws(()=>A.simpson(Math.log,-1,1));assert.throws(()=>A.simpson(Math.exp,0,1,{tol:0}));
const f=(x,y)=>y,params={atol:1e-10,rtol:1e-10,h0:1},r=A.adaptiveRK(f,0,1,1,params);
assert.ok(r.success);close(r.x,1);close(r.y,Math.E,1e-8);assert.ok(r.rejected>0);assert.equal(r.evaluations,12*r.rows.length);assert.equal(r.accepted+r.rejected,r.rows.length);assert.ok(r.rows.filter(q=>q[8]==="accepted").every(q=>q[7]<=1));
const back=A.adaptiveRK(f,1,0,Math.E,params);assert.ok(back.success);close(back.x,0);close(back.y,1,1e-8);
const constant=A.adaptiveRK(()=>0,0,1,3,{h0:.1});assert.ok(constant.success);close(constant.y,3);
const early=A.adaptiveRK(f,0,1,1,{...params,maxAttempts:1});assert.equal(early.success,false);assert.equal(early.x,0);
assert.throws(()=>A.adaptiveRK(f,0,1,1,{h0:0}));assert.throws(()=>A.adaptiveRK(()=>NaN,0,1,1));
const dir=mkdtempSync(join(tmpdir(),"pm-adaptive-"));
try{
 const run=source=>{const file=join(dir,"main.c"),out=join(dir,"main");writeFileSync(file,source);execFileSync("gcc",["-std=c99",file,"-lm","-o",out]);return execFileSync(out,{encoding:"utf8"});};
 const a=run(A.simpsonCode("exp(x)",0,1,1e-10));close(Number(a.match(/Integral=([^\s]+)/)[1]),s.value);
 const b=run(A.rkCode("y",0,1,1,params.atol,params.rtol,params.h0));close(Number(b.match(/ y=([^\s]+)/)[1]),r.y,1e-9);
}finally{rmSync(dir,{recursive:true,force:true});}
console.log("OK: Simpson e RK4 adaptativos, estimativas locais, limites, integração reversa e 2 modelos C.");
