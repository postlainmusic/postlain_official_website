import { initCurtain } from '/assets/core/curtain.js?v=20261225-9';
import { initAmbient } from '/assets/core/ambient.js?v=20261225-9';
import { initI18n } from '/assets/core/i18n.js?v=20261225-9';

/*
 * Strictly non-overlapping scroll windows with a 0.02 black breathing gap
 * between every scene so text NEVER collides during transitions.
 */
const SCENES = [
  { id: 'scene-opening', start: 0.00, peakIn: 0.00, peakOut: 0.12, end: 0.18, tint: [168, 186, 224] },
  { id: 'scene-music',   start: 0.20, peakIn: 0.26, peakOut: 0.35, end: 0.40, tint: [196, 102, 92]  },
  { id: 'scene-tools',   start: 0.42, peakIn: 0.48, peakOut: 0.56, end: 0.61, tint: [132, 168, 214] },
  { id: 'scene-ledger',  start: 0.63, peakIn: 0.69, peakOut: 0.77, end: 0.82, tint: [214, 208, 194] },
  { id: 'scene-archive', start: 0.84, peakIn: 0.90, peakOut: 1.00, end: 1.05, tint: [222, 218, 208] },
];

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const smooth = (t) => t * t * (3 - 2 * t);

function initContinuousCinema() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const runway = document.getElementById('cinema-runway');
  const sleeve = document.querySelector('.floating-sleeve');
  const root = document.documentElement;
  if (!runway) return;

  const layers = SCENES.map((s) => ({
    ...s,
    el: document.getElementById(s.id),
  })).filter((s) => s.el);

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
    currentP += (targetP - currentP) * 0.11;
    const p = currentP;

    root.style.setProperty('--scene-p', p.toFixed(4));

    if (sleeve) {
      const sy = (0.31 - p) * 120;
      const ss = 0.95 + clamp((p - 0.20) / 0.18, 0, 1) * 0.08;
      sleeve.style.setProperty('--sleeve-y', `${sy.toFixed(1)}px`);
      sleeve.style.setProperty('--sleeve-s', ss.toFixed(4));
    }

    let dominant = layers[0];
    let bestOpacity = -1;

    for (const scene of layers) {
      let o = 0;
      let y = 0;
      let scale = 1;

      if (p < scene.start || p > scene.end) {
        o = 0;
        y = p < scene.start ? 36 : -36;
        scale = p < scene.start ? 0.975 : 1.015;
      } else if (p < scene.peakIn) {
        const t = smooth(clamp((p - scene.start) / Math.max(scene.peakIn - scene.start, 0.001), 0, 1));
        o = t;
        y = (1 - t) * 32;
        scale = 0.975 + t * 0.025;
      } else if (p > scene.peakOut) {
        const t = smooth(clamp((p - scene.peakOut) / Math.max(scene.end - scene.peakOut, 0.001), 0, 1));
        o = 1 - t;
        y = -t * 32;
        scale = 1 + t * 0.015;
      } else {
        o = 1;
        y = 0;
        scale = 1;
      }

      scene.el.style.opacity = o.toFixed(3);
      scene.el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      scene.el.classList.toggle('is-live', o > 0.45);

      if (o > bestOpacity) {
        bestOpacity = o;
        dominant = scene;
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
initI18n('/assets/data/i18n.main.json?v=20261225-9');
initContinuousCinema();
