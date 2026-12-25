/*
 * POSTLAIN — Locked 6-Scene Move-Then-Morph Engine (Astro Lifecycle-Safe, Idle-Pausing)
 */

const clamp = (v: number, a: number, b: number): number => Math.min(Math.max(v, a), b);
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const smooth = (t: number): number => t * t * (3 - 2 * t);
const win = (p: number, c: number, r = 0.44): number =>
  smooth(clamp(1 - Math.abs(p - c) / r, 0, 1));

interface Frame {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
}

function getFrames(w: number): Frame[] {
  const m = w <= 600;
  return [
    { x: 0.5, y: 0.5, w: 12, h: 12, r: 999 },
    { x: m ? 0.64 : 0.66, y: m ? 0.36 : 0.46, w: m ? 196 : 272, h: m ? 196 : 272, r: 999 },
    {
      x: m ? 0.48 : 0.5,
      y: m ? 0.56 : 0.56,
      w: m ? Math.min(w * 0.9, 344) : 420,
      h: m ? 198 : 226,
      r: 44,
    },
    { x: m ? 0.34 : 0.32, y: m ? 0.48 : 0.5, w: m ? 174 : 208, h: m ? 330 : 394, r: 38 },
    { x: m ? 0.66 : 0.66, y: m ? 0.38 : 0.42, w: m ? 172 : 216, h: m ? 158 : 198, r: 999 },
    { x: m ? 0.36 : 0.36, y: m ? 0.56 : 0.56, w: m ? 148 : 190, h: m ? 148 : 190, r: 999 },
  ];
}

let cleanupMain: (() => void) | null = null;

