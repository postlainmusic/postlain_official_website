/*
 * POSTLAIN — Main Vessel Morph & Section 1 Laser Reveal (Astro Lifecycle-Safe)
 */

import { navigate } from "astro:transitions/client";

const prefersReducedMotion = (): boolean =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let rippleRafId: number | null = null;

function triggerRipplePulse(peakScale = 14, durationMs = 380): void {
  if (prefersReducedMotion()) return;
  const disp = document.getElementById("pl-ripple-disp");
  if (!disp) return;

  if (rippleRafId !== null) {
    cancelAnimationFrame(rippleRafId);
    rippleRafId = null;
  }

  const root = document.documentElement;
  root.classList.add("is-rippling");
  const start = performance.now();

  const step = (now: number) => {
    const t = Math.min((now - start) / durationMs, 1);
    const envelope = Math.sin(t * Math.PI) * (1 - t * 0.35);
    const scale = t >= 1 ? 0 : peakScale * envelope;
    disp.setAttribute("scale", scale.toFixed(2));

    if (t < 1) {
      rippleRafId = requestAnimationFrame(step);
    } else {
      disp.setAttribute("scale", "0");
      root.classList.remove("is-rippling");
      rippleRafId = null;
    }
  };

  rippleRafId = requestAnimationFrame(step);
}

interface Keyframe {
  p: number;
  w: number;
  h: number;
  r: number;
  bg: [number, number, number, number];
  bd: [number, number, number, number];
  y: number;
  o: number;
}

const clamp = (v: number, min: number, max: number): number => Math.min(Math.max(v, min), max);
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const smooth = (t: number): number => t * t * (3 - 2 * t);

function getKeyframes(isMobile: boolean): Keyframe[] {
  return [
    { p: 0.0, w: 2, h: 96, r: 1, bg: [242, 239, 233, 0.9], bd: [242, 239, 233, 0], y: 0, o: 0 },
    {
      p: 0.08,
      w: 2,
      h: isMobile ? 286 : 360,
      r: 1,
      bg: [242, 239, 233, 0.85],
      bd: [242, 239, 233, 0],
      y: -24,
      o: 1,
    },
    {
      p: 0.2,
      w: isMobile ? 286 : 360,
      h: isMobile ? 286 : 360,
      r: 2,
      bg: [20, 16, 15, 0.92],
      bd: [242, 239, 233, 0.22],
      y: -24,
      o: 1,
    },
    {
      p: 0.4,
      w: isMobile ? 316 : 520,
      h: isMobile ? 168 : 244,
      r: 32,
      bg: [18, 20, 24, 0.86],
      bd: [242, 239, 233, 0.36],
      y: -18,
      o: 1,
    },
    {
      p: 0.6,
      w: isMobile ? 204 : 236,
      h: isMobile ? 330 : 396,
      r: 34,
      bg: [18, 20, 24, 0.86],
      bd: [242, 239, 233, 0.34],
      y: -24,
      o: 1,
    },
    {
      p: 0.8,
      w: isMobile ? 304 : 520,
      h: 4,
      r: 0,
      bg: [242, 239, 233, 0.16],
      bd: [242, 239, 233, 0],
      y: 0,
      o: 1,
    },
    {
      p: 1.0,
      w: isMobile ? 268 : 340,
      h: isMobile ? 348 : 420,
      r: 4,
      bg: [222, 218, 208, 1],
      bd: [222, 218, 208, 0],
      y: 0,
      o: 1,
    },
  ];
}

function sampleVessel(frames: Keyframe[], p: number): Omit<Keyframe, "p"> {
  let a = frames[0];
  let b = frames[frames.length - 1];
  for (let i = 0; i < frames.length - 1; i++) {
    if (p >= frames[i].p && p <= frames[i + 1].p) {
      a = frames[i];
      b = frames[i + 1];
      break;
    }
  }
  const t = smooth(clamp((p - a.p) / Math.max(b.p - a.p, 0.0001), 0, 1));
  return {
    w: lerp(a.w, b.w, t),
    h: lerp(a.h, b.h, t),
    r: lerp(a.r, b.r, t),
    y: lerp(a.y, b.y, t),
    o: lerp(a.o, b.o, t),
    bg: a.bg.map((v, i) => lerp(v, b.bg[i], t)) as [number, number, number, number],
    bd: a.bd.map((v, i) => lerp(v, b.bd[i], t)) as [number, number, number, number],
  };
}

