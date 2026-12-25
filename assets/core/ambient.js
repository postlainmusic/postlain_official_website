/**
 * POSTLAIN — Living Apple-style Fluid Gradient Mesh Background (Step 1 Fix)
 * Guaranteed visible:
 * - Always renders on canvas#ambient-field at z-index: 0 above body#080808.
 * - Starts invisible (opacity: 0) during Welcome pure black & wordmark phase.
 * - Fades in smoothly over 2.8s on 'postlain:gradient-in' (with a safety fallback timer so it can NEVER stay stuck black).
 * - Fades out slowly over 3.0s on 'postlain:gradient-out' when leaving for another page.
 * - Single rAF loop, GPU-friendly, auto-pauses when tab is hidden.
 */
export function initAmbient() {
  if (document.getElementById('ambient-field')) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.createElement('canvas');
  canvas.id = 'ambient-field';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '0',
    opacity: '0',
    transition: 'opacity 2800ms cubic-bezier(0.16, 1, 0.3, 1)',
    willChange: 'opacity',
  });
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const ribbons = [
    { x: 0.24, y: 0.30, r: 0.72, sx: 0.22, sy: 0.16, px: 0.0, py: 1.4, rgb: [160, 182, 224], a: 0.30 },
    { x: 0.76, y: 0.40, r: 0.76, sx: 0.17, sy: 0.24, px: 2.3, py: 0.6, rgb: [192, 108, 102], a: 0.26 },
    { x: 0.50, y: 0.76, r: 0.80, sx: 0.15, sy: 0.20, px: 4.1, py: 3.0, rgb: [128, 166, 162], a: 0.22 },
    { x: 0.36, y: 0.54, r: 0.62, sx: 0.26, sy: 0.14, px: 1.1, py: 4.8, rgb: [218, 204, 182], a: 0.18 },
  ];

  const targetTint = [160, 182, 224];
  let rafId = null;
  let running = true;
  let t = 0;
  let isLeaving = false;
  let gradientShown = false;

  function showGradient() {
    if (isLeaving) return;
    gradientShown = true;
    canvas.style.transition = 'opacity 2800ms cubic-bezier(0.16, 1, 0.3, 1)';
    canvas.style.opacity = '1';
  }

  function hideGradient() {
    isLeaving = true;
    canvas.style.transition = 'opacity 3000ms cubic-bezier(0.4, 0, 0.2, 1)';
    canvas.style.opacity = '0';
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function renderFrame() {
    if (!running) return;
    t += reduced ? 0 : 0.006;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const base = Math.max(w, h);

    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'screen';

    for (let c = 0; c < 3; c++) {
      ribbons[0].rgb[c] += (targetTint[c] - ribbons[0].rgb[c]) * 0.032;
    }

    for (const o of ribbons) {
      const cx = (o.x + Math.sin(t * o.sx * 5.6 + o.px) * 0.20) * w;
      const cy = (o.y + Math.cos(t * o.sy * 5.6 + o.py) * 0.18) * h;
      const rad = base * o.r;

      const rr = Math.round(o.rgb[0]);
      const gg = Math.round(o.rgb[1]);
      const bb = Math.round(o.rgb[2]);

      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      grad.addColorStop(0, `rgba(${rr}, ${gg}, ${bb}, ${o.a})`);
      grad.addColorStop(0.5, `rgba(${rr}, ${gg}, ${bb}, ${(o.a * 0.36).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(8, 8, 8, 0)');

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.globalCompositeOperation = 'source-over';
    if (!reduced) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  resize();
  renderFrame();

  window.addEventListener('postlain:gradient-in', showGradient);
  window.addEventListener('postlain:gradient-out', hideGradient);

  window.addEventListener('postlain:tint', (e) => {
    const rgb = e.detail?.rgb;
    if (Array.isArray(rgb) && rgb.length === 3) {
      targetTint[0] = rgb[0];
      targetTint[1] = rgb[1];
      targetTint[2] = rgb[2];
    }
  });

  // Safety fallback: even if a browser drops the custom event or throttles timers,
  // never leave the user stuck on a dead black screen past Welcome max (15s).
  setTimeout(() => {
    if (!gradientShown && !isLeaving) {
      showGradient();
    }
  }, 15000);

  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running && !reduced) {
      renderFrame();
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });
}
