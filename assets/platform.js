(() => {
  const root = document.documentElement;
  root.dataset.js = "1";

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const listeners = new Set();
  const analyticsHooks = new Set();
  let liveRegion = null;

  function ensureLiveRegion() {
    if (liveRegion) return liveRegion;
    liveRegion = document.createElement("div");
    liveRegion.className = "sr-only";
    liveRegion.setAttribute("aria-live", "polite");
    liveRegion.setAttribute("aria-atomic", "true");
    document.body?.appendChild(liveRegion);
    return liveRegion;
  }

  document.addEventListener("visibilitychange", () => {
    for (const cb of listeners) {
      try {
        cb(document.hidden);
      } catch (_) {}
    }
  });

  const api = {
    get reducedMotion() {
      return motionQuery.matches;
    },
    get hidden() {
      return document.hidden;
    },
    onVisibilityChange(cb) {
      if (typeof cb !== "function") return () => {};
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    observeOffscreen(el, cb) {
      if (!el || typeof cb !== "function" || !("IntersectionObserver" in window)) {
        return () => {};
      }
      const io = new IntersectionObserver(entries => {
        for (const entry of entries) cb(!entry.isIntersecting);
      });
      io.observe(el);
      return () => io.disconnect();
    },
    announce(message) {
      const region = ensureLiveRegion();
      if (!region) return;
      region.textContent = "";
      requestAnimationFrame(() => {
        region.textContent = String(message || "");
      });
    },
    registerAnalyticsHook(fn) {
      if (typeof fn !== "function") return () => {};
      analyticsHooks.add(fn);
      return () => analyticsHooks.delete(fn);
    },
    track(event, payload) {
      for (const fn of analyticsHooks) {
        try {
          fn(String(event || ""), payload && typeof payload === "object" ? { ...payload } : {});
        } catch (_) {}
      }
    },
    reportError(scope, code) {
      if (typeof console !== "undefined" && typeof console.warn === "function") {
        console.warn("[postlain]", String(scope || "app"), String(code || "error"));
      }
    }
  };

  Object.defineProperty(window, "POSTLAIN", {
    value: Object.freeze(api),
    configurable: false,
    writable: false
  });
})();
