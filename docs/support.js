// Shared, opt-in community support dialog. No payments, tracking or external scripts.
(function(){
  "use strict";
  const dialog=document.getElementById("support-dialog"),triggers=[...document.querySelectorAll("[data-support-open]")];
  if(!dialog||typeof dialog.showModal!=="function"||!triggers.length)return;
  const close=document.getElementById("support-close"),share=document.getElementById("support-share"),status=document.getElementById("support-copy-status"),input=document.getElementById("support-url"),fallback=dialog.querySelector(".support-copy-fallback");
  let opener=null,downOutside=false;
  for(const trigger of triggers)trigger.addEventListener("click",()=>{if(dialog.open)return;opener=trigger;status.textContent="";fallback.hidden=true;dialog.showModal();close.focus()});
  close.addEventListener("click",()=>dialog.close());
  const outside=e=>{const r=dialog.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom};
  dialog.addEventListener("pointerdown",e=>{downOutside=e.target===dialog&&outside(e)});
  dialog.addEventListener("click",e=>{if(downOutside&&e.target===dialog&&outside(e))dialog.close();downOutside=false});
  dialog.addEventListener("close",()=>{opener?.focus({preventScroll:true});opener=null;downOutside=false});
  share.addEventListener("click",async()=>{
    try{if(!navigator.clipboard?.writeText)throw Error("Clipboard unavailable");await navigator.clipboard.writeText(input.value);if(dialog.open){fallback.hidden=true;status.textContent="Link copied. Thank you for sharing!"}}
    catch(e){if(dialog.open){fallback.hidden=false;input.focus();input.select();status.textContent="Copy the selected link manually to share it."}}
  });
})();
