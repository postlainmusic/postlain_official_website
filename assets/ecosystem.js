/* Reversible scene choreography. Native scroll remains the sole input. */
(()=>{"use strict";
const year=document.getElementById("year");if(year)year.textContent=String(new Date().getFullYear());
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const scenes=[...document.querySelectorAll(".opening,.launcher-flow,.artist-flow,.lostpain-flow")];
let pending=0;
const clamp=x=>Math.max(0,Math.min(1,x));
function render(){pending=0;if(document.hidden||reduced.matches)return;const h=Math.max(1,window.innerHeight);const measurements=scenes.map(scene=>({scene,b:scene.getBoundingClientRect()}));for(const {scene,b} of measurements){const p=clamp((h-b.top)/(h+b.height));const value=p.toFixed(4);if(scene.style.getPropertyValue("--scene-progress")!==value)scene.style.setProperty("--scene-progress",value);}}
function wake(){if(!pending&&!document.hidden&&!reduced.matches)pending=requestAnimationFrame(render);}
function reset(){if(pending)cancelAnimationFrame(pending);pending=0;for(const scene of scenes)scene.style.removeProperty("--scene-progress");wake();}
addEventListener("scroll",wake,{passive:true});addEventListener("resize",wake,{passive:true});document.addEventListener("visibilitychange",reset);if(reduced.addEventListener)reduced.addEventListener("change",reset);else reduced.addListener(reset);addEventListener("pageshow",reset);addEventListener("pagehide",()=>{if(pending)cancelAnimationFrame(pending);pending=0;});wake();

/* Physical response is limited to the route arrow; navigation is never delayed. */
const active=new Map();
let physicsFrame=0,last=0;
function stopPhysics(){if(physicsFrame)cancelAnimationFrame(physicsFrame);physicsFrame=0;last=0;for(const el of document.querySelectorAll(".route"))el.style.removeProperty("--route-displacement");active.clear();}
function tick(now){physicsFrame=0;const dt=Math.min(.032,Math.max(0,(now-(last||now-16))/1000));last=now;for(const [el,s] of active){const w=19,e=Math.exp(-w*dt),d=s.x-s.target,k=s.v+w*d;s.x=s.target+(d+k*dt)*e;s.v=(s.v-w*k*dt)*e;el.style.setProperty("--route-displacement",s.x.toFixed(3)+"px");if(Math.abs(s.x-s.target)<.015&&Math.abs(s.v)<.05){el.style.setProperty("--route-displacement",s.target+"px");active.delete(el);}}if(active.size)physicsFrame=requestAnimationFrame(tick);else last=0;}
function target(el,t){if(reduced.matches||document.hidden)return;const s=active.get(el)||{x:parseFloat(el.style.getPropertyValue("--route-displacement"))||0,v:0,target:t};s.target=t;active.set(el,s);if(!physicsFrame)physicsFrame=requestAnimationFrame(tick);}
for(const el of document.querySelectorAll(".route")){el.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")target(el,5)});el.addEventListener("pointerleave",()=>target(el,el.matches(":focus-visible")?5:0));el.addEventListener("pointercancel",()=>target(el,0));el.addEventListener("focus",()=>target(el,5));el.addEventListener("blur",()=>target(el,0));}
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopPhysics()});addEventListener("pagehide",stopPhysics);if(reduced.addEventListener)reduced.addEventListener("change",stopPhysics);else reduced.addListener(stopPhysics);

const release=document.querySelector(".release-material");
if(release){
const normalize=s=>String(s||"").normalize("NFC").toLowerCase();
const valid=(title,artist)=>normalize(title).includes("cũng không biết")&&normalize(artist).includes("postlain");
const providers=[
async signal=>{const res=await fetch("https://itunes.apple.com/lookup?id=6798546035&country=us",{signal});if(!res.ok)throw Error("metadata");const data=await res.json();return data.results?.find(x=>valid(x.collectionName||x.trackName,x.artistName))?.artworkUrl100?.replace("100x100","600x600");},
async signal=>{const res=await fetch("https://api.deezer.com/search?q="+encodeURIComponent("PostLain Cũng Không Biết"),{signal});if(!res.ok)throw Error("metadata");const data=await res.json();return data.data?.find(x=>valid(x.title,x.artist?.name))?.album?.cover_big;}
];
const allowed=url=>{try{const u=new URL(url);return u.protocol==="https:"&&(/(^|\.)mzstatic\.com$|(^|\.)dzcdn\.net$|^i\.scdn\.co$/.test(u.hostname));}catch{return false;}};
async function resolveArtwork(){for(const provider of providers){const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),4500);try{const url=await provider(controller.signal);if(!allowed(url))continue;const img=new Image();img.alt="";img.decoding="async";img.referrerPolicy="no-referrer";img.src=url;await Promise.race([img.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error("decode timeout")),4500))]);if(img.naturalWidth<200)continue;release.prepend(img);release.classList.add("has-artwork");return;}catch{}finally{clearTimeout(timeout);}}}
if("IntersectionObserver" in window){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();resolveArtwork();}},{rootMargin:"400px"});observer.observe(release);}else resolveArtwork();
}
})();