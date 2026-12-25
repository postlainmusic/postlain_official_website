/**
 * POSTLAIN — VI / EN Transcreation Engine (no reload)
 * Single-glyph split-morph header toggle + directional scramble (R->L collapse, L->R expand)
 * + cross-subpath language persistence via ?lang=
 */
const STORAGE_KEY = 'postlain_lang';
const SUPPORTED = ['vi', 'en'];
const GLYPH_POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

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

function runScrambleOnElement(el, nextText, isHtml, reduced) {
  if (!el || typeof nextText !== 'string') return;

  if (el.__scrambleRaf) {
    cancelAnimationFrame(el.__scrambleRaf);
    el.__scrambleRaf = null;
  }

  if (reduced || isHtml) {
    if (isHtml) el.innerHTML = nextText;
    else el.textContent = nextText;
    return;
  }

  const prevText = el.textContent || '';
  const collapseMs = 170;
  const expandMs = 260;
  const totalMs = collapseMs + expandMs;
  const start = performance.now();

  const step = (now) => {
    const elapsed = now - start;
    if (elapsed < collapseMs) {
      // Phase 1: collapse right-to-left with continuous glyph scramble
      const p = elapsed / collapseMs;
      const activeLen = Math.max(0, Math.ceil(prevText.length * (1 - p)));
      const dropFrom = prevText.length - activeLen;
      let out = '';
      for (let i = dropFrom; i < prevText.length; i++) {
        const ch = prevText[i];
        out += /\s/.test(ch) ? ch : GLYPH_POOL[Math.floor(Math.random() * GLYPH_POOL.length)];
      }
      el.textContent = out;
      el.__scrambleRaf = requestAnimationFrame(step);
      return;
    }

    if (elapsed < totalMs) {
      // Phase 2: expand left-to-right with scramble locking into target text
      const p = (elapsed - collapseMs) / expandMs;
      const visibleLen = Math.max(1, Math.ceil(nextText.length * p));
      const lockedLen = Math.floor(nextText.length * p);
      let out = '';
      for (let i = 0; i < visibleLen; i++) {
        const ch = nextText[i];
        if (i < lockedLen || /\s/.test(ch)) {
          out += ch;
        } else {
          out += GLYPH_POOL[Math.floor(Math.random() * GLYPH_POOL.length)];
        }
      }
      el.textContent = out;
      el.__scrambleRaf = requestAnimationFrame(step);
      return;
    }

    el.textContent = nextText;
    el.__scrambleRaf = null;
  };

  el.__scrambleRaf = requestAnimationFrame(step);
}

function applyDict(dict, animate = false) {
  if (!dict) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const val = getByPath(dict, key);
    if (typeof val === 'string') {
      if (animate) runScrambleOnElement(el, val, false, reduced);
      else el.textContent = val;
    }
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    const val = getByPath(dict, key);
    if (typeof val === 'string') {
      el.innerHTML = val;
    }
  });
}

function ensureSingleGlyphSlots(btn, lang) {
  const upper = lang.toUpperCase();
  const c0 = upper[0] || 'V';
  const c1 = upper[1] || 'I';

  let left = btn.querySelector('[data-glyph="0"]');
  let right = btn.querySelector('[data-glyph="1"]');

  if (!left || !right) {
    btn.innerHTML = '';
    const wrap = document.createElement('span');
    wrap.className = 'lang-switch__glyphs';
    wrap.setAttribute('aria-hidden', 'true');

    left = document.createElement('span');
    left.className = 'lang-switch__glyph';
    left.dataset.glyph = '0';

    right = document.createElement('span');
    right.className = 'lang-switch__glyph';
    right.dataset.glyph = '1';

    wrap.append(left, right);
    btn.appendChild(wrap);
  }

  return { left, right, c0, c1 };
}

