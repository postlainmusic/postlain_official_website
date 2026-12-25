import { initCurtain } from '/assets/core/curtain.js?v=20261225-11';
import { initAmbient } from '/assets/core/ambient.js?v=20261225-11';
import { initI18n } from '/assets/core/i18n.js?v=20261225-11';

/*
 * Spatial Z-Axis Corridor (v6.0)
 * Scrolling moves the camera forward along the Z-axis past 5 distinct artifacts.
 * Strictly non-overlapping visibility windows prevent text/element collision.
 */
const ARTIFACTS = [
  { id: 'art-origin',  start: 0.00, peakIn: 0.00, peakOut: 0.12, end: 0.18, tint: [160, 182, 224] },
  { id: 'art-music',   start: 0.20, peakIn: 0.26, peakOut: 0.35, end: 0.40, tint: [196, 102, 92]  },
  { id: 'art-deck',    start: 0.42, peakIn: 0.48, peakOut: 0.56, end: 0.61, tint: [132, 168, 214] },
  { id: 'art-ledger',  start: 0.63, peakIn: 0.69, peakOut: 0.77, end: 0.82, tint: [216, 210, 196] },
  { id: 'art-archive', start: 0.84, peakIn: 0.90, peakOut: 1.00, end: 1.05, tint: [222, 218, 208] },
];

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const smooth = (t) => t * t * (3 - 2 * t);

function initSpatialCorridor() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const runway = document.getElementById('space-runway');
  const opticalFrame = document.getElementById('optical-frame');
  const opticalLabel = document.getElementById('optical-label');
  const root = document.documentElement;
  if (!runway) return;

  const items = ARTIFACTS.map((a) => ({
    ...a,
    el: document.getElementById(a.id),
  })).filter((a) => a.el);

  let targetP = 0;
  let currentP = 0;
  let lastTintId = '';
  let rafId = null;

  function readScroll() {
    const rect = runway.getBoundingClientRect();
    const scrollable = Math.max(runway.offsetHeight - window.innerHeight, 1);
    targetP = clamp(-rect.top / scrollable, 0, 1);
  }

  function frame() {
    currentP += (targetP - currentP) * 0.1;
    const p = currentP;

    root.style.setProperty('--scene-p', p.toFixed(4));
    window.dispatchEvent(new CustomEvent('postlain:depth', { detail: { p } }));

    // Warm paper glow blooms softly as user enters Archive threshold
    const paperGlow = smooth(clamp((p - 0.80) / 0.18, 0, 1));
    root.style.setProperty('--paper-glow', paperGlow.toFixed(3));

    // Mechanical morph of the Launcher optical glass frame: 16:9 CONSOLE -> 9:16 PERSONAL
    if (opticalFrame) {
      const deckT = smooth(clamp((p - 0.45) / 0.12, 0, 1));
      const isNarrow = window.innerWidth <= 520;
      const wStart = isNarrow ? 286 : 360;
      const hStart = isNarrow ? 164 : 206;
      const wEnd = isNarrow ? 176 : 210;
      const hEnd = isNarrow ? 286 : 340;
      const w = wStart + (wEnd - wStart) * deckT;
      const h = hStart + (hEnd - hStart) * deckT;
      opticalFrame.style.setProperty('--frame-w', `${w.toFixed(1)}px`);
      opticalFrame.style.setProperty('--frame-h', `${h.toFixed(1)}px`);
      if (opticalLabel) {
        opticalLabel.textContent = deckT > 0.5 ? 'PERSONAL' : 'CONSOLE';
      }
    }

    // Mechanical fill for LOSTPAIN 96% hairline
    const ledgerFill = smooth(clamp((p - 0.64) / 0.10, 0, 1));
    root.style.setProperty('--ledger-fill', ledgerFill.toFixed(3));

    let dominant = items[0];
    let bestOpacity = -1;

    for (const art of items) {
      let o = 0;
      let z = 0;
      let scale = 1;

      if (p < art.start || p > art.end) {
        o = 0;
        z = p < art.start ? -260 : 180;
        scale = p < art.start ? 0.86 : 1.12;
      } else if (p < art.peakIn) {
        const t = smooth(clamp((p - art.start) / Math.max(art.peakIn - art.start, 0.001), 0, 1));
        o = t;
        z = (1 - t) * -220;
        scale = 0.90 + t * 0.10;
      } else if (p > art.peakOut) {
        const t = smooth(clamp((p - art.peakOut) / Math.max(art.end - art.peakOut, 0.001), 0, 1));
        o = 1 - t;
        z = t * 180;
        scale = 1 + t * 0.10;
      } else {
        o = 1;
        z = 0;
        scale = 1;
      }

      art.el.style.opacity = o.toFixed(3);
      art.el.style.transform = `translate3d(0, 0, ${z.toFixed(1)}px) scale(${scale.toFixed(4)})`;
      art.el.classList.toggle('is-live', o > 0.45);

      if (o > bestOpacity) {
        bestOpacity = o;
        dominant = art;
      }
    }

    if (dominant && dominant.id !== lastTintId && bestOpacity > 0.25) {
      lastTintId = dominant.id;
      window.dispatchEvent(new CustomEvent('postlain:tint', { detail: { rgb: dominant.tint } }));
    }

    rafId = requestAnimationFrame(frame);
  }

  readScroll();
  currentP = targetP;
  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('resize', readScroll, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !rafId) {
      rafId = requestAnimationFrame(frame);
    }
  });

  rafId = requestAnimationFrame(frame);
}

initAmbient();
initCurtain();
initI18n('/assets/data/i18n.main.json?v=20261225-11');
initSpatialCorridor();
