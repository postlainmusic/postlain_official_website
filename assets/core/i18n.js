/**
 * POSTLAIN — VI / EN Transcreation Engine (no reload)
 * Fixes flat dot-key lookup + persists lang across postlain.com subpaths via ?lang=
 */
const STORAGE_KEY = 'postlain_lang';
const SUPPORTED = ['vi', 'en'];

function getInitialLang() {
  const params = new URLSearchParams(window.location.search);
  const q = params.get('lang');
  if (q && SUPPORTED.includes(q.toLowerCase())) {
    return q.toLowerCase();
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.includes(saved)) return saved;
  } catch {}
  return 'vi';
}

function getByPath(obj, key) {
  if (!obj || !key) return undefined;
  if (Object.prototype.hasOwnProperty.call(obj, key)) return obj[key];
  return key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

function applyDict(dict) {
  if (!dict) return;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const val = getByPath(dict, key);
    if (typeof val === 'string') el.textContent = val;
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    const val = getByPath(dict, key);
    if (typeof val === 'string') el.innerHTML = val;
  });
}

function syncToggleUI(lang) {
  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    btn.setAttribute('data-lang', lang);
    btn.setAttribute('aria-pressed', String(lang === 'en'));
  });
}

function syncLinksLang(lang) {
  document.querySelectorAll('a[href]').forEach((a) => {
    const raw = a.getAttribute('href');
    if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('tel:')) return;
    try {
      const url = new URL(raw, window.location.origin);
      if (url.origin !== window.location.origin) return;
      url.searchParams.set('lang', lang);
      const next = url.pathname + url.search + url.hash;
      a.setAttribute('href', next);
    } catch {}
  });
}

export async function initI18n(dictUrl) {
  let lang = getInitialLang();
  document.documentElement.setAttribute('lang', lang);
  syncToggleUI(lang);

  let data = null;
  if (dictUrl) {
    try {
      const res = await fetch(dictUrl, { cache: 'no-cache' });
      if (res.ok) data = await res.json();
    } catch {}
  }

  const setLang = (nextLang) => {
    if (!SUPPORTED.includes(nextLang)) return;
    lang = nextLang;
    document.documentElement.setAttribute('lang', lang);
    try { window.localStorage.setItem(STORAGE_KEY, lang); } catch {}
    syncToggleUI(lang);
    syncLinksLang(lang);
    if (data && data[lang]) applyDict(data[lang]);
    window.dispatchEvent(new CustomEvent('postlain:lang', { detail: { lang } }));
  };

  if (data && data[lang]) applyDict(data[lang]);
  syncLinksLang(lang);

  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setLang(lang === 'vi' ? 'en' : 'vi');
    });
  });

  window.addEventListener('postlain:route', () => {
    if (data && data[lang]) applyDict(data[lang]);
    syncLinksLang(lang);
    syncToggleUI(lang);
  });
}
