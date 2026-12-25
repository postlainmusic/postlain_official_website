import { initCurtain, navigateWithCurtain } from '/assets/core/curtain.js?v=20261225-46';
import { initAmbient, tickAmbient } from '/assets/core/ambient.js?v=20261225-46';
import { initI18n } from '/assets/core/i18n.js?v=20261225-46';
import { initSoftRouter } from '/assets/core/router.js?v=20261225-46';

/*
 * Persistent Vessel State Morph Engine (v9.8 — Measured Section 1 Wordmark & Header Cadence)
 */
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

function windowOpacity(p, s, pin, pout, e) {
  if (p < s || p > e) return 0;
  if (p < pin) return smooth(clamp((p - s) / Math.max(pin - s, 0.001), 0, 1));
  if (p > pout) return 1 - smooth(clamp((p - pout) / Math.max(e - pout, 0.001), 0, 1));
  return 1;
}

function getBaseSize() {
  const isMobile = window.innerWidth <= 520;
  return {
    baseW: isMobile ? 320 : 520,
    baseH: isMobile ? 360 : 420,
    pspW: isMobile ? 316 : 520,
    pspH: isMobile ? 168 : 244,
    isMobile,
  };
}

function getKeyframes(isMobile) {
  return [
    { p: 0.00, w: 2,                        h: 96,                       r: 1,  bg: [242, 239, 233, 0.90], bd: [242, 239, 233, 0.00], y: 0,   o: 0.0 },
    { p: 0.08, w: 2,                        h: isMobile ? 286 : 360,     r: 1,  bg: [242, 239, 233, 0.85], bd: [242, 239, 233, 0.00], y: -24, o: 1.0 },
    { p: 0.20, w: isMobile ? 286 : 360,      h: isMobile ? 286 : 360,     r: 2,  bg: [20, 16, 15, 0.92],    bd: [242, 239, 233, 0.22], y: -24, o: 1.0 },
    { p: 0.40, w: isMobile ? 316 : 520,      h: isMobile ? 168 : 244,     r: 32, bg: [18, 20, 24, 0.86],    bd: [242, 239, 233, 0.36], y: -18, o: 1.0 },
    { p: 0.60, w: isMobile ? 204 : 236,      h: isMobile ? 330 : 396,     r: 34, bg: [18, 20, 24, 0.86],    bd: [242, 239, 233, 0.34], y: -24, o: 1.0 },
    { p: 0.80, w: isMobile ? 304 : 520,      h: 4,                        r: 0,  bg: [242, 239, 233, 0.16], bd: [242, 239, 233, 0.00], y: 0,   o: 1.0 },
    { p: 1.00, w: isMobile ? 268 : 340,      h: isMobile ? 348 : 420,     r: 4,  bg: [222, 218, 208, 1.00], bd: [222, 218, 208, 0.00], y: 0,   o: 1.0 },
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

function initHeroLaserReveal() {
  const hero = document.getElementById('origin-wordmark');
  const svg = hero ? hero.querySelector('svg') : null;
  if (!hero || !svg) return;

  const header = document.querySelector('.main-header');
  const ambient = document.getElementById('ambient-field');
  const edgeProgress = document.querySelector('.edge-progress');

  const fillPaths = Array.from(svg.querySelectorAll('path[data-letter]'));
  if (!fillPaths.length) return;

  // Hide fill immediately (before SVG/script paint) so only the border/laser traces first
  svg.style.fillOpacity = '0';
  fillPaths.forEach((p) => {
    p.setAttribute('fill-opacity', '0');
    p.style.fill = 'none';
    p.style.fillOpacity = '0';
  });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    svg.style.fillOpacity = '1';
    fillPaths.forEach((p) => {
      p.style.fill = '';
      p.style.fillOpacity = '1';
    });
    if (header) header.style.opacity = '1';
    if (ambient) ambient.style.opacity = '1';
    if (edgeProgress) edgeProgress.style.opacity = '1';
    return;
  }

  if (header) {
    header.style.opacity = '0';
    header.style.transform = 'translate3d(0, -10px, 0)';
    header.style.transition = 'opacity 760ms cubic-bezier(0.16, 1, 0.3, 1), transform 760ms cubic-bezier(0.16, 1, 0.3, 1)';
  }
  if (ambient) {
    ambient.style.opacity = '0';
    ambient.style.transition = 'opacity 920ms cubic-bezier(0.16, 1, 0.3, 1)';
  }
  if (edgeProgress) {
    edgeProgress.style.opacity = '0';
    edgeProgress.style.transition = 'opacity 640ms ease';
  }

  const trailGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  const beamGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  trailGroup.setAttribute('aria-hidden', 'true');
  beamGroup.setAttribute('aria-hidden', 'true');

  const STAGGER_MS = 78;
  const TRACE_MS = 760;

  fillPaths.forEach((p, idx) => {
    const len = typeof p.getTotalLength === 'function' ? p.getTotalLength() : 420;
    const beamLen = Math.max(len * 0.18, 34);

    p.style.transition = 'fill-opacity 520ms cubic-bezier(0.16, 1, 0.3, 1)';

    const trail = p.cloneNode(false);
    trail.removeAttribute('data-letter');
    trail.removeAttribute('fill-opacity');
    trail.style.fill = 'none';
    trail.style.fillOpacity = '0';
    trail.style.stroke = 'rgba(242, 239, 233, 0.34)';
    trail.style.strokeWidth = '1.2';
    trail.style.strokeLinecap = 'round';
    trail.style.strokeLinejoin = 'round';
    trail.style.strokeDasharray = `${len}`;
    trail.style.strokeDashoffset = `${len}`;
    trail.style.transition = `stroke-dashoffset ${TRACE_MS}ms cubic-bezier(0.45, 0, 0.25, 1) ${idx * STAGGER_MS}ms, opacity 420ms ease`;
    trailGroup.appendChild(trail);

    const beam = p.cloneNode(false);
    beam.removeAttribute('data-letter');
    beam.removeAttribute('fill-opacity');
    beam.style.fill = 'none';
    beam.style.fillOpacity = '0';
    beam.style.stroke = '#f2efe9';
    beam.style.strokeWidth = '2.5';
    beam.style.strokeLinecap = 'round';
    beam.style.strokeLinejoin = 'round';
    beam.style.strokeDasharray = `${beamLen} ${len}`;
    beam.style.strokeDashoffset = `${beamLen}`;
    beam.style.transition = `stroke-dashoffset ${TRACE_MS}ms cubic-bezier(0.45, 0, 0.25, 1) ${idx * STAGGER_MS}ms, opacity 320ms ease`;
    beamGroup.appendChild(beam);

    p.__trail = trail;
    p.__beam = beam;
    p.__len = len;
  });

  svg.appendChild(trailGroup);
  svg.appendChild(beamGroup);

  function startSequence() {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        fillPaths.forEach((p) => {
          p.__trail.style.strokeDashoffset = '0';
          p.__beam.style.strokeDashoffset = `${-p.__len}`;
        });
      });
    });

    const totalTraceMs = (fillPaths.length - 1) * STAGGER_MS + TRACE_MS;

    setTimeout(() => {
      svg.style.transition = 'fill-opacity 520ms cubic-bezier(0.16, 1, 0.3, 1)';
      svg.style.fillOpacity = '1';
      fillPaths.forEach((p) => {
        p.style.fill = '#f2efe9';
        p.style.fillOpacity = '1';
        p.__trail.style.opacity = '0';
        p.__beam.style.opacity = '0';
      });

      setTimeout(() => {
        if (ambient) ambient.style.opacity = '1';
        setTimeout(() => {
          if (header) {
            header.style.opacity = '1';
            header.style.transform = 'translate3d(0, 0, 0)';
          }
          if (edgeProgress) edgeProgress.style.opacity = '1';
        }, 220);
      }, 260);
    }, totalTraceMs);
  }

  window.addEventListener('postlain:ready', startSequence, { once: true });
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

