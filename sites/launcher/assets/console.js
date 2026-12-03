(function(){"use strict";
const model=[
{title:"A NEW HOME.",label:"HOME",tone:"home",description:"A console-first interface, experienced in the browser. This is a design prototype, not the native Launcher.",body:"HOME is the opening space of the native POSTLAIN vision. This browser concept demonstrates focus, selection, and spatial navigation. Real app launching and the full cinematic interface still require native implementation."},
{title:"YOUR LIBRARY.",label:"LIBRARY",tone:"library",description:"Your space for games and apps, when device indexing and permissions are actually available.",body:"The developer APK has no installed-app discovery yet. This concept illustrates the Library surface without inventing games, posters, usage history, or access to your device."},
{title:"IN CONTROL.",label:"SYSTEM",tone:"system",description:"Settings should be direct, predictable, and adapted to your device.",body:"The native developer build currently provides a session-only reduce-motion switch. Display, controller profiles and wider settings are planned but not falsely represented here."},
{title:"INSTALL WITH INTENT.",label:"DOWNLOAD",tone:"download",description:"Get the latest explicitly labeled developer APK with a real SHA-256 checksum.",body:"Release metadata is provided by POSTLAIN's verified storage pipeline. The downloaded package is experimental, debug signed and not yet validated on your device."}
];
const tiles=Array.from(document.querySelectorAll(".tile"));const rail=document.getElementById("rail");const hub=document.getElementById("hub");let current=0,open=false;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
function edgePush(tile){const a=tile.getBoundingClientRect(),b=rail.getBoundingClientRect(),margin=12;let offset=0;if(a.left<b.left+margin)offset=a.left-b.left-margin;else if(a.right>b.right-margin)offset=a.right-b.right+margin;if(offset)rail.scrollBy({left:offset,behavior:reduce?"instant":"smooth"});}
function choose(index,focus){current=Math.max(0,Math.min(model.length-1,index));const item=model[current];document.body.dataset.tone=item.tone;document.getElementById("focus-index").textContent=String(current+1).padStart(2,"0")+" / 04 — "+item.label;document.getElementById("focus-title").textContent=item.title;document.getElementById("focus-description").textContent=item.description;
tiles.forEach((t,i)=>{const selected=i===current;t.classList.toggle("chosen",selected);t.setAttribute("aria-pressed",String(selected));});document.querySelectorAll("[data-nav]").forEach((t,i)=>t.classList.toggle("active",i===Math.min(current,2)));if(focus)edgePush(tiles[current]);if(focus)tiles[current].focus({preventScroll:true});}
function show(){if(open)return;open=true;const item=model[current];document.getElementById("hub-index").textContent=String(current+1).padStart(2,"0")+" / SPACE";document.getElementById("hub-title").textContent=item.label;document.getElementById("hub-body").textContent=item.body;document.getElementById("hub-link").hidden=current!==3;hub.hidden=false;document.getElementById("main").inert=true;document.getElementById("hub-close").focus();}
function hide(){if(!open)return;open=false;hub.hidden=true;document.getElementById("main").inert=false;tiles[current].focus({preventScroll:true});}
tiles.forEach((tile,i)=>tile.addEventListener("click",()=>{if(current===i)show();else choose(i,true);}));
document.querySelectorAll("[data-nav]").forEach((n,i)=>n.addEventListener("click",()=>choose(i,true)));
document.getElementById("hub-close").addEventListener("click",hide);document.getElementById("hub-back").addEventListener("click",hide);
hub.addEventListener("click",e=>{if(e.target.classList.contains("hub-backdrop"))hide();});
window.addEventListener("keydown",e=>{if(open){if(e.key==="Escape"||e.key==="Backspace"){e.preventDefault();hide();}return;}
if(e.target instanceof HTMLAnchorElement&&e.key==="Enter")return;
if(e.key==="ArrowRight"){e.preventDefault();choose(current+1,true);}else if(e.key==="ArrowLeft"){e.preventDefault();choose(current-1,true);}
else if(e.key==="ArrowDown"){e.preventDefault();choose(current+1,true);}else if(e.key==="ArrowUp"){e.preventDefault();choose(current-1,true);}
else if(e.key==="Enter"||e.key===" "){if(e.target instanceof HTMLButtonElement&&e.target.hasAttribute("data-nav"))return;e.preventDefault();show();}
else if(e.key==="Escape"){e.preventDefault();choose(0,true);}});
let previous=[];let axisAt=0;function gamepad(now){const gp=navigator.getGamepads?Array.from(navigator.getGamepads()).find(Boolean):null;if(gp){const pressed=gp.buttons.map(b=>b.pressed);const edge=i=>pressed[i]&&!previous[i];if(open){if(edge(1))hide();}else{if(edge(0))show();if(edge(1))choose(0,true);if(edge(4))choose(current-1,true);if(edge(5))choose(current+1,true);
if(now-axisAt>190){const x=gp.axes?.[0]||0;const dx=(pressed[15]?1:0)-(pressed[14]?1:0);if(x>.65||dx>0){choose(current+1,true);axisAt=now;}else if(x<-.65||dx<0){choose(current-1,true);axisAt=now;}}}previous=pressed;}else previous=[];requestAnimationFrame(gamepad);}requestAnimationFrame(gamepad);
function clock(){const d=new Date(),time=document.getElementById("clock");if(time)time.textContent=d.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit",hour12:false});}clock();setInterval(clock,30000);
choose(0,false);
})();
