import { initCurtain } from '/assets/core/curtain.js';
import { initAmbient } from '/assets/core/ambient.js';
import { initI18n } from '/assets/core/i18n.js';

function initListeningRoom() {
  const body = document.body;
  const items = Array.from(document.querySelectorAll('.era-item'));
  const wave = document.getElementById('wave-rail');
  if (!items.length) return;

  function activate(idx) {
    items.forEach((item, i) => {
      item.classList.toggle('is-active', i === idx);
      item.classList.toggle('is-receded', i !== idx);
    });

    const color = items[idx].getAttribute('data-bleed') || '#141312';
    body.style.setProperty('--bleed-color', color);

    if (wave && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      wave.classList.add('is-resonant');
      clearTimeout(wave._t);
      wave._t = setTimeout(() => wave.classList.remove('is-resonant'), 520);
    }
  }

  activate(2);

  items.forEach((item, idx) => {
    item.addEventListener('click', () => activate(idx));
    item.addEventListener('pointerenter', () => activate(idx));
  });
}

initCurtain();
initAmbient();
initI18n('/assets/data/i18n.artist.json');
initListeningRoom();
