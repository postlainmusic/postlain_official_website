/* Experience coordination: one frame scheduler, native scroll, bounded asset lifecycle. */
(()=>{
"use strict";
const year=document.getElementById("year");if(year)year.textContent=String(new Date().getFullYear());
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const scenes=[...document.querySelectorAll(".opening,.launcher-flow,.artist-flow,.lostpain-flow")];
const routes=[...document.querySelectorAll(".route")];
const active=new Map(),positions=new Map();
const clamp=x=>Math.max(0,Math.min(1,x));
let frame=0,dirty=true,last=0,suspended=false;
const enabled=()=>!suspended&&!document.hidden&&!reduced.matches;
function schedule(){if(enabled()&&!frame&&(dirty||active.size))frame=requestAnimationFrame(render)}
function invalidate(){dirty=true;schedule()}
function render(now){
 frame=0;if(!enabled())return;
 const dt=Math.min(.032,Math.max(0,(now-(last||now-16))/1000));last=now;
 if(dirty){
  dirty=false;const h=Math.max(1,innerHeight);
  const values=scenes.map(el=>{const b=el.getBoundingClientRect();return [el,clamp((h-b.top)/(h+b.height)).toFixed(4)]});
  for(const [el,p] of values)if(el.style.getPropertyValue("--scene-progress")!==p)el.style.setProperty("--scene-progress",p);
 }
 for(const [el,s] of active){
  const w=19,e=Math.exp(-w*dt),d=s.x-s.target,k=s.v+w*d;
  s.x=s.target+(d+k*dt)*e;s.v=(s.v-w*k*dt)*e;
  if(Math.abs(s.x-s.target)<.015&&Math.abs(s.v)<.05){s.x=s.target;active.delete(el)}
  positions.set(el,s.x);el.style.setProperty("--route-displacement",s.x.toFixed(3)+"px");
 }
 if(!active.size)last=0;schedule();
}
function target(el,t){if(!enabled())return;const s=active.get(el)||{x:positions.get(el)||0,v:0,target:t};s.target=t;active.set(el,s);schedule()}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;dirty=true;active.clear();positions.clear();for(const el of routes)el.style.removeProperty("--route-displacement");for(const el of scenes)el.style.removeProperty("--scene-progress")}
for(const el of routes){
 el.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")target(el,5)});
 el.addEventListener("pointerleave",()=>target(el,el.matches(":focus-visible")?5:0));
 el.addEventListener("pointercancel",()=>target(el,0));
 el.addEventListener("focus",()=>target(el,5));el.addEventListener("blur",()=>target(el,0));
}
addEventListener("scroll",invalidate,{passive:true});addEventListener("resize",invalidate,{passive:true});
const preference=()=>{stop();invalidate()};
if(reduced.addEventListener)reduced.addEventListener("change",preference);else reduced.addListener(preference);
const resizeObserver="ResizeObserver" in window?new ResizeObserver(invalidate):null;
for(const el of scenes)resizeObserver?.observe(el);
const release=document.querySelector(".release-material"),slot=release?.querySelector(".artwork-slot");
let controller=null,assetObserver=null,assetState="idle",near=false;
const allowed=url=>{try{const u=new URL(url);return u.protocol==="https:"&&/(^|\.)mzstatic\.com$|(^|\.)dzcdn\.net$|^i\.scdn\.co$/.test(u.hostname)}catch{return false}};
async function artwork(){
 if(!slot||!near||suspended||document.hidden||assetState!=="idle")return;
 assetState="loading";const task=new AbortController();controller=task;
 const timeout=setTimeout(()=>task.abort(),11000);let decodeTimer=0,abortDecode=null;
 try{
  const res=await fetch("/api/artwork/current",{signal:task.signal});if(!res.ok)throw Error("metadata");
  const {artwork:url}=await res.json();if(!allowed(url))throw Error("source");
  const img=new Image();img.alt="";img.decoding="async";img.referrerPolicy="no-referrer";img.src=url;
  await Promise.race([img.decode(),new Promise((_,reject)=>{decodeTimer=setTimeout(()=>reject(Error("decode timeout")),4500);abortDecode=()=>reject(Error("cancelled"));task.signal.addEventListener("abort",abortDecode,{once:true})})]);
  if(task.signal.aborted||suspended||img.naturalWidth<200)throw Error("invalid artwork");
  slot.replaceChildren(img);release.classList.add("has-artwork");assetState="ready";assetObserver?.disconnect();invalidate();
 }catch{assetState=suspended||document.hidden?"idle":"failed"}
 finally{clearTimeout(timeout);clearTimeout(decodeTimer);if(abortDecode)task.signal.removeEventListener("abort",abortDecode);if(controller===task)controller=null;if(assetState==="idle"&&!suspended&&!document.hidden)artwork()}
}
if(slot){if("IntersectionObserver" in window){assetObserver=new IntersectionObserver(entries=>{near=entries.some(e=>e.isIntersecting);artwork()},{rootMargin:"400px"});assetObserver.observe(release)}else{near=true;artwork()}}
document.addEventListener("visibilitychange",()=>{if(document.hidden){stop();controller?.abort()}else{invalidate();artwork()}});
addEventListener("pagehide",()=>{suspended=true;stop();controller?.abort();resizeObserver?.disconnect();assetObserver?.disconnect()});
addEventListener("pageshow",()=>{suspended=false;for(const el of scenes)resizeObserver?.observe(el);if(assetState==="idle"&&release)assetObserver?.observe(release);invalidate();artwork()});
invalidate();
})();