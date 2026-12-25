/*
 * POSTLAIN — Main Vessel Morph & Section 1 Laser Reveal (Astro Lifecycle-Safe)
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

  const STAGGER_MS = 78;
  const TRACE_MS = 760;

  for (const p of paths) {
    p.style.fillOpacity = "0";
    p.style.transition = "fill-opacity 520ms cubic-bezier(0.16, 1, 0.3, 1)";
  }

  paths.forEach((p, idx) => {
    const delay = idx * STAGGER_MS;
    window.setTimeout(() => {
      p.style.fillOpacity = "1";
    }, delay + TRACE_MS * 0.65);
  });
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
  if (!runway || !vessel || !inner) return;

  const caps = {
    origin: document.getElementById("cap-origin"),
    music: document.getElementById("cap-music"),
    console: document.getElementById("cap-console"),
    personal: document.getElementById("cap-personal"),
    ledger: document.getElementById("cap-ledger"),
    archive: document.getElementById("cap-archive"),
  };

  let rafId: number | null = null;

  const update = () => {
    rafId = null;
    const isMobile = window.innerWidth <= 520;
    const baseW = isMobile ? 320 : 520;
    const baseH = isMobile ? 360 : 420;
    const maxScroll = Math.max(runway.offsetHeight - window.innerHeight, 1);
    const p = clamp(window.scrollY / maxScroll, 0, 1);

    document.documentElement.style.setProperty("--scene-p", p.toFixed(4));

    const sample = sampleVessel(getKeyframes(isMobile), p);
    const insetX = Math.max((baseW - sample.w) / 2, 0);
    const insetY = Math.max((baseH - sample.h) / 2, 0);

    vessel.style.setProperty("--vy", `${sample.y.toFixed(1)}px`);
    vessel.style.opacity = sample.o.toFixed(3);
    inner.style.clipPath = `inset(${insetY.toFixed(1)}px ${insetX.toFixed(1)}px ${insetY.toFixed(1)}px ${insetX.toFixed(1)}px round ${sample.r.toFixed(1)}px)`;
    inner.style.backgroundColor = `rgba(${sample.bg[0].toFixed(0)}, ${sample.bg[1].toFixed(0)}, ${sample.bg[2].toFixed(0)}, ${sample.bg[3].toFixed(3)})`;
    inner.style.borderColor = `rgba(${sample.bd[0].toFixed(0)}, ${sample.bd[1].toFixed(0)}, ${sample.bd[2].toFixed(0)}, ${sample.bd[3].toFixed(3)})`;

    if (art) art.style.opacity = windowOpacity(p, 0.14, 0.19, 0.25, 0.31).toFixed(3);
    if (controls) controls.style.opacity = windowOpacity(p, 0.34, 0.39, 0.45, 0.5).toFixed(3);

    if (caps.origin) caps.origin.style.opacity = (1 - smooth(clamp(p / 0.1, 0, 1))).toFixed(3);
    if (caps.music) caps.music.style.opacity = windowOpacity(p, 0.12, 0.18, 0.26, 0.32).toFixed(3);
    if (caps.console) caps.console.style.opacity = windowOpacity(p, 0.32, 0.38, 0.46, 0.52).toFixed(3);
    if (caps.personal) caps.personal.style.opacity = windowOpacity(p, 0.52, 0.58, 0.66, 0.72).toFixed(3);
    if (caps.ledger) caps.ledger.style.opacity = windowOpacity(p, 0.72, 0.78, 0.86, 0.92).toFixed(3);
    if (caps.archive) caps.archive.style.opacity = smooth(clamp((p - 0.88) / 0.1, 0, 1)).toFixed(3);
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
  };
}

document.addEventListener("astro:page-load", initMainPage);
document.addEventListener("astro:before-swap", () => {
  if (cleanupMain) {
    cleanupMain();
    cleanupMain = null;
  }
});
