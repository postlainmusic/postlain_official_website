import { initCurtain, navigateWithCurtain } from '/assets/core/curtain.js?v=20261225-19';
import { initAmbient } from '/assets/core/ambient.js?v=20261225-19';
import { initI18n } from '/assets/core/i18n.js?v=20261225-19';

/*
 * Persistent Vessel State Morph Engine (v7.3)
 * - Hidden scrollbar + overscroll-behavior-y: none
 * - Spring-damped physics + 6 magnetic snap detents so scrolling has real weight and stops cleanly on each state
 * - Keyboard accessibility (Enter / Space) & dynamic aria-label on #vessel
 */
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

const ANCHORS = [0.00, 0.27, 0.46, 0.62, 0.78, 0.96];

function windowOpacity(p, s, pin, pout, e) {
  if (p < s || p > e) return 0;
  if (p < pin) return smooth(clamp((p - s) / Math.max(pin - s, 0.001), 0, 1));
  if (p > pout) return 1 - smooth(clamp((p - pout) / Math.max(e - pout, 0.001), 0, 1));
  return 1;
}

function getKeyframes() {
  const vw = window.innerWidth;
  const isMobile = vw <= 520;

  return [
    { p: 0.00, w: 2,                         h: 96,                        r: 1,  bg: [242, 239, 233, 0.90], bd: [242, 239, 233, 0.00], y: 0,   o: 0.0 },
    { p: 0.13, w: 2,                         h: 96,                        r: 1,  bg: [242, 239, 233, 0.90], bd: [242, 239, 233, 0.00], y: 0,   o: 0.0 },
    { p: 0.16, w: 2,                         h: isMobile ? 286 : 360,      r: 1,  bg: [242, 239, 233, 0.85], bd: [242, 239, 233, 0.00], y: -24, o: 1.0 },
    { p: 0.23, w: isMobile ? 286 : 360,      h: isMobile ? 286 : 360,      r: 2,  bg: [20, 16, 15, 0.92],    bd: [242, 239, 233, 0.22], y: -24, o: 1.0 },
    { p: 0.34, w: isMobile ? 286 : 360,      h: isMobile ? 286 : 360,      r: 2,  bg: [20, 16, 15, 0.92],    bd: [242, 239, 233, 0.22], y: -24, o: 1.0 },
    { p: 0.42, w: isMobile ? 316 : 520,      h: isMobile ? 168 : 244,      r: 32, bg: [18, 20, 24, 0.86],    bd: [242, 239, 233, 0.36], y: -18, o: 1.0 },
    { p: 0.52, w: isMobile ? 316 : 520,      h: isMobile ? 168 : 244,      r: 32, bg: [18, 20, 24, 0.86],    bd: [242, 239, 233, 0.36], y: -18, o: 1.0 },
    { p: 0.58, w: isMobile ? 204 : 236,      h: isMobile ? 330 : 396,      r: 34, bg: [18, 20, 24, 0.86],    bd: [242, 239, 233, 0.34], y: -24, o: 1.0 },
    { p: 0.67, w: isMobile ? 204 : 236,      h: isMobile ? 330 : 396,      r: 34, bg: [18, 20, 24, 0.86],    bd: [242, 239, 233, 0.34], y: -24, o: 1.0 },
    { p: 0.74, w: isMobile ? 304 : 520,      h: 4,                         r: 0,  bg: [242, 239, 233, 0.16], bd: [242, 239, 233, 0.00], y: 0,   o: 1.0 },
    { p: 0.84, w: isMobile ? 304 : 520,      h: 4,                         r: 0,  bg: [242, 239, 233, 0.16], bd: [242, 239, 233, 0.00], y: 0,   o: 1.0 },
    { p: 0.92, w: isMobile ? 268 : 340,      h: isMobile ? 348 : 420,      r: 4,  bg: [222, 218, 208, 1.00], bd: [222, 218, 208, 0.00], y: 0,   o: 1.0 },
    { p: 1.00, w: isMobile ? 268 : 340,      h: isMobile ? 348 : 420,      r: 4,  bg: [222, 218, 208, 1.00], bd: [222, 218, 208, 0.00], y: 0,   o: 1.0 },
  ];
}

