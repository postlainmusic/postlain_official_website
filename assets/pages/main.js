import { initCurtain } from '/assets/core/curtain.js';
import { initAmbient } from '/assets/core/ambient.js';
import { initI18n } from '/assets/core/i18n.js';

const TINTS = [
  'rgba(148, 174, 204, 0.09)', // 01: Launcher cool hardware tint
  'rgba(168, 88, 76, 0.13)',   // 02: Artist warm crimson bleed
  'rgba(220, 220, 212, 0.06)', // 03: Lostpain crisp neutral
];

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
  const section = document.getElementById('dock-section');
  const stage = document.getElementById('spatial-stage');
  const planes = Array.from(document.querySelectorAll('.spatial-plane'));
  const pillBtns = Array.from(document.querySelectorAll('.pill-btn'));
  if (!section || !stage || !planes.length) return;

  let active = 0;

  function render(idx) {
    active = (idx + planes.length) % planes.length;
    section.style.setProperty('--dock-tint', TINTS[active]);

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

  // Pill buttons
  pillBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => render(i));
  });

  // Clicking a receded side plane brings it forward
  planes.forEach((plane, i) => {
    plane.addEventListener('click', (e) => {
      if (i !== active) {
        e.preventDefault();
        render(i);
      }
    });
  });

  // Keyboard arrows
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') render(active + 1);
    if (e.key === 'ArrowLeft') render(active - 1);
  });

  // Touch swipe on mobile
  let startX = 0;
  let startY = 0;
  stage.addEventListener(
    'touchstart',
    (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    },
    { passive: true }
  );
  stage.addEventListener(
    'touchend',
    (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
        render(dx < 0 ? active + 1 : active - 1);
      }
    },
    { passive: true }
  );
}

initCurtain();
initAmbient();
initI18n('/assets/data/i18n.main.json?v=20261224-3');
initOpeningParallax();
initSpatialDock();
