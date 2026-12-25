/* POSTLAIN — Soft Crossfade Router (Awwwards WOTY style, zero Goodbye curtain, download-safe) */
const FADE_OUT_MS = 200;
const FADE_IN_MS = 340;
const SKIP_EXT_RE = /\.(apk|zip|pdf|exe|dmg|iso|sha256|json)(\?.*)?$/i;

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
  if (!mainEl) {
    window.location.href = url.toString();
    return;
  }

  mainEl.style.transition = `opacity ${FADE_OUT_MS}ms cubic-bezier(0.22, 0.61, 0.36, 1), transform ${FADE_OUT_MS}ms cubic-bezier(0.22, 0.61, 0.36, 1)`;
  mainEl.style.opacity = '0';
  mainEl.style.transform = 'translate3d(0, 6px, 0)';

  try {
    const res = await fetch(url.toString(), { headers: { 'X-Requested-With': 'postlain-router' } });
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
