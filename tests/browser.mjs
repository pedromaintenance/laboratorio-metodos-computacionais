import assert from "node:assert/strict";
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
const base="http://127.0.0.1:8765/";
const server=spawn("python3",["-m","http.server","8765","--bind","127.0.0.1","--directory","_site"],{stdio:"ignore"});
let browser;
try{
 for(let i=0;i<40;i++){try{if((await fetch(base+"release.json")).ok)break;}catch{}await delay(250);}
 const release=JSON.parse(readFileSync("_site/release.json","utf8"));
 browser=await chromium.launch({headless:true});
 for(const width of [1280,390]){
  const ctx=await browser.newContext({viewport:{width,height:850},serviceWorkers:"block"});
  // Verify local fallbacks rather than depending on any public CDN.
  await ctx.route("**/*",route=>route.request().url().startsWith(base)||route.request().url().startsWith("blob:")?route.continue():route.abort());
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const nav=async path=>{await page.goto(base+path);await page.locator("header").waitFor();assert.equal(await page.locator('meta[name="pm-release"]').getAttribute("content"),release.commit);assert.ok((await page.locator(".brand").innerText()).includes(release.version));};
  await nav("index.html");await page.locator("#generate").click();await page.waitForFunction(()=>document.getElementById("status").className==="ok");assert.ok(Math.abs(Number(await page.locator("#root").innerText())-1.52138)<.01);await page.locator('[data-go="experiment"]:visible').first().click();await page.locator("details.research-panel:not(#eigenLab):not(#fftLab) > summary").click();await page.locator("#researchMapRun").click();assert.ok((await page.locator("#researchRootOutput").innerText()).includes("1377"));await page.locator("#researchSensitivityRun").click();assert.ok((await page.locator("#researchRootOutput").innerText()).includes("Deslocamento observado"));
  await nav("matrizes.html");await page.locator("#solve").click();assert.equal(await page.locator("#kind").innerText(),"SPD");assert.ok(Number(await page.locator("#resid").innerText())<1e-6);await page.locator('[data-page="setup"]').click();await page.locator("details.research-panel:not(#eigenLab):not(#fftLab) > summary").click();await page.locator("#researchMatrixRun").click();assert.ok((await page.locator("#researchMatrixOutput").innerText()).includes("κ∞ (estimado)"));await page.locator("#eigenLab > summary").click();await page.locator("#eigenRun").click();assert.ok((await page.locator("#eigenOutput").innerText()).includes("Convergiu"));assert.equal(await page.locator("#eigenLab .spectral-chart svg").count(),1);assert.equal(await page.locator("#eigenLab .spectral-table").first().locator("tbody tr").count(),2);
  await nav("unidade4.html");await page.locator("#method").selectOption("s13");await page.locator("#solve").click();assert.ok((await page.locator("#summary").innerText()).includes("0.333333"));await page.locator('[data-page="setup"]').click();await page.locator("#quadMode").selectOption("table");await page.locator("#solve").click();assert.ok((await page.locator("#summary").innerText()).includes("72"));await page.locator('[data-page="setup"]').click();await page.locator("#advancedLab > summary").click();await page.locator("#advQuadRun").click();assert.ok((await page.locator("#advOutput").innerText()).includes("1.71828"));assert.equal(await page.locator("#advCompare tbody tr").count(),4);await page.locator("#advOdeTab").click();await page.locator("#advOdeRun").click();assert.ok((await page.locator("#advOutput").innerText()).includes("800"));assert.equal(await page.locator("#advCompare tbody tr").count(),2);assert.ok(await page.locator("#advChart svg").count());await page.locator("#fftLab > summary").click();await page.locator("#fftRun").click();assert.ok((await page.locator("#fftOutput").innerText()).includes("Maior bin não DC (Hz)"));assert.ok((await page.locator("#fftOutput").innerText()).includes("32"));assert.equal(await page.locator("#fftLab .spectral-chart svg").count(),2);await page.locator("#adaptiveLab > summary").click();await page.locator("#adaptiveSimpsonRun").click();assert.ok((await page.locator("#adaptiveOutput").innerText()).includes("Estimativa atendida"));assert.ok((await page.locator("#adaptiveOutput").innerText()).includes("1.71828183"));assert.equal(await page.locator("#adaptiveLab .spectral-chart svg").count(),2);await page.locator("#adaptiveRKTab").click();await page.locator("#adaptiveRKRun").click();assert.ok((await page.locator("#adaptiveOutput").innerText()).includes("Intervalo concluído"));assert.equal(await page.locator("#adaptiveLab .spectral-chart svg").count(),2);
  await nav("fundamentos.html");await page.locator('[data-page="numbers"]').click();assert.ok((await page.locator("#baseOutput").innerText()).includes("3.25"));await page.locator("#ieeeCompare").click();assert.ok((await page.locator("#ieeeOutput").innerText()).includes("3FB999999999999A"));await page.locator("#ieeeMode").selectOption("hex");await page.locator("#ieeeInput").fill("00000001");await page.locator("#ieeeRun").click();assert.ok((await page.locator("#ieeeOutput").innerText()).includes("subnormal"));await page.locator('[data-page="errors"]').click();await page.locator("#uncRho").fill("1");await page.locator("#uncRun").click();assert.ok((await page.locator("#uncOutput").innerText()).includes("0.8"));
  await nav("estudos.html");await page.locator("#topic").selectOption("unit4");await page.locator("#count").selectOption("4");await page.locator("#start").click();await page.locator("#prompt").waitFor({state:"visible"});assert.ok((await page.locator("#prompt").innerText()).length>10);
  assert.deepEqual(errors,[],"Uncaught browser errors at viewport "+width);
  await ctx.close();console.log("OK: cinco páginas e cálculos básicos em "+width+"px (sem CDN).");
 }
 // Actual install, precache and offline navigation in a fresh browser context.
 const ctx=await browser.newContext({viewport:{width:390,height:850}}),page=await ctx.newPage();
 await ctx.route("**/*",route=>route.request().url().startsWith(base)||route.request().url().startsWith("blob:")?route.continue():route.abort());
 await page.goto(base+"index.html");
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:30000});
 await ctx.setOffline(true);
 await page.goto(base+"unidade4.html");await page.locator("#method").selectOption("s13");await page.locator("#solve").click();assert.ok((await page.locator("#summary").innerText()).includes("0.333333"));
 await page.goto(base+"fundamentos.html");assert.ok((await page.locator("h1").innerText()).includes("Fundamentos"));await page.locator('[data-page="numbers"]').click();await page.locator("#ieeeCompare").click();assert.ok((await page.locator("#ieeeOutput").innerText()).includes("3DCCCCCD"));await page.goto(base+"unidade4.html");await page.locator("#advancedLab > summary").click();await page.locator("#advQuadRun").click();assert.ok((await page.locator("#advOutput").innerText()).includes("1.71828"));
 await page.locator("#fftLab > summary").click();await page.locator("#fftRun").click();assert.equal(await page.locator("#fftLab .spectral-chart svg").count(),2);
 await page.locator("#adaptiveLab > summary").click();await page.locator("#adaptiveSimpsonRun").click();assert.ok((await page.locator("#adaptiveOutput").innerText()).includes("Estimativa atendida"));
 await ctx.close();console.log("OK: Service Worker ativo e navegação/cálculo offline.");
}finally{if(browser)await browser.close();server.kill();}
