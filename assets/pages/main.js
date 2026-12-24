import { initCurtain } from '/assets/core/curtain.js?v=20261225-5';
import { initAmbient } from '/assets/core/ambient.js?v=20261225-5';
import { initI18n } from '/assets/core/i18n.js?v=20261225-5';

const PLANE_TINTS = [
  [164, 192, 224], // 01: Launcher cool steel
  [208, 92, 78],   // 02: Artist crimson bleed
  [226, 224, 214], // 03: Lostpain crisp chalk
];

function initScrollChoreography() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const opening = document.querySelector('.opening');
  const paper = document.querySelector('.paper-threshold');
  const root = document.documentElement;

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight || 1;
    const maxScroll = Math.max(document.documentElement.scrollHeight - vh, 1);
    const globalP = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    root.style.setProperty('--scroll-progress', globalP.toFixed(4));

    if (reduced) return;

    if (opening) {
      const rect = opening.getBoundingClientRect();
      const p = Math.min(Math.max((vh - rect.top) / (vh + rect.height), 0), 1);
      opening.style.setProperty('--p', p.toFixed(4));
    }

    if (paper) {
      const rect = paper.getBoundingClientRect();
      const pp = Math.min(Math.max((vh - rect.top) / (vh * 0.72), 0), 1);
      paper.style.setProperty('--paper-p', pp.toFixed(4));
    }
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
  window.addEventListener('resize', update, { passive: true });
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

    window.dispatchEvent(new CustomEvent('postlain:tint', { detail: { rgb: PLANE_TINTS[active] } }));

    planes.forEach((plane, i) => {
      let rel = i - active;
      if (rel > 1) rel -= planes.length;
      if (rel < -1) rel += planes.length;
      plane.setAttribute('data-pos', String(rel));
      plane.setAttribute('aria-hidden', rel === 0 ? 'false' : 'true');
      plane.style.setProperty('--drag-x', '0px');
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

  // Live finger-follow swipe physics on mobile
  let startX = 0;
  let startY = 0;
  let dragging = false;

  stage.addEventListener(
    'touchstart',
    (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      dragging = true;
    },
    { passive: true }
  );

  stage.addEventListener(
    'touchmove',
    (e) => {
      if (!dragging) return;
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) {
        const clamped = Math.max(-72, Math.min(72, dx * 0.45));
        planes[active].style.setProperty('--drag-x', `${clamped.toFixed(1)}px`);
      }
    },
    { passive: true }
  );

  stage.addEventListener(
    'touchend',
    (e) => {
      if (!dragging) return;
      dragging = false;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      planes[active].style.setProperty('--drag-x', '0px');
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        render(dx < 0 ? active + 1 : active - 1);
      }
    },
    { passive: true }
  );
}

initCurtain();
initAmbient();
initI18n('/assets/data/i18n.main.json?v=20261225-5');
initScrollChoreography();
initSpatialDock();