function applyStaggeredCaption(el, o) {
  if (!el) return;
  el.style.opacity = o > 0.001 ? '1' : '0';
  el.style.visibility = o > 0.001 ? 'visible' : 'hidden';

  const lead = el.querySelector('.caption-title, .ledger-big, .archive-word');
  const body = el.querySelector('.caption-body, .archive-body');

  if (!lead && !body) {
    el.style.opacity = o.toFixed(3);
    el.style.transform = `translate3d(0, ${((1 - o) * 18).toFixed(1)}px, 0)`;
    return;
  }

  const oLead = smooth(clamp(o * 1.35, 0, 1));
  if (lead) {
    lead.style.opacity = oLead.toFixed(3);
    lead.style.transform = `translate3d(0, ${((1 - oLead) * 20).toFixed(1)}px, 0) scale(${(0.97 + oLead * 0.03).toFixed(4)})`;
  }

  const oBody = smooth(clamp((o - 0.16) / 0.84, 0, 1));
  if (body) {
    body.style.opacity = oBody.toFixed(3);
    body.style.transform = `translate3d(0, ${((1 - oBody) * 16).toFixed(1)}px, 0)`;
  }
}

function initUnifiedTickerEngine() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const runway = document.getElementById('vessel-runway');
  const vessel = document.getElementById('vessel');
  const vesselInner = vessel ? vessel.querySelector('.vessel-inner') : null;
  const wordmark = document.getElementById('origin-wordmark');
  const art = document.getElementById('vessel-art');
  const fill = document.getElementById('vessel-fill');
  const pspControls = document.getElementById('psp-controls');
  const shoulders = document.querySelectorAll('.psp-shoulder');
  const screen = document.getElementById('vessel-screen');
  const screenMode = document.getElementById('screen-mode');
  const root = document.documentElement;
  if (!runway || !vessel || !vesselInner) return;

  const captions = {
    origin:   document.getElementById('cap-origin'),
    music:    document.getElementById('cap-music'),
    console:  document.getElementById('cap-console'),
    personal: document.getElementById('cap-personal'),
    ledger:   document.getElementById('cap-ledger'),
    archive:  document.getElementById('cap-archive'),
  };

  let size = getBaseSize();
  let frames = getKeyframes(size.isMobile);
  let targetP = 0;
  let currentP = 0;
  let lastTintKey = '';
  let activeHref = '';
  let activeLabel = 'POSTLAIN Portal';
  let rafId = null;

  const TINTS = {
    origin:  [160, 182, 224],
    music:   [196, 102, 92],
    deck:    [132, 168, 214],
    ledger:  [216, 210, 196],
    archive: [214, 208, 196],
  };

  function syncPspCssVars() {
    root.style.setProperty('--psp-w', `${size.pspW}px`);
    root.style.setProperty('--psp-h', `${size.pspH}px`);
  }

  function getRunwaySpan() {
    return Math.max(runway.offsetHeight - window.innerHeight, 1);
  }

  function triggerPortal() {
    if (activeHref) navigateWithCurtain(activeHref);
  }

  vessel.addEventListener('pointerdown', () => {
    if (activeHref) vessel.classList.add('is-pressing');
  });
  window.addEventListener('pointerup', () => vessel.classList.remove('is-pressing'));
  vessel.addEventListener('click', triggerPortal);
  vessel.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerPortal();
    }
  });

  function readScroll() {
    const rect = runway.getBoundingClientRect();
    targetP = clamp(-rect.top / getRunwaySpan(), 0, 1);
  }

  function renderVesselAt(p) {
    root.style.setProperty('--scene-p', p.toFixed(4));

    if (wordmark) {
      const wt = smooth(clamp(p / 0.10, 0, 1));
      const sx = Math.max(1 - wt * 0.985, 0.015);
      wordmark.style.transform = `scaleX(${sx.toFixed(4)})`;
      wordmark.style.opacity = (1 - wt).toFixed(3);
      wordmark.style.visibility = wt < 0.99 ? 'visible' : 'hidden';
    }

    const v = sampleVessel(frames, p);
    const padX = Math.max((size.baseW - v.w) / 2, 0);
    const padY = Math.max((size.baseH - v.h) / 2, 0);

    root.style.setProperty('--vy', `${v.y.toFixed(1)}px`);
    root.style.setProperty('--glow-o', (v.o * 0.9).toFixed(3));
    root.style.setProperty('--glow-s', (0.85 + Math.min(v.w / size.baseW, 1) * 0.25).toFixed(3));

    vessel.style.opacity = v.o.toFixed(3);
    vessel.style.transform = `translate3d(0, ${v.y.toFixed(1)}px, 0)`;

    vesselInner.style.clipPath = `inset(${padY.toFixed(1)}px ${padX.toFixed(1)}px ${padY.toFixed(1)}px ${padX.toFixed(1)}px round ${v.r.toFixed(1)}px)`;
    vesselInner.style.backgroundColor = `rgba(${Math.round(v.bg[0])}, ${Math.round(v.bg[1])}, ${Math.round(v.bg[2])}, ${v.bg[3].toFixed(3)})`;
    vesselInner.style.borderColor = `rgba(${Math.round(v.bd[0])}, ${Math.round(v.bd[1])}, ${Math.round(v.bd[2])}, ${v.bd[3].toFixed(3)})`;

    const oOrigin   = windowOpacity(p, 0.00, 0.00, 0.06, 0.11);
    const oMusic    = windowOpacity(p, 0.12, 0.17, 0.24, 0.30);
    const oConsole  = windowOpacity(p, 0.30, 0.36, 0.44, 0.50);
    const oPersonal = windowOpacity(p, 0.50, 0.56, 0.64, 0.70);
    const oLedger   = windowOpacity(p, 0.70, 0.76, 0.84, 0.90);
    const oArchive  = windowOpacity(p, 0.88, 0.95, 1.00, 1.05);

    let nextHref = '';
    let nextLabel = 'POSTLAIN Portal';
    if (oMusic > 0.45) {
      nextHref = '/artist/';
      nextLabel = 'PostLain Artist';
    } else if (oConsole > 0.45 || oPersonal > 0.45) {
      nextHref = '/launcher/';
      nextLabel = 'POSTLAIN Launcher';
    } else if (oLedger > 0.45) {
      nextHref = '/lostpain/';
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
      const fillT = smooth(clamp((p - 0.72) / 0.08, 0, 1));
      fill.style.transform = `scaleX(${fillT.toFixed(4)})`;
    }

    applyStaggeredCaption(captions.origin, oOrigin);
    applyStaggeredCaption(captions.music, oMusic);
    applyStaggeredCaption(captions.console, oConsole);
    applyStaggeredCaption(captions.personal, oPersonal);
    applyStaggeredCaption(captions.ledger, oLedger);
    applyStaggeredCaption(captions.archive, oArchive);

    const tintKey =
      p < 0.12 ? 'origin' :
      p < 0.30 ? 'music' :
      p < 0.70 ? 'deck' :
      p < 0.88 ? 'ledger' : 'archive';

    if (tintKey !== lastTintKey) {
      lastTintKey = tintKey;
      const rgb = TINTS[tintKey];
      root.style.setProperty('--glow-rgb', rgb.join(', '));
      window.dispatchEvent(new CustomEvent('postlain:tint', { detail: { rgb } }));
    }
  }

  function ticker(now) {
    tickAmbient(now);

    const diff = targetP - currentP;
    if (Math.abs(diff) >= 0.0005) {
      currentP += diff * 0.18;
      renderVesselAt(currentP);
    } else if (currentP !== targetP) {
      currentP = targetP;
      renderVesselAt(currentP);
    }

    rafId = requestAnimationFrame(ticker);
  }

  syncPspCssVars();
  readScroll();
  currentP = targetP;
  renderVesselAt(currentP);

  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('resize', () => {
    size = getBaseSize();
    frames = getKeyframes(size.isMobile);
    syncPspCssVars();
    readScroll();
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !rafId) {
      rafId = requestAnimationFrame(ticker);
    }
  });

  rafId = requestAnimationFrame(ticker);
}

initAmbient({ externalLoop: true });
initHeroLaserReveal();
initCurtain();
initI18n('/assets/data/i18n.main.json?v=20261225-46');
initPspInteraction();
initUnifiedTickerEngine();
initSoftRouter();
