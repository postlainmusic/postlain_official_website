/**
 * POSTLAIN — Global Curtain Engine (Continuous Welcome & Exit Choreography)
 *
 * Welcome:
 *   1. Pure black screen for 2s
 *   2. Show ONLY "POSTLAIN" for 5–10s (minimum 5s, waits for page load up to 10s)
 *   3. Fade "POSTLAIN" out (~1.1s)
 *   4. Brief pause (~0.7s)
 *   5. Fade out black curtain & assemble page elements
 *   6. Dispatch 'postlain:ambient:start' (ambient waits 2s then fades in ribbons)
 *
 * Exit (Change):
 *   1. Elements fly out in random vectors
 *   2. Dispatch 'postlain:ambient:fadeout' (ribbons slowly fade over 3s to pure black)
 *   3. Wait 2s on pure black screen
 *   4. Navigate to destination (where Welcome begins fresh)
 */
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const BLACK_START_MS = 2000;
const WELCOME_MIN_MS = 5000;
const WELCOME_MAX_MS = 10000;
const MARK_FADE_MS = 1100;
const POST_MARK_PAUSE_MS = 700;
const EXIT_SCATTER_AND_FADE_MS = 3000;
const EXIT_BLACK_HOLD_MS = 2000;
const SESSION_KEY = 'postlain_curtain';

let state = 'IDLE';
let overlay = null;

function ensureOverlay() {
  if (overlay) return overlay;
  overlay = document.createElement('div');
  overlay.className = 'curtain-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = '<span class="curtain-mark">POSTLAIN</span>';
  document.body.appendChild(overlay);
  return overlay;
}

function assignEnterDelays() {
  document.querySelectorAll('[data-vec]').forEach((node, idx) => {
    node.style.setProperty('--vec-delay', `${Math.min(idx * 55, 420)}ms`);
  });
}

function assignRandomExitVectors() {
  document.querySelectorAll('[data-vec]').forEach((node) => {
    const rx = (Math.random() - 0.5) * 260;
    const ry = (Math.random() - 0.5) * 220;
    const rr = (Math.random() - 0.5) * 14;
    const rd = Math.random() * 260;
    node.style.setProperty('--rand-x', `${rx.toFixed(1)}px`);
    node.style.setProperty('--rand-y', `${ry.toFixed(1)}px`);
    node.style.setProperty('--rand-r', `${rr.toFixed(2)}deg`);
    node.style.setProperty('--rand-d', `${rd.toFixed(0)}ms`);
  });
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function waitForLoad() {
  if (document.readyState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    window.addEventListener('load', resolve, { once: true });
  });
}

function isPostlainUrl(href) {
  try {
    const u = new URL(href, window.location.origin);
    return u.origin === window.location.origin || /(^|\.)postlain\.com$/i.test(u.hostname);
  } catch (_) {
    return false;
  }
}

export async function enterPage() {
  const el = ensureOverlay();
  assignEnterDelays();

  if (REDUCED) {
    document.documentElement.classList.remove('is-entering');
    el.classList.remove('is-active', 'is-mark-visible');
    window.dispatchEvent(new CustomEvent('postlain:ambient:start'));
    state = 'IDLE';
    return;
  }

  state = 'WELCOME';
  document.documentElement.classList.add('is-entering');
  el.classList.add('is-active');
  el.classList.remove('is-mark-visible');

  // 1. Pure black screen for 2s
  await wait(BLACK_START_MS);

  // 2. Show ONLY "POSTLAIN" for 5–10s (depending on load speed, never shorter than 5s)
  requestAnimationFrame(() => {
    requestAnimationFrame(() => el.classList.add('is-mark-visible'));
  });

  await Promise.race([
    Promise.all([waitForLoad(), wait(WELCOME_MIN_MS)]),
    wait(WELCOME_MAX_MS),
  ]);

  // 3. Fade POSTLAIN out smoothly
  el.classList.remove('is-mark-visible');
  await wait(MARK_FADE_MS);

  // 4. Brief pause on pure black
  await wait(POST_MARK_PAUSE_MS);

  // 5. Reveal page elements
  el.classList.remove('is-active');
  requestAnimationFrame(() => {
    document.documentElement.classList.remove('is-entering');
  });

  // 6. Trigger ambient ribbons (ambient.js waits 2s before fading in)
  window.dispatchEvent(new CustomEvent('postlain:ambient:start'));

  await wait(900);
  state = 'IDLE';
}

export async function navigateWithCurtain(href) {
  if (state !== 'IDLE' || !href) return;
  state = 'EXIT';

  const el = ensureOverlay();

  if (REDUCED) {
    window.location.href = href;
    return;
  }

  // 1. Elements fly out randomly
  assignRandomExitVectors();
  document.documentElement.classList.add('is-scattering');

  // 2. Ambient gradient ribbons slowly fade out over 3s to pure black
  window.dispatchEvent(new CustomEvent('postlain:ambient:fadeout'));
  await wait(EXIT_SCATTER_AND_FADE_MS);

  // 3. Lock pure black curtain and wait 2s
  el.classList.remove('is-mark-visible');
  el.classList.add('is-active');
  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch (_) {}

  await wait(EXIT_BLACK_HOLD_MS);

  // 4. Navigate (new page begins Welcome sequence fresh)
  window.location.href = href;
}

export function initCurtain() {
  ensureOverlay();

  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch (_) {}

  enterPage();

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
      enterPage();
    }
  });
}
