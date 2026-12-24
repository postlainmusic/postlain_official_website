import { initCurtain } from '/assets/core/curtain.js';
import { initAmbient } from '/assets/core/ambient.js';
import { initI18n } from '/assets/core/i18n.js';

function initScrollParallax() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const targets = Array.from(document.querySelectorAll('[data-parallax]'));
  if (!targets.length) return;

  let ticking = false;

  function update() {
    ticking = false;
    const vh = window.innerHeight || 1;
    for (const el of targets) {
      const rect = el.getBoundingClientRect();
      const total = vh + rect.height;
      const p = Math.min(Math.max((vh - rect.top) / total, 0), 1);
      el.style.setProperty('--p', p.toFixed(4));
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
}

function initArtworkFallback() {
  const img = document.querySelector('.sleeve-frame img');
  if (!img) return;
  img.addEventListener('error', () => {
    img.style.opacity = '0';
  });
}

initCurtain();
initAmbient();
initI18n('/assets/data/i18n.main.json');
initScrollParallax();
initArtworkFallback();
