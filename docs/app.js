(()=>{"use strict";if(document.body.dataset.page==="discounts")return;const data=window.CATALOG,archived=document.body.dataset.page==="archive",now=new Date(),today=now.toISOString().slice(0,10),claimOpen=o=>o.claimClosesAt?now.getTime()<Date.parse(o.claimClosesAt):!o.claimBy||today<=o.claimBy, timedArchive=[], live=data.active.flatMap(r=>{const o=r[7];if(!o)return [r];if(r[3]==="Full scholarship"){if(o.opens&&o.opens>today)return [];if((o.claimBy||o.claimClosesAt)&&!claimOpen(o)){const historical=r.slice();historical[3]="Expired offer";historical[6]=o.claimBy||o.claimClosesAt.slice(0,10);timedArchive.push(historical);return []}}if(o.examBy&&today>o.examBy){const a=r.slice();a[3]="Expired offer";a[6]=o.claimBy?o.claimBy+" / "+o.examBy:o.examBy;timedArchive.push(a);return []}if(["Occasional free exam","Conditional voucher"].includes(r[3])&&o.claimBy&&!claimOpen(o)){const a=r.slice();a[3]="Existing vouchers only";a[4]="New voucher requests closed "+o.claimBy+". "+r[4];return [a]}return [r]}),items=archived?[...data.archive,...timedArchive]:live;
const $=id=>document.getElementById(id),el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x};

// Provider website icons and credential-specific media. Never substitute another credential's badge.
const library=window.LIBRARY_MEDIA||{providers:{},credentials:{}};
const tones={"Free exam":["green","✓"],"Occasional free exam":["amber","⚡"],"Conditional voucher":["amber","◇"],"Full scholarship":["teal","✦"],"Existing vouchers only":["amber","◷"],"Skills assessment":["blue","⌘"],"Assessed certificate":["violet","▣"],"Course-based certification":["teal","▤"],"Completion certificate":["slate","▤"],"Microcredential":["blue","✦"],"Credential catalog":["slate","▦"],"Fee unverified":["amber","?"],"Expired offer":["rose","◷"],"Discontinued":["rose","×"],"Unverified":["amber","?"],"Legacy":["slate","▤"],"Changed terms":["amber","↻"]};const categoryTone={"Data & databases":"blue","AI & cloud":"violet","Education & AI literacy":"teal","Software development":"green","Business & marketing":"amber","Project management & agile":"teal","MIS & IT management":"blue","Cybersecurity":"rose","Research & academic publishing":"violet","All":"slate"};const categoryGlyph={"Data & databases":"▤","AI & cloud":"✳","Education & AI literacy":"▰","Software development":"‹/›","Business & marketing":"↗","Project management & agile":"✓","MIS & IT management":"▦","Cybersecurity":"◇","Research & academic publishing":"✎"};
function providerIcon(provider){const box=el("span","provider-icon"),domain=library.providers[provider];const fallback=el("span","provider-initial",provider.split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase());box.append(fallback);if(domain){const img=el("img");img.alt="";img.loading="lazy";img.width=24;img.height=24;img.referrerPolicy="no-referrer";img.addEventListener("load",()=>{fallback.hidden=true});img.addEventListener("error",()=>img.remove());img.src="https://www.google.com/s2/favicons?domain="+encodeURIComponent(domain)+"&sz=64";box.append(img)}return box}
function cover(provider,name,category,type){const figure=el("figure","credential-cover"),visual=el("div","cover-visual"),caption=el("figcaption","media-label"),asset=library.credentials[name];const placeholder=()=>{visual.replaceChildren();visual.className="cover-visual editorial-cover";visual.append(el("span","cover-kicker",provider),el("span","cover-glyph",categoryGlyph[category]||"▤"),el("span","cover-title",name));caption.replaceChildren(document.createTextNode("Preview unavailable · illustrative cover"))};if(asset){visual.classList.add(asset.kind==="artwork"?"program-art":"badge-art");const image=el("img");image.alt=(asset.kind==="badge"?"Badge artwork: ":"Program illustration: ")+name;image.loading="lazy";image.decoding="async";image.addEventListener("error",placeholder,{once:true});image.src=asset.url;visual.append(image);caption.textContent=asset.label;if(asset.source){const a=el("a","media-source","Source ↗");a.href=asset.source;a.target="_blank";a.rel="noopener noreferrer";caption.append(" · ",a)}}else placeholder();figure.append(visual,caption);return figure}
// Brand colors are fixed to the original Munchy Bytes logo in style.css.


const state={category:"All",search:"",provider:"All",type:"All",sort:"default",spotlight:"All"};
// Editorial shortcuts into the existing catalog (no duplicate cards).
const dayMs=86400000,dayNumber=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||"")?Date.parse(s+"T00:00:00Z")/dayMs:NaN;
const daysUntil=s=>dayNumber(s)-dayNumber(today);
const addedDate=r=>(data.addedOn||{})[r[0]+"|"+r[1]];
const isNew=r=>{const days=-daysUntil(addedDate(r));return Number.isFinite(days)&&days>=0&&days<14};
function upcomingDeadline(r){
  const offer=r[7];if(!offer||offer.opens&&offer.opens>today)return null;
  if(!["Free exam","Occasional free exam","Conditional voucher","Existing vouchers only","Full scholarship"].includes(r[3]))return null;
  const existing=r[3]==="Existing vouchers only";
  if(!existing&&offer.claimBy&&claimOpen(offer))return {date:offer.claimBy,label:r[3]==="Full scholarship"?"Apply by":"Claim by",existing:false};
  if(offer.examBy&&daysUntil(offer.examBy)>=0)return {date:offer.examBy,label:"Exam by",existing};
  return null;
}
const expiringSoon=r=>{const d=upcomingDeadline(r);return !!d&&daysUntil(d.date)<=30};
const spotlightMatch=(r,mode)=>mode==="All"||(mode==="new"?isNew(r):expiringSoon(r));
const shortDate=s=>new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(s+"T00:00:00Z"));
const spotlightDefs=[
  {mode:"new",glyph:"✦",title:"What's new",desc:"Added to the directory in the past 14 days",empty:"No recently added listings"},
  {mode:"ending",glyph:"◷",title:"Don't miss these opportunities",desc:"Claim or exam deadlines in the next 30 days",empty:"No approaching deadlines"}
];
const spotlightNodes=new Map();
if(!archived){
  const strip=el("section","catalog-spotlights");strip.setAttribute("aria-label","Catalog highlights");
  for(const d of spotlightDefs){
    const button=el("button","spotlight-button");button.type="button";button.dataset.mode=d.mode;button.setAttribute("aria-pressed","false");button.setAttribute("aria-controls","cards");button.title=d.desc;
    const icon=el("span","spotlight-icon",d.glyph);icon.setAttribute("aria-hidden","true");
    const copy=el("span","spotlight-copy"),title=el("strong","",d.title),summary=el("small","spotlight-summary",d.desc),count=el("span","spotlight-count","0");
    copy.append(title,summary);button.append(icon,copy,count);
    strip.append(button);
    button.addEventListener("click",()=>{state.spotlight=state.spotlight===d.mode?"All":d.mode;render()});
    spotlightNodes.set(d.mode,{button,count,summary,def:d});
  }
  document.querySelector(".catalog-panel .controls").before(strip);
}
function syncSpotlights(){
  const candidates=matchingEntries(state.type,state.category,"All");
  for(const [mode,{button,count,summary,def}] of spotlightNodes){
    const matches=candidates.filter(r=>spotlightMatch(r,mode));
    const active=state.spotlight===mode;button.setAttribute("aria-pressed",String(active));count.textContent=String(matches.length);
    count.setAttribute("aria-label",matches.length+" matching listings");
    if(!matches.length){summary.textContent=def.empty;continue}
    if(mode==="new"){summary.textContent="Added in the past 14 days";continue}
    const nearest=matches.map(upcomingDeadline).sort((a,b)=>a.date.localeCompare(b.date))[0];
    summary.textContent="Next deadline: "+shortDate(nearest.date)+" · Within 30 days";
  }
}
const counts=items.reduce((a,r)=>(a[r[2]]=(a[r[2]]||0)+1,a),Object.create(null));

