/*
 * POSTLAIN — Shared Ambient Field v8.2 (Adaptive DPR + Unified Single-Ticker Ready)
 * - Low/mid mobile (<= 520px or <= 4 cores): caps DPR at 1 and throttles fill rate gently
 * - Desktop / high-DPI: caps DPR at 1.5 for crisp gradients without wasting GPU bandwidth
 * - Exposes tickAmbient(now) so main.js can drive BOTH ambient + vessel in ONE requestAnimationFrame loop
 * - Standalone fallback keeps ambient animating cleanly on subwebs (artist, launcher, lostpain, about)
 */
const DEFAULT_TINT = [160, 182, 224];

let ambientState = null;

function isLowTierDevice() {
  const isNarrow = window.innerWidth <= 520;
  const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
  return isNarrow || lowCores;
}

export function tickAmbient(now) {
  if (!ambientState) return;
  const { ctx, width, height, targetTint, currentTint, isLowTier } = ambientState;

  // Throttle ambient redraw slightly on low-tier mobile while keeping vessel at full 60fps
  const minInterval = isLowTier ? 32 : 16;
  if (now - ambientState.lastDraw < minInterval) return;
  ambientState.lastDraw = now;

  // Smooth tint interpolation
  currentTint[0] += (targetTint[0] - currentTint[0]) * 0.04;
  currentTint[1] += (targetTint[1] - currentTint[1]) * 0.04;
  currentTint[2] += (targetTint[2] - currentTint[2]) * 0.04;

  const r = Math.round(currentTint[0]);
  const g = Math.round(currentTint[1]);
  const b = Math.round(currentTint[2]);

  const t = now * 0.00018;
  const cx1 = width * (0.38 + Math.sin(t) * 0.14);
  const cy1 = height * (0.34 + Math.cos(t * 0.8) * 0.12);
  const rad1 = Math.max(width, height) * 0.68;

  ctx.fillStyle = '#080808';
  ctx.fillRect(0, 0, width, height);

  const grad = ctx.createRadialGradient(cx1, cy1, 0, cx1, cy1, rad1);
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.16)`);
  grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.06)`);
  grad.addColorStop(1, 'rgba(8, 8, 8, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

export function initAmbient(options = {}) {
  const { externalLoop = false } = options;

  let canvas = document.getElementById('ambient-field');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'ambient-field';
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
      position: 'fixed',
      inset: '0',
      width: '100%',
      height: '100%',
      zIndex: '0',
      pointerEvents: 'none',
      opacity: '1',
      transition: 'opacity 900ms cubic-bezier(0.16, 1, 0.3, 1)',
    });
    document.body.prepend(canvas);
  }

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return { tick: () => {} };

  const lowTier = isLowTierDevice();
  const maxDpr = lowTier ? 1 : 1.5;

  const state = {
    canvas,
    ctx,
    width: window.innerWidth,
    height: window.innerHeight,
    isLowTier: lowTier,
    targetTint: [...DEFAULT_TINT],
    currentTint: [...DEFAULT_TINT],
    lastDraw: 0,
  };
  ambientState = state;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    canvas.width = Math.max(1, Math.round(state.width * dpr));
    canvas.height = Math.max(1, Math.round(state.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.lastDraw = 0;
    tickAmbient(performance.now());
  }

  window.addEventListener('postlain:tint', (e) => {
    const rgb = e.detail?.rgb;
    if (Array.isArray(rgb) && rgb.length === 3) {
      state.targetTint = [...rgb];
    }
  });

  window.addEventListener('resize', resize, { passive: true });
  resize();

  // Standalone fallback for subwebs that don't pass { externalLoop: true }
  if (!externalLoop) {
    let rafId = null;
    function standaloneLoop(now) {
      tickAmbient(now);
      rafId = requestAnimationFrame(standaloneLoop);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(standaloneLoop);
      }
    });
    rafId = requestAnimationFrame(standaloneLoop);
  }

  return { tick: tickAmbient };
}
