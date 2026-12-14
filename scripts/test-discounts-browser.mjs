import assert from "node:assert/strict";
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import vm from "node:vm";
const root=path.resolve("docs");
const source={window:{}};vm.runInNewContext(readFileSync(path.join(root,"discounts.js"),"utf8"),source);
const catalog=source.window.DISCOUNT_CATALOG;
assert.match(catalog.reviewed,/^\d{4}-\d{2}-\d{2}$/);
assert.equal(new Set(catalog.offers.map(o=>o.id)).size,catalog.offers.length);
for(const o of catalog.offers){
  assert.ok(o.percent===null||Number.isFinite(o.percent)&&o.percent>0&&o.percent<100,o.id);
  for(const k of ["id","provider","domain","title","category","kind","savings","cost","eligibility","redeem","url","verified"])assert.ok(typeof o[k]==="string"&&o[k].trim(),o.id+" "+k);
  assert.equal(new URL(o.url).protocol,"https:");
  for(const k of ["opens","claimBy","examBy","verified"])if(o[k])assert.match(o[k],/^\d{4}-\d{2}-\d{2}$/);
}
const day=new Date().toISOString().slice(0,10);
const active=catalog.offers.filter(o=>!(o.status==="Expired"||o.examBy&&o.examBy<day||o.claimBy&&o.claimBy<day&&!o.examBy&&o.kind!=="Existing vouchers only")&&(!o.opens||o.opens<=day));
const server=createServer((req,res)=>{
  const pathname=new URL(req.url,"http://localhost").pathname;
  const file=path.resolve(root,"."+ (pathname==="/"?"/index.html":pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  try{const type={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".xml":"application/xml",".svg":"image/svg+xml"}[path.extname(file)]||"application/octet-stream";res.setHeader("Content-Type",type);res.end(readFileSync(file))}catch{res.writeHead(404);res.end()}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const origin="http://127.0.0.1:"+server.address().port;
let browser;
try{
 browser=await chromium.launch({headless:true});
 for(const width of [1440,390]){
 const context=await browser.newContext({viewport:{width,height:900}});
 await context.addInitScript(()=>{localStorage.setItem("fdc-analytics-consent-v1","denied");localStorage.setItem("munchy-bytes-memorial-dismissed-v1","1")});
 await context.route("**/*",route=>route.request().url().startsWith(origin)?route.continue():route.abort());
 const p=await context.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.goto(origin+"/discounts.html");
 await p.locator("#discount-count").waitFor();
 assert.equal(await p.locator("#discount-cards .discount-card").count(),active.length);
 assert.equal(await p.locator('nav a[aria-current="page"]').innerText(),"Discounts");
 assert.equal(await p.locator("#memorial-tribute").count(),0);
 assert.equal(await p.locator("nav .subscribe-nav").getAttribute("href"),"index.html#email-updates");
 if(active.length){const provider=active[0].provider;await p.selectOption("#discount-provider",provider);assert.equal(await p.locator("#discount-cards .discount-card").count(),active.filter(o=>o.provider===provider).length);}
 await p.fill("#discount-search","xyz-unmatched-test");
 assert.equal(await p.locator("#discount-cards .discount-card").count(),0);
 await p.click("#discount-reset");assert.equal(await p.locator("#discount-cards .discount-card").count(),active.length);
 await p.selectOption("#theme","dark");assert.equal(await p.locator("html").getAttribute("data-theme"),"dark");
 await p.selectOption("#theme","light");assert.equal(await p.locator("html").getAttribute("data-theme"),"light");
 const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2);assert.equal(overflow,false,"Discount page horizontal overflow at "+width);
 for(const file of ["index.html","archive.html"]){await p.goto(origin+"/"+file);assert.equal(await p.locator('nav a[href="discounts.html"]').count(),1);await p.locator("#hero-count").waitFor();}
 assert.deepEqual(errors,[],"Browser errors at width "+width);
 await context.close();
 console.log("Browser checks passed at "+width+"px");
 }
}finally{await browser?.close();server.close();}