$("reviewed").textContent=data.reviewed;
const updated=$("last-updated");if(updated&&data.updatedAt){const date=new Date(data.updatedAt);if(Number.isFinite(date.getTime())){updated.dateTime=data.updatedAt;updated.textContent=new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:"UTC"}).format(date)+" UTC";updated.title=data.updatedAt;}}
const n=t=>items.filter(r=>r[3]===t).length;
const other=n("Full scholarship")+n("Microcredential")+n("Assessed certificate")+n("Course-based certification")+n("Completion certificate")+n("Skills assessment");
const stats=archived?[[items.length,"Archived entries","slate","▤"],[n("Expired offer"),"Past offers","rose","◷"],[n("Unverified"),"Unverified","amber","?"],[new Set(items.map(r=>r[0])).size,"Providers","blue","▦"]]:[[items.length,"Catalog listings","blue","▦"],[n("Free exam")+n("Occasional free exam"),"Free exams & offers","green","✓"],[n("Conditional voucher"),"Conditional vouchers","amber","◇"],[other,"Other free credentials","violet","✦"]];
stats.forEach(([v,l,t,g])=>{const x=el("div","stat"),icon=el("span","stat-icon",g),copy=el("div","stat-copy");x.dataset.tone=t;icon.setAttribute("aria-hidden","true");copy.append(el("strong","",String(v)),el("span","",l));x.append(icon,copy);$("stats").append(x)});
function options(id,idx,label){const s=$(id),a=el("option","",label);a.value="All";s.append(a);[...new Set(items.map(r=>r[idx]))].sort().forEach(v=>{const o=el("option","",v);o.value=v;s.append(o)})}
options("provider",0,"All providers");options("type",3,"All statuses");
// One-click shortcut for the three priority credential types. Only on the current directory.
const essentialTypes=new Set(["Free exam","Occasional free exam","Course-based certification","Certificate program"]);
const essentialValue="__essentials__";
const essentialButton=$("essential-filter");
function matchesType(type,selected){return selected==="All"||(selected===essentialValue?essentialTypes.has(type):type===selected)}
if(essentialButton){const option=el("option","","Essential free certifications");option.value=essentialValue;$("type").append(option);$("essential-count").textContent=String(items.filter(r=>essentialTypes.has(r[3])).length);essentialButton.addEventListener("click",()=>{state.type=state.type===essentialValue?"All":essentialValue;$("type").value=state.type;render()})}
function syncEssential(){if(!essentialButton)return;const active=state.type===essentialValue;essentialButton.setAttribute("aria-pressed",String(active));$("essential-label").textContent=active?"Show all credential types":"Show essential free certifications";const nextType=active?"All":essentialValue;const count=matchingEntries(nextType).length;$("essential-count").textContent=String(count);$("essential-count").setAttribute("aria-label",count+" matching entries after switching");}

