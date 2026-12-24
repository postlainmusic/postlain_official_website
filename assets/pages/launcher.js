import { initCurtain } from '/assets/core/curtain.js';
import { initAmbient } from '/assets/core/ambient.js';
import { initI18n, getLang } from '/assets/core/i18n.js';

function initDeck() {
  const stage = document.getElementById('deck-stage');
  const slots = Array.from(document.querySelectorAll('.deck-slot'));
  const modeBtns = Array.from(document.querySelectorAll('.mode-btn'));
  if (!stage || !slots.length) return;

  let selectedIdx = 0;

  function setSelected(idx) {
    selectedIdx = (idx + slots.length) % slots.length;
    slots.forEach((slot, i) => {
      slot.classList.toggle('is-selected', i === selectedIdx);
    });
  }

  function flipMode(nextMode) {
    if (stage.getAttribute('data-mode') === nextMode) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const first = reduced ? [] : slots.map((el) => el.getBoundingClientRect());
    stage.setAttribute('data-mode', nextMode);

    modeBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-mode') === nextMode);
    });

    if (reduced) return;

    const last = slots.map((el) => el.getBoundingClientRect());
    slots.forEach((el, i) => {
      const dx = first[i].left - last[i].left;
      const dy = first[i].top - last[i].top;
      el.animate(
        [
          { transform: `translate3d(${dx}px, ${dy}px, 0)` },
          { transform: 'translate3d(0, 0, 0)' },
        ],
        {
          duration: 460,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        }
      );
    });
  }

  setSelected(0);

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => flipMode(btn.getAttribute('data-mode')));
  });

  slots.forEach((slot, i) => {
    slot.addEventListener('click', () => setSelected(i));
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      setSelected(selectedIdx + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      setSelected(selectedIdx - 1);
    }
  });
}

function initCartridge() {
  const btn = document.getElementById('cartridge-btn');
  const progress = document.getElementById('cartridge-progress');
  const statusEl = document.getElementById('cartridge-status');
  if (!btn || !progress || !statusEl) return;

  let busy = false;

  const labels = {
    vi: {
      preparing: 'PREPARING...',
      streaming: 'STREAMING...',
      done: 'DONE — Sẵn sàng từ R2',
      idle: 'Chạm để kiểm tra & tải',
    },
    en: {
      preparing: 'PREPARING...',
      streaming: 'STREAMING...',
      done: 'DONE — Ready via R2',
      idle: 'Tap to verify & fetch',
    },
  };

  btn.addEventListener('click', () => {
    if (busy) return;
    busy = true;
    const t = labels[getLang()] || labels.vi;

    statusEl.textContent = t.preparing;
    progress.style.transform = 'scaleX(0.32)';

    setTimeout(() => {
      statusEl.textContent = t.streaming;
      progress.style.transform = 'scaleX(0.78)';
    }, 450);

    setTimeout(() => {
      statusEl.textContent = t.done;
      progress.style.transform = 'scaleX(1)';
    }, 1050);

    setTimeout(() => {
      progress.style.transform = 'scaleX(0)';
      statusEl.textContent = t.idle;
      busy = false;
    }, 2600);
  });
}

initCurtain();
initAmbient();
initI18n('/assets/data/i18n.launcher.json');
initDeck();
initCartridge();
