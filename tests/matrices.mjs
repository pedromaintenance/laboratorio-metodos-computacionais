import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {execFileSync} from "node:child_process";
import "../src/matrix-engine.js";
const E=globalThis.PMMatrix;
const html=readFileSync(new URL("../matrizes.html",import.meta.url),"utf8");
const js=html.split("<script>")[1].split("</script>")[0];
new Function(js);
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
assert.equal(new Set(ids).size,ids.length);
for(const m of js.matchAll(/\$\("([^"]+)"\)/g))assert.ok(ids.includes(m[1]),m[1]);
const cases=[
{A:[[10,-1,2],[-1,11,-1],[2,-1,10]],b:[6,22,-10],x:[1,2,-1]},
{A:[[4,1],[2,5]],b:[6,12],x:[1,2]},
{A:[[10,-1,2,0],[-1,11,-1,3],[2,-1,10,-1],[0,3,-1,8]],b:[6,25,-11,15],x:[1,2,-1,1]}];
const methods=["gauss","lu","jacobi","seidel"];
const tmp=mkdtempSync(join(tmpdir(),"pm-matrix-"));
try{
 for(const c of cases)for(const m of methods){
 const r=E.solve(c.A,c.b,m,Array(c.A.length).fill(0),1e-8,300);
 assert.ok(r.success,m);assert.ok(r.residual<1e-7,m);
 assert.ok(Math.max(...r.x.map((v,i)=>Math.abs(v-c.x[i])))<1e-6,m);
 const src=E.cCode(c.A,c.b,m,Array(c.A.length).fill(0),1e-8,300,"both");
 const file=join(tmp,"test.c"),exe=join(tmp,"test");
 writeFileSync(file,src);execFileSync("gcc",["-std=c99",file,"-lm","-o",exe]);
 const out=execFileSync(exe,{encoding:"utf8"}),values=[...out.matchAll(/x\[\d+\] = ([^\s]+)/g)].map(x=>Number(x[1]));
 assert.equal(values.length,c.x.length,m);assert.ok(values.every((v,i)=>Math.abs(v-c.x[i])<1e-6),m);
 }
 const A=[[0,2,1],[1,0,2],[4,1,3]],x=[1,2,3],b=E.matvec(A,x),r=E.solve(A,b,"lu");
 const mult=(A,B)=>A.map(row=>B[0].map((_,j)=>row.reduce((s,a,k)=>s+a*B[k][j],0)));
 const PA=mult(r.P,A),LU=mult(r.L,r.U);assert.ok(r.success);
 assert.ok(PA.every((row,i)=>row.every((v,j)=>Math.abs(v-LU[i][j])<1e-10)));
 for(const [A,b,k] of [[[[1,2],[2,4]],[3,6],"SPI"],[[[1,2],[2,4]],[3,7],"SI"],[[[0,0],[0,0]],[0,0],"SPI"],[[[0,0],[0,0]],[0,1],"SI"]])assert.equal(E.solve(A,b,"gauss").kind,k);
 assert.equal(E.solve([[1,3],[3,1]],[4,4],"jacobi",[0,0],1e-6,20).success,false);
 const zero=E.solve([[0,2],[1,3]],[4,7],"seidel");assert.equal(zero.kind,"SPD");assert.equal(zero.success,false);
 const d=E.solve([[4,1],[2,5]],[6,12],"seidel",[0,0],1e-6,1,"fixed");assert.ok(d.iterations[1].components[1].terms[0].fresh);assert.equal(d.iterations[1].x[1],1.8);
 console.log("OK: 12 testes numéricos, 12 programas C compilados e executados, PA=LU, classificação e casos de falha.");
}finally{rmSync(tmp,{recursive:true,force:true});}
