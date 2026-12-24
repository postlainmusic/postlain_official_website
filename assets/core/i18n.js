/**
 * POSTLAIN — VI / EN Transcreation Engine (no reload)
 * Fixes flat dot-key lookup + persists lang across *.postlain.com links via ?lang=
 */
const STORAGE_KEY = 'postlain_lang';
const SUPPORTED = ['vi', 'en'];

let currentLang = 'vi';
let dictionary = { vi: {}, en: {} };

export function detectLang() {
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang');
  if (SUPPORTED.includes(queryLang)) return queryLang;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (SUPPORTED.includes(saved)) return saved;
  } catch (_) {}

  return 'vi';
}

export function getLang() {
  return currentLang;
}

function resolveKey(obj, path) {
  if (!obj || !path) return undefined;
  if (Object.prototype.hasOwnProperty.call(obj, path)) {
    return obj[path];
  }
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

function syncCrossDomainLinks(lang) {
  document.querySelectorAll('a[data-curtain-link]').forEach((a) => {
    const raw = a.getAttribute('data-base-href') || a.getAttribute('href');
    if (!raw || raw.startsWith('#')) return;
    if (!a.getAttribute('data-base-href')) {
      a.setAttribute('data-base-href', raw);
    }
    try {
      const url = new URL(raw, window.location.origin);
      if (url.hostname === window.location.hostname || /(^|\.)postlain\.com$/i.test(url.hostname)) {
        if (lang === 'en') {
          url.searchParams.set('lang', 'en');
        } else {
          url.searchParams.delete('lang');
        }
        const isRelative = !/^https?:\/\//i.test(raw);
        a.setAttribute('href', isRelative ? url.pathname + url.search + url.hash : url.toString());
      }
    } catch (_) {}
  });
}

export function applyLang(lang, { animate = true } = {}) {
  if (!SUPPORTED.includes(lang)) return;
  currentLang = lang;
  document.documentElement.lang = lang;

  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch (_) {}

  const pack = dictionary[lang] || {};
  const nodes = document.querySelectorAll('[data-i18n]');

  const updateDom = () => {
    if (pack._title) document.title = pack._title;

    nodes.forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = resolveKey(pack, key);
      if (typeof val === 'string') {
        el.textContent = val;
      }
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      const val = resolveKey(pack, key);
      if (typeof val === 'string') {
        el.setAttribute('aria-label', val);
      }
    });

    document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
      btn.setAttribute('data-lang', lang);
      btn.setAttribute('aria-pressed', String(lang === 'en'));
    });

    syncCrossDomainLinks(lang);
  };

  if (!animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    updateDom();
    return;
  }

  nodes.forEach((el) => {
    el.style.transition = 'opacity 180ms var(--ease-out-expo), transform 220ms var(--ease-out-expo)';
    el.style.opacity = '0';
    el.style.transform = 'translate3d(0, 6px, 0)';
  });

  setTimeout(() => {
    updateDom();
    requestAnimationFrame(() => {
      nodes.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }, 150);
}

export async function initI18n(dataUrl) {
  currentLang = detectLang();
  if (dataUrl) {
    try {
      const res = await fetch(dataUrl, { credentials: 'same-origin' });
      if (res.ok) {
        dictionary = await res.json();
      }
    } catch (_) {}
  }

  applyLang(currentLang, { animate: false });

  document.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-lang-toggle]');
    if (!toggle) return;
    const next = currentLang === 'vi' ? 'en' : 'vi';
    applyLang(next, { animate: true });
    window.dispatchEvent(new CustomEvent('postlain:langchange', { detail: { lang: next } }));
  });
}