function windowOpacity(p: number, s: number, pin: number, pout: number, e: number): number {
  if (p < s || p > e) return 0;
  if (p < pin) return smooth(clamp((p - s) / Math.max(pin - s, 0.001), 0, 1));
  if (p > pout) return 1 - smooth(clamp((p - pout) / Math.max(e - pout, 0.001), 0, 1));
  return 1;
}

function applyStaggeredCaption(el: HTMLElement | null, o: number): void {
  if (!el) return;
  el.style.opacity = o > 0.001 ? "1" : "0";
  el.style.visibility = o > 0.001 ? "visible" : "hidden";

  const lead = el.querySelector<HTMLElement>(".caption-title, .archive-word");
  const body = el.querySelector<HTMLElement>(".caption-body, .archive-body");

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

let cleanupMain: (() => void) | null = null;

function initHeroLaserReveal(): void {
  const hero = document.getElementById("origin-wordmark");
  const svg = hero?.querySelector("svg");
  if (!hero || !svg || hero.dataset.revealed === "1") return;
  hero.dataset.revealed = "1";

  const paths = Array.from(svg.querySelectorAll<SVGPathElement>("path[data-letter]"));
  if (!paths.length) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (const p of paths) p.style.fillOpacity = "1";
    return;
  }

  const trailGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
  const beamGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
  trailGroup.setAttribute("aria-hidden", "true");
  beamGroup.setAttribute("aria-hidden", "true");

  const STAGGER_MS = 78;
  const TRACE_MS = 760;

  const items = paths.map((p, idx) => {
    const len = typeof p.getTotalLength === "function" ? p.getTotalLength() : 420;
    const beamLen = Math.max(len * 0.18, 34);
    p.style.fillOpacity = "0";
    p.style.transition = "fill-opacity 520ms cubic-bezier(0.16, 1, 0.3, 1)";

    const trail = p.cloneNode(false) as SVGPathElement;
    trail.removeAttribute("data-letter");
    Object.assign(trail.style, {
      fill: "none",
      stroke: "rgba(242, 239, 233, 0.34)",
      strokeWidth: "1.2",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      strokeDasharray: `${len}`,
      strokeDashoffset: `${len}`,
      transition: `stroke-dashoffset ${TRACE_MS}ms cubic-bezier(0.45, 0, 0.25, 1) ${idx * STAGGER_MS}ms, opacity 420ms ease`,
    });
    trailGroup.appendChild(trail);

    const beam = p.cloneNode(false) as SVGPathElement;
    beam.removeAttribute("data-letter");
    Object.assign(beam.style, {
      fill: "none",
      stroke: "#f2efe9",
      strokeWidth: "2.5",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      strokeDasharray: `${beamLen} ${len}`,
      strokeDashoffset: `${beamLen}`,
      transition: `stroke-dashoffset ${TRACE_MS}ms cubic-bezier(0.45, 0, 0.25, 1) ${idx * STAGGER_MS}ms, opacity 320ms ease`,
    });
    beamGroup.appendChild(beam);

    return { p, trail, beam, len };
  });

  svg.append(trailGroup, beamGroup);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      for (const it of items) {
        it.trail.style.strokeDashoffset = "0";
        it.beam.style.strokeDashoffset = `${-it.len}`;
      }
    });
  });

  const totalTraceMs = (paths.length - 1) * STAGGER_MS + TRACE_MS;
  window.setTimeout(() => {
    for (const it of items) {
      it.p.style.fillOpacity = "1";
      it.trail.style.opacity = "0";
      it.beam.style.opacity = "0";
    }
  }, totalTraceMs);
}

