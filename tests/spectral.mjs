import assert from "node:assert/strict";
import {writeFileSync,mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {execFileSync} from "node:child_process";
import "../src/spectral.js";
const P=globalThis.PMSpectral,close=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t,a+" != "+b);
const x=Array.from({length:256},(_,i)=>2*Math.sin(2*Math.PI*16*i/256)+.5*Math.cos(2*Math.PI*40*i/256));
for(const window of ["rect","hann"]){const r=P.spectrum(x,256,{window});close(r.rows[16][2],2);close(r.rows[40][2],.5);close(r.rms,Math.sqrt(2.125));assert.equal(r.peaks[0][1],16);assert.equal(r.resolution,1);}
const dc=P.spectrum(Array(16).fill(3),16,{window:"rect"});close(dc.rows[0][2],3);assert.equal(dc.highest,null);
const ny=P.spectrum(Array.from({length:16},(_,i)=>i%2?-2:2),16,{window:"rect"});close(ny.rows[8][2],2);
const noDC=P.spectrum(Array(16).fill(3),16,{window:"hann",removeMean:true});close(noDC.rows[0][2],0);assert.equal(noDC.highest,null);
for(const n of [2,4,8,16,32]){const q=Array.from({length:n},(_,i)=>Math.sin(i*.7)+i*.1),F=P.fft(q);for(let k=0;k<n;k++){close(F.re[k],q.reduce((s,v,i)=>s+v*Math.cos(-2*Math.PI*i*k/n),0));close(F.im[k],q.reduce((s,v,i)=>s+v*Math.sin(-2*Math.PI*i*k/n),0));}}
assert.throws(()=>P.fft([1,2,3]));assert.throws(()=>P.spectrum(x,0));
const A=[[2,-1],[-1,2]],e=P.symmetricEigen(A);close(e.pairs[0].lambda,1);close(e.pairs[1].lambda,3);assert.ok(e.converged);assert.ok(e.maxResidual<1e-12);assert.ok(e.orthogonality<1e-12);
const B=[[4,1,2],[1,3,-1],[2,-1,2]],b=P.symmetricEigen(B);assert.ok(b.converged);close(b.pairs.reduce((s,p)=>s+p.lambda,0),9);assert.ok(b.maxResidual<1e-10);assert.ok(b.orthogonality<1e-10);
const repeated=P.symmetricEigen([[2,0,0],[0,2,0],[0,0,2]]);assert.ok(repeated.converged);assert.equal(repeated.rotations,0);
assert.throws(()=>P.symmetricEigen([[1,2],[3,4]]));assert.equal(P.symmetricEigen(B,{max:1}).converged,false);
const dir=mkdtempSync(join(tmpdir(),"pm-spectral-"));
try{
 const run=source=>{const file=join(dir,"main.c"),out=join(dir,"main");writeFileSync(file,source);execFileSync("gcc",["-std=c99",file,"-lm","-o",out]);return execFileSync(out,{encoding:"utf8"});};
 const lines=run(P.fftCode(x,256,"hann",true)).trim().split("\n");close(Number(lines[16].split("amplitude=")[1]),2);close(Number(lines[40].split("amplitude=")[1]),.5);
 const eigen=run(P.eigenCode(A)).trim().split("\n");close(Number(eigen[0].split(" ")[0].split("=")[1]),1);close(Number(eigen[1].split(" ")[0].split("=")[1]),3);
}finally{rmSync(dir,{recursive:true,force:true});}
console.log("OK: FFT vs DFT direta, amplitudes DC/Nyquist, autovalores, resíduos, ortogonalidade e 2 modelos C.");
