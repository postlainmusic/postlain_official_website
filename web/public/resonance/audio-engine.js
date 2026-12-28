/**
 * POSTLAIN Resonance v3.0 — Warm Web Audio ambient synthesizer.
 * Features:
 * - Soft harmonic D major 9 / pentatonic chord voicings mapped to scene state
 * - Slow breathing LFO on a warm low-pass filter
 * - Procedural stereo convolution reverb (ConvolverNode)
 * - Master DynamicsCompressorNode limiter
 * - Autoplay attempt on load + automatic unlock on first user gesture anywhere on page
 * - Exposes window.__POSTLAIN_AUDIO__ API + postlain:audio-state CustomEvent for React island
 * - Smooth ~1.2s fade-in/out, visibilitychange pause/resume
 */
(() => {
  // D major 9 / pentatonic voicings per scene: [freqs[], lowpassHz]
  const SCENES = [
    [[146.83, 220.0, 277.18, 329.63], 520], // 0: Signal (Dmaj9)
    [[146.83, 185.0, 220.0, 329.63], 600], // 1: Artist (Dadd9)
    [[164.81, 220.0, 246.94, 329.63], 660], // 2: Console (E sus/add)
    [[123.47, 185.0, 220.0, 293.66], 560], // 3: Personal (Bm7)
    [[110.0, 164.81, 220.0, 277.18], 500], // 4: LOSTPAIN (A)
    [[146.83, 220.0, 293.66, 369.99], 700], // 5: Future (D major open)
    [[146.83, 220.0, 277.18, 329.63], 460], // 6: End (Dmaj9 rest)
  ];

  const FADE_SEC = 1.2;
  const TARGET_GAIN = 0.16;

  let ctx = null;
  let master = null;
  let limiter = null;
  let reverbSend = null;
  let padFilter = null;
  let voices = [];
  let lfo = null;
  let active = false;
  let muted = false;
  let rafId = 0;
  let currentScene = -1;
  let unlockAttached = false;
  const listeners = new Set();

  function getState() {
    return {
      active,
      muted,
      ctxState: ctx ? ctx.state : "suspended",
    };
  }

  function emitState() {
    const state = getState();
    for (const cb of listeners) {
      try {
        cb(state);
      } catch {}
    }
    try {
      window.dispatchEvent(new CustomEvent("postlain:audio-state", { detail: state }));
    } catch {}
  }

  function createReverbImpulse(audioCtx, durationSec = 2.8, decay = 2.6) {
    const rate = audioCtx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const impulse = audioCtx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = (1 - t) ** decay;
        const raw = Math.random() * 2 - 1;
        prev = prev * 0.72 + raw * 0.28;
        data[i] = prev * env * 0.55;
      }
    }
    return impulse;
  }

  function rampGain(target, duration = FADE_SEC) {
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
    master.gain.exponentialRampToValueAtTime(Math.max(0.0001, target), now + duration);
  }

  function start() {
    if (ctx) {
      if (!muted && ctx.state === "suspended") {
        ctx
          .resume()
          .then(() => {
            active = true;
            rampGain(TARGET_GAIN, 0.55);
            emitState();
          })
          .catch(() => emitState());
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    ctx = new AudioCtx();
    ctx.onstatechange = () => {
      emitState();
    };

    const now = ctx.currentTime;

    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.setValueAtTime(-14, now);
    limiter.knee.setValueAtTime(18, now);
    limiter.ratio.setValueAtTime(8, now);
    limiter.attack.setValueAtTime(0.01, now);
    limiter.release.setValueAtTime(0.22, now);
    limiter.connect(ctx.destination);

    master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(muted ? 0.0001 : TARGET_GAIN, now + FADE_SEC);
    master.connect(limiter);

    const convolver = ctx.createConvolver();
    convolver.buffer = createReverbImpulse(ctx, 2.9, 2.7);
    const reverbWet = ctx.createGain();
    reverbWet.gain.value = 0.48;
    reverbSend = ctx.createGain();
    reverbSend.gain.value = 1.0;
    reverbSend.connect(convolver).connect(reverbWet).connect(master);

    padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.setValueAtTime(SCENES[0][1], now);
    padFilter.Q.value = 0.9;

    const padDry = ctx.createGain();
    padDry.gain.value = 0.38;
    const padWet = ctx.createGain();
    padWet.gain.value = 0.65;
    padFilter.connect(padDry).connect(master);
    padFilter.connect(padWet).connect(reverbSend);

    lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = "sine";
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 120;
    lfo.connect(lfoGain).connect(padFilter.frequency);
    lfo.start(now);

    const baseFreqs = SCENES[0][0];
    voices = baseFreqs.map((freq, idx) => {
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = idx === 0 ? "triangle" : "sine";
      oscB.type = "sine";
      oscA.frequency.setValueAtTime(freq, now);
      oscB.frequency.setValueAtTime(freq, now);
      oscA.detune.value = -4.5 + idx * 1.2;
      oscB.detune.value = 4.5 - idx * 1.1;

      const voiceGain = ctx.createGain();
      voiceGain.gain.value = idx === 0 ? 0.22 : 0.14;

      const panner =
        typeof ctx.createStereoPanner === "function" ? ctx.createStereoPanner() : null;
      if (panner) {
        panner.pan.value = (idx - 1.5) * 0.28;
        oscA.connect(voiceGain);
        oscB.connect(voiceGain);
        voiceGain.connect(panner).connect(padFilter);
      } else {
        oscA.connect(voiceGain);
        oscB.connect(voiceGain);
        voiceGain.connect(padFilter);
      }

      oscA.start(now);
      oscB.start(now);
      return { oscA, oscB };
    });

    active = true;
    currentScene = 0;
    tick();

    // Attempt immediate autoplay resume; browsers may defer until first gesture.
    if (ctx.state === "suspended" && !muted) {
      ctx
        .resume()
        .then(() => emitState())
        .catch(() => emitState());
    } else {
      emitState();
    }
  }

  function toggle() {
    if (!ctx) {
      muted = false;
      start();
      if (ctx && ctx.state === "running") {
        chime(440.0);
      }
      emitState();
      return;
    }

    if (muted || ctx.state !== "running") {
      muted = false;
      active = true;
      if (ctx.state === "suspended") {
        ctx
          .resume()
          .then(() => {
            rampGain(TARGET_GAIN, 0.45);
            chime(440.0);
            emitState();
          })
          .catch(() => emitState());
      } else {
        rampGain(TARGET_GAIN, 0.45);
        chime(440.0);
        emitState();
      }
    } else {
      muted = true;
      rampGain(0.0001, 0.4);
      emitState();
    }
  }

  function chime(freq = 587.33) {
    if (!ctx || !master || !reverbSend || !active || muted || ctx.state !== "running") return;
    const now = ctx.currentTime;

    const partials = [
      { ratio: 1, gain: 0.14, decay: 1.65 },
      { ratio: 2, gain: 0.045, decay: 0.95 },
      { ratio: 3.01, gain: 0.018, decay: 0.55 },
    ];

    const out = ctx.createGain();
    out.gain.value = 1.0;
    const toneFilter = ctx.createBiquadFilter();
    toneFilter.type = "lowpass";
    toneFilter.frequency.setValueAtTime(2400, now);
    out.connect(toneFilter);
    toneFilter.connect(master);
    toneFilter.connect(reverbSend);

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * p.ratio, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(p.gain, now + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
      osc.connect(g).connect(out);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    });
  }

  function tick() {
    if (!active || !ctx) return;
    const main = document.querySelector("main");
    const cur = main ? Number.parseFloat(main.dataset.cur || "0") : 0;
    const idx = Math.max(0, Math.min(SCENES.length - 1, Math.round(cur)));

    if (idx !== currentScene) {
      currentScene = idx;
      const [freqs, filterHz] = SCENES[idx];
      const now = ctx.currentTime;
      voices.forEach((v, i) => {
        const f = freqs[i] || freqs[0];
        v.oscA.frequency.setTargetAtTime(f, now, 0.85);
        v.oscB.frequency.setTargetAtTime(f, now, 0.92);
      });
      if (padFilter) {
        padFilter.frequency.setTargetAtTime(filterHz, now, 0.75);
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  function unlockOnFirstGesture() {
    if (muted) return;
    if (!ctx) {
      start();
      return;
    }
    if (ctx.state === "suspended") {
      ctx
        .resume()
        .then(() => {
          active = true;
          rampGain(TARGET_GAIN, 0.55);
          emitState();
        })
        .catch(() => emitState());
    }
  }

  function attachUnlockListeners() {
    if (unlockAttached) return;
    unlockAttached = true;
    const events = ["pointerdown", "touchstart", "keydown", "wheel", "scroll"];
    const handler = () => {
      unlockOnFirstGesture();
      if (ctx && ctx.state === "running") {
        for (const ev of events) {
          window.removeEventListener(ev, handler, true);
        }
      }
    };
    for (const ev of events) {
      window.addEventListener(ev, handler, { capture: true, passive: true });
    }
  }

  window.__POSTLAIN_AUDIO__ = {
    getState,
    toggle,
    subscribe(cb) {
      if (typeof cb !== "function") return () => {};
      listeners.add(cb);
      try {
        cb(getState());
      } catch {}
      return () => {
        listeners.delete(cb);
      };
    },
  };

  function wire() {
    // Immediately attempt autoplay on load + arm first-gesture unlock anywhere on page
    start();
    attachUnlockListeners();

    const mark = document.getElementById("mark");
    if (mark) {
      mark.addEventListener("pointerdown", () => {
        if (!muted) unlockOnFirstGesture();
        chime(659.25);
      });
    }

    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) {
        ctx.suspend().catch(() => {});
      } else if (active && !muted) {
        ctx
          .resume()
          .then(() => emitState())
          .catch(() => {});
      }
    });

    window.addEventListener("postlain:theme-change", (e) => {
      const mode = e && e.detail;
      chime(mode === "light" ? 587.33 : 440.0);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wire);
  } else {
    wire();
  }
})();
