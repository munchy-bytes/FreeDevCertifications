(()=>{"use strict";
const data=window.DISCOUNT_CATALOG,$=id=>document.getElementById(id),now=new Date(),today=now.toISOString().slice(0,10);
const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x};
const claimClosed=(o,day)=>o.claimClosesAt?now.getTime()>=Date.parse(o.claimClosesAt):o.claimBy&&o.claimBy<day;
const expired=(o,day)=>Boolean(o.status==="Expired"||o.redeemBy&&o.redeemBy<day||o.examBy&&o.examBy<day||claimClosed(o,day)&&!o.examBy&&o.kind!=="Existing vouchers only");
const effective=(o,day)=>claimClosed(o,day)&&!expired(o,day)&&o.kind!=="Existing vouchers only"?{...o,kind:"Existing vouchers only"}:o;
const active=data.offers.filter(o=>!expired(o,today)&&(!o.opens||o.opens<=today)).map(o=>effective(o,today)),past=data.offers.filter(o=>expired(o,today));
const dayNum=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||"")?Date.parse(s+"T00:00:00Z")/86400000:NaN;
const days=s=>dayNum(s)-dayNum(today);
const date=s=>new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(s+"T00:00:00Z"));
const shortDate=s=>new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(s+"T00:00:00Z"));
const added=o=>(data.addedOn||{})[o.id];
const isNew=o=>o.kind!=="Existing vouchers only"&&Number.isFinite(days(added(o)))&&days(added(o))<=0&&days(added(o))>-14;
function deadline(o){if(o.redeemBy&&days(o.redeemBy)>=0)return {date:o.redeemBy,label:"Redeem by"};if(o.kind!=="Existing vouchers only"&&o.claimBy&&days(o.claimBy)>=0)return {date:o.claimBy,label:"Claim by"};if(o.examBy&&days(o.examBy)>=0)return {date:o.examBy,label:"Exam by"};return null}
const ending=o=>{const d=deadline(o);return !!d&&days(d.date)<=30};
const categoryTone={"Networking":"teal","Cloud & AI":"violet","Cloud & systems":"violet","AI & cloud":"violet","Data & AI":"blue","Data & databases":"blue","Enterprise software":"amber","Project management & agile":"teal","MIS & IT management":"blue","Cybersecurity":"rose","Software development":"green","Education & AI literacy":"teal","Business & marketing":"amber","All":"slate"};
const glyph={"Networking":"◇","Cloud & AI":"✳","Cloud & systems":"✳","AI & cloud":"✳","Data & AI":"▤","Data & databases":"▤","Enterprise software":"▦","Project management & agile":"✓","MIS & IT management":"▦","Cybersecurity":"◇","Software development":"‹/›","Education & AI literacy":"▰","Business & marketing":"↗","All":"▦"};
const state={category:"All",spotlight:"All"};
const modes=[{mode:"new",glyph:"✦",title:"What's new",desc:"Added in the past 14 days",empty:"No recently added discounts",test:isNew},{mode:"ending",glyph:"◷",title:"Don't miss these opportunities",desc:"Claim or exam deadlines in the next 30 days",empty:"No approaching deadlines",test:ending}];
const nodes=new Map(),spotlights=new Map();
const strip=el("section","catalog-spotlights");strip.setAttribute("aria-label","Discount highlights");document.querySelector(".catalog-panel .controls").before(strip);
for(const m of modes){const button=el("button","spotlight-button"),icon=el("span","spotlight-icon",m.glyph),copy=el("span","spotlight-copy"),summary=el("small","spotlight-summary",m.desc),count=el("span","spotlight-count","0");button.type="button";button.dataset.mode=m.mode;button.setAttribute("aria-controls","cards");icon.setAttribute("aria-hidden","true");copy.append(el("strong","",m.title),summary);button.append(icon,copy,count);strip.append(button);button.addEventListener("click",()=>{state.spotlight=state.spotlight===m.mode?"All":m.mode;render()});spotlights.set(m.mode,{button,summary,count,m})}
for(const [id,values,label] of [["provider",active.map(o=>o.provider),"All providers"],["type",active.map(o=>o.kind),"All offer types"]]){const all=el("option","",label);all.value="All";$(id).append(all);for(const v of [...new Set(values)].sort()){const op=el("option","",v);op.value=v;$(id).append(op)}}
for(const c of ["All",...new Set(active.map(o=>o.category).sort((a,b)=>a.localeCompare(b)))]){const b=el("button","cat"),icon=el("span","cat-icon",glyph[c]||"▤"),count=el("small","cat-count","0");b.type="button";b.dataset.tone=categoryTone[c]||"slate";icon.setAttribute("aria-hidden","true");b.append(icon,el("strong","",c==="All"?"All discounts":c),count);b.addEventListener("click",()=>{state.category=c;render()});$("categories").append(b);nodes.set(c,{b,count})}
const matching=(ignoreCategory=false,ignoreSpotlight=false)=>active.filter(o=>[o.provider,o.title,o.category,o.kind,o.eligibility,o.redeem,o.savings,o.cost].join(" ").toLowerCase().includes($("search").value.trim().toLowerCase())&&($("provider").value==="All"||o.provider===$("provider").value)&&($("type").value==="All"||o.kind===$("type").value)&&(ignoreCategory||state.category==="All"||o.category===state.category)&&(ignoreSpotlight||state.spotlight==="All"||modes.find(m=>m.mode===state.spotlight).test(o)));
function providerIcon(o){const box=el("span","provider-icon"),fallback=el("span","provider-initial",o.provider.split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase()),img=el("img");img.alt="";img.loading="lazy";img.width=24;img.height=24;img.referrerPolicy="no-referrer";img.addEventListener("load",()=>{fallback.hidden=true});img.addEventListener("error",()=>img.remove());img.src="https://www.google.com/s2/favicons?domain="+encodeURIComponent(o.domain)+"&sz=64";box.append(fallback,img);return box}
function savingsLabel(o){
  if(o.percent!=null)return o.percent+"%";
  return o.savings.match(/^(?:Up to \d+%|\d+%–\d+%)/)?.[0]||"See terms";
}
function card(o,historical=false){
  const c=el("article","cert discount-card"),figure=el("figure","credential-cover"),cover=el("div","cover-visual discount-cover"),body=el("div","cardbody"),top=el("div","top"),brand=el("span","provider"),status=el("span","status",historical?"Expired":o.kind);
  c.dataset.offerId=o.id;
  cover.dataset.tone=historical?"slate":"amber";
  cover.append(el("span","discount-cover-kicker","CERTIFICATION DISCOUNT"),el("strong","discount-cover-saving",savingsLabel(o)),el("span","discount-cover-label",historical?"Historical offer":"Not a free credential"));
  figure.append(cover);
  brand.append(providerIcon(o),document.createTextNode(o.provider));
  status.dataset.tone=historical?"rose":o.kind==="Existing vouchers only"?"amber":"teal";
  top.append(brand,status);
  const cost=el("p","discount-cost");cost.append(el("strong","","Pay: "),document.createTextNode(o.cost));
  body.append(top,el("h3","",o.title),cost);
  const timing=el("dl","discount-timing");
  const dates=[...(o.redeemBy?[["Redeem by",date(o.redeemBy)]]:[]),...(o.claimBy?[[o.kind==="Partial scholarship"?"Apply by":"Claim / qualify by",o.claimClosesAt?new Date(o.claimClosesAt).toLocaleString("en-GB",{timeZone:"UTC",day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})+" UTC":date(o.claimBy)]]:[]),...(o.examBy?[["Exam by",date(o.examBy)]]:[]),...(!o.examBy&&o.kind==="Existing vouchers only"?[["Exam by","Check your issued voucher"]]:[]),...(!o.examBy&&!o.claimBy&&o.kind!=="Existing vouchers only"?[["Deadline","No fixed date published"]]:[])];
  for(const [label,value] of dates){const row=el("div","discount-timing-row");row.append(el("dt","",label),el("dd","",value));timing.append(row)}
  body.append(timing);
  if(!historical){const d=deadline(o);if(ending(o)&&d){const n=days(d.date);body.append(el("p","catalog-deadline",d.label+" · "+(n===0?"Today":n===1?"1 day left":n+" days left")+(o.kind==="Existing vouchers only"?" · Existing vouchers only":"")))}}
  const disclosure=el("details","discount-disclosure"),summary=el("summary","discount-disclosure-summary"),chevron=el("span","discount-disclosure-chevron");
  chevron.setAttribute("aria-hidden","true");summary.append(el("span","","Savings, eligibility & redemption"),chevron);
  const dl=el("dl","discount-details");for(const [k,v] of [["Savings",o.savings],["Eligibility",o.eligibility],["How to claim / redeem",o.redeem]])dl.append(el("dt","",k),el("dd","",v));
  disclosure.append(summary,dl);body.append(disclosure);
  const meta=el("p","discount-meta");meta.append(el("span","","Checked "+shortDate(o.verified)+" "+o.verified.slice(0,4)));if(!historical&&isNew(o))meta.append(el("span","discount-new-label","Added "+shortDate(added(o))));
  body.append(meta);
  const foot=el("div","cardfoot"),tag=el("span","category-tag",(glyph[o.category]||"▤")+" "+o.category),link=el("a","",historical?"Historical terms ↗":"Official offer ↗");
  tag.dataset.tone=categoryTone[o.category]||"slate";link.href=o.url;link.target="_blank";link.rel="noopener noreferrer";link.setAttribute("aria-label",(historical?"Historical terms for ":"Official offer for ")+o.title);foot.append(tag,link);body.append(foot);c.append(figure,body);return c
}
function compare(a,b){const sort=$("sort").value;if(sort==="provider")return a.provider.localeCompare(b.provider)||a.title.localeCompare(b.title);if(sort==="name")return a.title.localeCompare(b.title);if(sort==="deadline"||state.spotlight==="ending"&&sort==="saving")return (deadline(a)?.date||"9999").localeCompare(deadline(b)?.date||"9999")||a.provider.localeCompare(b.provider);return (b.percent??-1)-(a.percent??-1)||a.provider.localeCompare(b.provider)}
function render(){const all=matching(true),rows=matching().sort(compare);for(const [c,{b,count}] of nodes){const n=c==="All"?all.length:all.filter(o=>o.category===c).length;count.textContent=n;b.setAttribute("aria-pressed",String(state.category===c));b.dataset.empty=String(n===0);b.setAttribute("aria-label",(c==="All"?"All discounts":c)+": "+n+" matching offers")}const filters=[$("search").value.trim()?"Search: "+$("search").value.trim():"",$("provider").value!=="All"?"Provider: "+$("provider").value:"",$("type").value!=="All"?"Offer type: "+$("type").value:"",state.category!=="All"?"Collection: "+state.category:"",state.spotlight!=="All"?modes.find(m=>m.mode===state.spotlight).title:""].filter(Boolean);const indicator=$("active-filter-indicator");indicator.hidden=!filters.length;indicator.title=filters.join("; ");indicator.setAttribute("aria-label",filters.length+" active filters: "+filters.join("; "));$("active-filter-count").textContent=filters.length;$("clear-active-filters").hidden=!filters.length;$("collection-count-note").hidden=!($("search").value.trim()||$("provider").value!=="All"||$("type").value!=="All"||state.spotlight!=="All");$("collection-count-note").textContent="Counts reflect search, provider, offer type and highlight filters across all collections.";const candidates=matching(false,true);for(const [mode,{button,summary,count,m}] of spotlights){const n=candidates.filter(m.test).length;button.setAttribute("aria-pressed",String(state.spotlight===mode));count.textContent=n;count.setAttribute("aria-label",n+" matching offers");summary.textContent=n?m.desc:m.empty}$("collection-heading").textContent=state.category==="All"?"Find your next discount":state.category;$("result-count").textContent="Showing "+rows.length+" of "+active.length+" offers";$("cards").replaceChildren(...(rows.length?rows.map(o=>card(o)):[el("p","empty","No matching discounts. Try another filter.")]))}
for(const id of ["search","provider","type","sort"])$(id).addEventListener(id==="search"?"input":"change",render);
function reset(){state.category="All";state.spotlight="All";$("search").value="";$("provider").value="All";$("type").value="All";$("sort").value="saving";render()}$("reset").addEventListener("click",reset);$("clear-active-filters").addEventListener("click",()=>{reset();$("reset").focus()});

$("discount-total").textContent=active.length;$("discount-availability").textContent=active.filter(o=>o.kind!=="Existing vouchers only").length+" current pathways · "+active.filter(o=>o.kind==="Existing vouchers only").length+" existing-voucher offers";for(const id of ["discount-reviewed","discount-footer-reviewed"]){$(id).textContent=date(data.reviewed);$(id).dateTime=data.reviewed}
$("discount-expired-count").textContent=past.length;$("discount-expired").replaceChildren(...(past.length?past.map(o=>card(o,true)):[el("p","empty","No expired discounts in the catalog.")]));
render();
})();
