/* Reversible scene choreography. Native scroll remains the sole input. */
(()=>{"use strict";
const year=document.getElementById("year");if(year)year.textContent=String(new Date().getFullYear());
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const scenes=[...document.querySelectorAll(".opening,.launcher-flow,.artist-flow,.lostpain-flow")];
let pending=0;
const clamp=x=>Math.max(0,Math.min(1,x));
function render(){pending=0;if(document.hidden||reduced.matches)return;const h=window.innerHeight;for(const scene of scenes){const b=scene.getBoundingClientRect();if(b.bottom<0||b.top>h)continue;const p=clamp((h-b.top)/(h+b.height));scene.style.setProperty("--scene-progress",p.toFixed(4));}}
function wake(){if(!pending&&!document.hidden&&!reduced.matches)pending=requestAnimationFrame(render);}
function reset(){if(pending)cancelAnimationFrame(pending);pending=0;for(const scene of scenes)scene.style.removeProperty("--scene-progress");wake();}
addEventListener("scroll",wake,{passive:true});addEventListener("resize",wake,{passive:true});document.addEventListener("visibilitychange",reset);reduced.addEventListener("change",reset);wake();
})();
