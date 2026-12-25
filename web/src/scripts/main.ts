/*
 * POSTLAIN — Main Vessel Morph & Section 1 Laser Reveal (1:1 Port, Astro Lifecycle-Safe)
 */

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
    { p: 0.08, w: 2, h: isMobile ? 286 : 360, r: 1, bg: [242, 239, 233, 0.85], bd: [242, 239, 233, 0], y: -24, o: 1 },
    { p: 0.2, w: isMobile ? 286 : 360, h: isMobile ? 286 : 360, r: 2, bg: [20, 16, 15, 0.92], bd: [242, 239, 233, 0.22], y: -24, o: 1 },
    { p: 0.4, w: isMobile ? 316 : 520, h: isMobile ? 168 : 244, r: 32, bg: [18, 20, 24, 0.86], bd: [242, 239, 233, 0.36], y: -18, o: 1 },
    { p: 0.6, w: isMobile ? 204 : 236, h: isMobile ? 330 : 396, r: 34, bg: [18, 20, 24, 0.86], bd: [242, 239, 233, 0.34], y: -24, o: 1 },
    { p: 0.8, w: isMobile ? 304 : 520, h: 4, r: 0, bg: [242, 239, 233, 0.16], bd: [242, 239, 233, 0], y: 0, o: 1 },
    { p: 1.0, w: isMobile ? 268 : 340, h: isMobile ? 348 : 420, r: 4, bg: [222, 218, 208, 1], bd: [222, 218, 208, 0], y: 0, o: 1 },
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

  const lead = el.querySelector<HTMLElement>(".caption-title, .ledger-big, .archive-word");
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

  let activeHref = "";
  let rafId: number | null = null;
  let lastTintKey = "";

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
    if (activeHref) window.location.href = activeHref;
  };
  const onVesselKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onVesselClick();
    }
  };

  vessel.addEventListener("pointerdown", onVesselDown);
  window.addEventListener("pointerup", onPointerUp);
  vessel.addEventListener("click", onVesselClick);
  vessel.addEventListener("keydown", onVesselKey);

  const pspButtons = Array.from(document.querySelectorAll<HTMLElement>("[data-psp-btn]"));
  for (const btn of pspButtons) {
    btn.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      btn.classList.add("is-pressed");
      setTimeout(() => btn.classList.remove("is-pressed"), 140);
    });
    btn.addEventListener("click", (e) => e.stopPropagation());
  }

  const update = () => {
    rafId = null;
    const isMobile = window.innerWidth <= 520;
    const baseW = isMobile ? 320 : 520;
    const baseH = isMobile ? 360 : 420;
    const pspW = isMobile ? 316 : 520;
    const pspH = isMobile ? 168 : 244;

    const root = document.documentElement;
    root.style.setProperty("--psp-w", `${pspW}px`);
    root.style.setProperty("--psp-h", `${pspH}px`);

    const maxScroll = Math.max(runway.offsetHeight - window.innerHeight, 1);
    const p = clamp(window.scrollY / maxScroll, 0, 1);
    root.style.setProperty("--scene-p", p.toFixed(4));

    const sample = sampleVessel(getKeyframes(isMobile), p);
    const insetX = Math.max((baseW - sample.w) / 2, 0);
    const insetY = Math.max((baseH - sample.h) / 2, 0);

    vessel.style.setProperty("--vy", `${sample.y.toFixed(1)}px`);
    vessel.style.setProperty("--glow-o", (sample.o * 0.85).toFixed(3));
    vessel.style.setProperty("--glow-s", (0.88 + p * 0.24).toFixed(3));
    vessel.style.opacity = sample.o.toFixed(3);
    inner.style.clipPath = `inset(${insetY.toFixed(1)}px ${insetX.toFixed(1)}px ${insetY.toFixed(1)}px ${insetX.toFixed(1)}px round ${sample.r.toFixed(1)}px)`;
    inner.style.backgroundColor = `rgba(${sample.bg[0].toFixed(0)}, ${sample.bg[1].toFixed(0)}, ${sample.bg[2].toFixed(0)}, ${sample.bg[3].toFixed(3)})`;
    inner.style.borderColor = `rgba(${sample.bd[0].toFixed(0)}, ${sample.bd[1].toFixed(0)}, ${sample.bd[2].toFixed(0)}, ${sample.bd[3].toFixed(3)})`;

    let tintKey = "origin";
    if (p < 0.12) {
      activeHref = "";
    } else if (p < 0.32) {
      activeHref = "/artist/";
      tintKey = "music";
    } else if (p < 0.72) {
      activeHref = "/launcher/";
      tintKey = "deck";
    } else if (p < 0.88) {
      activeHref = "/lostpain/";
      tintKey = "ledger";
    } else {
      activeHref = "/about/";
      tintKey = "archive";
    }

    vessel.classList.toggle("is-interactive", Boolean(activeHref));

    if (tintKey !== lastTintKey) {
      lastTintKey = tintKey;
      const rgb = TINTS[tintKey];
      root.style.setProperty("--glow-rgb", rgb.join(", "));
      window.dispatchEvent(new CustomEvent("postlain:tint", { detail: { rgb } }));
    }

    if (art) art.style.opacity = windowOpacity(p, 0.14, 0.19, 0.25, 0.31).toFixed(3);

    const pspO = windowOpacity(p, 0.34, 0.39, 0.45, 0.5);
    if (controls) {
      controls.style.opacity = pspO.toFixed(3);
      controls.classList.toggle("is-live", pspO > 0.5);
    }
    for (const s of shoulders) s.style.opacity = pspO.toFixed(3);

    if (screen && screenMode) {
      const consoleO = windowOpacity(p, 0.32, 0.38, 0.46, 0.52);
      const personalO = windowOpacity(p, 0.52, 0.58, 0.66, 0.72);
      screen.style.opacity = Math.max(consoleO, personalO).toFixed(3);
      screenMode.textContent = personalO > consoleO ? "PERSONAL" : "CONSOLE";
    }

    applyStaggeredCaption(caps.origin, 1 - smooth(clamp(p / 0.1, 0, 1)));
    applyStaggeredCaption(caps.music, windowOpacity(p, 0.12, 0.18, 0.26, 0.32));
    applyStaggeredCaption(caps.console, windowOpacity(p, 0.32, 0.38, 0.46, 0.52));
    applyStaggeredCaption(caps.personal, windowOpacity(p, 0.52, 0.58, 0.66, 0.72));
    applyStaggeredCaption(caps.ledger, windowOpacity(p, 0.72, 0.78, 0.86, 0.92));
    applyStaggeredCaption(caps.archive, smooth(clamp((p - 0.88) / 0.1, 0, 1)));
  };

  const scheduleUpdate = () => {
    if (rafId === null) rafId = requestAnimationFrame(update);
  };

  const onReady = () => initHeroLaserReveal();

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  window.addEventListener("postlain:ready", onReady, { once: true });

  if (document.documentElement.classList.contains("is-ready")) {
    initHeroLaserReveal();
  }

  update();

  cleanupMain = () => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    window.removeEventListener("scroll", scheduleUpdate);
    window.removeEventListener("resize", scheduleUpdate);
    window.removeEventListener("postlain:ready", onReady);
    window.removeEventListener("pointerup", onPointerUp);
    vessel.removeEventListener("pointerdown", onVesselDown);
    vessel.removeEventListener("click", onVesselClick);
    vessel.removeEventListener("keydown", onVesselKey);
  };
}

document.addEventListener("astro:page-load", initMainPage);
document.addEventListener("astro:before-swap", () => {
  if (cleanupMain) {
    cleanupMain();
    cleanupMain = null;
  }
});
