const fs = require("fs");
const path = require("path");

const filePath = path.join(process.cwd(), "web/src/pages/index.astro");
let src = fs.readFileSync(filePath, "utf8");
let changed = 0;

// 1. Remove the circular #rim-glow wrapper behind the object
const rimGlowOld = `#rim-glow {
        position: fixed;
        left: 50%;
        top: 50%;
        width: min(62vw, 340px);
        height: min(62vw, 340px);
        border-radius: 50%;
        transform: translate(-50%, -50%) scale(0.85);
        pointer-events: none;
        z-index: 2;
        opacity: 0;
        background: radial-gradient(circle at 38% 32%, rgba(255,255,255,0.22), rgba(255,255,255,0.04) 42%, transparent 72%);
        mix-blend-mode: screen;
        will-change: transform, opacity;
      }`;
const rimGlowNew = `#rim-glow {
        display: none;
      }`;
if (src.includes(rimGlowOld)) {
  src = src.replace(rimGlowOld, rimGlowNew);
  changed++;
  console.log("patched: removed circular #rim-glow");
} else {
  console.warn("warn: rimGlowOld not found");
}

// 2. Hit-test object vs outside on gate: touching object gives tactile 3D interaction, clicking outside/#enter-hint enters
const enterGateOld = `  function enterGate(e){
    if(!intro || entered || (e.type==="keydown" && !["Enter"," "].includes(e.key)))return;
    if(!gateReady){if(!e.target.closest?.(".resonance-controls"))queued=e;return}
    if(e.target?.closest?.(".resonance-controls"))return;
    entered=true;
    touchAt=performance.now();
    loader.dataset.phase="touch";
    if(typeof e.clientX==="number" && window.innerWidth && window.innerHeight){
      touchX=clamp((e.clientX/window.innerWidth-.5)*2,-1,1);
      touchY=clamp((e.clientY/window.innerHeight-.5)*2,-1,1);
    }else{touchX=0;touchY=0}
    startAudio();
    playIntroAppear();
    wake();
  }`;
const enterGateNew = `  let nudgeAt=-9999,nudgeX=0,nudgeY=0;
  function nudgeObject(e){
    nudgeAt=performance.now();
    if(typeof e.clientX==="number" && window.innerWidth && window.innerHeight){
      nudgeX=clamp((e.clientX/window.innerWidth-.5)*2,-1,1);
      nudgeY=clamp((e.clientY/window.innerHeight-.5)*2,-1,1);
    }else{nudgeX=0;nudgeY=0}
    startAudio();
    playObjectTouch(nudgeX,nudgeY);
    wake();
  }
  function isHitObject(e){
    if(!e || typeof e.clientX!=="number" || !window.innerWidth || !window.innerHeight)return false;
    if(e.target?.closest?.("#enter-hint"))return false;
    const dx=(e.clientX-window.innerWidth*0.5)/Math.min(window.innerWidth,window.innerHeight);
    const dy=(e.clientY-window.innerHeight*0.5)/Math.min(window.innerWidth,window.innerHeight);
    return Math.hypot(dx,dy)<0.22;
  }
  function enterGate(e){
    if(!intro || entered)return;
    if(e.type==="keydown" && !["Enter"," "].includes(e.key))return;
    if(e.target?.closest?.(".resonance-controls"))return;
    if(!gateReady){
      if(e.type==="pointerdown" && isHitObject(e))nudgeObject(e);
      return;
    }
    // Touching the object interacts with it instead of entering
    if(e.type!=="keydown" && isHitObject(e)){
      nudgeObject(e);
      return;
    }
    entered=true;
    touchAt=performance.now();
    loader.dataset.phase="touch";
    if(typeof e.clientX==="number" && window.innerWidth && window.innerHeight){
      touchX=clamp((e.clientX/window.innerWidth-.5)*2,-1,1);
      touchY=clamp((e.clientY/window.innerHeight-.5)*2,-1,1);
    }else{touchX=0;touchY=0}
    startAudio();
    playIntroAppear();
    wake();
  }`;
if (src.includes(enterGateOld)) {
  src = src.replace(enterGateOld, enterGateNew);
  changed++;
  console.log("patched: enterGate -> object touch interacts, outside/ENTER enters");
} else {
  console.warn("warn: enterGateOld not found");
}

