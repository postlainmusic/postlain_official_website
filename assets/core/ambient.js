/**
 * POSTLAIN — Living Spatial Atmosphere (v6.0)
 * Replaces flat radial orbs with a smooth, multi-layer Apple-style flowing silk gradient mesh
 * + subtle depth dust particles drifting along the Z-axis as the user travels deeper into the space.
 * Synchronized with Curtain Engine:
 *   - Starts completely dark (#080808)
 *   - Fades in gently on 'postlain:gradient-in' (~2.8s)
 *   - Fades out slowly on 'postlain:gradient-out' (~3.0s)
 *   - Shifts color palette smoothly via 'postlain:tint'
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
    zIndex: '0',
    opacity: '0',
    transition: 'opacity 3000ms cubic-bezier(0.16, 1, 0.3, 1)',
    willChange: 'opacity',
  });
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  // Multi-layered flowing aurora ribbons
  const ribbons = [
    { x: 0.25, y: 0.28, r: 0.72, sx: 0.22, sy: 0.16, px: 0.0, py: 1.4, rgb: [160, 182, 224], a: 0.26 },
    { x: 0.76, y: 0.42, r: 0.76, sx: 0.17, sy: 0.24, px: 2.3, py: 0.6, rgb: [192, 108, 102], a: 0.22 },
    { x: 0.48, y: 0.76, r: 0.80, sx: 0.15, sy: 0.20, px: 4.1, py: 3.0, rgb: [128, 166, 162], a: 0.19 },
    { x: 0.36, y: 0.56, r: 0.62, sx: 0.26, sy: 0.14, px: 1.1, py: 4.8, rgb: [218, 204, 182], a: 0.15 },
  ];

  // Subtle 3D starfield / dust motes drifting toward the viewer with scroll depth
  const PARTICLE_COUNT = reduced ? 0 : 42;
  const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
    x: (Math.random() - 0.5) * 2.2,
    y: (Math.random() - 0.5) * 2.2,
    z: Math.random(),
    s: 0.6 + Math.random() * 1.4,
    a: 0.12 + Math.random() * 0.26,
  }));

  const targetTint = [160, 182, 224];
  let scrollDepth = 0;
  let lastDepth = 0;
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
    t += reduced ? 0 : 0.006;

    const deltaZ = (scrollDepth - lastDepth) * 1.8;
    lastDepth += (scrollDepth - lastDepth) * 0.08;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const base = Math.max(w, h);

    ctx.clearRect(0, 0, w, h);

    // 1. Flowing silk gradient field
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
      grad.addColorStop(0.48, `rgba(${rr}, ${gg}, ${bb}, ${(o.a * 0.36).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(8, 8, 8, 0)');

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Subtle Z-axis dust particles giving real spatial depth
    ctx.globalCompositeOperation = 'source-over';
    for (const pt of particles) {
      pt.z -= 0.0005 + Math.abs(deltaZ) * 0.04;
      if (pt.z <= 0.02) {
        pt.z = 1;
        pt.x = (Math.random() - 0.5) * 2.2;
        pt.y = (Math.random() - 0.5) * 2.2;
      }
      const px = (pt.x / pt.z) * (w * 0.38) + w * 0.5;
      const py = (pt.y / pt.z) * (h * 0.38) + h * 0.5;
      if (px < -10 || px > w + 10 || py < -10 || py > h + 10) continue;

      const alpha = pt.a * (1 - pt.z * 0.72);
      const radius = pt.s * (1.2 - pt.z * 0.65);
      ctx.fillStyle = `rgba(242, 239, 233, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(radius, 0.4), 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reduced) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  resize();
  renderFrame();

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

  window.addEventListener('postlain:depth', (e) => {
    if (typeof e.detail?.p === 'number') {
      scrollDepth = e.detail.p;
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
