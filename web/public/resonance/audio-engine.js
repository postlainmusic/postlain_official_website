/**
 * POSTLAIN Resonance — Multi-layered generative Web Audio engine.
 * Replaces the basic white-noise bandpass loop with a scene-reactive
 * sub drone, detuned ambient pad, scroll-velocity shimmer, and tactile chimes.
 */
(() => {
  const SCENES = [
    // [rootHz, fifthHz, ninthHz, filterHz]
    [65.41, 98.0, 146.83, 420], // 0: Signal (C2)
    [73.42, 110.0, 164.81, 520], // 1: Artist (D2)
    [82.41, 123.47, 196.0, 680], // 2: Console (E2)
    [87.31, 130.81, 220.0, 600], // 3: Personal (F2)
    [98.0, 146.83, 246.94, 480], // 4: LOSTPAIN (G2)
    [110.0, 164.81, 261.63, 760], // 5: Future (A2)
    [65.41, 130.81, 196.0, 380], // 6: End (C2)
  ];

  let ctx = null;
  let master = null;
  let droneOsc = null;
  let padOscs = [];
  let padFilter = null;
  let shimmerGain = null;
  let shimmerFilter = null;
  let lfo = null;
  let active = false;
  let lastScroll = 0;
  let rafId = 0;

  function createNoiseBuffer(audioCtx) {
    const len = audioCtx.sampleRate * 3;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    // Pink-ish noise for smoother air texture
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.95 * b2 + w * 0.048;
      data[i] = (b0 + b1 + b2 + w * 0.05) * 0.45;
    }
    return buf;
  }

  function start() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.28, ctx.currentTime + 1.1);
    master.connect(ctx.destination);

    // 1. Sub drone
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.22;
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.value = 180;
    droneOsc = ctx.createOscillator();
    droneOsc.type = "sine";
    droneOsc.frequency.value = SCENES[0][0];
    droneOsc.connect(droneFilter).connect(droneGain).connect(master);
    droneOsc.start();

    // 2. Ambient pad (3 harmonic voices with slow LFO filter sweep)
    padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 460;
    padFilter.Q.value = 1.4;
    const padGain = ctx.createGain();
    padGain.gain.value = 0.085;
    padFilter.connect(padGain).connect(master);

    padOscs = SCENES[0].slice(0, 3).map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.value = freq * (idx === 2 ? 2 : 1);
      osc.detune.value = (idx - 1) * 5.5;
      osc.connect(padFilter);
      osc.start();
      return osc;
    });

    lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = "sine";
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 110;
    lfo.connect(lfoGain).connect(padFilter.frequency);
    lfo.start();

    // 3. Scroll-velocity shimmer (pink noise bandpass)
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = createNoiseBuffer(ctx);
    noiseSrc.loop = true;
    shimmerFilter = ctx.createBiquadFilter();
    shimmerFilter.type = "bandpass";
    shimmerFilter.frequency.value = 900;
    shimmerFilter.Q.value = 2.2;
    shimmerGain = ctx.createGain();
    shimmerGain.gain.value = 0.015;
    noiseSrc.connect(shimmerFilter).connect(shimmerGain).connect(master);
    noiseSrc.start();

    active = true;
    lastScroll = window.scrollY;
    tick();
  }

  function stop() {
    if (!ctx) return;
    const c = ctx;
    const m = master;
    active = false;
    cancelAnimationFrame(rafId);
    if (m) {
      m.gain.cancelScheduledValues(c.currentTime);
      m.gain.setTargetAtTime(0.0001, c.currentTime, 0.08);
    }
    setTimeout(() => {
      try {
        c.close();
      } catch {}
    }, 320);
    ctx = null;
    master = null;
    droneOsc = null;
    padOscs = [];
    padFilter = null;
    shimmerGain = null;
    shimmerFilter = null;
    lfo = null;
  }

  function chime(freq = 523.25) {
    if (!ctx || !master || !active) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.008, now + 0.35);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    osc.connect(g).connect(master);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  function tick() {
    if (!active || !ctx) return;
    const main = document.querySelector("main");
    const cur = main ? Number.parseFloat(main.dataset.cur || "0") : 0;
    const idx = Math.max(0, Math.min(SCENES.length - 1, Math.round(cur)));
    const scene = SCENES[idx];
    const now = ctx.currentTime;

    if (droneOsc) droneOsc.frequency.setTargetAtTime(scene[0], now, 0.35);
    padOscs.forEach((osc, i) => {
      osc.frequency.setTargetAtTime(scene[i] * (i === 2 ? 2 : 1), now, 0.45);
    });
    if (padFilter) padFilter.frequency.setTargetAtTime(scene[3], now, 0.35);

    const vel = Math.abs(window.scrollY - lastScroll);
    lastScroll = window.scrollY;
    if (shimmerGain && shimmerFilter) {
      shimmerGain.gain.setTargetAtTime(Math.min(0.14, 0.015 + vel * 0.0012), now, 0.08);
      shimmerFilter.frequency.setTargetAtTime(750 + Math.min(2200, vel * 14), now, 0.1);
    }
    rafId = requestAnimationFrame(tick);
  }

  function wire() {
    const soundBtn = document.getElementById("sound");
    if (soundBtn) {
      // Override the mockup's basic white-noise click handler
      soundBtn.addEventListener(
        "click",
        (e) => {
          e.stopImmediatePropagation();
          if (active) {
            stop();
            soundBtn.setAttribute("aria-pressed", "false");
          } else {
            start();
            soundBtn.setAttribute("aria-pressed", "true");
            chime(392.0);
          }
        },
        true,
      );
    }

    const mark = document.getElementById("mark");
    if (mark) {
      mark.addEventListener("pointerdown", () => chime(659.25));
    }

    const modeBtn = document.getElementById("mode");
    if (modeBtn) {
      // Make Light / Dark / Auto toggle visible immediately
      modeBtn.hidden = false;
      const labels = ["Tự động", "Sáng", "Tối"];
      const applyTheme = (idx) => {
        const themes = ["auto", "light", "dark"];
        document.documentElement.dataset.theme = themes[idx];
        modeBtn.textContent = labels[idx];
        try {
          localStorage.setItem("postlain-theme", String(idx));
        } catch {}
      };
      let saved = 0;
      try {
        saved = Number.parseInt(localStorage.getItem("postlain-theme") || "0", 10) || 0;
      } catch {}
      applyTheme(saved % 3);
      modeBtn.addEventListener("click", () => {
        saved = (saved + 1) % 3;
        applyTheme(saved);
        chime(saved === 1 ? 587.33 : 440.0);
      });
    }

    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend();
      else if (active) ctx.resume();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wire);
  } else {
    wire();
  }
})();