$("hero-count").textContent=String(items.length);
const breakdown=$("hero-breakdown");if(breakdown)(archived?[[n("Expired offer"),"Expired offers"],[n("Unverified"),"Unverified"],[items.length-n("Expired offer")-n("Unverified"),"Other historical"]]:[[n("Free exam")+n("Occasional free exam"),"Free exams"],[n("Conditional voucher")+n("Existing vouchers only"),"Vouchers"],[items.length-n("Free exam")-n("Occasional free exam")-n("Conditional voucher")-n("Existing vouchers only"),"Other listings"]]).forEach(([v,l],i)=>{const bar=el("span","breakdown-segment segment-"+i);bar.style.flexGrow=String(v);bar.title=l+": "+v;breakdown.append(bar)});
const archiveAvailability=$("archive-availability");if(archiveAvailability)archiveAvailability.textContent=n("Expired offer")+" expired offers · "+n("Unverified")+" unverified";
// Two distinct featured exams. Active 100% offers first, then a shared UTC Monday rotation.
function featuredExamsFor(rows,date){
  const day=date.toISOString().slice(0,10),key=r=>r[0]+"\u0000"+r[1];
  const distinct=entries=>{const seen=new Set();return entries.filter(r=>{const k=key(r);if(seen.has(k))return false;seen.add(k);return true})};
  const promos=distinct(rows.filter(r=>r[3]==="Occasional free exam"&&r[7]?.discount===100&&(!r[7].opens||r[7].opens<=day)&&r[7].claimBy&&day<=r[7].claimBy&&(!r[7].examBy||day<=r[7].examBy)).sort((a,b)=>a[7].claimBy.localeCompare(b[7].claimBy)||a[1].localeCompare(b[1])));
  const selected=promos.slice(0,2),used=new Set(selected.map(key));
  // Editorial pick for the week of December 7–13, 2026; the regular rotation resumes Monday UTC.
  if(day>="2026-12-07"&&day<"2026-12-14"&&selected.length<2){
    const pick=rows.find(r=>r[0]==="Google for Education"&&r[1]==="Gemini Certified Educator"&&r[3]==="Free exam"&&!used.has(key(r))&&(!r[7]?.examBy||day<=r[7].examBy));
    if(pick){selected.push(pick);used.add(key(pick))}
  }
  const pool=distinct(rows.filter(r=>r[3]==="Free exam"&&!used.has(key(r))&&(!r[7]?.examBy||day<=r[7].examBy)).sort((a,b)=>a[1].localeCompare(b[1])||a[0].localeCompare(b[0])));
  let seed=0x4d425954;for(let i=pool.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[pool[i],pool[j]]=[pool[j],pool[i]]}
  const week=Math.floor((date.getTime()-Date.UTC(1970,0,5))/604800000);
  if(pool.length){const slots=2-selected.length,offset=((week*slots%pool.length)+pool.length)%pool.length;for(let i=0;i<Math.min(slots,pool.length);i++)selected.push(pool[(offset+i)%pool.length])}
  return selected;
}
const featured=archived?[]:featuredExamsFor(items,new Date());
[["feature","featured-content"],["feature-secondary","featured-content-secondary"]].forEach(([tileId,contentId],i)=>{
  const tile=$(tileId),holder=$(contentId),feature=featured[i];if(!tile||!holder)return;
  tile.hidden=!feature;if(!feature)return;
  tile.classList.toggle("feature-full",featured.length===1);
  const [provider,name,category,type,details,url]=feature,visual=cover(provider,name,category,type);
  visual.classList.add("featured-cover");const copy=el("div","feature-copy"),title=el("strong","",name),brand=el("span","provider");
  brand.append(providerIcon(provider),document.createTextNode(provider));const promo=type==="Occasional free exam";
  const link=el("a","feature-link",promo?"Claim free exam ↗":"Explore certification ↗");link.href=url;link.target="_blank";link.rel="noopener noreferrer";
  tile.querySelector(".eyebrow").textContent=promo?"Limited-time free exam":"Featured free exam";
  copy.append(brand,title);if(promo)copy.append(el("small","feature-deadline","Claim by "+feature[7].claimBy));copy.append(link);holder.append(visual,copy);
});
// Faceted collection counts use the same filtering rules as the catalog,
// except for the selected collection itself, so alternative collections remain browsable.
function matchingEntries(type=state.type,category=state.category,spotlight=state.spotlight){const words=state.search.toLowerCase().trim().split(/\s+/).filter(Boolean);return items.filter(r=>(category==="All"||r[2]===category)&&(state.provider==="All"||r[0]===state.provider)&&matchesType(r[3],type)&&spotlightMatch(r,spotlight)&&words.every(w=>r.join(" ").toLowerCase().includes(w)))}
function activeFilters(){return [state.spotlight==="new"?"What’s new":state.spotlight==="ending"?"Approaching deadlines":"",state.category!=="All"?"Collection: "+state.category:"",state.search.trim()?"Search: "+state.search.trim():"",state.provider!=="All"?"Provider: "+state.provider:"",state.type!=="All"?(state.type===essentialValue?"Essential free certifications":"Credential: "+state.type):""].filter(Boolean)}
const categoryNodes=new Map();
function cats(){$("categories").replaceChildren();categoryNodes.clear();["All",...Object.keys(counts).sort((a,b)=>a.localeCompare(b))].forEach(c=>{const b=el("button","cat");b.type="button";b.dataset.tone=categoryTone[c]||"slate";const glyph=el("span","cat-icon",c==="All"?"▦":categoryGlyph[c]||"▤");glyph.setAttribute("aria-hidden","true");const label=el("strong","",c==="All"?"All certifications":c),count=el("small","cat-count","0");b.append(glyph,label,count);b.addEventListener("click",()=>{state.category=c;render()});categoryNodes.set(c,{button:b,count});$("categories").append(b)})}
function syncCollections(){const matching=matchingEntries(state.type,"All");const totals=matching.reduce((a,r)=>(a[r[2]]=(a[r[2]]||0)+1,a),Object.create(null));for(const [category,node] of categoryNodes){const count=category==="All"?matching.length:(totals[category]||0);node.count.textContent=String(count);node.button.setAttribute("aria-pressed",String(state.category===category));node.button.dataset.empty=String(count===0);node.button.setAttribute("aria-label",(category==="All"?"All certifications":category)+": "+count+" matching entries")}const note=$("collection-count-note");note.hidden=!(state.search.trim()||state.provider!=="All"||state.type!=="All"||state.spotlight!=="All");if(state.spotlight!=="All")note.textContent="Counts reflect search, provider, credential and highlight filters across all collections.";else note.textContent="Counts reflect search, provider and credential filters across all collections.";}
function syncFilterIndicator(){const filters=activeFilters(),count=filters.length,indicator=$("active-filter-indicator");indicator.hidden=count===0;$("active-filter-count").textContent=String(count);indicator.title=filters.join("; ");indicator.setAttribute("aria-label",count+" active "+(count===1?"filter: ":"filters: ")+filters.join("; "));$("clear-active-filters").hidden=count===0;}
function render(){syncCollections();syncFilterIndicator();syncEssential();syncSpotlights();$("collection-heading").textContent=state.category==="All"?(archived?"Browse past opportunities":"Find your next credential"):state.category;const list=matchingEntries();if(state.sort==="default"&&state.spotlight==="new")list.sort((a,b)=>addedDate(b).localeCompare(addedDate(a))||a[1].localeCompare(b[1]));if(state.sort==="default"&&state.spotlight==="ending")list.sort((a,b)=>upcomingDeadline(a).date.localeCompare(upcomingDeadline(b).date)||a[1].localeCompare(b[1]));if(state.sort==="name")list.sort((a,b)=>a[1].localeCompare(b[1]));if(state.sort==="provider")list.sort((a,b)=>a[0].localeCompare(b[0])||a[1].localeCompare(b[1]));$("result-count").textContent="Showing "+list.length+" of "+items.length+" entries";$("cards").replaceChildren();if(!list.length){$("cards").append(el("p","empty","No matching entries. Try a different search or reset filters."));return}list.forEach(row=>{const [provider,name,category,type,details,url,period]=row;const a=el("article","cert"),top=el("div","top"),status=el("span","status",type);status.dataset.type=type;status.dataset.tone=(tones[type]||["slate"])[0];status.textContent=(tones[type]||["slate","•"])[1]+" "+type;const brand=el("span","provider");brand.append(providerIcon(provider),document.createTextNode(provider));top.append(brand,status);const body=el("div","cardbody");body.append(top,el("h3","",name),el("p","details",details));if(period)body.append(el("p","muted","Period: "+period));if(!archived){const deadline=upcomingDeadline(row);if(expiringSoon(row)&&deadline){const n=Math.max(0,daysUntil(deadline.date)),line=el("p","catalog-deadline",deadline.label+" "+shortDate(deadline.date)+" "+deadline.date.slice(0,4)+" · "+(n===0?"Today":n===1?"1 day left":n+" days left")+(deadline.existing?" · Existing vouchers only":""));body.append(line)}if(isNew(row))body.append(el("p","catalog-added","Added "+shortDate(addedDate(row))));}a.append(cover(provider,name,category,type),body);const foot=el("div","cardfoot"),link=el("a","",archived?"Historical source ↗":"Official source ↗");link.href=url;link.target="_blank";link.rel="noopener noreferrer";link.setAttribute("aria-label",(archived?"Historical source for ":"Official source for ")+name);const tag=el("span","category-tag", (categoryGlyph[category]||"▤")+" "+category);tag.dataset.tone=categoryTone[category]||"slate";foot.append(tag,link);body.append(foot);$("cards").append(a)})}
$("search").addEventListener("input",e=>{state.search=e.target.value;render()});["provider","type","sort"].forEach(k=>$(k).addEventListener("change",e=>{state[k]=e.target.value;render()}));function resetFilters(){Object.assign(state,{category:"All",search:"",provider:"All",type:"All",sort:"default",spotlight:"All"});$("search").value="";$("provider").value="All";$("type").value="All";$("sort").value="default";render()}$("reset").addEventListener("click",resetFilters);$("clear-active-filters").addEventListener("click",()=>{resetFilters();$("reset").focus()});cats();render()})();
// Memorial CV preview: shared by the homepage card and first-visit tribute.
// The existing memorial dialog stays open underneath this image viewer.
(function(){
  const triggers=[...document.querySelectorAll("a.memorial-cv-link")],dialog=document.getElementById("memorial-cv-dialog"),image=document.getElementById("memorial-cv-image"),close=document.getElementById("memorial-cv-close");
  if(!triggers.length||!dialog||!image||!close||typeof dialog.showModal!=="function")return;
  let opener=null;
  for(const trigger of triggers){
    trigger.setAttribute("aria-haspopup","dialog");trigger.setAttribute("aria-controls",dialog.id);
    trigger.addEventListener("click",function(event){
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
      event.preventDefault();if(dialog.open)return;opener=trigger;
      if(!image.getAttribute("src"))image.src=trigger.getAttribute("href");dialog.showModal();
    });
  }
  close.addEventListener("click",function(){dialog.close()});
  dialog.addEventListener("click",function(event){if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}});
  dialog.addEventListener("close",function(){if(opener)opener.focus();opener=null});
})();

