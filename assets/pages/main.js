import { initCurtain } from '/assets/core/curtain.js?v=20261225-6';
import { initAmbient } from '/assets/core/ambient.js?v=20261225-6';
import { initI18n } from '/assets/core/i18n.js?v=20261225-6';

const ACT_TINTS = {
  opening: [224, 214, 198], // Warm neutral obsidian
  music: [198, 86, 72],     // Deep crimson bleed
  tools: [158, 186, 218],   // Cool steel blue
  ledger: [226, 224, 214],  // Crisp chalk
};

function initScrollStory() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const parallaxItems = Array.from(document.querySelectorAll('[data-parallax]'));
  const acts = Array.from(document.querySelectorAll('[data-act]'));

  // Dynamic ambient color shift as user scrolls through each act
  if ('IntersectionObserver' in window && acts.length) {
    const actObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const key = entry.target.getAttribute('data-act');
            const rgb = ACT_TINTS[key];
            if (rgb) {
              window.dispatchEvent(new CustomEvent('postlain:tint', { detail: { rgb } }));
            }
          }
        }
      },
      { threshold: 0.35 }
    );
    acts.forEach((el) => actObserver.observe(el));
  }

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight || 1;
    const maxScroll = Math.max(document.documentElement.scrollHeight - vh, 1);
    const globalP = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    root.style.setProperty('--scroll-progress', globalP.toFixed(4));

    if (reduced) return;

    for (const el of parallaxItems) {
      const rect = el.getBoundingClientRect();
      const p = Math.min(Math.max((vh - rect.top) / (vh + rect.height), 0), 1);
      el.style.setProperty('--p', p.toFixed(4));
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

initCurtain();
initAmbient();
initI18n('/assets/data/i18n.main.json?v=20261225-6');
initScrollStory();