function initHeroLaserReveal(): void {
  const svg = document.querySelector<SVGSVGElement>(".origin-svg");
  if (!svg || svg.dataset.revealed === "1") return;
  svg.dataset.revealed = "1";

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

  const onReady = () => initHeroLaserReveal();
  window.addEventListener("postlain:ready", onReady, { once: true });
  if (document.documentElement.classList.contains("is-ready")) {
    initHeroLaserReveal();
  }

  const runway = document.getElementById("morph-runway");
  const originWrap = document.getElementById("origin-wrap");
  const letterPaths = Array.from(document.querySelectorAll<SVGPathElement>(".origin-svg path"));
  const objAnchor = document.getElementById("obj-anchor");
  const morphCore = document.getElementById("morph-core");
  const vinylDisc = document.getElementById("vinyl-disc");
  const tonearmRig = document.getElementById("tonearm-rig");
  if (!runway || !objAnchor || !morphCore) return;

  const layers = {
    vinyl: document.getElementById("l-vinyl"),
    console: document.getElementById("l-console"),
    phone: document.getElementById("l-phone"),
    heart: document.getElementById("l-heart"),
    coin: document.getElementById("l-coin"),
    star: document.getElementById("l-star"),
  };

  const big = [1, 2, 3, 4, 5].map((i) => document.getElementById(`big${i}`));
  const sm = [1, 2, 3, 4, 5].map((i) => document.getElementById(`sm${i}`));
  const opts = Array.from(document.querySelectorAll<HTMLButtonElement>(".console-opt"));
  const actButtons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-act]"));

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let targetP = 0;
  let curP = 0;
  let rafId: number | null = null;
  let menuIdx = 0;

  const syncMenu = (i: number) => {
    menuIdx = (i + opts.length) % Math.max(opts.length, 1);
    opts.forEach((el, k) => el.classList.toggle("is-selected", k === menuIdx));
  };

  const confirmMenu = () => {
    const href = opts[menuIdx]?.dataset.href;
    if (href) window.location.href = href;
  };

  const readScroll = () => {
    const maxScroll = Math.max(runway.offsetHeight - window.innerHeight, 1);
    targetP = clamp(window.scrollY / maxScroll, 0, 1) * 5;
    if (rafId === null) rafId = requestAnimationFrame(tick);
  };

  const render = (p: number) => {
    const W = window.innerWidth;
    const H = window.innerHeight;
    document.documentElement.style.setProperty("--scene-p", (p / 5).toFixed(4));

    const conv = smooth(clamp(p / 0.44, 0, 1));
    const mid = (letterPaths.length - 1) / 2;
    letterPaths.forEach((el, idx) => {
      const pull = (mid - idx) * 62 * conv;
      el.style.transform = `translate(${pull.toFixed(1)}px, 0) scale(${lerp(1, 0.16, conv).toFixed(3)})`;
    });
    if (originWrap) {
      originWrap.style.opacity = (
        conv > 0.92 ? 0 : 1 - smooth(clamp((conv - 0.72) / 0.22, 0, 1))
      ).toFixed(3);
    }

    const frames = getFrames(W);
    const i0 = Math.min(Math.floor(p), 4);
    const i1 = i0 + 1;
    const segT = p - i0;
    const moveT = smooth(clamp(segT / 0.45, 0, 1));
    const morphT = smooth(clamp((segT - 0.45) / 0.55, 0, 1));
    const a = frames[i0];
    const b = frames[i1];

    const cx = W * lerp(a.x, b.x, moveT);
    let cy = H * lerp(a.y, b.y, moveT);
    if (p >= 4 && p <= 5) {
      cy += Math.sin(smooth(clamp((p - 4.2) / 0.5, 0, 1)) * Math.PI) * (H * 0.14);
    }

    objAnchor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    morphCore.style.width = `${lerp(a.w, b.w, morphT).toFixed(1)}px`;
    morphCore.style.height = `${lerp(a.h, b.h, morphT).toFixed(1)}px`;
    morphCore.style.borderRadius = `${lerp(a.r, b.r, morphT).toFixed(1)}px`;

    if (p < 0.92) {
      const dotIn = smooth(clamp((p - 0.18) / 0.24, 0, 1));
      const seedMix = smooth(clamp((p - 0.46) / 0.44, 0, 1));
      morphCore.style.background = `rgba(242, 239, 233, ${(dotIn * (1 - seedMix)).toFixed(3)})`;
      morphCore.style.boxShadow = `0 0 ${(28 * (1 - seedMix)).toFixed(1)}px rgba(242, 239, 233, ${(0.8 * dotIn * (1 - seedMix)).toFixed(3)})`;
    } else {
      morphCore.style.background = "transparent";
      morphCore.style.boxShadow = "none";
    }

    const oVinyl =
      p < 1 ? smooth(clamp((p - 0.48) / 0.48, 0, 1)) : 1 - smooth(clamp((p - 1.32) / 0.42, 0, 1));
    const oCon = win(p, 2, 0.5);
    const oPhone = win(p, 3, 0.5);
    const oHeart = win(p, 4, 0.44);
    const oCoin = p > 4.2 && p < 4.82 ? Math.sin(clamp((p - 4.2) / 0.62, 0, 1) * Math.PI) : 0;
    const oStar = p > 4.58 ? smooth(clamp((p - 4.58) / 0.36, 0, 1)) : 0;

    if (layers.vinyl) layers.vinyl.style.opacity = oVinyl.toFixed(3);
    vinylDisc?.classList.toggle("is-spinning", oVinyl > 0.2 && !reduced);
    if (tonearmRig) tonearmRig.style.transform = `rotate(${lerp(-18, 6, oVinyl).toFixed(1)}deg)`;

    if (layers.console) {
      layers.console.style.opacity = oCon.toFixed(3);
      layers.console.style.pointerEvents = oCon > 0.6 ? "auto" : "none";
    }
    if (layers.phone) {
      layers.phone.style.opacity = oPhone.toFixed(3);
      layers.phone.style.pointerEvents = oPhone > 0.6 ? "auto" : "none";
    }
    if (layers.heart) layers.heart.style.opacity = oHeart.toFixed(3);
    if (layers.coin) {
      layers.coin.style.opacity = oCoin.toFixed(3);
      layers.coin.style.transform = `rotateY(${((p - 4.2) * 540).toFixed(0)}deg)`;
    }
    if (layers.star) layers.star.style.opacity = oStar.toFixed(3);

    big.forEach((el, idx) => {
      if (!el) return;
      const beat = idx + 1;
      el.style.opacity = (beat === 5 ? oStar : win(p, beat, 0.5)).toFixed(3);
    });
    sm.forEach((el, idx) => {
      if (!el) return;
      const beat = idx + 1;
      const op = beat === 5 ? oStar : win(p, beat, 0.5);
      el.style.opacity = op.toFixed(3);
      el.style.pointerEvents = op > 0.5 ? "auto" : "none";
    });
  };

  const tick = () => {
    const diff = targetP - curP;
    if (reduced || Math.abs(diff) < 0.001) {
      curP = targetP;
      render(curP);
      rafId = null;
      return;
    }
    curP += diff * 0.16;
    render(curP);
    rafId = requestAnimationFrame(tick);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (Math.round(targetP) === 2) {
      if (e.key === "ArrowUp") {
        e.preventDefault();
        syncMenu(menuIdx - 1);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        syncMenu(menuIdx + 1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        confirmMenu();
      }
    }
  };

  const onVisibility = () => {
    if (document.hidden && rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const optCleanups = opts.map((el, k) => {
    const fn = () => {
      syncMenu(k);
      confirmMenu();
    };
    el.addEventListener("click", fn);
    return () => el.removeEventListener("click", fn);
  });

  const actCleanups = actButtons.map((btn) => {
    const fn = (e: Event) => {
      e.stopPropagation();
      const act = btn.dataset.act;
      if (act === "up") syncMenu(menuIdx - 1);
      else if (act === "down") syncMenu(menuIdx + 1);
      else confirmMenu();
    };
    btn.addEventListener("click", fn);
    return () => btn.removeEventListener("click", fn);
  });

  window.addEventListener("scroll", readScroll, { passive: true });
  window.addEventListener("resize", readScroll, { passive: true });
  window.addEventListener("keydown", onKeyDown);
  document.addEventListener("visibilitychange", onVisibility);

  readScroll();
  curP = targetP;
  render(curP);

  cleanupMain = () => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    window.removeEventListener("scroll", readScroll);
    window.removeEventListener("resize", readScroll);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("postlain:ready", onReady);
    document.removeEventListener("visibilitychange", onVisibility);
    for (const fn of optCleanups) fn();
    for (const fn of actCleanups) fn();
  };
}

document.addEventListener("astro:page-load", initMainPage);
document.addEventListener("astro:before-swap", () => {
  if (cleanupMain) {
    cleanupMain();
    cleanupMain = null;
  }
});
