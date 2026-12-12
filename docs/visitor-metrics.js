// Public aggregate display is intentionally disabled until explicitly enabled.
// This is a public, read-only aggregate endpoint, not an API credential.
const SHOW_VISITOR_METRICS = false;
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
      data.countries<=data.visitors && data.countries<=300 && data.visitors>0;
  }
  function render(data){
    if(!valid(data))return;
    for(const key of keys)section.querySelector('[data-metric="'+key+'"]').textContent=data[key].toLocaleString("en-US");
    const stamp=new Date(data.updated_at).toISOString().slice(0,16).replace("T"," ");
    const status=section.querySelector("[data-visitor-status]");
    status.textContent="Google Analytics · Since 12 Dec 2026 · Updated "+stamp+" UTC";
    status.title="Recorded GA4 users and page views through yesterday. Unknown countries excluded. Consent choices and blockers may reduce recorded totals.";
    section.hidden=false;
  }
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),8000);
  fetch(endpoint,{credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store",signal:controller.signal})
    .then(response=>{if(!response.ok)throw Error("Metrics unavailable");return response.json()})
    .then(render).catch(()=>{/* Missing, blocked, or invalid snapshots leave the footer unchanged. */})
    .finally(()=>clearTimeout(timer));
})();
