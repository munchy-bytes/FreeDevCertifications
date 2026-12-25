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
  for(const k of ["opens","claimBy","redeemBy","examBy","verified"])if(o[k])assert.match(o[k],/^\d{4}-\d{2}-\d{2}$/);
}
const day=new Date().toISOString().slice(0,10);
const active=catalog.offers.filter(o=>!(o.status==="Expired"||o.redeemBy&&o.redeemBy<day||o.examBy&&o.examBy<day||(o.claimClosesAt?Date.now()>=Date.parse(o.claimClosesAt):o.claimBy&&o.claimBy<day)&&!o.examBy&&o.kind!=="Existing vouchers only")&&(!o.opens||o.opens<=day));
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
 // Cross-project rendering is tested on the assembled site in quality/analytics_browser.py.
 const p=await context.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.goto(origin+"/discounts.html");
 await p.locator("#result-count").waitFor();
 assert.equal(await p.locator("#cards .discount-card").count(),active.length);
 const checkCovers=async()=> {
   const labels=await p.locator("#cards .discount-card").evaluateAll(cards=>cards.map(card=>{
     const cover=card.querySelector(".discount-cover");
     return [card.dataset.offerId,cover.querySelector("strong").textContent,cover.scrollHeight<=cover.clientHeight+1&&cover.scrollWidth<=cover.clientWidth+1];
   }));
   for(const [id,label,fits] of labels){
     const o=active.find(o=>o.id===id);
     if(o.percent!=null)assert.equal(label,o.percent+"%");
     assert.ok(fits,id+" cover at "+width);
   }
 };
 await checkCovers();
 assert.equal(await p.locator("#cards .discount-disclosure[open]").count(),0);
 if(active.length){
   const card=p.locator("#cards .discount-card").first(),id=await card.getAttribute("data-offer-id"),offer=active.find(o=>o.id===id),details=card.locator(".discount-disclosure");
   assert.equal(await card.locator(".discount-cost").isVisible(),true);
   assert.equal(await card.locator(".discount-details").isVisible(),false);
   await details.locator("summary").click();
   assert.equal(await details.evaluate(x=>x.open),true);
   assert.equal(await details.locator("dt").allTextContents().then(x=>x.join("|")),"Savings|Eligibility|How to claim / redeem");
   assert.equal(await details.locator("dd").allTextContents().then(x=>x.join("|")),offer.savings+"|"+offer.eligibility+"|"+offer.redeem);
   assert.equal(await p.locator("#cards .discount-disclosure[open]").count(),1);
   await details.locator("summary").press("Enter");
   assert.equal(await details.evaluate(x=>x.open),false);
 }

 assert.equal(await p.locator('nav a[aria-current="page"]').innerText(),"Discounts");
 assert.equal(await p.locator("#memorial-tribute").count(),1);assert.equal(await p.locator("#memorial-tribute").evaluate(x=>x.open),false);
 assert.equal(await p.locator("nav .subscribe-nav").getAttribute("href"),"index.html#email-updates");
 if(active.length){const provider=active[0].provider;await p.selectOption("#provider",provider);assert.equal(await p.locator("#cards .discount-card").count(),active.filter(o=>o.provider===provider).length);}
 await p.fill("#search","xyz-unmatched-test");
 assert.equal(await p.locator("#cards .discount-card").count(),0);
 await p.click("#reset");assert.equal(await p.locator("#cards .discount-card").count(),active.length);
 assert.equal(await p.locator("#categories .cat").count(),new Set(active.map(o=>o.category)).size+1);
 if(active.length){const category=active[0].category;await p.locator("#categories .cat").filter({hasText:category}).first().click();assert.equal(await p.locator("#cards .discount-card").count(),active.filter(o=>o.category===category).length);assert.equal(await p.locator("#active-filter-indicator").isVisible(),true);await p.click("#clear-active-filters");}
 await p.locator('.spotlight-button[data-mode="new"]').click();
 const added=o=>catalog.addedOn?.[o.id],diff=s=>(Date.parse(day)-Date.parse(s))/86400000;
 assert.equal(await p.locator("#cards .discount-card").count(),active.filter(o=>o.kind!=="Existing vouchers only"&&(!o.claimBy||o.claimBy>=day)&&diff(added(o))>=0&&diff(added(o))<14).length);
 await p.locator('.spotlight-button[data-mode="new"]').click();
 await p.locator('.spotlight-button[data-mode="ending"]').click();
 const deadline=o=>o.redeemBy&&o.redeemBy>=day?o.redeemBy:o.kind!=="Existing vouchers only"&&o.claimBy&&o.claimBy>=day?o.claimBy:o.examBy&&o.examBy>=day?o.examBy:null;
 assert.equal(await p.locator("#cards .discount-card").count(),active.filter(o=>deadline(o)&&diff(deadline(o))>=-30).length);
 await p.click("#reset");
 await p.locator('#view button[data-view="list"]').click();assert.equal(await p.locator("#cards").evaluate(x=>x.classList.contains("list-view")),true);
 await checkCovers();
 if(active.length){const details=p.locator("#cards .discount-disclosure").first();await details.locator("summary").click();assert.equal(await details.evaluate(x=>x.open),true);await details.locator("summary").click();assert.equal(await details.evaluate(x=>x.open),false);}
 await p.reload();assert.equal(await p.locator('#view button[data-view="list"]').getAttribute("aria-pressed"),"true");assert.equal(await p.locator("#cards").evaluate(x=>x.classList.contains("list-view")),true);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2),false,"List overflow");
 await p.locator('#view button[data-view="grid"]').click();assert.equal(await p.locator("#cards").evaluate(x=>x.classList.contains("list-view")),false);
 await p.emulateMedia({colorScheme:"light"});await p.click("#theme-system");assert.equal(await p.locator("html").getAttribute("data-theme"),null);assert.equal(await p.locator("#theme-system").getAttribute("aria-pressed"),"true");await p.click("#theme");assert.equal(await p.locator("html").getAttribute("data-theme"),"dark");await p.click("#theme");assert.equal(await p.locator("html").getAttribute("data-theme"),"light");await p.click("#theme-system");assert.equal(await p.locator("html").getAttribute("data-theme"),null);await p.emulateMedia({colorScheme:"dark"});await p.waitForFunction(()=>document.querySelector("#theme").getAttribute("aria-pressed")==="true");assert.equal(await p.locator("#theme").getAttribute("aria-pressed"),"true");await p.emulateMedia({colorScheme:"light"});
 const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2);assert.equal(overflow,false,"Discount page horizontal overflow at "+width);
 for(const file of ["index.html","archive.html","discounts.html"]){await p.goto(origin+"/"+file);assert.equal(await p.locator('nav a[href="discounts.html"]').count(),1);assert.equal(await p.locator('nav a.external-nav').count(),0);if(file!=="index.html"){assert.equal(await p.locator(".secondary-hero").count(),1);assert.equal(await p.locator(".secondary-hero .secondary-hero-stat").count(),1);const stat=p.locator(".secondary-hero-stat strong");assert.match(await stat.innerText(),/^\d+$/);assert.equal(await p.locator(".secondary-hero").evaluate(el=>getComputedStyle(el).display),"grid");assert.equal(await p.locator(".secondary-hero .primary-action").getAttribute("href"),file==="archive.html"?"#workspace":"#discount-directory");}assert.equal(await p.locator(".footer-community .footer-meta").count(),1);assert.equal(await p.locator("[data-support-open]").count(),2);assert.equal(await p.locator("#support-dialog").evaluate(d=>d.open),false);for(const selector of [".support-sidebar-button",".support-footer-button"]){const trigger=p.locator(selector);await trigger.click();assert.equal(await p.locator("#support-dialog").evaluate(d=>d.open),true);assert.equal(await p.locator("#support-dialog .support-action").count(),4);assert.equal(await p.locator("#support-dialog .support-action[href]").count(),3);await p.evaluate(()=>Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async value=>{window.__testSharedUrl=value}}}));await p.click("#support-share");await p.waitForFunction(()=>document.querySelector("#support-copy-status").textContent.includes("Link copied"));assert.equal(await p.evaluate(()=>window.__testSharedUrl),"https://munchy-bytes.github.io/FreeDevCertifications/");await p.evaluate(()=>Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{throw Error("blocked")}}}));await p.click("#support-share");await p.locator(".support-copy-fallback").waitFor({state:"visible"});assert.equal(await p.locator("#support-url").inputValue(),"https://munchy-bytes.github.io/FreeDevCertifications/");await p.keyboard.press("Escape");await p.waitForFunction(()=>!document.getElementById("support-dialog").open);assert.equal(await trigger.evaluate(el=>el===document.activeElement),true);}assert.equal(await p.locator(".footer-community .mb-analytics-settings").count(),0,"Standalone localhost preview must not initialize production analytics");assert.equal(await p.locator(".footer-community .rss-link").count(),2);assert.equal(await p.locator('footer [data-visitor-metrics="FreeDevCertifications"]').count(),1);assert.equal(await p.locator('script[src^="/community/metrics.js"]').count(),1);assert.ok(await p.locator(".footer-community").evaluate(x=>Boolean(x.compareDocumentPosition(document.querySelector("[data-visitor-metrics]"))&Node.DOCUMENT_POSITION_FOLLOWING)));assert.equal(await p.locator('script[src*="googletagmanager.com/gtag/js"]').count(),0);assert.equal(await p.evaluate(()=>typeof window.gtag), "undefined");assert.equal(await p.locator('script[src*="googletagmanager.com/gtag/js"]').count(),0);assert.equal(await p.locator("#view button").count(),2);assert.equal(await p.locator(".view-switch").evaluate(el=>{const r=el.getBoundingClientRect(),parent=el.parentElement.getBoundingClientRect(),buttons=[...el.querySelectorAll("button")].map(b=>b.getBoundingClientRect());return Math.abs(r.width-parent.width)<2&&Math.abs(buttons[0].width-buttons[1].width)<2&&Math.abs(r.height-document.querySelector("#sort").getBoundingClientRect().height)<2&&Math.abs(r.height-document.querySelector("#search").getBoundingClientRect().height)<2}),true,"Toolbar controls fill their tracks and align");assert.equal(await p.locator("#theme-system").getAttribute("aria-pressed"),"true");await p.locator('#view button[data-view="list"]').click();assert.equal(await p.locator("#cards").evaluate(x=>x.classList.contains("list-view")),true);await p.locator('#view button[data-view="grid"]').click();assert.equal(await p.locator("#cards").evaluate(x=>x.classList.contains("list-view")),false);assert.equal(await p.locator("#memorial-tribute").evaluate(x=>x.open),false);await p.locator("#memorial-tribute-open").click();assert.equal(await p.locator("#memorial-tribute").evaluate(x=>x.open),true);assert.equal(await p.locator(".memorial-cv-link, #memorial-cv-dialog").count(),0);assert.equal(await p.locator("#memorial-tribute .memorial-tribute-quote figcaption").count(),0);assert.ok((await p.locator("#memorial-tribute .memorial-tribute-quote blockquote").innerText()).includes("Learning is a treasure that will follow its owner everywhere."));await p.click("#memorial-tribute-close");assert.equal(await p.locator("#memorial-tribute").evaluate(x=>x.open),false);assert.equal(await p.locator("#memorial-tribute-open").evaluate(x=>x===document.activeElement),true);if(width===1440){const hero=p.locator(file==="index.html"?".hero-main":".secondary-hero");const height=await hero.evaluate(el=>el.getBoundingClientRect().height);assert.equal(await hero.evaluate(el=>getComputedStyle(el).minHeight),"340px");
 assert.ok(height>=340 && height<400,"Desktop hero height "+file+": "+height);
 assert.ok(await hero.evaluate(el=>[...el.querySelectorAll("h1,p,a,button")].every(child=>{const r=child.getBoundingClientRect(),box=el.getBoundingClientRect();return !r.width || (r.top>=box.top-1 && r.bottom<=box.bottom+1)})),"Hero content must fit");
 if(file==="index.html"){
   const adjacent=await p.locator(".bento-community-stack").boundingBox();
   assert.ok(Math.abs(adjacent.height-height)<2,"Community tiles align with hero");
 }}if(file==="index.html"){await p.locator("#hero-count").waitFor();assert.equal(await p.locator(".hero-main").count(),1);assert.equal(await p.locator(".bento-community-stack .bento-stat").count(),1);assert.equal(await p.locator(".bento-community-stack .bento-write").count(),1);assert.equal(await p.locator(".bento-community-stack .bento-write").getAttribute("href"),"https://medium.com/munchy-bytes/write-for-tech-blog-9f2c3293421e");assert.equal(await p.locator(".bento-community-stack #hero-count").count(),1);}assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2),false,"Page overflow "+file);}
 // Use a future month so the check survives changes to the real scholarship cycle.
 const preview=await context.newPage();
 const catalogJs=readFileSync(path.join(root,"catalog.js"),"utf8");
 await preview.route("**/catalog.js*",route=>route.fulfill({contentType:"application/javascript",
   body:catalogJs+'\nwindow.CATALOG.upcoming=[["Test Foundation","Preview scholarship","Software development","Full scholarship","Prepare now","https://example.org/",null,{"opensMonth":"2099-04"}],["National","Local scholarship","AI & cloud","Full scholarship","Check local calls","https://example.org/",null,{"countryEnrollment":true,"trainingEnds":"2099-06-15"}]];'}));
 await preview.goto(origin+"/?view=upcoming#workspace");
 assert.equal(await preview.locator("#collection-heading").textContent(),"Upcoming opportunities");
 assert.equal(await preview.locator("#cards").getByText("Country-specific enrollment",{exact:true}).count(),1);
 await preview.locator("#provider").selectOption("Test Foundation");
 await preview.locator("#search").fill("preview");
 assert.equal(await preview.locator("#cards .cert").count(),1);
 assert.match(await preview.locator("#cards").innerText(),/April 2099/);
 assert.ok(await preview.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await preview.locator("#clear-active-filters").click();
 assert.equal(await preview.locator("#cards").getByText("Preview scholarship",{exact:true}).count(),0);
 assert.equal(await preview.locator("#cards .cert").count(),Number(await preview.locator("#hero-count").textContent()));
 await preview.close();
 // A new session must require explicit activation on every page.
 const fresh=await browser.newContext({viewport:{width,height:900}});await fresh.addInitScript(()=>localStorage.setItem("fdc-analytics-consent-v1","denied"));await fresh.route("**/*",route=>route.request().url().startsWith(origin)?route.continue():route.abort());const q=await fresh.newPage();
 await q.goto(origin+"/archive.html");assert.equal(await q.locator("#memorial-tribute").evaluate(x=>x.open),false);
 await q.goto(origin+"/discounts.html");assert.equal(await q.locator("#memorial-tribute").evaluate(x=>x.open),false);
 await q.goto(origin+"/index.html");
 const tribute=q.locator("#memorial-tribute");
 assert.equal(await tribute.evaluate(x=>x.open),false);
 assert.equal(await q.locator("#memorial-tribute-dismiss").count(),0);
 await q.click("#memorial-tribute-open");
 assert.equal(await tribute.evaluate(x=>x.open),true);
 await q.keyboard.press("Escape");
 assert.equal(await tribute.evaluate(x=>x.open),false);
 await q.reload();
 assert.equal(await tribute.evaluate(x=>x.open),false);
 await fresh.close();
 assert.deepEqual(errors,[],"Browser errors at width "+width);
 await context.close();
 console.log("Browser checks passed at "+width+"px");
 }
}finally{await browser?.close();server.close();}
