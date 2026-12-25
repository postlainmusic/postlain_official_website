/**
 * POSTLAIN — Apple-like Undulating Gradient Ribbons (Ambient Stage)
 * Waits 2s after page reveal, then gracefully fades in flowing silk-like gradient bands.
 * On exit ('postlain:ambient:fadeout'), slowly fades out over 3s back to pure black.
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
    opacity: '0',
    transition: 'opacity 2400ms cubic-bezier(0.16, 1, 0.3, 1)',
  });
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const ribbons = [
    { baseY: 0.28, amp: 90, freq: 0.0018, speed: 0.008, phase: 0.0,  width: 220, hue: [110, 148, 210], alpha: 0.22 },
    { baseY: 0.52, amp: 120, freq: 0.0014, speed: 0.006, phase: 2.1, width: 260, hue: [188, 92, 118],  alpha: 0.19 },
    { baseY: 0.72, amp: 100, freq: 0.0021, speed: 0.007, phase: 4.3, width: 240, hue: [164, 152, 224], alpha: 0.16 },
    { baseY: 0.42, amp: 70,  freq: 0.0026, speed: 0.009, phase: 1.4, width: 170, hue: [212, 178, 134], alpha: 0.12 },
  ];

  let targetTint = [164, 192, 224];
  let startTimer = null;
  let rafId = null;
  let running = true;
  let t = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawRibbon(r, w, h) {
    ctx.save();
    ctx.beginPath();
    const step = Math.max(24, Math.floor(w / 28));
    const yCenter = h * r.baseY;

    for (let x = -step; x <= w + step; x += step) {
      const wave1 = Math.sin(x * r.freq + t * r.speed * 100 + r.phase) * r.amp;
      const wave2 = Math.cos(x * r.freq * 0.55 - t * r.speed * 65 + r.phase) * (r.amp * 0.45);
      const y = yCenter + wave1 + wave2;
      if (x === -step) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    const grad = ctx.createLinearGradient(0, yCenter - r.width, w, yCenter + r.width);
    const [cr, cg, cb] = r.hue;
    const [tr, tg, tb] = targetTint;
    const mr = Math.round(cr * 0.65 + tr * 0.35);
    const mg = Math.round(cg * 0.65 + tg * 0.35);
    const mb = Math.round(cb * 0.65 + tb * 0.35);

    grad.addColorStop(0, `rgba(${mr}, ${mg}, ${mb}, 0)`);
    grad.addColorStop(0.35, `rgba(${mr}, ${mg}, ${mb}, ${r.alpha})`);
    grad.addColorStop(0.65, `rgba(${cr}, ${cg}, ${cb}, ${r.alpha * 1.15})`);
    grad.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);

    ctx.strokeStyle = grad;
    ctx.lineWidth = r.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.filter = 'blur(48px)';
    ctx.stroke();
    ctx.restore();
  }

  function draw() {
    if (!running) return;
    t += 0.012;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    for (const r of ribbons) {
      drawRibbon(r, w, h);
    }

    rafId = requestAnimationFrame(draw);
  }

  resize();
  draw();

  window.addEventListener('resize', resize, { passive: true });

  // Wait 2s after page elements appear, then smoothly reveal the flowing ribbons
  window.addEventListener('postlain:ambient:start', () => {
    clearTimeout(startTimer);
    startTimer = setTimeout(() => {
      canvas.style.transition = 'opacity 2400ms cubic-bezier(0.16, 1, 0.3, 1)';
      canvas.style.opacity = '1';
    }, 2000);
  });

  // On page exit, slowly fade ribbons over 3s back to pure black
  window.addEventListener('postlain:ambient:fadeout', () => {
    clearTimeout(startTimer);
    canvas.style.transition = 'opacity 3000ms cubic-bezier(0.16, 1, 0.3, 1)';
    canvas.style.opacity = '0';
  });

  window.addEventListener('postlain:tint', (e) => {
    const rgb = e.detail?.rgb;
    if (Array.isArray(rgb) && rgb.length === 3) {
      targetTint = rgb;
    }
  });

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
