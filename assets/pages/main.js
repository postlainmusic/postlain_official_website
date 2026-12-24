import { initCurtain } from '/assets/core/curtain.js';
import { initAmbient } from '/assets/core/ambient.js';
import { initI18n } from '/assets/core/i18n.js';

const NODES = [
  { id: 0, code: '01', meta: 'ANDROID / ARM64' },
  { id: 1, code: '02', meta: '2018 — NAY' },
  { id: 2, code: '03', meta: '96 / 4 — 6%' },
];

function initSwitchboard() {
  const nodes = Array.from(document.querySelectorAll('.depth-node'));
  const pill = document.getElementById('magnetic-pill');
  const pillCode = document.getElementById('pill-code');
  const pillMeta = document.getElementById('pill-meta');
  const switchboard = document.getElementById('switchboard');
  const threshold = document.getElementById('paper-threshold');

  if (!nodes.length || !pill) return;

  function setFocus(activeIdx) {
    nodes.forEach((node, idx) => {
      node.classList.toggle('is-focused', idx === activeIdx);
      node.classList.toggle('is-receded', activeIdx !== -1 && idx !== activeIdx);
    });

    if (activeIdx >= 0 && NODES[activeIdx]) {
      pill.setAttribute('data-active', String(activeIdx));
      pillCode.textContent = NODES[activeIdx].code;
      pillMeta.textContent = NODES[activeIdx].meta;
    }
  }

  // Default focus on first space
  setFocus(0);

  nodes.forEach((node, idx) => {
    node.addEventListener('pointerenter', () => setFocus(idx));
    node.addEventListener('focus', () => setFocus(idx));
  });

  // Show magnetic pill only while switchboard is in view
  if ('IntersectionObserver' in window && switchboard) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          pill.classList.toggle('is-visible', entry.isIntersecting);
        });
      },
      { threshold: 0.25 }
    );
    io.observe(switchboard);
  }

  // Paper threshold expansion on approach (avoiding scroll hijacking)
  if ('IntersectionObserver' in window && threshold) {
    const tio = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          threshold.classList.toggle('is-expanded', entry.isIntersecting);
        });
      },
      { threshold: 0.35 }
    );
    tio.observe(threshold);
  }
}

initCurtain();
initAmbient();
initI18n('/assets/data/i18n.main.json');
initSwitchboard();
