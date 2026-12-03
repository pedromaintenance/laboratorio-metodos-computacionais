import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {execFileSync} from "node:child_process";
import "../src/unit4.js";
const P=globalThis.PMUnit4;
const p={points:[[0,1],[1,3],[2,5]],target:1.5,a:0,b:1,n:12,f:"x^2",degree:2,y0:1};
const {points,target,...analytic}=p;
const cases=[
 ["mmq",p,4,1e-10,"P(t)"],
 ["ng",p,4,1e-10,"P(t)"],
 ["lag",p,4,1e-10,"P(t)"],
 ["mmqc",{...p,f:"x^2",n:240},1,1e-7,"a2"],
 ["euler",{...p,f:"y"},(1+1/12)**12,1e-10,"y"],
 ["rk4",{...p,f:"y"},Math.E,2e-6,"y"],
 ["trap",analytic,1/3+1/(6*12**2),1e-10,"Integral"],
 ["s13",analytic,1/3,1e-10,"Integral"],
 ["s38",analytic,1/3,1e-10,"Integral"]
];
function expected(m,r){return m==="mmqc"?r.summary[2][1]:m==="euler"||m==="rk4"?r.summary[1][1]:m==="lag"?r.summary[0][1]:r.summary.at(-1)[1];}
const temp=mkdtempSync(join(tmpdir(),"pm-unit4-"));
try{for(const [m,q,value,tol,key] of cases){const r=P.solve(m,q);assert.ok(Math.abs(expected(m,r)-value)<tol,m);assert.ok(r.rows.every(row=>row.length===r.columns.length),m);const file=join(temp,"unit.c"),out=join(temp,"unit");writeFileSync(file,P.cCode(m,q));execFileSync("gcc",["-std=c99",file,"-lm","-o",out]);const output=execFileSync(out,{encoding:"utf8"});const matches=output.split(/\s+/).filter(s=>s.startsWith(key+"="));assert.ok(matches.length,m);assert.ok(Math.abs(Number(matches.at(-1).slice(key.length+1))-expected(m,r))<1e-8,m);}
assert.throws(()=>P.solve("ng",{...p,points:[[0,1],[1,2],[3,4]]}));
assert.throws(()=>P.solve("lag",{...p,points:[[1,2],[1,3]]}));
assert.throws(()=>P.solve("s13",{...analytic,n:3}));
assert.throws(()=>P.solve("s38",{...analytic,n:4}));
// Test the separate tabulated branch independently, including compiled C.
for(const m of ["trap","s13","s38"]){
 const q={points:Array.from({length:7},(_,i)=>[i,i*i])};
 const expected=m==="trap"?73:72;
 assert.ok(Math.abs(P.solve(m,q).summary.at(-1)[1]-expected)<1e-10,m+" tabulated");
 const file=join(temp,"table.c"),out=join(temp,"table");
 writeFileSync(file,P.cCode(m,q));execFileSync("gcc",["-std=c99",file,"-lm","-o",out]);
 const output=execFileSync(out,{encoding:"utf8"});
 assert.ok(Math.abs(Number(output.match(/Integral=([^\s]+)/)[1])-expected)<1e-8,m+" C tabulated");
}
assert.throws(()=>P.expr("x=2"));
assert.equal(P.expr("-2^2+pow(2,3)").f(0),4);
assert.ok(Math.abs(P.solve("rk4",{...p,a:1,b:0,f:"y",y0:Math.E,n:24}).summary[1][1]-1)<1e-6);
const h=readFileSync(new URL("../unidade4.html",import.meta.url),"utf8"),js=h.split("<script>")[1].split("</script>")[0];new Function(js);
const ids=[...h.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);for(const m of js.matchAll(/\$\("([^"]+)"\)/g))assert.ok(ids.includes(m[1]),m[1]);
console.log("OK: 9 modalidades, 9 programas C, validação de domínio e integração reversa.");
}finally{rmSync(temp,{recursive:true,force:true});}
