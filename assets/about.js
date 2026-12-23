(()=>{"use strict";
const links=[...document.querySelectorAll(".about-index a[href^='#']")];
const pairs=links.map(a=>[document.getElementById(a.hash.slice(1)),a]).filter(([s])=>s);
if(!pairs.length||!("IntersectionObserver" in window))return;
const visible=new Set();
const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target)}const current=pairs.find(([s])=>visible.has(s));if(!current)return;for(const [s,a] of pairs){if(s===current[0])a.setAttribute("aria-current","location");else a.removeAttribute("aria-current")}},{rootMargin:"0px 0px -55% 0px"});
for(const [s] of pairs)observer.observe(s);
})();