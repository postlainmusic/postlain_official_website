(() => {
  const stage = document.querySelector('#world')?.closest('main');
  const homeTitle = document.title;
  const canonical = document.querySelector('link[rel=canonical]');
  const description = document.querySelector('meta[name=description]');
  const homeDescription = description?.content;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const routes = /^\/(artist|launcher|lostpain|about|privacy|terms)\/$/;
  const cache = new Map(), positions = new Map(), tracks = new Map();
  let current = document.querySelector('.edition'), host, shadow, oldFocus, cleanup, root = window;
  let serial = 0, active = location.pathname, lastKey = 0, depth = 0;
  const top = () => root === window ? scrollY : root.scrollTop;
  const clamp = x => Math.max(0,Math.min(1,x));
  const easing = 'cubic-bezier(.22,1,.36,1)';
  function move(el,frames,ms=720) {
    if(!el || reduced.matches || !el.animate) return;
    return el.animate(frames,{duration:ms,easing});
  }
  async function release(page){
    try {
      const res=await fetch('/latest.json',{cache:'no-store'});
      if(!res.ok) throw Error();
      const data=await res.json();
      if(data.package!=='com.postlain.launcher'||!data.version||!(data.size>0)||!/^[a-f0-9]{64}$/i.test(data.sha256))throw Error();
      page.querySelector('#release').textContent='Bản '+data.version+' · '+(data.size/1e6).toLocaleString('vi-VN',{maximumFractionDigits:2})+' MB';
      page.querySelector('#digest code').textContent=data.sha256;
      page.querySelector('#digest').hidden=false;
    }catch{page.querySelector('#release').textContent='Chưa đọc được thông tin phiên bản'}
  }
  function mount(page){
    const $ = s => page.querySelector(s);
    const sleeve=$('.sleeves'), device=$('.device'), piece=$('.part'), letters=$('.signature>div');
    const legal=$('.legal-page');
    let meter, raf=0;
    if(legal){
      meter=document.createElement('div');
      meter.className='meter';
      page.append(meter);
    }
    if(device)release(page);
    if(sleeve){
      const buttons=$('.cue').querySelectorAll('button');
      $('.cue').hidden=false;
      const update=()=>{
        const index=Math.round(sleeve.scrollLeft/Math.max(1,sleeve.clientWidth));
        $('output').textContent='0'+(index+1)+' / 0'+sleeve.children.length;
        page.style.setProperty('--wash',['#452538','#412446','#203354'][index]);
      };
      buttons.forEach((button,i)=>button.onclick=()=>{
        const count=sleeve.children.length;
        const next=(Math.round(sleeve.scrollLeft/sleeve.clientWidth)+(i?1:-1)+count)%count;
        sleeve.scrollTo({left:next*sleeve.clientWidth,behavior:reduced.matches?'instant':'smooth'});
      });
      const key=lastKey;
      sleeve.onscroll=()=>{tracks.set(key,Math.round(sleeve.scrollLeft/Math.max(1,sleeve.clientWidth)));update()};
      sleeve.scrollLeft=(tracks.get(key)||0)*sleeve.clientWidth;
      update();
    }
    const sections=[...page.querySelectorAll('section')];
    const progress=(el)=>clamp((innerHeight*.92-el.getBoundingClientRect().top)/(innerHeight*.5));
    function draw(){
      raf=0;
      if(device||piece||letters){
        const cover=String(clamp(top()/170));
        if(page.style.getPropertyValue("--cover")!==cover)page.style.setProperty("--cover",cover);
      }
      if(meter)meter.style.transform='scaleX('+clamp(top()/Math.max(1,page.offsetHeight-innerHeight))+')';
      if(device){
        const p=progress(sections[1]), q=progress(sections[0]);
        device.style.transform=reduced.matches?'none':'rotateY('+(-19+19*q)+'deg) rotateZ('+(-12+12*q+90*p)+'deg)';
      }
      if(piece){
        const p=reduced.matches?1:progress(sections[0]);
        piece.style.transform='translate('+ (p*15)+'px,'+(-p*3)+'px)';
      }
      if(letters){
        const t=reduced.matches?1:progress(sections[1]), p=t*t*(3-2*t);
        for(const i of [0,4]){
          const sign=i===0?1:-1;
          letters.children[i].style.transform='translate('+(400*p*sign)+'%,'+(-75*sign*Math.sin(Math.PI*p))+'%)';
        }
      }
    }
    function queue(){if(!raf)raf=requestAnimationFrame(draw)}
    const scroller=root;
    scroller.addEventListener('scroll',queue,{passive:true});
    window.addEventListener('resize',queue);
    reduced.addEventListener('change',queue);
    draw();
    const hero=$('.turntable,.orbit,.alloy,.signature');
    move(hero,[{transform:'scale(.72) rotate(-7deg)',opacity:0},{transform:'scale(1) rotate(0deg)',opacity:1}],850);
    move($('h1'),[{opacity:0,translate:'0 24px'},{opacity:1,translate:'0 0'}],620);
    return ()=>{
      scroller.removeEventListener('scroll',queue);
      window.removeEventListener('resize',queue);
      reduced.removeEventListener('change',queue);
      cancelAnimationFrame(raf);
    };
  }
  function read(path){
    if(!cache.has(path)){
      const result=fetch(path,{signal:AbortSignal.timeout(9000)}).then(async res=>{
        if(!res.ok || res.redirected)throw Error();
        const doc=new DOMParser().parseFromString(await res.text(),'text/html');
        if(!doc.querySelector('.edition') || !doc.querySelector('[data-edition-style]'))throw Error();
        return doc;
      }).catch(err=>{cache.delete(path);throw err});
      cache.set(path,result);
    }
    return cache.get(path);
  }
  let ready;
  async function prepare(doc){
    if(!host){
      host=document.createElement('div');
      host.id='postlain-edition';
      host.style.cssText='position:fixed;inset:0;z-index:45;overflow:auto;overscroll-behavior:contain;touch-action:pan-x pan-y pinch-zoom;display:none';
      shadow=host.attachShadow({mode:'open'});
      const css=document.createElement('link');
      css.rel='stylesheet';
      css.href=doc.querySelector('[data-edition-style]').getAttribute('href');
      ready=new Promise((resolve,reject)=>{css.onload=resolve;css.onerror=reject});
      shadow.append(css);
      document.body.append(host);
      const sync=()=>host.dataset.theme=document.documentElement.dataset.theme||'dark';
      new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
      sync();
    }
    await ready;
  }
  function metadata(doc){
    document.title=doc?doc.title:homeTitle;
    if(canonical)canonical.href=location.origin+location.pathname;
    if(description)description.content=doc?doc.querySelector('meta[name=description]').content:homeDescription;
  }
  async function navigate(path,entry,source){
    const token=++serial;
    const fromHome=stage && !current;
    try{
      if(path==='/' && stage){
        cleanup?.();cleanup=null;
        active='/';depth=0;lastKey=0;
        stage.inert=false;
        window.dispatchEvent(new Event('postlain:resume'));
        metadata(null);
        if(!current)return;
        host.inert=true;
        move(stage,[{transform:'scale(1.12)'},{transform:'scale(1)'}],650);
        await move(host,[{opacity:1},{opacity:0}],350)?.finished.catch(()=>{});
        if(token!==serial)return;
        host.style.display='none';current.remove();current=null;root=window;
        oldFocus?.focus({preventScroll:true});
        return;
      }
      const doc=await read(path);
      if(stage)await prepare(doc);
      if(token!==serial)return;
      const next=document.importNode(doc.querySelector('.edition'),true);
      if(!entry){
        entry={editionKey:Date.now(),editionDepth:depth+1};
        history.pushState(entry,'',path);
      }
      lastKey=entry.editionKey||0;depth=entry.editionDepth||0;
      cleanup?.();
      if(stage){
        if(fromHome){
          oldFocus=source||document.activeElement;
          stage.style.transformOrigin=innerWidth<760?'50% 38%':'62% 48%';
          move(stage,[{transform:'scale(1)'},{transform:'scale(1.22)'}],740);
        }
        stage.inert=true;host.inert=false;
        root=host;
        host.style.display='block';
        host.getAnimations().forEach(a=>a.cancel());
        current?.remove();
        shadow.append(next);
      }else current.replaceWith(next);
      current=next;active=path;
      metadata(doc);
      root.scrollTo(0,positions.get(lastKey)||0);
      current.focus({preventScroll:true});
      cleanup=mount(current);
      if(fromHome){
        const origin=({artist:'64% 42%',launcher:'61% 52%',lostpain:'70% 40%',about:'50% 50%'})[path.split('/')[1]];
        host.style.transformOrigin=origin||'center';
        move(host,[{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'scale(1)'}],620);
      }
      else move(current,[{opacity:.45,translate:'0 12px'},{opacity:1,translate:'0 0'}],350);
    }catch{
      if(token===serial){
        if(location.pathname===path)location.reload();
        else location.assign(path);
      }
    }
  }
  if(!stage && !current)return;
  if(history.state?.editionKey)lastKey=history.state.editionKey;
  if(current)cleanup=mount(current);
  if(!window.fetch||!window.AbortSignal?.timeout||!Element.prototype.attachShadow)return;
  const link=e=>e.composedPath().find(n=>n instanceof HTMLAnchorElement);
  function warm(e){
    const a=link(e);
    if(a && a.origin===location.origin && routes.test(a.pathname) && !navigator.connection?.saveData)read(a.pathname).catch(()=>{});
  }
  document.addEventListener('pointerover',warm);
  document.addEventListener('pointerdown',warm,{passive:true});
  document.addEventListener('focusin',warm);
  document.addEventListener('click',e=>{
    const a=link(e);
    if(!a || e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||a.target||a.hasAttribute('download')||a.origin!==location.origin||a.search)return;
    if(a.hash){
      if(current && a.pathname===active && /^#muc-\d+$/.test(a.hash)){
        e.preventDefault();
        current.querySelector(a.hash)?.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
      }
      return;
    }
    if(a.pathname==='/'){
      if(stage && current && depth){e.preventDefault();serial++;positions.set(lastKey,top());history.go(-depth)}
      else if(!stage)try{sessionStorage.setItem('postlain.scene',String(({artist:1,launcher:3,lostpain:4,about:6})[active.split('/')[1]]||3))}catch{}
      return;
    }
    if(!routes.test(a.pathname))return;
    e.preventDefault();
    positions.set(lastKey,top());
    move(a,[{opacity:1},{opacity:.5},{opacity:1}],380);
    navigate(a.pathname,null,a);
  },true);
  window.addEventListener('popstate',e=>{
    if(location.pathname===active){serial++;return;}
    positions.set(lastKey,top());
    navigate(location.pathname,e.state||{});
  });
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape' && stage && current && depth)history.go(-depth);
  });
})();