function initMainPage(): void {
  if (cleanupMain) {
    cleanupMain();
    cleanupMain = null;
  }

  const runway = document.getElementById("vessel-runway");
  const vessel = document.getElementById("vessel");
  const inner = vessel?.querySelector<HTMLElement>(".vessel-inner");
  const art = document.getElementById("vessel-art") as HTMLElement | null;
  const controls = document.getElementById("psp-controls");
  const shoulders = Array.from(document.querySelectorAll<HTMLElement>(".psp-shoulder"));
  const screen = document.getElementById("vessel-screen");
  const screenMode = document.getElementById("screen-mode");
  if (!runway || !vessel || !inner) return;

  const caps = {
    origin: document.getElementById("cap-origin"),
    music: document.getElementById("cap-music"),
    console: document.getElementById("cap-console"),
    personal: document.getElementById("cap-personal"),
    ledger: document.getElementById("cap-ledger"),
    archive: document.getElementById("cap-archive"),
  };

  const fill = document.getElementById("vessel-fill");
  const wordmark = document.getElementById("origin-wordmark");
  let activeHref = "";
  let activeStop = 0;
  let rafId: number | null = null;
  let pointerRafId: number | null = null;
  let pointerX = window.innerWidth * 0.5;
  let pointerY = window.innerHeight * 0.5;
  let lastTintKey = "";
  let targetP = 0;
  let currentP = 0;
  let lastTargetP = 0;
  let lastScrollTime = performance.now();
  let scrollVelocity = 0;

  const TINTS: Record<string, [number, number, number]> = {
    origin: [160, 182, 224],
    music: [196, 102, 92],
    deck: [132, 168, 214],
    ledger: [216, 210, 196],
    archive: [214, 208, 196],
  };

  const onVesselDown = () => {
    if (activeHref) vessel.classList.add("is-pressing");
  };
  const onPointerUp = () => vessel.classList.remove("is-pressing");
  const onVesselClick = () => {
    if (activeHref) {
      triggerRipplePulse(18, 380);
      void navigate(activeHref);
    }
  };
  const onVesselKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onVesselClick();
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (prefersReducedMotion()) return;
    pointerX = e.clientX;
    pointerY = e.clientY;
    if (pointerRafId !== null) return;
    pointerRafId = requestAnimationFrame(() => {
      const root = document.documentElement;
      root.style.setProperty("--mx", `${pointerX.toFixed(1)}px`);
      root.style.setProperty("--my", `${pointerY.toFixed(1)}px`);
      root.style.setProperty("--aperture-o", "1");
      pointerRafId = null;
    });
  };
  const onPointerLeave = () => {
    document.documentElement.style.setProperty("--aperture-o", "0");
  };

  vessel.addEventListener("pointerdown", onVesselDown);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("pointerleave", onPointerLeave);
  vessel.addEventListener("click", onVesselClick);
  vessel.addEventListener("keydown", onVesselKey);

  const pspButtons = Array.from(document.querySelectorAll<HTMLElement>("[data-psp-btn]"));
  const pspTimeouts = new Set<number>();
  const pspCleanups: Array<() => void> = [];
  for (const btn of pspButtons) {
    const onBtnDown = (e: Event) => {
      e.stopPropagation();
      btn.classList.add("is-pressed");
      const id = window.setTimeout(() => {
        btn.classList.remove("is-pressed");
        pspTimeouts.delete(id);
      }, 140);
      pspTimeouts.add(id);
    };
    const onBtnClick = (e: Event) => e.stopPropagation();
    btn.addEventListener("pointerdown", onBtnDown);
    btn.addEventListener("click", onBtnClick);
    pspCleanups.push(() => {
      btn.removeEventListener("pointerdown", onBtnDown);
      btn.removeEventListener("click", onBtnClick);
    });
  }

  const readScroll = () => {
    const rect = runway.getBoundingClientRect();
    const span = Math.max(runway.offsetHeight - window.innerHeight, 1);
    const nextP = clamp(-rect.top / span, 0, 1);
    const now = performance.now();
    const dt = Math.max(now - lastScrollTime, 8);
    scrollVelocity = clamp(Math.abs(nextP - lastTargetP) / (dt / 1000), 0, 6);
    lastTargetP = nextP;
    lastScrollTime = now;
    targetP = nextP;
  };

  const renderAt = (p: number) => {
    const isMobile = window.innerWidth <= 520;
    const baseW = isMobile ? 320 : 520;
    const baseH = isMobile ? 360 : 420;
    const pspW = isMobile ? 316 : 520;
    const pspH = isMobile ? 168 : 244;

    const root = document.documentElement;
    root.style.setProperty("--psp-w", `${pspW}px`);
    root.style.setProperty("--psp-h", `${pspH}px`);
    root.style.setProperty("--scene-p", p.toFixed(4));

    if (wordmark) {
      const wt = smooth(clamp(p / 0.1, 0, 1));
      const sx = Math.max(1 - wt * 0.985, 0.015);
      wordmark.style.transform = `scaleX(${sx.toFixed(4)})`;
      wordmark.style.opacity = (1 - wt).toFixed(3);
      wordmark.style.visibility = wt < 0.99 ? "visible" : "hidden";
    }

    const v = sampleVessel(getKeyframes(isMobile), p);
    const padX = Math.max((baseW - v.w) / 2, 0);
    const padY = Math.max((baseH - v.h) / 2, 0);

    // Set on root so .vessel-stage::before sibling/parent receives the glow vars
    root.style.setProperty("--vy", `${v.y.toFixed(1)}px`);
    root.style.setProperty("--glow-o", (v.o * 0.9).toFixed(3));
    root.style.setProperty("--glow-s", (0.85 + Math.min(v.w / baseW, 1) * 0.25).toFixed(3));

    vessel.style.opacity = v.o.toFixed(3);
    vessel.style.transform = `translate3d(0, ${v.y.toFixed(1)}px, 0) scale(var(--press-s, 1))`;
    inner.style.clipPath = `inset(${padY.toFixed(1)}px ${padX.toFixed(1)}px ${padY.toFixed(1)}px ${padX.toFixed(1)}px round ${v.r.toFixed(1)}px)`;
    inner.style.backgroundColor = `rgba(${Math.round(v.bg[0])}, ${Math.round(v.bg[1])}, ${Math.round(v.bg[2])}, ${v.bg[3].toFixed(3)})`;
    inner.style.borderColor = `rgba(${Math.round(v.bd[0])}, ${Math.round(v.bd[1])}, ${Math.round(v.bd[2])}, ${v.bd[3].toFixed(3)})`;

    const oOrigin = windowOpacity(p, 0.0, 0.0, 0.06, 0.11);
    const oMusic = windowOpacity(p, 0.12, 0.17, 0.24, 0.3);
    const oConsole = windowOpacity(p, 0.3, 0.36, 0.44, 0.5);
    const oPersonal = windowOpacity(p, 0.5, 0.56, 0.64, 0.7);
    const oLedger = windowOpacity(p, 0.7, 0.76, 0.84, 0.9);
    const oArchive = windowOpacity(p, 0.88, 0.95, 1.0, 1.05);

    let nextHref = "";
    let nextLabel = "POSTLAIN Portal";
    if (oMusic > 0.45) {
      nextHref = "/artist/";
      nextLabel = "PostLain Artist";
    } else if (oConsole > 0.45 || oPersonal > 0.45) {
      nextHref = "/launcher/";
      nextLabel = "POSTLAIN Launcher";
    } else if (oLedger > 0.45) {
      nextHref = "/lostpain/";
      nextLabel = "LOSTPAIN";
    } else if (oArchive > 0.45) {
      nextHref = "/about/";
      nextLabel = "Archive";
    }

    if (nextHref !== activeHref) {
      activeHref = nextHref;
      vessel.setAttribute("aria-label", nextLabel);
    }
    vessel.classList.toggle("is-interactive", Boolean(activeHref));

    const nextStop = p < 0.11 ? 0 : p < 0.3 ? 1 : p < 0.5 ? 2 : p < 0.7 ? 3 : p < 0.88 ? 4 : 5;
    if (nextStop !== activeStop) {
      activeStop = nextStop;
      window.dispatchEvent(new CustomEvent("postlain:stop", { detail: { stop: activeStop, p } }));
      triggerRipplePulse(10, 360);
    }

    const tintKey =
      p < 0.12 ? "origin" : p < 0.3 ? "music" : p < 0.7 ? "deck" : p < 0.88 ? "ledger" : "archive";

    if (tintKey !== lastTintKey) {
      lastTintKey = tintKey;
      const rgb = TINTS[tintKey];
      root.style.setProperty("--glow-rgb", rgb.join(", "));
      window.dispatchEvent(new CustomEvent("postlain:tint", { detail: { rgb } }));
    }

    if (art) {
      art.style.opacity = oMusic.toFixed(3);
      art.style.transform = `scale(${(1.06 - oMusic * 0.06).toFixed(4)})`;
    }

    if (controls) {
      controls.style.opacity = oConsole.toFixed(3);
      controls.classList.toggle("is-live", oConsole > 0.45);
    }
    for (const s of shoulders) s.style.opacity = oConsole.toFixed(3);

    if (screen && screenMode) {
      screen.style.opacity = Math.max(oConsole, oPersonal).toFixed(3);
      screenMode.textContent = oPersonal >= oConsole ? "PERSONAL" : "CONSOLE";
    }

    if (fill) {
      fill.style.opacity = oLedger.toFixed(3);
      const fillT = smooth(clamp((p - 0.72) / 0.08, 0, 1));
      fill.style.transform = `scaleX(${fillT.toFixed(4)})`;
    }

    applyStaggeredCaption(caps.origin, oOrigin);
    applyStaggeredCaption(caps.music, oMusic);
    applyStaggeredCaption(caps.console, oConsole);
    applyStaggeredCaption(caps.personal, oPersonal);
    applyStaggeredCaption(caps.ledger, oLedger);
    applyStaggeredCaption(caps.archive, oArchive);
  };

  const ticker = () => {
    scrollVelocity *= 0.88;
    const dynamicGain = clamp(0.14 + scrollVelocity * 0.18, 0.14, 0.42);
    const diff = targetP - currentP;
    if (Math.abs(diff) >= 0.0005) {
      currentP += diff * dynamicGain;
      renderAt(currentP);
    } else if (currentP !== targetP) {
      currentP = targetP;
      renderAt(currentP);
    }
    rafId = requestAnimationFrame(ticker);
  };

  const choreoTimeouts = new Set<number>();
  const runChoreography = () => {
    initHeroLaserReveal();
    const root = document.documentElement;
    const tAmbient = window.setTimeout(() => {
      root.classList.add("is-ambient-ready");
      window.dispatchEvent(new CustomEvent("postlain:ambient-ready"));
      choreoTimeouts.delete(tAmbient);
    }, 260);
    choreoTimeouts.add(tAmbient);
    const tChrome = window.setTimeout(() => {
      root.classList.add("is-chrome-ready");
      window.dispatchEvent(new CustomEvent("postlain:chrome-ready"));
      choreoTimeouts.delete(tChrome);
    }, 480);
    choreoTimeouts.add(tChrome);
  };

  const onReady = () => runChoreography();

  const onGlobalKey = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.isContentEditable ||
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT")
    ) {
      return;
    }

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const nextStop = clamp(activeStop + (e.key === "ArrowDown" ? 1 : -1), 0, 5);
      const el = document.querySelector<HTMLElement>(`.snap-stop[data-stop="${nextStop}"]`);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "start",
        });
      }
      return;
    }

    if (e.key === "Enter" && activeHref && target === document.body) {
      e.preventDefault();
      onVesselClick();
    }
  };

  window.addEventListener("scroll", readScroll, { passive: true });
  window.addEventListener("resize", readScroll, { passive: true });
  window.addEventListener("postlain:ready", onReady, { once: true });
  window.addEventListener("keydown", onGlobalKey);

  if (document.documentElement.classList.contains("is-ready")) {
    runChoreography();
  }

  readScroll();
  currentP = targetP;
  renderAt(currentP);
  rafId = requestAnimationFrame(ticker);

  cleanupMain = () => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    if (pointerRafId !== null) cancelAnimationFrame(pointerRafId);
    for (const id of pspTimeouts) window.clearTimeout(id);
    pspTimeouts.clear();
    for (const id of choreoTimeouts) window.clearTimeout(id);
    choreoTimeouts.clear();
    for (const fn of pspCleanups) fn();
    window.removeEventListener("scroll", readScroll);
    window.removeEventListener("resize", readScroll);
    window.removeEventListener("postlain:ready", onReady);
    window.removeEventListener("keydown", onGlobalKey);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("pointerleave", onPointerLeave);
    vessel.removeEventListener("pointerdown", onVesselDown);
    vessel.removeEventListener("click", onVesselClick);
    vessel.removeEventListener("keydown", onVesselKey);
  };
}

document.addEventListener("astro:before-preparation", (e) => {
  const event = e as Event & { from?: URL; to?: URL };
  const fromPath = event.from?.pathname ?? window.location.pathname;
  const toPath = event.to?.pathname ?? "";
  const root = document.documentElement;
  if (toPath.startsWith("/about") && !fromPath.startsWith("/about")) {
    root.dataset.vt = "to-about";
    triggerRipplePulse(16, 380);
  } else if (fromPath.startsWith("/about") && !toPath.startsWith("/about")) {
    root.dataset.vt = "from-about";
    triggerRipplePulse(14, 380);
  } else {
    delete root.dataset.vt;
  }
});

document.addEventListener("astro:page-load", initMainPage);
document.addEventListener("astro:before-swap", () => {
  if (cleanupMain) {
    cleanupMain();
    cleanupMain = null;
  }
});
