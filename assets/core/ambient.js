/*
 * POSTLAIN — Shared Ambient Field v8.7 (Offscreen Gradient Sprite + Adaptive DPR)
 * - Zero createRadialGradient() allocations inside the rAF loop
 * - Bakes the gradient ONCE onto a 512px offscreen canvas on init & tint change
 * - Mobile/low-core: DPR capped at 1, ambient throttled to ~30fps so #vessel gets full GPU bandwidth
 * - Desktop: DPR capped at 1.5
 */
const DEFAULT_TINT = [160, 182, 224];
let ambientState = null;

function isLowTierDevice() {
  const isNarrow = window.innerWidth <= 520;
  const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
  return isNarrow || lowCores;
}

function bakeGradientSprite(rgb) {
  const size = 512;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const sctx = sprite.getContext('2d');
  if (!sctx) return sprite;

  const r = Math.round(rgb[0]);
  const g = Math.round(rgb[1]);
  const b = Math.round(rgb[2]);
  const half = size / 2;

  const grad = sctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.18)`);
  grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.06)`);
  grad.addColorStop(1, 'rgba(8, 8, 8, 0)');

  sctx.clearRect(0, 0, size, size);
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, size, size);
  return sprite;
}

export function tickAmbient(now) {
  if (!ambientState) return;
  const { ctx, width, height, isLowTier } = ambientState;

  const minInterval = isLowTier ? 32 : 16;
  if (now - ambientState.lastDraw < minInterval) return;
  ambientState.lastDraw = now;

  ctx.fillStyle = '#080808';
  ctx.fillRect(0, 0, width, height);

  const t = now * 0.00018;
  const spriteSize = Math.max(width, height) * 1.12;
  const cx = width * (0.38 + Math.sin(t) * 0.14);
  const cy = height * (0.34 + Math.cos(t * 0.8) * 0.12);

  if (ambientState.sprite) {
    ctx.drawImage(
      ambientState.sprite,
      cx - spriteSize / 2,
      cy - spriteSize / 2,
      spriteSize,
      spriteSize
    );
  }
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
    sprite: bakeGradientSprite(DEFAULT_TINT),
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
      state.sprite = bakeGradientSprite(rgb);
    }
  });

  window.addEventListener('resize', resize, { passive: true });
  resize();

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
