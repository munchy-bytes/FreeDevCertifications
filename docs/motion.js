(function(){
"use strict";
var root=document.documentElement,control=document.getElementById("motion-setting"),media=window.matchMedia("(prefers-reduced-motion: reduce)"),key="mb-hub-motion",choice="system";
try{var saved=localStorage.getItem(key);if(saved==="on"||saved==="off")choice=saved}catch(e){}
function paint(){root.dataset.motion=choice==="system"?(media.matches?"off":"on"):choice;if(control)control.value=choice}
if(control)control.addEventListener("change",function(){choice=control.value;try{if(choice==="system")localStorage.removeItem(key);else localStorage.setItem(key,choice)}catch(e){}paint()});
function update(){if(choice==="system")paint()}
if(media.addEventListener)media.addEventListener("change",update);else if(media.addListener)media.addListener(update);
paint();
})();
