/**
 * POSTLAIN — Living Apple-style Fluid Gradient Mesh Background
 * - Shares the #080808 void with Welcome/Curtain.
 * - Waits ~2s after page elements assemble (or fades in on 'postlain:gradient-in').
 * - Fades out slowly over ~3s on 'postlain:gradient-out' when leaving for another page.
 * - Single rAF loop, GPU-friendly canvas, auto-pauses when tab is hidden.
 */
export function initAmbient() {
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
    zIndex: 'var(--z-ambient, 0)',
    opacity: '0',
    transition: 'opacity 3000ms cubic-bezier(0.16, 1, 0.3, 1)',
    willChange: 'opacity',
  });
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  // 4 flowing Apple-style ribbon orbs
  const orbs = [
    { x: 0.22, y: 0.30, r: 0.62, sx: 0.23, sy: 0.17, px: 0.0, py: 1.2, rgb: [168, 186, 224], a: 0.28 },
    { x: 0.78, y: 0.38, r: 0.66, sx: 0.19, sy: 0.25, px: 2.1, py: 0.4, rgb: [196, 118, 108], a: 0.24 },
    { x: 0.50, y: 0.78, r: 0.70, sx: 0.16, sy: 0.21, px: 4.0, py: 3.1, rgb: [132, 168, 162], a: 0.20 },
    { x: 0.35, y: 0.62, r: 0.55, sx: 0.27, sy: 0.15, px: 1.3, py: 4.6, rgb: [214, 198, 174], a: 0.16 },
  ];

  // Active scene tint shifts primary orb gently
  const targetTint = [168, 186, 224];
  let rafId = null;
  let running = true;
  let t = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function renderFrame() {
    if (!running) return;
    t += reduced ? 0 : 0.0065;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const base = Math.max(w, h);

    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'screen';

    // Blend first orb toward current scene tint
    for (let c = 0; c < 3; c++) {
      orbs[0].rgb[c] += (targetTint[c] - orbs[0].rgb[c]) * 0.03;
    }

    for (const o of orbs) {
      const cx = (o.x + Math.sin(t * o.sx * 6 + o.px) * 0.18) * w;
      const cy = (o.y + Math.cos(t * o.sy * 6 + o.py) * 0.16) * h;
      const rad = base * o.r;

      const rr = Math.round(o.rgb[0]);
      const gg = Math.round(o.rgb[1]);
      const bb = Math.round(o.rgb[2]);

      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      grad.addColorStop(0, `rgba(${rr}, ${gg}, ${bb}, ${o.a})`);
      grad.addColorStop(0.5, `rgba(${rr}, ${gg}, ${bb}, ${(o.a * 0.35).toFixed(3)})`);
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

  // Synchronized lifecycle with Curtain Engine
  window.addEventListener('postlain:gradient-in', () => {
    canvas.style.transition = 'opacity 2800ms cubic-bezier(0.16, 1, 0.3, 1)';
    canvas.style.opacity = '1';
  });

  window.addEventListener('postlain:gradient-out', () => {
    canvas.style.transition = 'opacity 3000ms cubic-bezier(0.4, 0, 0.2, 1)';
    canvas.style.opacity = '0';
  });

  window.addEventListener('postlain:tint', (e) => {
    const rgb = e.detail?.rgb;
    if (Array.isArray(rgb) && rgb.length === 3) {
      targetTint[0] = rgb[0];
      targetTint[1] = rgb[1];
      targetTint[2] = rgb[2];
    }
  });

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
