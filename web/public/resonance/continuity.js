(() => {
  const stage = document.querySelector('#world')?.closest('main');
  const homeTitle = document.title;
  const canonical = document.querySelector('link[rel=canonical]');
  const description = document.querySelector('meta[name=description]');
  const homeDescription = description?.content;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const routes = /^\/(artist|launcher|lostpain|about|privacy|terms)\/$/;
  const scenes = new Map(), cache = new Map(), positions = new Map(), tracks = new Map();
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
    let meter;
    if(legal && !window.postlainStudio){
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
    if(window.postlainStudio){
      const key=lastKey;
      return window.postlainStudio(page,scenes.get(key),n=>{scenes.set(key,n);flight(active,n)});
    }
    return ()=>{};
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
    try{await ready}catch(error){host.remove();host=null;throw error}
  }
  function flight(route,chapter=0){
    if(!stage)return;
    const kind=route.split('/')[1], portrait=innerWidth/innerHeight<.8;
    if(!kind){
      delete stage.dataset.away;delete stage.dataset.chapter;
      stage.style.removeProperty('--flight');stage.style.removeProperty('--finish');
    }else{
      stage.dataset.away=kind;stage.dataset.chapter=String(chapter);
      const destination=({artist:1,launcher:chapter===1?2:3,lostpain:4,about:6})[kind];
      const source=destination??Number(stage.dataset.cur);
      const transforms={
        artist:portrait?'translateY(-21vh) scale(1.08)':'translateY(4vh) scale(1.24)',
        launcher:portrait?'translateY(-19vh) scale(.76)':chapter===1?'translate(-12vw,0) scale(1.1)':'translate(30vw,1vh) scale(1.08)',
        lostpain:portrait?'translateY(-21vh) scale(.88)':'translate(-23vw,-2vh) scale(1.02)',
        about:portrait?'translateY(-18vh) scale(.9)':'translate(1vw,0) scale(1.16)'
      };
      stage.style.setProperty('--flight',transforms[kind]||'scale(.9)');
      stage.style.setProperty('--finish',kind==='lostpain'?'saturate(.94)':kind==='artist'?'hue-rotate(38deg)':kind==='about'?'brightness(.72)':'none');
      window.dispatchEvent(new CustomEvent('postlain:flight',{detail:{source}}));
      return;
    }
    window.dispatchEvent(new Event('postlain:flight'));
  }
  window.addEventListener('resize',()=>{if(stage&&current)flight(active,Number(current.querySelector('.theatre')?.dataset.scene)||0)});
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
        stage.inert=false;flight('/');
        window.dispatchEvent(new CustomEvent('postlain:turn',{detail:{direction:-1}}));
        window.dispatchEvent(new Event('postlain:resume'));
        metadata(null);
        if(!current)return;
        host.inert=true;
        await move(host,[{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(49.95% 0 49.95% 0)'}],490)?.finished.catch(()=>{});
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
        if(source?.hasAttribute('data-console'))scenes.set(entry.editionKey,1);
        history.pushState(entry,'',path+(source?.hasAttribute('data-console')?'#console':''));
      }
      lastKey=entry.editionKey||0;depth=entry.editionDepth||0;
      cleanup?.();
      if(stage){
        if(fromHome){
          oldFocus=source||document.activeElement;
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
      window.dispatchEvent(new CustomEvent('postlain:turn',{detail:{direction:1}}));
      if(fromHome){
        const panel=current.querySelector('.deck');
        move(panel,[{clipPath:'inset(49.99% 0 49.99% 0)'},{clipPath:'inset(49.99% 0 49.99% 0)',offset:.23},{clipPath:'inset(0 0 0 0)'}],1080);
      }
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
  if(stage){
    const destinations=['artist','launcher','about','lostpain','privacy','terms'];
    const assets=['/releases/0.jpg','/releases/1.jpg','/releases/2.jpg','/releases/sky.webp','/assets/brand-p-64.webp','/assets/wordmark-postlain.svg'];
    const docs=destinations.map(name=>read('/'+name+'/'));
    const images=assets.map(url=>{
      const img=new Image();img.src=url;return img.decode().then(()=>img);
    });
    const jobs=[...docs,...images,Promise.any(docs).then(prepare),fetch('/latest.json',{cache:'no-store',signal:AbortSignal.timeout(7000)}).then(r=>r.json())];
    let done=0,missing=0;
    for(const job of jobs)job.catch(()=>{missing++}).finally(()=>{
      stage.dataset.cache=missing?'partial':done+1===jobs.length?'ready':'warming';
      window.dispatchEvent(new CustomEvent('postlain:prepared',{detail:++done/jobs.length}));
    });
  }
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
    if(stage && !current && (stage.dataset.intro!=='done'||!stage.dataset.cur||a.closest('section')?.inert)){e.preventDefault();return}
    if(a.hash && !(a.pathname==="/launcher/" && a.hash==="#console")){
      if(current && !current.classList.contains('live') && a.pathname===active && /^#muc-\d+$/.test(a.hash)){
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
    if(e.key==='Escape' && document.querySelector('.resonance-controls--sound[data-open="true"]'))return;
    if(e.key==='Escape' && stage && current && depth)history.go(-depth);
  });
})();
