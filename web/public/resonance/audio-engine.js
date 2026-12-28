/**
 * POSTLAIN Resonance v2.0 — Warm Web Audio ambient synthesizer.
 * Features:
 * - Soft harmonic D major 9 / pentatonic chord voicings mapped to scene state
 * - Slow breathing LFO on a warm low-pass filter (no noisy hiss/shimmer loop)
 * - Procedural stereo convolution reverb (ConvolverNode)
 * - Master DynamicsCompressorNode limiter
 * - Default OFF, gesture-gated, smooth ~1.2s fade-in/out, visibilitychange pause
 * - Bell-like harmonic chime() routed through reverb (-14 to -18 dB)
 * - Single owner of #mode (Tự động / Sáng / Tối) theme toggle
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

  const SOUND_KEY = "postlain-sound";
  const THEME_KEY = "postlain-theme";
  const FADE_SEC = 1.2;

  let ctx = null;
  let master = null;
  let limiter = null;
  let reverbSend = null;
  let padFilter = null;
  let voices = [];
  let lfo = null;
  let active = false;
  let rafId = 0;
  let currentScene = -1;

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
        // Softly low-passed noise tail for warm room character
        const raw = Math.random() * 2 - 1;
        prev = prev * 0.72 + raw * 0.28;
        data[i] = prev * env * 0.55;
      }
    }
    return impulse;
  }

  function start() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Master limiter so audio never clips or spikes
    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.setValueAtTime(-14, now);
    limiter.knee.setValueAtTime(18, now);
    limiter.ratio.setValueAtTime(8, now);
    limiter.attack.setValueAtTime(0.01, now);
    limiter.release.setValueAtTime(0.22, now);
    limiter.connect(ctx.destination);

    // Master gain with smooth ~1.2s fade-in (-18 dB to -24 dB bed target)
    master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.16, now + FADE_SEC);
    master.connect(limiter);

    // Procedural stereo convolution reverb
    const convolver = ctx.createConvolver();
    convolver.buffer = createReverbImpulse(ctx, 2.9, 2.7);
    const reverbWet = ctx.createGain();
    reverbWet.gain.value = 0.48;
    reverbSend = ctx.createGain();
    reverbSend.gain.value = 1.0;
    reverbSend.connect(convolver).connect(reverbWet).connect(master);

    // Warm low-pass filter with slow breathing LFO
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

    // 4 stereo-detuned harmonic chord voices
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
        typeof ctx.createStereoPanner === "function"
          ? ctx.createStereoPanner()
          : null;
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
  }

  function stop() {
    if (!ctx) return;
    const c = ctx;
    const m = master;
    active = false;
    currentScene = -1;
    cancelAnimationFrame(rafId);

    if (m) {
      const now = c.currentTime;
      m.gain.cancelScheduledValues(now);
      m.gain.setValueAtTime(Math.max(0.0001, m.gain.value), now);
      m.gain.exponentialRampToValueAtTime(0.0001, now + FADE_SEC);
    }

    setTimeout(
      () => {
        try {
          c.close();
        } catch {}
      },
      Math.round(FADE_SEC * 1000) + 80,
    );

    ctx = null;
    master = null;
    limiter = null;
    reverbSend = null;
    padFilter = null;
    voices = [];
    lfo = null;
  }

  // Soft, bell-like harmonic chime routed through stereo reverb (-14 to -18 dB)
  function chime(freq = 587.33) {
    if (!ctx || !master || !reverbSend || !active) return;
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

  function wire() {
    const soundBtn = document.getElementById("sound");
    if (soundBtn) {
      // Remember prior choice for UI label; default OFF and always gesture-gated
      try {
        localStorage.setItem(SOUND_KEY, "off");
      } catch {}
      soundBtn.setAttribute("aria-pressed", "false");

      soundBtn.addEventListener(
        "click",
        (e) => {
          e.stopImmediatePropagation();
          if (active) {
            stop();
            soundBtn.setAttribute("aria-pressed", "false");
            try {
              localStorage.setItem(SOUND_KEY, "off");
            } catch {}
          } else {
            start();
            soundBtn.setAttribute("aria-pressed", "true");
            try {
              localStorage.setItem(SOUND_KEY, "on");
            } catch {}
            chime(440.0);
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
      modeBtn.hidden = false;
      const labels = ["Tự động", "Sáng", "Tối"];
      const themes = ["auto", "light", "dark"];
      const applyTheme = (idx) => {
        const safeIdx = ((idx % 3) + 3) % 3;
        document.documentElement.dataset.theme = themes[safeIdx];
        modeBtn.textContent = labels[safeIdx];
        modeBtn.setAttribute("aria-label", `Chế độ giao diện: ${labels[safeIdx]}`);
        try {
          localStorage.setItem(THEME_KEY, String(safeIdx));
        } catch {}
      };
      let saved = 0;
      try {
        saved = Number.parseInt(localStorage.getItem(THEME_KEY) || "0", 10) || 0;
      } catch {}
      applyTheme(saved);

      // Own #mode exclusively in capture phase to prevent duplicate listeners
      modeBtn.addEventListener(
        "click",
        (e) => {
          e.stopImmediatePropagation();
          saved = (saved + 1) % 3;
          applyTheme(saved);
          chime(saved === 1 ? 587.33 : 440.0);
        },
        true,
      );
    }

    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) {
        ctx.suspend().catch(() => {});
      } else if (active) {
        ctx.resume().catch(() => {});
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wire);
  } else {
    wire();
  }
})();