// 3. Preloader timeline: 1.0s pure black -> 1.6s outline sweep -> 0.5s pause -> 1.2s emerge -> gate
//    After ENTER: smooth 0.55s morph/touch -> real asset loading -> zoom -> 1.1s pure black hold -> reveal session 1
const openOld = `    // Phase 1 (0.0s - 1.5s): Real #liquid silhouette traced in pure monochrome (zero spectrum).
    if(!entered){
      if(st<1.5){
        loader.dataset.phase="rim";
        stage.dataset.intro="rim";
        if(!liquid)return true;
        const p=ease(st/1.5);
        const deg=(p*360-90).toFixed(1);
        const sweep=\`conic-gradient(from \${deg}deg, #000 0deg, #000 32deg, rgba(0,0,0,.18) 68deg, transparent 105deg)\`;
        setLiquidMask(sweep,"grayscale(1) brightness(1.65) contrast(2.8)");
        setLiquid3D(-60,12,0,.84,sin(p*PI)*.92+.08);
        setGlow(0,.85);
        liquid(st*.35,.16,0);
        return true;
      }
      // Phase 2 (1.5s - 2.0s): 0.5s pause in pure black.
      if(st<2.0){
        loader.dataset.phase="pause";
        stage.dataset.intro="pause";
        setLiquid3D(-95,18,0,.72,0);
        setLiquidMask("none","grayscale(1) brightness(1)");
        setGlow(0,.82);
        return true;
      }
      // Phase 3 (2.0s - 3.1s): Physical Awwwards emergence in pure monochrome (no spectrum yet).
      if(!liquid)return true;
      const liqT=st-2.0;
      const e=clamp(liqT/1.1);
      const spring=1-Math.pow(1-e,3)+sin(e*PI)*Math.pow(1-e,1.6)*.14;
      const sc=.68+.32*spring;
      const tz=-110*(1-ease(e));
      const rx=20*(1-ease(e));
      const op=clamp(e*1.45);
      const idle=time*.001;
      setLiquidMask("none","grayscale(1) brightness(1.08) contrast(1.12)");
      setLiquid3D(tz,rx+sin(idle*.7)*1.8,cos(idle*.55)*2.1,sc,op);
      setGlow(sin(e*PI)*.48,.88+e*.22);
      liquid(liqT,.02+.12*ease(e),0);
      if(st<3.6){
        loader.dataset.phase="emerge";
        stage.dataset.intro="emerge";
        gateReady=false;
        return true;
      }
      // Phase 4 (+0.5s after emerge): ENTER breathes gently below the same monochrome object.
      gateReady=true;if(queued){enterGate(queued);queued=null;return true}
      loader.dataset.phase="gate";
      stage.dataset.intro="gate";
      return true;
    }`;

const openNew = `    // Phase 0 (0.0s - 1.0s): Pure black hold before outline sweep
    if(!entered){
      if(st<1.0){
        loader.dataset.phase="black";
        stage.dataset.intro="black";
        setLiquid3D(-80,10,0,.82,0);
        setGlow(0,.8);
        return true;
      }
      // Phase 1 (1.0s - 2.6s): Outline light sweep in pure monochrome
      if(st<2.6){
        loader.dataset.phase="rim";
        stage.dataset.intro="rim";
        if(!liquid)return true;
        const rimT=st-1.0;
        const p=ease(rimT/1.6);
        const deg=(p*360-90).toFixed(1);
        const sweep=\`conic-gradient(from \${deg}deg, #000 0deg, #000 32deg, rgba(0,0,0,.18) 68deg, transparent 105deg)\`;
        setLiquidMask(sweep,"grayscale(1) brightness(1.65) contrast(2.8)");
        setLiquid3D(-55,10,0,.86,sin(p*PI)*.92+.08);
        setGlow(0,.85);
        liquid(rimT*.32,.14,0);
        return true;
      }
      // Phase 2 (2.6s - 3.1s): Brief pause before object emerges
      if(st<3.1){
        loader.dataset.phase="pause";
        stage.dataset.intro="pause";
        setLiquid3D(-90,14,0,.74,0);
        setLiquidMask("none","grayscale(1) brightness(1)");
        setGlow(0,.82);
        return true;
      }
      // Phase 3 (3.1s - 4.3s): Monochrome emergence
      if(!liquid)return true;
      const liqT=st-3.1;
      const e=clamp(liqT/1.2);
      const spring=1-Math.pow(1-e,3)+sin(e*PI)*Math.pow(1-e,1.6)*.1;
      const sc=.72+.28*spring;
      const tz=-95*(1-ease(e));
      const rx=16*(1-ease(e));
      const op=clamp(e*1.4);
      const idle=time*.001;
      // Blend tactile object nudge when user taps the object directly
      const nt=clamp((time-nudgeAt)/520);
      const nf=nt<1?sin(nt*PI)*Math.pow(1-nt,1.4):0;
      const nScale=1-nf*0.08;
      const nRx=nudgeY*nf*16;
      const nRy=-nudgeX*nf*16;
      const nTz=-nf*42;
      setLiquidMask("none","grayscale(1) brightness("+(1.06+nf*0.24).toFixed(2)+") contrast(1.12)");
      setLiquid3D(tz+nTz,rx+sin(idle*.7)*1.8+nRx,cos(idle*.55)*2.1+nRy,sc*nScale,op);
      setGlow(0,.9);
      liquid(liqT,.02+.12*ease(e)+nf*0.08,0);
      if(st<4.5){
        loader.dataset.phase="emerge";
        stage.dataset.intro="emerge";
        gateReady=false;
        return true;
      }
      // Phase 4: Gate ready (ENTER visible below object)
      gateReady=true;
      loader.dataset.phase="gate";
      stage.dataset.intro="gate";
      return true;
    }`;
