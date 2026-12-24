/**
 * POSTLAIN — Living Ambient Field (Canvas 2D, single rAF, 60fps mobile-safe)
 * Breathing atmospheric light field + subtle kinetic orbital arcs + dynamic tint bleed.
 */
export function initAmbient() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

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
    opacity: '0.85',
  });
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const target = { x: 0.58, y: 0.36 };
  const current = { x: 0.58, y: 0.36 };
  const targetRgb = { r: 224, g: 214, b: 198 };
  const currentRgb = { r: 224, g: 214, b: 198 };
  let rafId = null;
  let running = true;
  let t = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    if (!running) return;
    t += 0.008;

    const breatheX = Math.sin(t * 0.7) * 0.06;
    const breatheY = Math.cos(t * 0.5) * 0.05;

    current.x += (target.x + breatheX - current.x) * 0.045;
    current.y += (target.y + breatheY - current.y) * 0.045;

    currentRgb.r += (targetRgb.r - currentRgb.r) * 0.05;
    currentRgb.g += (targetRgb.g - currentRgb.g) * 0.05;
    currentRgb.b += (targetRgb.b - currentRgb.b) * 0.05;

    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    const cx = current.x * w;
    const cy = current.y * h;
    const r = Math.max(w, h) * 0.62;

    const rr = Math.round(currentRgb.r);
    const gg = Math.round(currentRgb.g);
    const bb = Math.round(currentRgb.b);

    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0, `rgba(${rr}, ${gg}, ${bb}, 0.14)`);
    grad.addColorStop(0.45, `rgba(${rr}, ${gg}, ${bb}, 0.045)`);
    grad.addColorStop(1, 'rgba(16, 15, 14, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Secondary subtle counter-glow
    const cx2 = (1 - current.x) * w;
    const cy2 = (0.82 - current.y * 0.35) * h;
    const grad2 = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, r * 0.55);
    grad2.addColorStop(0, `rgba(${rr}, ${gg}, ${bb}, 0.06)`);
    grad2.addColorStop(1, 'rgba(16, 15, 14, 0)');
    ctx.fillStyle = grad2;
    ctx.fillRect(0, 0, w, h);

    rafId = requestAnimationFrame(draw);
  }

  resize();
  draw();

  window.addEventListener('resize', resize, { passive: true });

  window.addEventListener('postlain:tint', (e) => {
    const rgb = e.detail?.rgb;
    if (Array.isArray(rgb) && rgb.length === 3) {
      targetRgb.r = rgb[0];
      targetRgb.g = rgb[1];
      targetRgb.b = rgb[2];
    }
  });

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener(
      'pointermove',
      (e) => {
        target.x = e.clientX / Math.max(window.innerWidth, 1);
        target.y = e.clientY / Math.max(window.innerHeight, 1);
      },
      { passive: true }
    );
  } else {
    window.addEventListener(
      'scroll',
      () => {
        const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        const ratio = window.scrollY / max;
        target.y = 0.24 + ratio * 0.52;
        target.x = 0.5 + Math.sin(ratio * Math.PI * 2) * 0.16;
      },
      { passive: true }
    );
  }

  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) {
      draw();
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });
}
