import assert from "node:assert/strict";
import "../src/precision.js";
const P=globalThis.PMPrecision;
const cases=[
 ["0.1",32,"3DCCCCCD"],["0.1",64,"3FB999999999999A"],
 ["-0",32,"80000000"],["-0",64,"8000000000000000"],
 ["1.000000059604644775390625",32,"3F800000"],["1.000000059604644775390626",32,"3F800001"],
 ["1.000000178813934326171875",32,"3F800002"],
 ["1.40129846432481707092372958328991613128026194187651577175706828388979108268586060148663818836212158203125e-45",32,"00000001"],
 ["7e-46",32,"00000000"],["8e-46",32,"00000001"],
 ["1.1754943508222875e-38",32,"00800000"],["3.4028234663852886e38",32,"7F7FFFFF"],["3.5e38",32,"7F800000"],
 ["5e-324",64,"0000000000000001"],["1e-400",64,"0000000000000000"],["1e400",64,"7FF0000000000000"],
 ["-Infinity",64,"FFF0000000000000"],["NaN",32,"7FC00000"]
];
for(const [v,w,h] of cases){const r=P.encode(v,w);assert.equal(r.hex,h,v);assert.equal(P.fromHex(h,w).hex,h);}
assert.equal(P.fromHex("007FFFFF",32).kind,"subnormal");
assert.equal(P.fromHex("00800000",32).kind,"normal");
assert.ok(Object.is(P.fromHex("8000000000000000",64).value,-0));
assert.equal(P.encode("0.5",32).exactMatch,true);
assert.deepEqual(P.encode("0.1",32).error,{n:1n,d:671088640n});
assert.equal(P.scientific(P.encode("0.1",64).error),"5.55111512312e-18");
assert.throws(()=>P.encode("1+2",32));
assert.throws(()=>P.fromHex("ABC",64));
// Compare against the native IEEE conversion for ordinary decimal inputs.
// Exact halfway binary32 cases above are tested separately (avoid double rounding).
const dv=new DataView(new ArrayBuffer(8));
for(let i=-100;i<=100;i++){
 const s=String(Math.sin(i)*10**(i%25));
 dv.setFloat64(0,Number(s));assert.equal(P.encode(s,64).bits,dv.getBigUint64(0));
 dv.setFloat32(0,Number(s));assert.equal(P.encode(s,32).bits,BigInt(dv.getUint32(0)));
}
const q={a:10,b:2,ua:.1,ub:.02,rho:0,k:2,op:"*"},close=(a,b)=>assert.ok(Math.abs(a-b)<1e-12,a+" != "+b);
const r=P.uncertainty(q);close(r.y,20);close(r.u,Math.sqrt(.08));close(r.U,2*Math.sqrt(.08));close(r.ca,2);close(r.cb,10);
close(P.uncertainty({...q,rho:1}).u,.4);close(P.uncertainty({...q,rho:-1}).u,0);
close(P.uncertainty({...q,op:"/"}).u,Math.hypot(.05,.05));
close(P.uncertainty({...q,op:"+"}).u,Math.hypot(.1,.02));
close(P.uncertainty({...q,op:"-",rho:1}).u,.08);
assert.ok(P.uncertainty({...q,op:"/",ub:2}).notes.length);
assert.throws(()=>P.uncertainty({...q,op:"/",b:0}));
assert.throws(()=>P.uncertainty({...q,rho:1.1}));
console.log("OK: IEEE 754 exato, 402 comparações nativas, subnormais, empates, e propagação de incerteza.");