if (src.includes(openOld)) {
  src = src.replace(openOld, openNew);
  changed++;
  console.log("patched: preloader 1.0s black -> 1.6s rim -> emerge -> gate with object nudge");
} else {
  console.warn("warn: openOld not found");
}

// 4. Add playObjectTouch() and smooth cinematic motion cues (zero beep-beep)
const playSurfMarker = "  function playSurface(id,dir){";
if (src.includes(playSurfMarker) && !src.includes("function playObjectTouch(")) {
  const newAudioFns = `  function playObjectTouch(nx,ny){
    if(muted || !audio || !out)return;
    try{
      const t=audio.currentTime;
      const sub=audio.createOscillator(),env=gain(out,0),pan=audio.createStereoPanner();
      sub.type="sine";
      sub.frequency.setValueAtTime(112,t);
      sub.frequency.exponentialRampToValueAtTime(48,t+0.26);
      pan.pan.setValueAtTime(clamp(nx*0.45,-0.5,0.5),t);
      env.gain.setValueAtTime(0.0001,t);
      env.gain.linearRampToValueAtTime(0.22,t+0.015);
      env.gain.exponentialRampToValueAtTime(0.0001,t+0.32);
      sub.connect(env);env.connect(pan);pan.connect(out);if(room)pan.connect(room);
      sub.start(t);sub.stop(t+0.35);
    }catch{}
  }
  `;
  src = src.replace(playSurfMarker, newAudioFns + playSurfMarker);
  changed++;
  console.log("patched: added tactile playObjectTouch() sound");
}

// 5. Replace beep-beep playSurface with smooth filtered kinetic whoosh + sub-weight
const surfStart = src.indexOf("  function playSurface(id,dir){");
if (surfStart !== -1) {
  const surfEnd = src.indexOf("  function sound(p,dt){", surfStart);
  if (surfEnd !== -1) {
    const kineticSurface = `  function playSurface(id,dir){
    if(muted || !audio || !out || audio.currentTime-lastFoley<.16)return;
    releaseVoice();
    const t=audio.currentTime;
    const sub=audio.createOscillator(),subEnv=gain(out,0);
    const body=audio.createOscillator(),flt=audio.createBiquadFilter(),bodyEnv=gain(out,0);
    const pan=audio.createStereoPanner();
    const base=[65.41,73.42,82.41,92.5,110.0,98.0][clamp(id,0,5)];
    sub.type="sine";
    sub.frequency.setValueAtTime(dir<0?base*1.12:base*0.92,t);
    sub.frequency.exponentialRampToValueAtTime(base,t+0.42);
    subEnv.gain.setValueAtTime(0.0001,t);
    subEnv.gain.linearRampToValueAtTime(0.18,t+0.09);
    subEnv.gain.exponentialRampToValueAtTime(0.0001,t+0.78);
    body.type="triangle";
    body.frequency.setValueAtTime(base*2,t);
    body.frequency.exponentialRampToValueAtTime(base*(dir<0?1.5:2.5),t+0.55);
    flt.type="lowpass";flt.Q.value=1.2;
    flt.frequency.setValueAtTime(180,t);
    flt.frequency.exponentialRampToValueAtTime(520,t+0.2);
    flt.frequency.exponentialRampToValueAtTime(160,t+0.68);
    bodyEnv.gain.setValueAtTime(0.0001,t);
    bodyEnv.gain.linearRampToValueAtTime(0.075,t+0.12);
    bodyEnv.gain.exponentialRampToValueAtTime(0.0001,t+0.72);
    pan.pan.setValueAtTime(dir<0?0.32:-0.32,t);
    pan.pan.linearRampToValueAtTime(dir<0?-0.32:0.32,t+0.62);
    sub.connect(subEnv);subEnv.connect(pan);
    body.connect(flt);flt.connect(bodyEnv);bodyEnv.connect(pan);
    pan.connect(out);if(room)pan.connect(room);
    sub.start(t);body.start(t);sub.stop(t+0.82);body.stop(t+0.78);
    lastFoley=t;
  }
`;
    src = src.slice(0, surfStart) + kineticSurface + src.slice(surfEnd);
    changed++;
    console.log("patched: playSurface -> smooth kinetic sub-weight + stereo drift");
  }
}

// 6. Smooth transition into post-load black hold (at least 1.1s pure black before session 1 reveal)
const revealOld = `    stage.dataset.intro=r<2.7?"black":"reveal";
    if(r>=2.7){
      const fade=ramp(2.7,3.4,r);`;
const revealNew = `    stage.dataset.intro=r<2.9?"black":"reveal";
    if(r>=2.9){
      const fade=ramp(2.9,3.7,r);`;
if (src.includes(revealOld)) {
  src = src.replace(revealOld, revealNew);
  changed++;
  console.log("patched: extended pure black hold before session 1 reveal");
}

if (changed === 0) {
  console.error("ERROR: No patches applied!");
  process.exit(1);
}

fs.writeFileSync(filePath, src, "utf8");
console.log("DONE: applied", changed, "art direction & sound patches");
