/* POSTLAIN — Soft Crossfade Router (Awwwards WOTY style, page asset loader, download-safe) */
const FADE_OUT_MS = 200;
const FADE_IN_MS = 340;
const ASSET_VER = '20261225-42';
const SKIP_EXT_RE = /\.(apk|zip|pdf|exe|dmg|iso|sha256|json)(\?.*)?$/i;

const PAGE_BUNDLES = {
  '/launcher': { css: '/assets/pages/launcher.css', js: '/assets/pages/launcher.js' },
  '/artist':   { css: '/assets/pages/artist.css',   js: '/assets/pages/artist.js' },
  '/lostpain': { css: '/assets/pages/lostpain.css', js: '/assets/pages/lostpain.js' },
  '/about':    { css: '/assets/pages/about.css',    js: '/assets/pages/about.js' },
  '/':         { css: '/assets/pages/main.css',     js: null },
};

function resolveBundle(pathname) {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return PAGE_BUNDLES[clean] || null;
}

function ensurePageStylesheet(cssHref) {
  if (!cssHref) return Promise.resolve();
  const fullHref = `${cssHref}?v=${ASSET_VER}`;
  const existing = document.querySelector(`link[data-page-style="${cssHref}"]`);
  if (existing) return Promise.resolve();

  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = fullHref;
    link.setAttribute('data-page-style', cssHref);
    link.onload = () => resolve();
    link.onerror = () => resolve();
    document.head.appendChild(link);
  });
}

async function runPageScript(jsHref) {
  if (!jsHref) return;
  try {
    const mod = await import(`${jsHref}?v=${ASSET_VER}`);
    if (typeof mod.initPage === 'function') mod.initPage();
    else if (typeof mod.default === 'function') mod.default();
  } catch {
    // Keep non-fatal fallback if a page module is side-effect only
  }
}

function isInternalSubpathLink(a) {
  if (!a || !a.href) return false;
  if (a.hasAttribute('download')) return false;
  if (a.target && a.target !== '_self') return false;
  if (a.hasAttribute('data-no-router')) return false;

  const url = new URL(a.href, window.location.origin);
  if (url.origin !== window.location.origin) return false;
  if (url.pathname.startsWith('/download') || url.pathname.includes('/download/')) return false;
  if (SKIP_EXT_RE.test(url.pathname + url.search)) return false;

  return true;
}

async function swapToUrl(url, push = true) {
  const mainEl = document.querySelector('main');
  const bundle = resolveBundle(url.pathname);
  if (!mainEl || !bundle) {
    window.location.href = url.toString();
    return;
  }

  mainEl.style.transition = `opacity ${FADE_OUT_MS}ms cubic-bezier(0.22, 0.61, 0.36, 1), transform ${FADE_OUT_MS}ms cubic-bezier(0.22, 0.61, 0.36, 1)`;
  mainEl.style.opacity = '0';
  mainEl.style.transform = 'translate3d(0, 6px, 0)';

  try {
    const [res] = await Promise.all([
      fetch(url.toString(), { headers: { 'X-Requested-With': 'postlain-router' } }),
      ensurePageStylesheet(bundle.css),
    ]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const html = await res.text();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const nextMain = doc.querySelector('main');
    if (!nextMain) throw new Error('Missing <main>');

    await new Promise((r) => setTimeout(r, FADE_OUT_MS));

    mainEl.innerHTML = nextMain.innerHTML;
    if (doc.title) document.title = doc.title;
    if (push) {
      window.history.pushState({ url: url.toString() }, '', url.pathname + url.search + url.hash);
    }

    window.scrollTo({ top: 0, behavior: 'instant' });

    await runPageScript(bundle.js);

    mainEl.style.transition = 'none';
    mainEl.style.opacity = '0';
    mainEl.style.transform = 'translate3d(0, 8px, 0)';

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        mainEl.style.transition = `opacity ${FADE_IN_MS}ms cubic-bezier(0.16, 1, 0.3, 1), transform ${FADE_IN_MS}ms cubic-bezier(0.16, 1, 0.3, 1)`;
        mainEl.style.opacity = '1';
        mainEl.style.transform = 'translate3d(0, 0, 0)';
      });
    });

    window.dispatchEvent(new CustomEvent('postlain:route', { detail: { pathname: url.pathname } }));
  } catch {
    window.location.href = url.toString();
  }
}

export function initSoftRouter() {
  if (window.__postlainRouterBound) return;
  window.__postlainRouterBound = true;

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const anchor = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!isInternalSubpathLink(anchor)) return;

    const url = new URL(anchor.href, window.location.origin);
    if (url.pathname === window.location.pathname && url.hash) return;

    e.preventDefault();
    swapToUrl(url, true);
  });

  window.addEventListener('popstate', () => {
    swapToUrl(new URL(window.location.href), false);
  });
}
