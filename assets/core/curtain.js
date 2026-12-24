/**
 * POSTLAIN — Global Curtain Engine (5-state machine) + Scroll Reveal Observer
 * States: IDLE -> SCATTER -> HOLD_VOID -> SWAP -> ASSEMBLE
 */
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const MIN_HOLD_MS = 1000;
const MAX_HOLD_MS = 2800;
const BFCACHE_HOLD_MS = 250;
const SCATTER_MS = REDUCED ? 180 : 420;
const SESSION_KEY = 'postlain_curtain';

let state = 'IDLE';
let overlay = null;

function ensureOverlay() {
  if (overlay) return overlay;
  overlay = document.createElement('div');
  overlay.className = 'curtain-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML =
    '<div class="curtain-inner"><span class="curtain-mark">POSTLAIN</span><span class="curtain-bar"><span class="curtain-bar__fill"></span></span></div>';
  document.body.appendChild(overlay);
  return overlay;
}

function assignVectorDelays() {
  const nodes = document.querySelectorAll('[data-vec]');
  nodes.forEach((node, idx) => {
    node.style.setProperty('--vec-delay', `${Math.min(idx * 36, 320)}ms`);
  });
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isSameOriginUrl(href) {
  try {
    return new URL(href, window.location.origin).origin === window.location.origin;
  } catch (_) {
    return false;
  }
}

function isPostlainUrl(href) {
  try {
    const u = new URL(href, window.location.origin);
    return u.origin === window.location.origin || /(^|\.)postlain\.com$/i.test(u.hostname);
  } catch (_) {
    return false;
  }
}

function preloadTarget(url) {
  if (!isSameOriginUrl(url)) return Promise.resolve(null);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), MAX_HOLD_MS);
  return fetch(url, { credentials: 'same-origin', signal: controller.signal })
    .catch(() => null)
    .finally(() => clearTimeout(timeout));
}

function initScrollReveals() {
  const items = Array.from(document.querySelectorAll('[data-reveal]'));
  if (!items.length) return;
  if (REDUCED || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.14, rootMargin: '0px 0px -8% 0px' }
  );

  items.forEach((el) => io.observe(el));
}

export function enterPage({ fast = false } = {}) {
  const el = ensureOverlay();
  assignVectorDelays();

  const holdMs = REDUCED ? 120 : fast ? BFCACHE_HOLD_MS : MIN_HOLD_MS;
  state = 'HOLD_VOID';
  document.documentElement.classList.add('is-entering');
  el.classList.add('is-active');

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      el.classList.add('is-mark-visible');
    });
  });

  setTimeout(() => {
    el.classList.remove('is-mark-visible');
    el.classList.remove('is-active');
    state = 'ASSEMBLE';

    requestAnimationFrame(() => {
      document.documentElement.classList.remove('is-entering');
    });

    setTimeout(() => {
      state = 'IDLE';
    }, 720);
  }, holdMs);
}

export async function navigateWithCurtain(href) {
  if (state !== 'IDLE' || !href) return;
  const el = ensureOverlay();
  assignVectorDelays();

  state = 'SCATTER';
  document.documentElement.classList.add('is-scattering');
  await wait(SCATTER_MS);

  state = 'HOLD_VOID';
  el.classList.add('is-active');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => el.classList.add('is-mark-visible'));
  });

  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch (_) {}

  const preload = preloadTarget(href);
  await Promise.race([
    Promise.all([preload, wait(MIN_HOLD_MS)]),
    wait(MAX_HOLD_MS),
  ]);

  state = 'SWAP';
  window.location.href = href;
}

export function initCurtain() {
  ensureOverlay();
  initScrollReveals();

  let fast = false;
  try {
    fast = sessionStorage.getItem(SESSION_KEY) === '1';
    sessionStorage.removeItem(SESSION_KEY);
  } catch (_) {}

  enterPage({ fast });

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-curtain-link]');
    if (!link) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') {
      return;
    }
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || !isPostlainUrl(href)) return;

    event.preventDefault();
    navigateWithCurtain(href);
  });

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      document.documentElement.classList.remove('is-scattering');
      enterPage({ fast: true });
    }
  });
}
