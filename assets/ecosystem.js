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
const release=document.querySelector(".release-material");
const artwork=release?.querySelector(".artwork-slot img");
if(artwork){
 const failed=()=>{release.classList.remove("has-artwork");invalidate()};
 artwork.addEventListener("error",failed,{once:true});
 if(artwork.complete&&!artwork.naturalWidth)failed();
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else invalidate()});
addEventListener("pagehide",()=>{suspended=true;stop();resizeObserver?.disconnect()});
addEventListener("pageshow",()=>{suspended=false;for(const el of scenes)resizeObserver?.observe(el);invalidate()});
invalidate();
})();
