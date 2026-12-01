import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
const js=html.split("<script>")[1].split("</script>")[0];
new Function(js);
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
assert.equal(new Set(ids).size,ids.length,"IDs únicos");
for(const m of js.matchAll(/\$\("([^"]+)"\)/g))assert.ok(ids.includes(m[1])||m[1]==="compareModern",m[1]);
let output;
const self={postMessage:r=>output=r};
const make=new Function("self",js.slice(js.indexOf("const iterations="),js.indexOf("const workerURL="))+";engine();return makeCode;")(self);
const trace=new Function(js.slice(js.indexOf("function traceData("),js.indexOf("function renderTrace("))+";return traceData;")();
const chartCode=js.slice(js.indexOf("const EC="),js.indexOf("function paint("));
const charts=new Function("$",chartCode+";return {geometryOptions,convergenceOptions};")(id=>({checked:true}));
const cases=[
{f:"pow(x,3)-x-2",phi:"cbrt(x+2)",df:"3*x*x-1",a:1,b:2,x0:1.5,eps:.0001,max:100,xmin:0,xmax:3,root:1.5213797068},
{f:"x*x-5",phi:"(x+5/x)/2",df:"2*x",a:2,b:3,x0:2.5,eps:.0001,max:100,xmin:1,xmax:4,root:Math.sqrt(5)},
{f:"2*x-cos(x)",phi:"cos(x)/2",df:"2+sin(x)",a:0,b:1,x0:.5,eps:.0001,max:100,xmin:0,xmax:1,root:.4501836113}];
for(const p of cases)for(let m=0;m<4;m++){
 self.onmessage({data:{source:make(m,p),range:[p.xmin,p.xmax]}});
 assert.ok(output.success,output.error||output.status);
 assert.ok(Math.abs(output.root-p.root)<.001,"aproximação de raiz");
 const r={...output,m,p},i=r.rows.length-1;
 assert.equal(trace(r,i).n,r.rows[i][4]);
 assert.ok(charts.geometryOptions(r,i).series.length>=5);
 assert.equal(charts.convergenceOptions(r,i,"log").yAxis.type,"log");
 assert.equal(charts.convergenceOptions(r,i,"value").yAxis.type,"value");
}
const p={...cases[1],a:0,b:1,x0:0};
self.onmessage({data:{source:make(0,p),range:[0,2]}});
assert.equal(output.success,false);
self.onmessage({data:{source:make(3,p),range:[0,2]}});
assert.equal(output.success,false);
console.log("OK: 12 casos numéricos, gráficos, estados ROW, IDs e 2 casos de falha.");
