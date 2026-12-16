import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
function parseCatalog(source){return JSON.parse(source.trim().replace(/^window\.CATALOG\s*=\s*/,"").replace(/;\s*$/,""))}
function updateFeed(catalog, previous, now, discounts = {offers:[]}) {
  const site="https://munchy-bytes.github.io/FreeDevCertifications/";
  const day=now.slice(0,10),key=r=>r[0]+"|"+r[1];
  const statuses=new Set(["Free exam","Occasional free exam","Conditional voucher","Existing vouchers only","Skills assessment","Assessed certificate","Course-based certification","Completion certificate","Microcredential","Credential catalog","Certificate program","Full scholarship"]);
  const clean=s=>String(s||"").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
  const eligibility=r=> {
    const o=r[7]||{};
    if(o.eligibility!=null)return clean(Array.isArray(o.eligibility)?o.eligibility.join(" "):o.eligibility);
    return String(r[4]||"").split(/(?<=[.!?;])\s+|\n/).filter(s=>/\b(eligib\w*|only|restricted|residen\w*|students?|educators?|faculty|employees?|contractors?|citizens?|members?|scholarship|work email|academic users|countries|regions?|excluded|applicants?)\b/i.test(s)).map(clean).filter(Boolean).sort().join("|");
  };
  const fingerprint=r=>{const o=r[7]||{};return JSON.stringify([r[3],o.opens||"",o.claimBy||"",o.examBy||"",o.discount??null,eligibility(r),...(o.claimClosesAt?[o.claimClosesAt]:[])])};
  const relevant=r=>statuses.has(r[3])&&(!r[7]?.examBy||r[7].examBy>=day)&&(!r[7]?.opens||r[7].opens<=day)&&(!(r[3]==="Occasional free exam"||r[3]==="Conditional voucher"||r[3]==="Full scholarship")||(!r[7]?.claimBy&&!r[7]?.claimClosesAt)||(r[7].claimClosesAt?Date.parse(now)<Date.parse(r[7].claimClosesAt):r[7].claimBy>=day));
  const newEligible=r=>relevant(r)&&r[3]!=="Existing vouchers only";
  const state=previous?JSON.parse(JSON.stringify(previous)):{version:1,serial:0,entries:{},events:[]};
  const records={};
  for(const r of catalog.archive||[])records[key(r)]={active:false,fingerprint:fingerprint(r),relevant:false};
  for(const r of catalog.active||[]){
    const id=key(r);
    if(records[id]?.active)throw Error("Duplicate active credential: "+id);
    records[id]={active:true,fingerprint:fingerprint(r),relevant:relevant(r)};
    const old=state.entries[id];
    let kind=null,stamp=now;
    if(!previous){
      const added=(catalog.addedOn||{})[id];
      const age=(Date.parse(day)-Date.parse(added))/86400000;
      if(newEligible(r)&&age>=0&&age<14){kind="New opportunity";stamp=added===day?now:added+"T00:00:00Z"}
    }else if(!old&&newEligible(r))kind="New opportunity";
    else if(old&&!old.active&&newEligible(r))kind="Available again";
    else if(old?.active&&newEligible(r)&&!old.relevant)kind="Available again";
    else if(old?.active&&relevant(r)&&old.fingerprint!==records[id].fingerprint)kind="Opportunity updated";
    if(!kind)continue;
    const o=r[7]||{},details=[r[4],"Credential type: "+r[3]+".",o.discount!=null?"Voucher discount: "+o.discount+"%.":"",o.claimBy?(r[3]==="Full scholarship"?"Application deadline: ":"Claim deadline: ")+o.claimBy+".":"",o.examBy?"Exam deadline: "+o.examBy+".":"","Verify fees, eligibility and deadlines with the official provider."].filter(Boolean).join(" ");
    state.events.push({id:"urn:freedevcertifications:event:"+(++state.serial),title:"[Free] "+kind+": "+r[1]+" ("+r[0]+")",link:r[5],description:details,category:r[2],provider:r[0],date:stamp});
  }
  // Retain disappeared entries as inactive to distinguish reactivation from discovery.
  for(const [id,old] of Object.entries(state.entries))if(!records[id])records[id]={...old,active:false,relevant:false};
  state.entries=records;
  // Independent IDs and fingerprints; never treat a paid offer as a free credential.
  const priorDiscounts=state.discountEntries||{},discountRecords={};
  state.version=2;
  for(const o of discounts.offers||[]){
    if(!o.id||Object.hasOwn(discountRecords,o.id))throw Error("Missing or duplicate discount ID: "+o.id);
    if(o.percent!==null&&(!Number.isFinite(o.percent)||o.percent<=0||o.percent>=100))throw Error("Invalid partial discount: "+o.id);
    const open=o.status!=="Expired"&&o.kind!=="Existing vouchers only"&&(!o.opens||o.opens<=day)&&(!o.claimBy||o.claimBy>=day)&&(!o.examBy||o.examBy>=day);
    const terms=JSON.stringify([o.kind,o.percent,clean(o.savings),clean(o.cost),clean(o.eligibility),clean(o.redeem),o.opens||"",o.claimBy||"",o.examBy||"",o.claimClosesAt||""]);
    const eligible=open&&(!o.claimClosesAt||Date.parse(now)<Date.parse(o.claimClosesAt));
    const old=priorDiscounts[o.id];
    discountRecords[o.id]={active:true,relevant:eligible,fingerprint:terms};
    const kind=!eligible?null:!old?"Discount available":!old.relevant||!old.active?"Discount available again":old.fingerprint!==terms?"Discount updated":null;
    if(!kind)continue;
    const details=["Discounted professional credential — not free.",o.savings+".","Remaining cost: "+o.cost+".","Eligibility: "+o.eligibility,"How to claim / redeem: "+o.redeem,o.claimBy?"Claim deadline: "+o.claimBy+".":"",o.examBy?"Exam deadline: "+o.examBy+".":"","Verify fees, eligibility and deadlines with the official provider. AI-assisted listing; not always human-reviewed."].filter(Boolean).join(" ");
    state.events.push({id:"urn:freedevcertifications:event:"+(++state.serial),title:"[Discount] "+kind+": "+o.title+" ("+o.provider+")",link:o.url,description:details,category:o.category,provider:o.provider,date:now,opportunityType:"Discount"});
  }
  for(const [id,old] of Object.entries(priorDiscounts))if(!Object.hasOwn(discountRecords,id))discountRecords[id]={...old,active:false,relevant:false};
  state.discountEntries=discountRecords;
  state.events.sort((a,b)=>b.date.localeCompare(a.date)||Number(b.id.split(":").pop())-Number(a.id.split(":").pop()));
  state.events=state.events.slice(0,50);
  const xml=s=>String(s??"").replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
  const tag=(name,value)=>"<"+name+">"+xml(value)+"</"+name+">";
  const items=state.events.map(e=>["    <item>","      "+tag("title",e.title),"      "+tag("link",e.link),"      "+tag("description",e.description),"      "+tag("category",e.category),"      "+tag("category",e.provider),...(e.opportunityType?["      "+tag("category",e.opportunityType)]:[]),'      <guid isPermaLink="false">'+xml(e.id)+"</guid>","      "+tag("pubDate",new Date(e.date).toUTCString()),"    </item>"].join("\n"));
  const last=state.events[0]?.date||catalog.updatedAt||now;
  const rss=['<?xml version="1.0" encoding="UTF-8"?>','<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',"  <channel>","    "+tag("title","Free Dev. Certifications | Munchy Bytes"),"    "+tag("link",site),"    "+tag("description","New and meaningfully updated free certifications, vouchers, assessed credentials and official exam discounts. Discounted offers require payment or qualifying benefits. AI-assisted catalog: verify terms with the provider."),"    "+tag("language","en"),"    "+tag("lastBuildDate",new Date(last).toUTCString()),'    <atom:link href="'+site+'feed.xml" rel="self" type="application/rss+xml" />',...items,"  </channel>","</rss>",""].join("\n");
  return {state,rss};
}
const catalog=parseCatalog(fs.readFileSync(path.join(root,"docs/catalog.js"),"utf8"));
const statePath=path.join(root,"scripts/rss-state.json"),feedPath=path.join(root,"docs/feed.xml");
const previous=fs.existsSync(statePath)?JSON.parse(fs.readFileSync(statePath,"utf8")):null;
const discounts=JSON.parse(fs.readFileSync(path.join(root,"docs/discounts.js"),"utf8").replace(/^[\s\S]*?window\.DISCOUNT_CATALOG\s*=\s*/,"").replace(/;\s*$/,""));
const result=updateFeed(catalog,previous,new Date().toISOString(),discounts);
fs.writeFileSync(statePath,JSON.stringify(result.state,null,2)+"\n");
fs.writeFileSync(feedPath,result.rss);
console.log("RSS events:",result.state.events.length);
