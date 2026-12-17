// Public aggregate display is enabled independently of local analytics consent; no personal visitor data is published.
// This is a public, read-only aggregate endpoint, not an API credential.
const SHOW_VISITOR_METRICS = true;
(function(){
  "use strict";
  if(!SHOW_VISITOR_METRICS)return;
  const endpoint="https://script.google.com/macros/s/AKfycbyiNkAF3Vd94LJHtGL8hj-esKYd5hIrbtsaOsq1shVg99QgBOYyNxhSKehaIicPMgWd/exec";
  const baseline="2026-12-12";
  const section=document.querySelector("[data-visitor-metrics]");
  if(!section)return;
  const keys=["visitors","page_views","countries"];
  function valid(data){
    return !!data && data.start_date===baseline &&
      typeof data.updated_at==="string" && Number.isFinite(Date.parse(data.updated_at)) &&
      Date.parse(data.updated_at)>=Date.parse(baseline) &&
      keys.every(key=>Number.isSafeInteger(data[key])&&data[key]>=0) &&
      data.countries<=data.visitors && data.countries<=300;
  }
  const status=section.querySelector("[data-visitor-status]");
  for(const key of keys)section.querySelector('[data-metric="'+key+'"]').textContent="—";
  for(const node of section.querySelectorAll("[data-ga-metric]"))node.hidden=false;
  status.hidden=false;
  status.textContent="Google Analytics · Loading statistics…";
  section.hidden=false;
  function render(data){
    if(!valid(data)){
      status.textContent=data?.status==="awaiting_data"?"Google Analytics · Awaiting first daily refresh":"Google Analytics · Statistics temporarily unavailable";
      return;
    }
    for(const key of keys)section.querySelector('[data-metric="'+key+'"]').textContent=data[key].toLocaleString("en-US");
    const stamp=new Date(data.updated_at).toISOString().slice(0,16).replace("T"," ");
    status.textContent="Google Analytics · Reported property traffic (consenting visits) · Since 12 Dec 2026 · Updated "+stamp+" UTC";
    status.title="GA4 figures reported by the existing aggregate endpoint through yesterday. The property now covers the Munchy Bytes community; totals may include other community websites depending on endpoint filters. Unknown countries excluded. Public totals are visible regardless of local consent; visits without analytics consent and blocked tracking are not included.";
    section.hidden=false;
  }
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),8000);
  fetch(endpoint,{credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store",signal:controller.signal})
    .then(response=>{if(!response.ok)throw Error("Metrics unavailable");return response.json()})
    .then(render).catch(()=>{status.textContent="Google Analytics · Statistics temporarily unavailable";})
    .finally(()=>clearTimeout(timer));
})();
