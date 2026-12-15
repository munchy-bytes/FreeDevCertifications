// Public repository statistic; same-origin snapshot, no analytics or visitor tracking.
(function(){
  "use strict";
  const nodes=[...document.querySelectorAll("[data-github-stars]")];
  const section=document.querySelector("[data-visitor-metrics]");
  const metric=document.querySelector("[data-github-stars-metric]");
  const ribbon=document.querySelector(".github-star-ribbon");
  if(!nodes.length)return;
  if(metric){metric.hidden=false;if(section)section.hidden=false;}
  const valid=data=>data&&Number.isSafeInteger(data.stars)&&data.stars>=0&&typeof data.updated_at==="string"&&Number.isFinite(Date.parse(data.updated_at));
  fetch("github-stars.json",{credentials:"omit",cache:"no-cache",referrerPolicy:"no-referrer"})
    .then(response=>{if(!response.ok)throw Error("GitHub snapshot unavailable");return response.json();})
    .then(data=>{
      if(!valid(data))throw Error("Invalid GitHub snapshot");
      const count=data.stars.toLocaleString("en-US");
      const stamp=new Date(data.updated_at).toISOString().slice(0,16).replace("T"," ");
      const title="GitHub stars · Cached count recorded "+stamp+" UTC";
      for(const node of nodes){node.textContent=count;node.title=title;node.hidden=false;}
      if(metric)metric.title=title;
      if(ribbon){ribbon.setAttribute("aria-label","Star Free Dev Certifications on GitHub ("+count+" stars)");ribbon.title=title+" · Star this project";}
    })
    .catch(()=>{if(metric)metric.title="GitHub star count temporarily unavailable";});
})();
