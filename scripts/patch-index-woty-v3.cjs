const fs = require("fs");
const path = require("path");

const filePath = path.join(process.cwd(), "web/src/pages/index.astro");
let src = fs.readFileSync(filePath, "utf8");
let changed = 0;

// 1. KILL THE DRONE / "È È" BACKGROUND HUM
// Keep audio bed completely clean and silent at rest so nothing buzzes in your ears.
const bedGainOld = "bed=gain(out,.8);";
const bedGainNew = "bed=gain(out,0);";
if (src.includes(bedGainOld)) {
  src = src.replace(bedGainOld, bedGainNew);
  changed++;
  console.log("patched: killed continuous background drone (bed gain -> 0)");
}

const oscOld = "for(const [hz,level] of [[73.42,.085],[110.0,.065],[185.0,.048],[277.18,.032],[329.63,.026]]){";
const oscNew = "for(const [hz,level] of []){";
if (src.includes(oscOld)) {
  src = src.replace(oscOld, oscNew);
  changed++;
  console.log("patched: removed 5 continuous oscillators causing headache hum");
}

const bedTargetOld = "bed.gain.setTargetAtTime(.82-.15*energy,t,.24);";
const bedTargetNew = "bed.gain.setTargetAtTime(0,t,.2);";
if (src.includes(bedTargetOld)) {
  src = src.replace(bedTargetOld, bedTargetNew);
  changed++;
  console.log("patched: locked bed gain to 0 during transitions");
}

// 2. PRELOADER: Minimum 2.6s cinematic loading + real loading sound + refined emergence (not PowerPoint spring)
const loadDurOld = `    if(paint && elapsed>=.9 && !fullAt)fullAt=time;`;
const loadDurNew = `    if(paint && elapsed>=2.6 && pct>=0.985 && !fullAt)fullAt=time;`;
if (src.includes(loadDurOld)) {
  src = src.replace(loadDurOld, loadDurNew);
  changed++;
  console.log("patched: preloader loading minimum duration -> 2.6s");
}

const pctOld = `    const pct=clamp(Math.min(window.__POSTLAIN_LOAD_SMOOTH__,elapsed>=.5?1:elapsed/.5));`;
const pctNew = `    const pct=clamp(Math.min(window.__POSTLAIN_LOAD_SMOOTH__,elapsed/2.6));`;
if (src.includes(pctOld)) {
  src = src.replace(pctOld, pctNew);
  changed++;
  console.log("patched: loading curve paced smoothly over >= 2.6s");
}

// Replace basic PowerPoint spring emergence with cinematic focus/perspective reveal
const emergeOld = `      const liqT=st-3.1;
      const e=clamp(liqT/1.2);
      const spring=1-Math.pow(1-e,3)+sin(e*PI)*Math.pow(1-e,1.6)*.1;
      const sc=.72+.28*spring;
      const tz=-95*(1-ease(e));
      const rx=16*(1-ease(e));
      const op=clamp(e*1.4);`;
const emergeNew = `      const liqT=st-3.1;
      const e=clamp(liqT/1.55);
      const cine=1-Math.pow(1-e,4);
      const sc=.94+.06*cine;
      const tz=-18*(1-cine);
      const rx=6*(1-cine);
      const op=Math.pow(e,1.6);`;
if (src.includes(emergeOld)) {
  src = src.replace(emergeOld, emergeNew);
  changed++;
  console.log("patched: cinematic blur-less emergence (no cheap bounce)");
}

// Add subtle optical blur-to-sharp during emergence
const emergeMaskOld = `setLiquidMask("none","grayscale(1) brightness("+(1.06+nf*0.24).toFixed(2)+") contrast(1.12)");`;
const emergeMaskNew = `const blurPx=((1-cine)*14).toFixed(1);
      setLiquidMask("none","grayscale(1) blur("+blurPx+"px) brightness("+(1.04+nf*0.22+cine*0.04).toFixed(2)+") contrast("+(1.08+cine*0.08).toFixed(2)+")");`;
if (src.includes(emergeMaskOld)) {
  src = src.replace(emergeMaskOld, emergeMaskNew);
  changed++;
  console.log("patched: optical focus blur->sharp during emergence");
}