function animateGlyphSplitMorph(btn, targetLang) {
  const { left, right, c0, c1 } = ensureSingleGlyphSlots(btn, targetLang);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (btn.__morphTimer) {
    clearInterval(btn.__morphTimer);
    btn.__morphTimer = null;
  }
  if (btn.__morphEndTimer) {
    clearTimeout(btn.__morphEndTimer);
    btn.__morphEndTimer = null;
  }

  if (reduced || !btn.dataset.glyphReady) {
    left.textContent = c0;
    right.textContent = c1;
    btn.dataset.glyphReady = '1';
    btn.classList.remove('is-morphing');
    delete btn.dataset.morphPhase;
    return;
  }

  btn.classList.add('is-morphing');
  const start = performance.now();
  const splitMs = 130;
  const morphMs = 220;
  const mergeMs = 150;
  const totalMs = splitMs + morphMs + mergeMs;

  const tick = () => {
    const elapsed = performance.now() - start;
    if (elapsed < splitMs) {
      btn.dataset.morphPhase = 'split';
      return;
    }
    if (elapsed < splitMs + morphMs) {
      btn.dataset.morphPhase = 'morph';
      left.textContent = GLYPH_POOL[Math.floor(Math.random() * GLYPH_POOL.length)];
      right.textContent = GLYPH_POOL[Math.floor(Math.random() * GLYPH_POOL.length)];
      return;
    }
    btn.dataset.morphPhase = 'merge';
    left.textContent = c0;
    right.textContent = c1;
    if (elapsed >= totalMs && btn.__morphTimer) {
      clearInterval(btn.__morphTimer);
      btn.__morphTimer = null;
    }
  };

  tick();
  btn.__morphTimer = setInterval(tick, 45);

  btn.__morphEndTimer = setTimeout(() => {
    left.textContent = c0;
    right.textContent = c1;
    btn.classList.remove('is-morphing');
    delete btn.dataset.morphPhase;
    btn.__morphEndTimer = null;
  }, totalMs + 30);
}

function syncToggleUI(lang, animate = false) {
  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    btn.setAttribute('data-lang', lang);
    btn.setAttribute('aria-pressed', String(lang === 'en'));
    btn.setAttribute(
      'aria-label',
      lang === 'vi' ? 'Switch language to EN' : 'Chuyển ngôn ngữ sang VI'
    );
    if (animate) {
      animateGlyphSplitMorph(btn, lang);
    } else {
      const { left, right, c0, c1 } = ensureSingleGlyphSlots(btn, lang);
      left.textContent = c0;
      right.textContent = c1;
      btn.dataset.glyphReady = '1';
    }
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
  let isSwitching = false;
  document.documentElement.setAttribute('lang', lang);
  syncToggleUI(lang, false);

  let data = null;
  if (dictUrl) {
    try {
      const res = await fetch(dictUrl, { cache: 'no-cache' });
      if (res.ok) data = await res.json();
    } catch {}
  }

  const setLang = (nextLang) => {
    if (!SUPPORTED.includes(nextLang) || nextLang === lang || isSwitching) return;
    isSwitching = true;
    lang = nextLang;
    document.documentElement.setAttribute('lang', lang);
    try { window.localStorage.setItem(STORAGE_KEY, lang); } catch {}
    syncToggleUI(lang, true);
    syncLinksLang(lang);
    if (data && data[lang]) applyDict(data[lang], true);
    window.dispatchEvent(new CustomEvent('postlain:lang', { detail: { lang } }));
    setTimeout(() => {
      isSwitching = false;
    }, 540);
  };

  if (data && data[lang]) applyDict(data[lang], false);
  syncLinksLang(lang);

  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setLang(lang === 'vi' ? 'en' : 'vi');
    });
  });

  window.addEventListener('postlain:route', () => {
    isSwitching = false;
    if (data && data[lang]) applyDict(data[lang], false);
    syncLinksLang(lang);
    syncToggleUI(lang, false);
  });
}
