import { initCurtain } from '/assets/core/curtain.js?v=20261225-5';
import { initAmbient } from '/assets/core/ambient.js?v=20261225-5';
import { initI18n } from '/assets/core/i18n.js?v=20261225-5';

const SHADER_TINTS = [
  [0.24, 0.34, 0.48], // 01: Launcher cold obsidian steel
  [0.52, 0.20, 0.17], // 02: Artist warm crimson bleed
  [0.34, 0.33, 0.30], // 03: Lostpain archival stone
];

function initLiveClock() {
  const els = document.querySelectorAll('[data-clock]');
  if (!els.length) return;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const tick = () => {
    const val = fmt.format(new Date()) + ' GMT+7';
    els.forEach((el) => {
      el.textContent = val;
    });
  };
  tick();
  setInterval(tick, 1000);
}

function initOpeningParallax() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const opening = document.querySelector('.opening');
  if (!opening) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const rect = opening.getBoundingClientRect();
    const total = window.innerHeight + rect.height;
    const p = Math.min(Math.max((window.innerHeight - rect.top) / total, 0), 1);
    opening.style.setProperty('--p', p.toFixed(4));
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();
}

function initSpatialDock() {
  const stage = document.getElementById('spatial-stage');
  const planes = Array.from(document.querySelectorAll('.spatial-plane'));
  const pillBtns = Array.from(document.querySelectorAll('.pill-btn'));
  if (!stage || !planes.length) return;

  let active = 0;

  function render(idx) {
    active = (idx + planes.length) % planes.length;
    window.dispatchEvent(new CustomEvent('postlain:tint', { detail: { rgb: SHADER_TINTS[active] } }));

    planes.forEach((plane, i) => {
      let rel = i - active;
      if (rel > 1) rel -= planes.length;
      if (rel < -1) rel += planes.length;
      plane.setAttribute('data-pos', String(rel));
      plane.setAttribute('aria-hidden', rel === 0 ? 'false' : 'true');
    });

    pillBtns.forEach((btn, i) => {
      const isCurrent = i === active;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-selected', String(isCurrent));
    });
  }

  render(0);

  pillBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => render(i));
  });

  planes.forEach((plane, i) => {
    plane.addEventListener('click', (e) => {
      if (i !== active) {
        e.preventDefault();
        render(i);
      }
    });
  });

  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') render(active + 1);
    if (e.key === 'ArrowLeft') render(active - 1);
  });

  // Live physical finger-tracking drag on touch devices
  let startX = 0;
  let startY = 0;
  let dragging = false;

  stage.addEventListener(
    'touchstart',
    (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      dragging = false;
    },
    { passive: true }
  );

  stage.addEventListener(
    'touchmove',
    (e) => {
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;
      if (!dragging && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        dragging = true;
        stage.classList.add('is-dragging');
      }
      if (dragging) {
        const clamped = Math.max(-120, Math.min(120, dx * 0.65));
        stage.style.setProperty('--drag-x', `${clamped}px`);
      }
    },
    { passive: true }
  );

  stage.addEventListener(
    'touchend',
    (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      stage.classList.remove('is-dragging');
      stage.style.setProperty('--drag-x', '0px');
      if (dragging && Math.abs(dx) > 42) {
        render(dx < 0 ? active + 1 : active - 1);
      }
      dragging = false;
    },
    { passive: true }
  );
}

initCurtain();
initAmbient();
initI18n('/assets/data/i18n.main.json?v=20261225-5');
initLiveClock();
initOpeningParallax();
initSpatialDock();