// Clean loading sound: rising soft harmonic swell driven by pct (zero buzzing)
const updateLoadOld = `  function updateIntroLoad(pct){`;
const updateLoadEnd = `  function stopIntroLoad(){`;
const uStart = src.indexOf(updateLoadOld);
const uEnd = src.indexOf(updateLoadEnd);
if (uStart !== -1 && uEnd !== -1) {
  const cleanLoadSound = `  function updateIntroLoad(pct){
    if(muted || !audio || !out || audio.state!=="running")return;
    try{
      const t=audio.currentTime;
      if(!introLoadBus){
        const o1=audio.createOscillator(),o2=audio.createOscillator();
        const flt=audio.createBiquadFilter(),env=gain(out,0);
        o1.type="sine";o2.type="triangle";
        o1.frequency.setValueAtTime(146.83,t);
        o2.frequency.setValueAtTime(220.0,t);
        flt.type="lowpass";flt.Q.value=0.8;flt.frequency.setValueAtTime(200,t);
        o1.connect(flt);o2.connect(flt);flt.connect(env);
        if(room)env.connect(room);
        o1.start(t);o2.start(t);
        introLoadBus={o1,o2,flt,env};
      }
      const u=clamp(pct);
      introLoadBus.o1.frequency.setTargetAtTime(146.83+u*73.17,t,0.08);
      introLoadBus.o2.frequency.setTargetAtTime(220.0+u*110.0,t,0.08);
      introLoadBus.flt.frequency.setTargetAtTime(220+u*640,t,0.08);
      introLoadBus.env.gain.setTargetAtTime(0.03+u*0.09,t,0.08);
    }catch{}
  }
`;
  src = src.slice(0, uStart) + cleanLoadSound + src.slice(uEnd);
  changed++;
  console.log("patched: clean rising harmonic loading sound");
}

// Match stopIntroLoad to new introLoadBus shape
const stopOld = `      b.nEnv.gain.setTargetAtTime(0,t,.14);
      b.pEnv.gain.setTargetAtTime(0,t,.14);
      b.n.stop(t+.6);b.p1.stop(t+.6);b.p2.stop(t+.6);`;
const stopNew = `      b.env.gain.setTargetAtTime(0,t,.18);
      b.o1.stop(t+.55);b.o2.stop(t+.55);`;
if (src.includes(stopOld)) {
  src = src.replace(stopOld, stopNew);
  changed++;
  console.log("patched: stopIntroLoad matched to clean harmonic bus");
}

// 3. CONTINUOUS MOTION-FOLLOWING AUDIO during transitions (not one-shot beep!)
const soundFnStart = src.indexOf("  function sound(p,dt){");
const soundFnEnd = src.indexOf("  // Use the original instancing", soundFnStart);
if (soundFnStart !== -1 && soundFnEnd !== -1) {
  const continuousSound = `  let motionOsc=null,motionFlt=null,motionGain=null,motionPan=null;
  function ensureMotionVoice(){
    if(motionOsc || !audio || !out)return;
    motionOsc=audio.createOscillator();
    motionFlt=audio.createBiquadFilter();
    motionGain=gain(out,0);
    motionPan=audio.createStereoPanner();
    motionOsc.type="sine";
    motionOsc.frequency.value=110;
    motionFlt.type="lowpass";
    motionFlt.Q.value=0.9;
    motionFlt.frequency.value=180;
    motionOsc.connect(motionFlt);
    motionFlt.connect(motionGain);
    motionGain.connect(motionPan);
    motionPan.connect(out);
    if(room)motionPan.connect(room);
    motionOsc.start();
  }
  function sound(p,dt){
    if(muted || !audio || audio.state!=="running")return;
    ensureMotionVoice();
    const t=audio.currentTime;
    const speed=clamp(Math.abs((p-prev)/Math.max(dt,0.004)),0,3);
    const e=clamp(layers.energy*0.85+speed*0.45,0,1);
    const freq=73.42+clamp(p/6,0,1)*110.0+speed*42.0;
    const cutoff=160+e*520;
    const vol=e>0.015?Math.min(0.14,e*0.16):0;
    motionOsc.frequency.setTargetAtTime(freq,t,0.06);
    motionFlt.frequency.setTargetAtTime(cutoff,t,0.06);
    motionGain.gain.setTargetAtTime(vol,t,0.07);
    motionPan.pan.setTargetAtTime(clamp(layers.tilt*0.55,-0.65,0.65),t,0.08);
    previousBand=e<0.01?p:-1;
  }
`;
  src = src.slice(0, soundFnStart) + continuousSound + src.slice(soundFnEnd);
  changed++;
  console.log("patched: continuous velocity-following motion audio (zero drone, zero one-shot beep)");
}

if (changed === 0) {
  console.error("ERROR: No patches applied!");
  process.exit(1);
}

fs.writeFileSync(filePath, src, "utf8");
console.log("DONE: applied", changed, "audio & preloader refinement patches");
