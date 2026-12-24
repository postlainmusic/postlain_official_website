import { initCurtain } from '/assets/core/curtain.js';
import { initI18n } from '/assets/core/i18n.js';

function initArchive() {
  const chapters = Array.from(document.querySelectorAll('.archive-chapter'));
  const links = Array.from(document.querySelectorAll('.archive-index__link'));
  const rail = document.getElementById('archive-rail');

  // Reading progress hairline
  window.addEventListener(
    'scroll',
    () => {
      if (!rail) return;
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const p = Math.min(Math.max(window.scrollY / max, 0), 1);
      rail.style.transform = `scaleY(${p.toFixed(3)})`;
    },
    { passive: true }
  );

  // Sticky index highlight
  if ('IntersectionObserver' in window && chapters.length && links.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          links.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { threshold: 0.45 }
    );
    chapters.forEach((ch) => io.observe(ch));
  }

  // Inline margin note toggles
  document.querySelectorAll('.margin-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');
      const note = document.getElementById(targetId);
      if (!note) return;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      note.hidden = expanded;
    });
  });
}

initCurtain();
initI18n('/assets/data/i18n.about.json');
initArchive();