// Permanent memorial: manual access on all pages; automatic display on the homepage only.
(function(){
  // Only the automatic opening is restricted to the main directory.
  const pathname=window.location.pathname;
  const autoHomepage=document.body.dataset.page==="directory"&&["/FreeDevCertifications/","/FreeDevCertifications","/FreeDevCertifications/index.html","/","/index.html"].includes(pathname);
  const dialog=document.getElementById("memorial-tribute"),trigger=document.getElementById("memorial-tribute-open"),close=document.getElementById("memorial-tribute-close"),continueButton=document.getElementById("memorial-tribute-continue"),dismiss=document.getElementById("memorial-tribute-dismiss");
  if(!dialog||!close||!continueButton||!dismiss||typeof dialog.showModal!=="function")return;
  // Deliberately use a new key: previous automatic impressions were not explicit opt-outs.
  const key="munchy-bytes-memorial-dismissed-v1";
  const sessionKey="munchy-bytes-memorial-seen-v1";
  let openedManually=false;
  function isDismissed(){try{if(localStorage.getItem(key)==="1")return true}catch(e){}try{return sessionStorage.getItem(key)==="1"}catch(e){return false}}
  function markDismissed(){try{localStorage.setItem(key,"1")}catch(e){}try{sessionStorage.setItem(key,"1")}catch(e){}}
  function seenThisSession(){try{return sessionStorage.getItem(sessionKey)==="1"}catch(e){return false}}
  function markSeen(){try{sessionStorage.setItem(sessionKey,"1")}catch(e){}}
  function open(manual){if(dialog.open)return;openedManually=manual;dialog.showModal();if(autoHomepage)markSeen()}
  if(trigger){trigger.hidden=false;trigger.addEventListener("click",()=>open(true))}
  close.addEventListener("click",()=>dialog.close());
  continueButton.addEventListener("click",()=>dialog.close());
  dismiss.addEventListener("click",()=>{markDismissed();dialog.close()});
  dialog.addEventListener("click",event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}});
  dialog.addEventListener("close",()=>{if(openedManually&&trigger)trigger.focus();openedManually=false});
  if(autoHomepage&&!isDismissed()&&!seenThisSession())open(false);
})();