function sampleVessel(frames, p) {
  let a = frames[0];
  let b = frames[frames.length - 1];
  for (let i = 0; i < frames.length - 1; i++) {
    if (p >= frames[i].p && p <= frames[i + 1].p) {
      a = frames[i];
      b = frames[i + 1];
      break;
    }
  }
  const span = Math.max(b.p - a.p, 0.0001);
  const t = smooth(clamp((p - a.p) / span, 0, 1));
  return {
    w: lerp(a.w, b.w, t),
    h: lerp(a.h, b.h, t),
    r: lerp(a.r, b.r, t),
    y: lerp(a.y, b.y, t),
    o: lerp(a.o, b.o, t),
    bg: a.bg.map((v, i) => lerp(v, b.bg[i], t)),
    bd: a.bd.map((v, i) => lerp(v, b.bd[i], t)),
  };
}

function initPspInteraction() {
  const buttons = document.querySelectorAll('[data-psp-btn]');
  if (!buttons.length) return;
  buttons.forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      btn.classList.add('is-pressed');
      setTimeout(() => btn.classList.remove('is-pressed'), 140);
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  });
}

function initPersistentVessel() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const runway = document.getElementById('vessel-runway');
  const vessel = document.getElementById('vessel');
  const wordmark = document.getElementById('origin-wordmark');
  const art = document.getElementById('vessel-art');
  const fill = document.getElementById('vessel-fill');
  const pspControls = document.getElementById('psp-controls');
  const shoulders = document.querySelectorAll('.psp-shoulder');
  const screen = document.getElementById('vessel-screen');
  const screenMode = document.getElementById('screen-mode');
  const root = document.documentElement;
  if (!runway || !vessel) return;

  const captions = {
    origin:   document.getElementById('cap-origin'),
    music:    document.getElementById('cap-music'),
    console:  document.getElementById('cap-console'),
    personal: document.getElementById('cap-personal'),
    ledger:   document.getElementById('cap-ledger'),
    archive:  document.getElementById('cap-archive'),
  };

  let frames = getKeyframes();
  let targetP = 0;
  let currentP = 0;
  let velocityP = 0;
  let lastTintKey = '';
  let activeHref = '';
  let activeLabel = 'POSTLAIN Portal';
  let snapTimer = null;
  let isSnapping = false;
  let rafId = null;
  let lastTime = performance.now();

  const TINTS = {
    origin:  [160, 182, 224],
    music:   [196, 102, 92],
    deck:    [132, 168, 214],
    ledger:  [216, 210, 196],
    archive: [214, 208, 196],
  };

  function getScrollable() {
    return Math.max(runway.offsetHeight - window.innerHeight, 1);
  }

  function scheduleMagneticSnap() {
    clearTimeout(snapTimer);
    if (isSnapping) return;
    snapTimer = setTimeout(() => {
      const scrollable = getScrollable();
      const nearest = ANCHORS.reduce((best, a) =>
        Math.abs(a - targetP) < Math.abs(best - targetP) ? a : best
      , ANCHORS[0]);
      if (Math.abs(nearest - targetP) > 0.008 && Math.abs(nearest - targetP) < 0.14) {
        isSnapping = true;
        window.scrollTo({
          top: Math.round(nearest * scrollable),
          behavior: 'smooth',
        });
        setTimeout(() => { isSnapping = false; }, 420);
      }
    }, 120);
  }

  function triggerPortal() {
    if (activeHref) {
      navigateWithCurtain(activeHref);
    }
  }

  // Tactile press, click & keyboard portal navigation
  vessel.addEventListener('pointerdown', () => {
    if (activeHref) vessel.classList.add('is-pressing');
  });
  window.addEventListener('pointerup', () => {
    vessel.classList.remove('is-pressing');
  });
  vessel.addEventListener('click', triggerPortal);
  vessel.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerPortal();
    }
  });

  function readScroll() {
    const rect = runway.getBoundingClientRect();
    targetP = clamp(-rect.top / getScrollable(), 0, 1);
    scheduleMagneticSnap();
  }

  function applyCaption(el, o) {
    if (!el) return;
    el.style.opacity = o.toFixed(3);
    el.style.transform = `translate3d(0, ${((1 - o) * 14).toFixed(1)}px, 0)`;
  }

  function frame(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    // Spring-damped physics (stiffness + damping) for weighted, grounded feel
    const stiffness = 110;
    const damping = 18;
    const force = (targetP - currentP) * stiffness;
    velocityP = (velocityP + force * dt) * Math.max(0, 1 - damping * dt);
    currentP = clamp(currentP + velocityP * dt, 0, 1);

    const p = currentP;
    root.style.setProperty('--scene-p', p.toFixed(4));

    // POSTLAIN compresses horizontally into a single vertical axis before expanding into the album sleeve
    if (wordmark) {
      const wt = smooth(clamp(p / 0.15, 0, 1));
      const sx = Math.max(1 - wt * 0.985, 0.015);
      wordmark.style.transform = `scaleX(${sx.toFixed(4)})`;
    }

    // Morph the single persistent Vessel
    const v = sampleVessel(frames, p);
    vessel.style.setProperty('--vy', `${v.y.toFixed(1)}px`);
    vessel.style.width = `${v.w.toFixed(1)}px`;
    vessel.style.height = `${v.h.toFixed(1)}px`;
    vessel.style.borderRadius = `${v.r.toFixed(1)}px`;
    vessel.style.opacity = v.o.toFixed(3);
    vessel.style.transform = `translate3d(0, ${v.y.toFixed(1)}px, 0)`;
    vessel.style.backgroundColor = `rgba(${Math.round(v.bg[0])}, ${Math.round(v.bg[1])}, ${Math.round(v.bg[2])}, ${v.bg[3].toFixed(3)})`;
    vessel.style.borderColor = `rgba(${Math.round(v.bd[0])}, ${Math.round(v.bd[1])}, ${Math.round(v.bd[2])}, ${v.bd[3].toFixed(3)})`;

    // Inside states
    const oOrigin   = windowOpacity(p, 0.00, 0.00, 0.11, 0.155);
    const oMusic    = windowOpacity(p, 0.21, 0.25, 0.33, 0.38);
    const oConsole  = windowOpacity(p, 0.40, 0.44, 0.50, 0.54);
    const oPersonal = windowOpacity(p, 0.56, 0.60, 0.65, 0.69);
    const oLedger   = windowOpacity(p, 0.72, 0.76, 0.82, 0.86);
    const oArchive  = windowOpacity(p, 0.90, 0.94, 1.00, 1.05);

    // Determine which portal the Vessel currently opens
    let nextHref = '';
    let nextLabel = 'POSTLAIN Portal';
    if (oMusic > 0.45) {
      nextHref = 'https://artist.postlain.com/';
      nextLabel = 'PostLain Artist';
    } else if (oConsole > 0.45 || oPersonal > 0.45) {
      nextHref = 'https://launcher.postlain.com/';
      nextLabel = 'POSTLAIN Launcher';
    } else if (oLedger > 0.45) {
      nextHref = 'https://lostpain.postlain.com/';
      nextLabel = 'LOSTPAIN';
    } else if (oArchive > 0.45) {
      nextHref = '/about/';
      nextLabel = 'Archive';
    }

    if (nextHref !== activeHref) {
      activeHref = nextHref;
      activeLabel = nextLabel;
      vessel.setAttribute('aria-label', activeLabel);
    }
    vessel.classList.toggle('is-interactive', Boolean(activeHref));

    if (art) {
      art.style.opacity = oMusic.toFixed(3);
      art.style.transform = `scale(${(1.06 - oMusic * 0.06).toFixed(4)})`;
    }

    if (pspControls) {
      pspControls.style.opacity = oConsole.toFixed(3);
      pspControls.classList.toggle('is-live', oConsole > 0.45);
    }
    shoulders.forEach((el) => {
      el.style.opacity = oConsole.toFixed(3);
    });

    if (screen) {
      const oScreen = Math.max(oConsole, oPersonal);
      screen.style.opacity = oScreen.toFixed(3);
      if (screenMode) {
        screenMode.textContent = oPersonal >= oConsole ? 'PERSONAL' : 'CONSOLE';
      }
    }

    if (fill) {
      fill.style.opacity = oLedger.toFixed(3);
      const fillT = smooth(clamp((p - 0.73) / 0.08, 0, 1));
      fill.style.transform = `scaleX(${fillT.toFixed(4)})`;
    }

    applyCaption(captions.origin, oOrigin);
    applyCaption(captions.music, oMusic);
    applyCaption(captions.console, oConsole);
    applyCaption(captions.personal, oPersonal);
    applyCaption(captions.ledger, oLedger);
    applyCaption(captions.archive, oArchive);

    const tintKey =
      p < 0.18 ? 'origin' :
      p < 0.39 ? 'music' :
      p < 0.70 ? 'deck' :
      p < 0.88 ? 'ledger' : 'archive';

    if (tintKey !== lastTintKey) {
      lastTintKey = tintKey;
      window.dispatchEvent(new CustomEvent('postlain:tint', { detail: { rgb: TINTS[tintKey] } }));
    }

    rafId = requestAnimationFrame(frame);
  }

  readScroll();
  currentP = targetP;
  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('resize', () => {
    frames = getKeyframes();
    readScroll();
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  });

  rafId = requestAnimationFrame(frame);
}

initAmbient();
initCurtain();
initI18n('/assets/data/i18n.main.json?v=20261225-19');
initPspInteraction();
initPersistentVessel();
