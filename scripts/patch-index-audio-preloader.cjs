const fs = require("fs");
const path = require("path");

const filePath = path.join(process.cwd(), "web/src/pages/index.astro");
let src = fs.readFileSync(filePath, "utf8");
let changed = 0;

// 1. Preloader: remove age*2 speedup so phases breathe in real time
const speedOld = "const st=Math.min(age*2,3.6)+Math.max(0,age-1.8);";
const speedNew = "const st=age;";
if (src.includes(speedOld)) {
  src = src.replace(speedOld, speedNew);
  changed++;
  console.log("patched: preloader timing -> real-time");
} else {
  console.warn("warn: speedOld not found");
}

// 2. Preloader: track real asset loading progress (fonts + resonance.js)
const pctOld = "const pct=clamp(elapsed/.9);";
const pctNew = `const targetPct=typeof window.__POSTLAIN_LOAD_PCT__==="number"?window.__POSTLAIN_LOAD_PCT__:clamp(elapsed/1.8);
    window.__POSTLAIN_LOAD_SMOOTH__=mix(window.__POSTLAIN_LOAD_SMOOTH__||0,targetPct,0.14);
    const pct=clamp(Math.min(window.__POSTLAIN_LOAD_SMOOTH__,elapsed>=.5?1:elapsed/.5));`;
if (src.includes(pctOld)) {
  src = src.replace(pctOld, pctNew);
  changed++;
  console.log("patched: preloader progress -> real asset tracker");
} else {
  console.warn("warn: pctOld not found");
}

// Also inject real asset progress tracker before opening(time)
const loaderMarker = "const engine=document.createElement(\"script\");";
if (src.includes(loaderMarker) && !src.includes("__POSTLAIN_LOAD_PCT__")) {
  // Note: __POSTLAIN_LOAD_PCT__ was just added above, so check for our custom initializer flag
}
const initFlag = "__POSTLAIN_TRACK_INIT__";
if (src.includes(loaderMarker) && !src.includes(initFlag)) {
  const tracker = `window.${initFlag}=1;window.__POSTLAIN_LOAD_PCT__=0.05;
  {
    let fp=0,rp=0;
    const sync=()=>{window.__POSTLAIN_LOAD_PCT__=clamp(0.05+fp*0.35+rp*0.60);};
    if(document.fonts?.ready)document.fonts.ready.then(()=>{fp=1;sync();}).catch(()=>{fp=1;sync();});
    else{fp=1;sync();}
    fetch("/resonance/resonance.js?surface=5").then(r=>{
      if(!r.body||!r.headers.get("content-length")){rp=1;sync();return;}
      const total=Number(r.headers.get("content-length"))||520328;
      const reader=r.body.getReader();
      let got=0;
      const pump=()=>reader.read().then(({done,value})=>{
        if(done){rp=1;sync();return;}
        got+=value.byteLength;rp=clamp(got/total);sync();return pump();
      }).catch(()=>{rp=1;sync();});
      return pump();
    }).catch(()=>{rp=1;sync();});
  }
  `;
  src = src.replace(loaderMarker, tracker + loaderMarker);
  changed++;
  console.log("patched: injected real asset progress fetch tracker");
}

// 3. Audio: cut white/pink noise bed in initAudio() and replace with clean Dmaj9 tonal pad
const noiseOld = `    for(let k=0;k<2;k++){
      const ch=noise.getChannelData(k);
      for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;
    }`;
const noiseNew = `    // Clean silent carrier (no white/pink noise bed)
    for(let k=0;k<2;k++){
      const ch=noise.getChannelData(k);
      ch.fill(0);
    }`;
if (src.includes(noiseOld)) {
  src = src.replace(noiseOld, noiseNew);
  changed++;
  console.log("patched: silenced white noise loop buffer");
} else {
  console.warn("warn: noiseOld not found");
}

// Replace tiny sine bed with lush Dmaj9 ambient chord (D2, A2, F#3, E4, C#4)
const oscOld = `for(const [hz,level] of [[99,.026],[99.08,.018],[198.3,.016],[296.8,.008]]){`;
const oscNew = `for(const [hz,level] of [[73.42,.085],[110.0,.065],[185.0,.048],[277.18,.032],[329.63,.026]]){`;
if (src.includes(oscOld)) {
  src = src.replace(oscOld, oscNew);
  changed++;
  console.log("patched: ambient oscillators -> warm Dmaj9 chord");
} else {
  console.warn("warn: oscOld not found");
}

// Replace makePinkBuffer with smooth harmonic air (zero random static)
const pinkOld = `const w=Math.random()*2-1;`;
const pinkNew = `const w=Math.sin(i/audio.sampleRate*Math.PI*2*146.83)*0.18+Math.sin(i/audio.sampleRate*Math.PI*2*220.0)*0.12;`;
if (src.includes(pinkOld)) {
  src = src.replace(pinkOld, pinkNew);
  changed++;
  console.log("patched: makePinkBuffer -> harmonic D3+A3 swell");
} else {
  console.warn("warn: pinkOld not found");
}

// 4. Transitions: harmonic D-pentatonic chime cues on scene transitions instead of random-pitch mp3 noise
const surfStart = src.indexOf("function playSurface(id,dir){");
if (surfStart !== -1) {
  const surfEnd = src.indexOf("  function sound(p,dt){", surfStart);
  if (surfEnd !== -1) {
    const newPlaySurface = `function playSurface(id,dir){
    if(muted || !audio || !out || audio.currentTime-lastFoley<.13)return;
    releaseVoice();
    const t=audio.currentTime;
    const notes=[293.66,329.63,369.99,440.0,493.88,587.33];
    const baseHz=notes[clamp(id,0,5)]*(dir<0?0.94387:1);
    const osc=audio.createOscillator(),over=audio.createOscillator();
    const env=gain(out,0),at=audio.createStereoPanner();
    osc.type="sine";osc.frequency.setValueAtTime(baseHz,t);
    over.type="triangle";over.frequency.setValueAtTime(baseHz*2,t);
    const oGain=gain(env,0.14);over.connect(oGain);osc.connect(env);
    env.connect(at);at.connect(out);if(room)at.connect(room);
    at.pan.setValueAtTime(clamp((id-2.5)*0.22,-0.6,0.6),t);
    env.gain.setValueAtTime(0.0001,t);
    env.gain.linearRampToValueAtTime(0.16,t+0.025);
    env.gain.exponentialRampToValueAtTime(0.0001,t+0.68);
    osc.start(t);over.start(t);osc.stop(t+0.72);over.stop(t+0.72);
    lastFoley=t;
  }
`;
    src = src.slice(0, surfStart) + newPlaySurface + src.slice(surfEnd);
    changed++;
    console.log("patched: playSurface -> harmonic D-pentatonic cues");
  }
}

if (changed === 0) {
  console.error("ERROR: No patches applied!");
  process.exit(1);
}

fs.writeFileSync(filePath, src, "utf8");
console.log("DONE: applied", changed, "patches to web/src/pages/index.astro");
