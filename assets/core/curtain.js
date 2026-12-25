/**
 * POSTLAIN — Global Curtain Engine (Welcome & Change Choreography)
 *
 * WELCOME:
 *   1. Pure black screen (#080808) for 2000ms.
 *   2. Show ONLY "POSTLAIN" (no bar, no extra UI) for 5000ms (or up to 10000ms if page assets are still loading).
 *   3. Fade out "POSTLAIN", pause ~800ms in pure black.
 *   4. Elements assemble onto the page; after 2000ms, flowing Apple-style gradient fades in.
 *
 * CHANGE (navigating to another page):
 *   1. Elements scatter outward along random vectors (x/y/rotate).
 *   2. Simultaneously, flowing gradient fades out slowly over ~3000ms.
 *   3. Pure black screen (#080808) holds for 2000ms.
 *   4. Navigate to destination URL -> destination page begins Welcome sequence again.
 */
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const BLACK_PAUSE_MS = REDUCED ? 200 : 2000;
const WELCOME_MIN_MS = REDUCED ? 300 : 5000;
const WELCOME_MAX_MS = REDUCED ? 600 : 10000;
const POST_WORDMARK_GAP_MS = REDUCED ? 150 : 800;
const GRADIENT_DELAY_MS = REDUCED ? 100 : 2000;
const EXIT_SCATTER_MS = REDUCED ? 200 : 950;
const EXIT_GRADIENT_FADE_MS = REDUCED ? 250 : 3000;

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

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function waitForWindowLoad() {
  if (document.readyState === 'complete') return Promise.resolve();
  return new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));
}

function assignRandomVectors() {
  document.querySelectorAll('[data-vec]').forEach((node, idx) => {
    const angle = Math.random() * Math.PI * 2;
    const dist = 56 + Math.random() * 88;
    const rx = Math.cos(angle) * dist;
    const ry = Math.sin(angle) * dist;
    const rot = (Math.random() - 0.5) * 8;
    node.style.setProperty('--rand-x', `${rx.toFixed(1)}px`);
    node.style.setProperty('--rand-y', `${ry.toFixed(1)}px`);
    node.style.setProperty('--rand-r', `${rot.toFixed(2)}deg`);
    node.style.setProperty('--vec-delay', `${Math.min(idx * 45, 320)}ms`);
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

export async function runWelcome() {
  const el = ensureOverlay();
  assignRandomVectors();

  state = 'WELCOME';
  document.documentElement.classList.add('is-entering');
  el.classList.add('is-active');
  el.classList.remove('is-mark-visible');

  // 1. Pure black screen for 2s
  await wait(BLACK_PAUSE_MS);

  // 2. Show ONLY POSTLAIN wordmark for 5-10s (waits for load, never shorter than 5s, capped at 10s)
  el.classList.add('is-mark-visible');
  await Promise.race([
    Promise.all([waitForWindowLoad(), wait(WELCOME_MIN_MS)]),
    wait(WELCOME_MAX_MS),
  ]);

  // 3. Fade out POSTLAIN wordmark, pause in pure black
  el.classList.remove('is-mark-visible');
  await wait(POST_WORDMARK_GAP_MS + 350);

  // 4. Reveal page elements
  el.classList.remove('is-active');
  requestAnimationFrame(() => {
    document.documentElement.classList.remove('is-entering');
  });

  state = 'IDLE';

  // 5. After 2s on the page, fade in the Apple-style flowing gradient background
  await wait(GRADIENT_DELAY_MS);
  if (state === 'IDLE') {
    window.dispatchEvent(new CustomEvent('postlain:gradient-in'));
  }
}

export async function navigateWithCurtain(href) {
  if (state !== 'IDLE' || !href) return;
  const el = ensureOverlay();
  assignRandomVectors();

  state = 'CHANGE';

  // 1. Elements scatter along random vectors + flowing gradient fades out over 3s
  document.documentElement.classList.add('is-scattering');
  window.dispatchEvent(new CustomEvent('postlain:gradient-out'));

  await wait(EXIT_SCATTER_MS);

  // 2. Return to pure black screen while finishing the 3s gradient fade
  el.classList.add('is-active');
  el.classList.remove('is-mark-visible');
  await wait(Math.max(EXIT_GRADIENT_FADE_MS - EXIT_SCATTER_MS, 0));

  // 3. Hold pure black screen for 2s
  await wait(BLACK_PAUSE_MS);

  // 4. Navigate to new page (which will run Welcome again)
  window.location.href = href;
}

export function initCurtain() {
  ensureOverlay();
  initScrollReveals();

  runWelcome();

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
      runWelcome();
    }
  });
}