// Optional first-party consent for GA4 usage measurement. Shared by Discover and Archive.
// No analytics tracking library or tracking events are sent before opt-in.
(function(){
  "use strict";
  const id="G-KPLMJVE136",key="fdc-analytics-consent-v1",page=document.body.dataset.page||"directory";
  const disableKey="ga-disable-"+id;
  let choice=null,started=false,searchTimer;
  try{choice=localStorage.getItem(key)}catch(e){}
  const footer=document.querySelector(".footer-meta");
  if(!footer)return;
  const panel=document.createElement("section");
  panel.className="analytics-consent";
  panel.id="analytics-consent";
  panel.hidden=true;
  panel.setAttribute("aria-label","Optional analytics");
  const copy=document.createElement("div");
  copy.className="analytics-consent-copy";
  const description=document.createElement("span");
  description.textContent="Allow optional Google Analytics cookies to measure visits and catalog interactions? Public statistics remain visible if you decline; your own visit will not be included in GA4.";
  const info=document.createElement("a");
  info.href="https://policies.google.com/technologies/partner-sites";
  info.target="_blank";info.rel="noopener noreferrer";
  info.textContent="Privacy details ↗";
  copy.append(description,info);
  const controls=document.createElement("div");
  controls.className="analytics-consent-actions";
  const button=(label,cls)=>{const b=document.createElement("button");b.type="button";b.className=cls;b.textContent=label;return b};
  const accept=button("Allow","analytics-choice"),decline=button("Decline","analytics-choice");
  controls.append(accept,decline);panel.append(copy,controls);document.body.append(panel);
  const settings=button("Privacy settings","analytics-settings");
  settings.setAttribute("aria-expanded","false");
  settings.setAttribute("aria-controls",panel.id);
  const rssGroup=footer.querySelector(".footer-rss-group");
  const privacyIcon=document.createElementNS("http://www.w3.org/2000/svg","svg");
  for(const [k,v] of Object.entries({viewBox:"0 0 24 24",width:"16",height:"16",fill:"none",stroke:"currentColor","stroke-width":"1.7","stroke-linecap":"round","stroke-linejoin":"round","aria-hidden":"true"}))privacyIcon.setAttribute(k,v);
  const shield=document.createElementNS("http://www.w3.org/2000/svg","path");shield.setAttribute("d","M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z");privacyIcon.append(shield);settings.prepend(privacyIcon);
  footer.insertBefore(settings,rssGroup);
  function show(open){panel.hidden=!open;settings.setAttribute("aria-expanded",String(open));document.body.classList.toggle("analytics-consent-open",open)}
  function persist(value){choice=value;try{localStorage.setItem(key,value)}catch(e){}}
  function start(){
    if(started||choice!=="granted")return;
    started=true;window[disableKey]=false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
    window.gtag("consent","default",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    window.gtag("js",new Date());
    window.gtag("config",id,{allow_google_signals:false,allow_ad_personalization_signals:false,cookie_prefix:"fdc",cookie_path:"/FreeDevCertifications/"});
    const script=document.createElement("script");script.async=true;script.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(id);document.head.append(script);
  }
  function stop(){
    window[disableKey]=true;
    clearTimeout(searchTimer);
    if(started&&window.gtag)window.gtag("consent","update",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    for(const cookie of document.cookie.split(";")){
      const name=cookie.trim().split("=")[0];
      if(/^fdc_ga(?:_|$)/.test(name)){
        for(const path of ["/","/FreeDevCertifications/"]){
          document.cookie=name+"=; Max-Age=0; path="+path;
          document.cookie=name+"=; Max-Age=0; path="+path+"; domain="+location.hostname;
        }
      }
    }
  }
  function send(event,params={}){
    if(choice==="granted"&&started&&window.gtag)window.gtag("event",event,{...params,catalog_page:page,send_to:id});
  }
  accept.addEventListener("click",()=>{const reload=started&&choice==="denied";persist("granted");show(false);if(reload){location.reload();return}start()});
  decline.addEventListener("click",()=>{persist("denied");stop();show(false)});
  settings.addEventListener("click",()=>{show(panel.hidden);if(!panel.hidden)accept.focus()});
  show(choice!=="granted"&&choice!=="denied");
  if(choice==="granted")start();else window[disableKey]=true;
  document.addEventListener("click",event=>{
    const target=event.target instanceof Element?event.target:null;if(!target)return;
    const cat=target.closest("#categories .cat");
    if(cat){send("collection_select",{collection_name:cat.querySelector("strong")?.textContent||"All"});return}
    const essential=target.closest("#essential-filter");
    if(essential){send("credential_filter",{credential_status:essential.getAttribute("aria-pressed")==="true"?"Essential free certifications":"All"});return}
    const link=target.closest(".cardfoot a, a.feature-link");
    if(link){
      const card=link.closest(".cert"),feature=link.closest(".feature-copy");
      const name=(card?.querySelector("h3")||feature?.querySelector("strong"))?.textContent;
      const provider=(card||feature)?.querySelector(".provider")?.textContent;
      if(name)send("certification_click",{credential_name:name,credential_provider:provider||"",placement:card?"directory_card":"featured"});
    }
  });
  for(const [selector,event,param] of [["provider","provider_select","credential_provider"],["type","credential_filter","credential_status"]]){
    document.getElementById(selector)?.addEventListener("change",e=>send(event,{[param]:e.target.value}));
  }
  document.getElementById("search")?.addEventListener("input",e=>{
    clearTimeout(searchTimer);
    if(choice!=="granted"||!e.target.value.trim())return;
    // Never transmit user-entered search text.
    searchTimer=setTimeout(()=>send("catalog_search",{search_used:true}),800);
  });
})();

// Shared portfolio-style controls: keep existing preference keys and system default.
(function(){
  "use strict";
  const root=document.documentElement,theme=document.getElementById("theme"),system=document.getElementById("theme-system"),view=document.getElementById("view"),cards=document.getElementById("cards"),expired=document.getElementById("discount-expired");
  const read=(key,fallback)=>{try{return localStorage.getItem(key)||fallback}catch(e){return fallback}};
  const save=(key,value)=>{try{localStorage.setItem(key,value)}catch(e){}};
  const media=window.matchMedia("(prefers-color-scheme: dark)");
  let choice=read("cert-theme-v2","system");if(!["dark","light","system"].includes(choice))choice="system";
  const effective=()=>choice==="system"?(media.matches?"dark":"light"):choice;
  function paintTheme(){if(choice==="system")root.removeAttribute("data-theme");else root.dataset.theme=choice;if(theme){const dark=effective()==="dark",label=dark?"Switch to light mode":"Switch to dark mode";theme.textContent=dark?"☀":"◐";theme.title=label;theme.setAttribute("aria-label",label);theme.setAttribute("aria-pressed",String(dark));}if(system)system.setAttribute("aria-pressed",String(choice==="system"));}
  function setTheme(next){choice=next;save("cert-theme-v2",next);paintTheme()}
  if(theme)theme.addEventListener("click",()=>setTheme(effective()==="dark"?"light":"dark"));
  if(system)system.addEventListener("click",()=>setTheme("system"));
  if(media.addEventListener)media.addEventListener("change",()=>{if(choice==="system")paintTheme()});else if(media.addListener)media.addListener(()=>{if(choice==="system")paintTheme()});paintTheme();
  if(view&&cards){const buttons=[...view.querySelectorAll("button[data-view]")];function setView(mode){const list=mode==="list";cards.classList.toggle("list-view",list);if(expired)expired.classList.toggle("list-view",list);for(const b of buttons)b.setAttribute("aria-pressed",String(b.dataset.view===(list?"list":"grid")));save("library-view-v2",list?"list":"grid");}for(const b of buttons)b.addEventListener("click",()=>setView(b.dataset.view));setView(read("library-view-v2","grid"));}
})();
