/**
 * POSTLAIN — Ambient Field (lightweight grain & pointer/scroll light response)
 * Single rAF loop, auto-paused on visibilitychange.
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
    opacity: '0.28',
  });
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const target = { x: 0.5, y: 0.42 };
  const current = { x: 0.5, y: 0.42 };
  let rafId = null;
  let running = true;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    if (!running) return;
    current.x += (target.x - current.x) * 0.06;
    current.y += (target.y - current.y) * 0.06;

    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    const cx = current.x * w;
    const cy = current.y * h;
    const radius = Math.max(w, h) * 0.55;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    grad.addColorStop(0, 'rgba(242, 239, 233, 0.09)');
    grad.addColorStop(1, 'rgba(20, 19, 18, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    rafId = requestAnimationFrame(draw);
  }

  resize();
  draw();

  window.addEventListener('resize', resize, { passive: true });

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('pointermove', (e) => {
      target.x = e.clientX / Math.max(window.innerWidth, 1);
      target.y = e.clientY / Math.max(window.innerHeight, 1);
    }, { passive: true });
  } else {
    window.addEventListener('scroll', () => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      target.y = 0.25 + (window.scrollY / max) * 0.5;
    }, { passive: true });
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
