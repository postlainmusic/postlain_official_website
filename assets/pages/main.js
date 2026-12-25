import { initCurtain } from '/assets/core/curtain.js?v=20261225-7';
import { initAmbient } from '/assets/core/ambient.js?v=20261225-7';
import { initI18n } from '/assets/core/i18n.js?v=20261225-7';

/*
 * Continuous single-canvas scroll-scrubbed choreography.
 * Every element interpolates smoothly inside one shared #080808 viewport
 * as scroll progress moves from 0.00 -> 1.00.
 */
const SCENES = [
  { id: 'scene-opening', start: 0.0,  peakIn: 0.0,  peakOut: 0.14, end: 0.24, tint: [224, 214, 198] },
  { id: 'scene-music',   start: 0.18, peakIn: 0.28, peakOut: 0.40, end: 0.50, tint: [196, 82, 68]   },
  { id: 'scene-tools',   start: 0.44, peakIn: 0.54, peakOut: 0.64, end: 0.74, tint: [148, 182, 216] },
  { id: 'scene-ledger',  start: 0.68, peakIn: 0.77, peakOut: 0.85, end: 0.92, tint: [226, 224, 214] },
  { id: 'scene-archive', start: 0.86, peakIn: 0.94, peakOut: 1.0,  end: 1.05, tint: [222, 218, 208] },
];

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const smooth = (t) => t * t * (3 - 2 * t);

function initContinuousCinema() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const runway = document.getElementById('cinema-runway');
  const emblem = document.getElementById('void-emblem');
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
    currentP += (targetP - currentP) * 0.09;
    const p = currentP;

    root.style.setProperty('--scene-p', p.toFixed(4));

    // Shared emblem continuously drifts, scales, and rotates across the entire story
    if (emblem) {
      const s = 1 + p * 0.42;
      const y = (p - 0.5) * -90;
      const r = p * 28;
      const o = p < 0.2 ? 0.26 : p > 0.85 ? 0.1 : 0.14;
      emblem.style.setProperty('--emblem-s', s.toFixed(4));
      emblem.style.setProperty('--emblem-y', `${y.toFixed(1)}px`);
      emblem.style.setProperty('--emblem-r', `${r.toFixed(2)}deg`);
      emblem.style.setProperty('--emblem-o', o.toFixed(3));
    }

    if (sleeve) {
      const sy = (0.34 - p) * 140;
      const ss = 0.94 + clamp((p - 0.18) / 0.22, 0, 1) * 0.1;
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
        y = p < scene.start ? 44 : -44;
        scale = p < scene.start ? 0.97 : 1.02;
      } else if (p < scene.peakIn) {
        const t = smooth(clamp((p - scene.start) / Math.max(scene.peakIn - scene.start, 0.001), 0, 1));
        o = t;
        y = (1 - t) * 40;
        scale = 0.97 + t * 0.03;
      } else if (p > scene.peakOut) {
        const t = smooth(clamp((p - scene.peakOut) / Math.max(scene.end - scene.peakOut, 0.001), 0, 1));
        o = 1 - t;
        y = -t * 40;
        scale = 1 + t * 0.02;
      } else {
        o = 1;
        y = 0;
        scale = 1;
      }

      scene.el.style.opacity = o.toFixed(3);
      scene.el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      scene.el.classList.toggle('is-live', o > 0.35);

      if (o > bestOpacity) {
        bestOpacity = o;
        dominant = scene;
      }
    }

    if (dominant && dominant.id !== lastTintId) {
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

initCurtain();
initAmbient();
initI18n('/assets/data/i18n.main.json?v=20261225-7');
initContinuousCinema();
