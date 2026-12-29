(() => {
// A family of projected filaments. Scene position controls twist and aperture.
function field(canvas,kind,reduce){
 const ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx)return {stop(){},set(){}};
 const TAU=2*Math.PI, {sin,cos}=Math;
 let w,h,t=0,x=0,y=0,aimX=0,aimY=0,frame,last=0,step=0,target=0,phase=0;
 function resize(){
   w=canvas.clientWidth;h=canvas.clientHeight;
   const d=Math.min(devicePixelRatio||1,1.65,Math.sqrt(2300000/Math.max(1,w*h)));
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);
   if(reduce.matches)draw(0);
 }
 function point(e){aimX=e.clientX/innerWidth-.5;aimY=e.clientY/innerHeight-.5}
 function draw(now){
   if(!reduce.matches)frame=requestAnimationFrame(draw);
   if(now&&now-last<31)return;
   const dt=Math.min(.08,(now-last)*.001);last=now;
   const f=reduce.matches?1:1-Math.exp(-dt*5);
   step+=(target-step)*f;x+=(aimX-x)*f;y+=(aimY-y)*f;
   t+=dt*.37;phase+=dt;
   const mobile=w<750, lost=kind==='lostpain', broken=kind==='void', finale=kind==='end';
   const cx=w*(broken||finale||mobile?.5:.707),cy=h*(broken?.43:finale?.48:mobile?.29:.49);
   const size=Math.min(w*(mobile?.41:.265),h*(mobile?.202:.37))*(broken?1.12:finale?1.43:1);
   ctx.clearRect(0,0,w,h);
   const light=document.documentElement.dataset.theme==='light'&&!broken;
   const hue=lost?29:kind==='artist'?338:kind==='launcher'?200:broken?245:257;
   ctx.save();ctx.translate(cx,cy);ctx.rotate(-.34+x*.33+step*.28);
   const gradient=ctx.createLinearGradient(-size,-size,size,size);
   for(const [p,dh,l] of [[0,46,26],[.16,4,70],[.24,0,97],[.4,14,45],[.59,-21,78],[.67,18,97],[.86,-18,66],[1,50,32]])
     gradient.addColorStop(p,'hsl('+ (hue+dh)+' 83% '+(light?l*.56:l)+'%)');
   ctx.strokeStyle=gradient;
   const n=mobile?52:78, seg=mobile?104:142;
   const angle=t+.78*step,tilt=.44+.35*sin(angle)+y*.66;
   const ct=cos(tilt),st=sin(tilt);
   for(let i=0;i<n;i++){
     const u=i/(n-1),k=(u-.5)*2;
     ctx.beginPath();
     const r=size*(.98+k*.26),drift=.13*k+.11*sin(angle);
     for(let j=0;j<=seg;j++){
       const a=TAU*j/seg;
       const b=(broken?3:2)*a+angle+k*1.43;
       const twist=sin(b),rr=r+size*(.22*twist+drift*cos(a+angle));
       const xx=rr*cos(a),yy=rr*sin(a);
       const z=size*(.39*cos(b)+k*.12+.15*sin(3*a-t));
       const depth=1/(1-(yy*st+z*ct)/(size*4.4||1));
       const px=xx*depth,py=(yy*ct-z*st)*depth;
       if(!j || (broken&&cos(a*4+t*.84)>.96))ctx.moveTo(px,py);else ctx.lineTo(px,py);
     }
     ctx.globalAlpha=(broken||finale?.76:lost?.35:.46)*(.45+.55*cos(k*3.1+t)**2);
     ctx.lineWidth=i%11===0?1.2:.56;ctx.stroke();
   }
   ctx.restore();
 }
 function restart(){cancelAnimationFrame(frame);last=0;draw(0)}
 resize();restart();
 const sizeWatch=new ResizeObserver(resize);sizeWatch.observe(canvas);
 window.addEventListener('resize',resize);window.addEventListener('pointermove',point,{passive:true});
 reduce.addEventListener('change',restart);
 return {set(s,mode){target=s;kind=mode;if(reduce.matches)draw(0)},stop(){sizeWatch.disconnect();cancelAnimationFrame(frame);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',point);reduce.removeEventListener('change',restart)}};
}

const reduce=matchMedia('(prefers-reduced-motion:reduce)');
if(document.querySelector('#rift'))field(document.querySelector('#rift'),'void',reduce);
window.postlainStudio=(page,initial,save)=>{
 const q=s=>page.querySelector(s), kind=page.classList[1],legal=q('.legal-page');
 const header=q('header'),footer=q('footer'),title=q('h1'),parts=[...page.querySelectorAll('section')];
 const cover=q('.turntable,.orbit,.alloy,.signature');
 const body=document.createElement('div'),art=document.createElement('canvas');
 body.className='theatre';art.className='filaments';art.setAttribute('aria-hidden','true');
 const create=(cl,tag='div')=>{const el=document.createElement(tag);el.className=cl;return el};
 const deck=create('deck','main'),bar=create('scrub'),exhibit=create('exhibit'),folio=create('folio');
 const scenes=[];
 function scene(...nodes){
   const s=create('scene');s.tabIndex=-1;s.append(...nodes.filter(Boolean));deck.append(s);scenes.push(s);return s;
 }
 const heading=header.querySelector('span');
 if(heading)heading.remove();
 if(legal){
   const menu=q('.contents');
   scene(q('.legal-eyebrow'),title,menu);
   menu.querySelectorAll('a').forEach((a,i)=>a.onclick=e=>{e.preventDefault();show(i+1)});
 }else if(kind==='artist'){
   const social=q('nav');
   scene(title,cover,q('.cue'),social);
 }else if(kind==='launcher'){
   const button=q('.download').cloneNode(true);
   scene(q('.sky'));
   parts.at(-1).append(button);
 }else if(kind==='lostpain'){
   scene(title,...page.querySelectorAll('.pledge>p'));
 }else scene(title);
 parts.forEach(p=>scene(p));
 const last=scene(footer);
 last.classList.add('finale');
 const home=create('homeword','a');home.href='/';home.textContent='POSTLAIN';
 const links=create('outbound','nav');links.setAttribute('aria-label','Khám phá tiếp');
 for(const [path,name] of Object.entries({artist:'Bản thu',launcher:'Launcher',lostpain:'LOSTPAIN',about:'Câu chuyện'})){
   if(path===kind)continue;
   const a=document.createElement('a');a.href='/'+path+'/';a.textContent=name+' ↗';links.append(a);
 }
 footer.querySelector('a[href="/"]')?.remove();
 last.prepend(home,links);
 const prior=create('prior','button'),next=create('next','button'),ticks=create('ticks'),readout=create('readout','output');
 prior.textContent='←';next.textContent='→';
 prior.setAttribute('aria-label','Cảnh trước');next.setAttribute('aria-label','Cảnh tiếp');
 const labels=scenes.map((s,i)=>s.querySelector('h1,h2')?.textContent||'Khám phá tiếp');
 const marks=scenes.map((s,i)=>{
   const b=document.createElement('button');b.setAttribute('aria-label',labels[i]);b.onclick=()=>show(i);ticks.append(b);return b;
 });
 bar.append(prior,ticks,readout,next);
 if(cover&&kind!=='artist')exhibit.append(cover);
 if(legal){
   const index=create('index','button');index.textContent='Mục lục';index.onclick=()=>show(0);header.append(index);
 }
 if(kind==='about'||kind==='artist'||legal)exhibit.append(folio);
 body.append(art,header,exhibit,deck,bar);page.replaceChildren(body);page.classList.add('live');
 const visual=field(art,kind,reduce);
 let active=-1,locked=0,gesture,spent=0,wheelDistance=0;
 const cap=n=>Math.max(0,Math.min(scenes.length-1,n));
 const two=n=>String(n).padStart(2,'0');
 function animate(node,frames,ms=740){
   if(reduce.matches||!node?.animate)return;
   node.getAnimations().forEach(a=>a.cancel());
   node.animate(frames,{duration:ms,easing:'cubic-bezier(.19,1,.28,1)'});
 }
 function show(n,first=false){
   n=cap(n);
   if(n===active)return;
   const dir=n>active?1:-1,old=active;
   active=n;save(n);
   const end=n===scenes.length-1;
   body.dataset.scene=n;body.classList.toggle('closing',end);
   visual.set(n,end?'end':kind);
   scenes.forEach((s,i)=>{s.hidden=i!==n;marks[i].setAttribute('aria-current',String(i===n))});
   const visible=scenes[n];visible.scrollTop=0;
   readout.textContent=two(n+1)+' / '+two(scenes.length);
   next.textContent=end?'↺':'→';next.setAttribute('aria-label',end?'Xem lại':'Cảnh tiếp');
   prior.disabled=n===0;
   if(!first){
     window.dispatchEvent(new Event('postlain:turn'));
     visible.focus({preventScroll:true});
   }
   animate(visible,[{opacity:0,transform:'translate3d('+dir*36+'px,0,0)'},{opacity:1,transform:'none'}]);
   if(kind==='launcher'){
     const phone=q('.device');
     phone.style.transform=['rotateY(-23deg) rotateZ(-14deg)','rotateY(0deg) rotateZ(0deg) scale(1.1)','rotateY(12deg) rotateZ(90deg) scale(.91)','rotateY(-38deg) rotateZ(90deg) scale(.77)'][n]||'none';
   }
   if(kind==='lostpain'){
     const piece=q('.part'),ring=q('.alloy svg');
     piece.style.transform=n?'translate(15px,-3px)':'none';
     const amount=n===3?4:6;
     piece.setAttribute('stroke-dasharray',amount+' '+(100-amount));piece.setAttribute('stroke-dashoffset',amount);
     q('.alloy circle').setAttribute('stroke-dasharray',(100-amount)+' '+amount);
     ring.style.transform='rotate('+(n===2?385:n===3?308:0)+'deg) rotateX('+(n===0?40:0)+'deg)';
   }
   if(kind==='about'){
     const letters=q('.signature>div');
     const swap=n>=2&&n!==4,was=old>=2&&old!==4;
     folio.textContent=n===1?'TEVR':n===3?'POSTLAIN':'';
     cover.hidden=!!folio.textContent;
     for(const i of [0,4]){
       const sign=i===0?1:-1,el=letters.children[i];
       const to='translateX('+(swap?400*sign:0)+'%)';
       el.style.transform=to;
       if(swap!==was&&!first)animate(el,[{transform:'translateX('+(was?400*sign:0)+'%)'},{transform:'translate('+200*sign+'%,'+(-sign*110)+'%)',offset:.5},{transform:to}],1370);
     }
   }
   if(legal||kind==='artist')folio.textContent=n?legal?two(n):n===1?'2018':'2023':'';
   if(folio.textContent)animate(folio,[{opacity:0,scale:'.78'},{opacity:1,scale:'1'}]);
 }
 prior.onclick=()=>show(active-1);next.onclick=()=>show((active+1)%scenes.length);
 function turn(dir){
   const now=performance.now(),s=scenes[active];
   if(now<locked)return false;
   if(dir>0?s.scrollHeight-s.clientHeight-s.scrollTop>3:s.scrollTop>3)return false;
   if(cap(active+dir)===active)return false;
   locked=now+430;show(active+dir);return true;
 }
 function wheel(e){
   if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
   const now=performance.now(),rest=now-spent;spent=now;
   if(rest>145)wheelDistance=0;
   wheelDistance+=e.deltaY*(e.deltaMode===1?20:1);
   if(Math.abs(wheelDistance)>12&&turn(Math.sign(wheelDistance))){wheelDistance=0;e.preventDefault()}
 }
 function keys(e){
   if(e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented)return;
   if(e.target.closest('button,a,summary')&&e.key===' ')return;
   const dir=({ArrowRight:1,ArrowDown:1,PageDown:1,' ':1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1})[e.key];
   if(dir&&turn(dir))e.preventDefault();
 }
 function down(e){
   const p=e.touches[0],s=scenes[active];gesture=e.touches.length===1?{x:p.clientX,y:p.clientY,s:s.scrollTop,sleeve:e.target.closest('.sleeves')}:null;
 }
 function up(e){
   if(!gesture)return;
   const p=e.changedTouches[0],dx=gesture.x-p.clientX,dy=gesture.y-p.clientY,horizontal=Math.abs(dx)>Math.abs(dy);
   if(Math.abs(gesture.s-scenes[active].scrollTop)<6&&!(horizontal&&gesture.sleeve)&&Math.max(Math.abs(dx),Math.abs(dy))>42){
     if(horizontal)show(active+Math.sign(dx));else turn(Math.sign(dy));
   }
   gesture=null;
 }
 body.addEventListener('touchcancel',()=>{gesture=null});
 body.addEventListener('touchstart',down,{passive:true});body.addEventListener('touchend',up,{passive:true});
 body.addEventListener('wheel',wheel,{passive:false});
 window.addEventListener('keydown',keys);
 const hash=legal&&location.hash.match(/^#muc-(\d+)$/);
 show(hash?Number(hash[1]):initial||0,true);
 return ()=>{visual.stop();window.removeEventListener('keydown',keys)};
};
})();
