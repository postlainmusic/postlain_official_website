import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

type ThemeMode = "light" | "dark";

interface AudioState {
  active: boolean;
  muted: boolean;
  ctxState: string;
  bgEnabled?: boolean;
  motionEnabled?: boolean;
}

declare global {
  interface Window {
    __POSTLAIN_AUDIO__?: {
      getState: () => AudioState;
      toggle: () => void;
      setLayer?: (layer: "bg" | "motion", enabled: boolean) => void;
      subscribe: (cb: (state: AudioState) => void) => () => void;
    };
    __POSTLAIN_INTRO_CHOICE__?: (withSound: boolean) => void;
  }
}

const THEME_STORAGE_KEY = "postlain_theme";

function getInitialTheme(): ThemeMode {
  if (typeof document !== "undefined") {
    const attr = document.documentElement.dataset.theme;
    if (attr === "light" || attr === "dark") return attr;
  }
  if (typeof window !== "undefined") {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch {
      // ignore storage errors
    }
  }
  return "dark";
}

function applyTheme(next: ThemeMode): void {
  document.documentElement.dataset.theme = next;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent("postlain:theme-change", { detail: next }));
}

function SpringSwitch({ checked, isLight }: { checked: boolean; isLight: boolean }) {
  return (
    <span
      aria-hidden="true"
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        width: "30px",
        height: "18px",
        padding: "2px",
        borderRadius: "999px",
        background: checked
          ? isLight
            ? "rgba(16, 19, 25, 0.88)"
            : "rgba(247, 248, 252, 0.9)"
          : isLight
            ? "rgba(16, 19, 25, 0.14)"
            : "rgba(247, 248, 252, 0.16)",
        transition: "background 0.28s ease",
        flexShrink: 0,
      }}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 520, damping: 32 }}
        style={{
          display: "block",
          width: "14px",
          height: "14px",
          borderRadius: "50%",
          marginLeft: checked ? "auto" : 0,
          background: checked
            ? isLight
              ? "#f7f8fc"
              : "#0b0d12"
            : isLight
              ? "rgba(16, 19, 25, 0.55)"
              : "rgba(247, 248, 252, 0.65)",
        }}
      />
    </span>
  );
}

export default function ResonanceControls() {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showChoice, setShowChoice] = useState(false);
  const [audio, setAudio] = useState<AudioState>({
    active: false,
    muted: false,
    ctxState: "suspended",
    bgEnabled: true,
    motionEnabled: true,
  });
  const soundWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkChoice = () => {
      const stage = document.querySelector("main");
      const phase = stage?.dataset.intro;
      setShowChoice(phase === "choice");
    };
    checkChoice();
    const timer = window.setTimeout(checkChoice, 60);
    const onChosen = () => setShowChoice(false);
    window.addEventListener("postlain:intro-choice", onChosen);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("postlain:intro-choice", onChosen);
    };
  }, []);

  const handleIntroChoice = useCallback((withSound: boolean) => {
    setShowChoice(false);
    window.__POSTLAIN_INTRO_CHOICE__?.(withSound);
  }, []);

  useEffect(() => {
    const initial = getInitialTheme();
    setTheme(initial);
    applyTheme(initial);

    const onThemeChange = (e: Event) => {
      const custom = e as CustomEvent<ThemeMode>;
      if (custom.detail === "light" || custom.detail === "dark") {
        setTheme(custom.detail);
      }
    };
    window.addEventListener("postlain:theme-change", onThemeChange);
    return () => window.removeEventListener("postlain:theme-change", onThemeChange);
  }, []);

  useEffect(() => {
    let unsub: (() => void) | undefined;

    const syncFromApi = () => {
      const api = window.__POSTLAIN_AUDIO__;
      if (!api) return false;
      setAudio(api.getState());
      if (!unsub) {
        unsub = api.subscribe((next) => setAudio(next));
      }
      return true;
    };

    const onAudioState = (e: Event) => {
      const custom = e as CustomEvent<AudioState>;
      if (custom.detail && typeof custom.detail.active === "boolean") {
        setAudio((prev) => ({ ...prev, ...custom.detail }));
      }
      if (!unsub) syncFromApi();
    };

    syncFromApi();
    window.addEventListener("postlain:audio-state", onAudioState);
    const timer = window.setTimeout(syncFromApi, 250);

    return () => {
      window.removeEventListener("postlain:audio-state", onAudioState);
      window.clearTimeout(timer);
      if (unsub) unsub();
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (soundWrapRef.current && !soundWrapRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const handleToggleTheme = useCallback(() => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  }, [theme]);

  const handleToggleLayer = useCallback((layer: "bg" | "motion") => {
    const api = window.__POSTLAIN_AUDIO__;
    if (!api) return;
    const current = api.getState();
    const currentVal = layer === "bg" ? current.bgEnabled !== false : current.motionEnabled !== false;
    if (api.setLayer) {
      api.setLayer(layer, !currentVal);
    }
    setAudio(api.getState());
  }, []);

  const isLight = theme === "light";
  const bgOn = audio.bgEnabled !== false;
  const motionOn = audio.motionEnabled !== false;
  const isPlaying = audio.active && !audio.muted && audio.ctxState === "running" && (bgOn || motionOn);

  const iconSurface = {
    border: isLight ? "1px solid rgba(16, 19, 25, 0.12)" : "1px solid rgba(247, 248, 252, 0.14)",
    background: isLight ? "rgba(245, 245, 247, 0.56)" : "rgba(10, 12, 18, 0.44)",
    color: isLight ? "#101319" : "#f7f8fc",
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
  };

  return (
    <>
      <AnimatePresence>
        {showChoice && (
          <motion.div
            className="intro-sound-choice"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 80,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "24px",
              pointerEvents: "auto",
              color: "#f2f3f5",
            }}
          >
            <motion.button
              type="button"
              onClick={() => handleIntroChoice(true)}
              whileHover={{ opacity: 1, scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              style={{
                background: "transparent",
                border: "none",
                color: "inherit",
                cursor: "pointer",
                fontSize: "11px",
                fontWeight: 500,
                letterSpacing: "0.28em",
                textIndent: "0.28em",
                textTransform: "uppercase",
                opacity: 0.78,
                padding: "14px 10px",
              }}
            >
              Sound
            </motion.button>
            <span
              aria-hidden="true"
              style={{
                width: "3px",
                height: "3px",
                borderRadius: "50%",
                background: "currentColor",
                opacity: 0.32,
              }}
            />
            <motion.button
              type="button"
              onClick={() => handleIntroChoice(false)}
              whileHover={{ opacity: 0.92, scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              style={{
                background: "transparent",
                border: "none",
                color: "inherit",
                cursor: "pointer",
                fontSize: "11px",
                fontWeight: 500,
                letterSpacing: "0.28em",
                textIndent: "0.28em",
                textTransform: "uppercase",
                opacity: 0.44,
                padding: "14px 10px",
              }}
            >
              Silent
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP LEFT: Minimal sound icon + icon-only spring toggle popover */}
      <div
        ref={soundWrapRef}
        className="resonance-controls resonance-controls--sound"
        style={{
          position: "fixed",
          left: "max(16px, 2.8vw)",
          top: "max(14px, env(safe-area-inset-top))",
          zIndex: 60,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: "8px",
          pointerEvents: "auto",
        }}
      >
        <motion.button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={isPlaying ? "Cài đặt âm thanh (đang bật)" : "Cài đặt âm thanh (đang tắt)"}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          transition={{ type: "spring", stiffness: 460, damping: 28 }}
          style={{
            ...iconSurface,
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "34px",
            height: "34px",
            padding: 0,
            borderRadius: "999px",
            cursor: "pointer",
            transition: "background 0.35s ease, color 0.35s ease, border-color 0.35s ease",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              position: "relative",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "2px",
              height: "12px",
              width: "14px",
            }}
          >
            {[0.45, 1, 0.7].map((baseScale, idx) => (
              <motion.span
                key={baseScale}
                animate={
                  isPlaying
                    ? {
                        scaleY: [baseScale, 1.15, 0.34, 0.92, baseScale],
                        opacity: 1,
                      }
                    : { scaleY: 0.24, opacity: 0.45 }
                }
                transition={
                  isPlaying
                    ? {
                        duration: 0.9 + idx * 0.16,
                        repeat: Number.POSITIVE_INFINITY,
                        ease: "easeInOut",
                        delay: idx * 0.08,
                      }
                    : { duration: 0.22, ease: "easeOut" }
                }
                style={{
                  display: "block",
                  width: "1.6px",
                  height: "12px",
                  borderRadius: "2px",
                  backgroundColor: "currentColor",
                  transformOrigin: "center",
                }}
              />
            ))}
          </span>
        </motion.button>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              role="menu"
              aria-label="Lớp âm thanh"
              initial={{ opacity: 0, y: -6, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 460, damping: 32 }}
              style={{
                ...iconSurface,
                borderRadius: "14px",
                padding: "8px 10px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              {/* Background audio toggle (icon + spring switch, no verbose text) */}
              <button
                type="button"
                role="menuitemcheckbox"
                aria-label="Âm nền"
                aria-checked={bgOn}
                onClick={() => handleToggleLayer("bg")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                  padding: "2px 0",
                  border: "none",
                  background: "transparent",
                  color: "inherit",
                  cursor: "pointer",
                }}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  style={{ opacity: bgOn ? 0.95 : 0.38, transition: "opacity 0.2s ease" }}
                >
                  <path d="M9 18V5l12-2v13" />
                  <circle cx="6" cy="18" r="3" />
                  <circle cx="18" cy="16" r="3" />
                </svg>
                <SpringSwitch checked={bgOn} isLight={isLight} />
              </button>

              {/* Motion audio toggle (icon + spring switch, no verbose text) */}
              <button
                type="button"
                role="menuitemcheckbox"
                aria-label="Âm chuyển động"
                aria-checked={motionOn}
                onClick={() => handleToggleLayer("motion")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                  padding: "2px 0",
                  border: "none",
                  background: "transparent",
                  color: "inherit",
                  cursor: "pointer",
                }}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  style={{ opacity: motionOn ? 0.95 : 0.38, transition: "opacity 0.2s ease" }}
                >
                  <circle cx="12" cy="12" r="2.5" />
                  <path d="M6.8 6.8a7.4 7.4 0 0 0 0 10.4" />
                  <path d="M17.2 6.8a7.4 7.4 0 0 1 0 10.4" />
                </svg>
                <SpringSwitch checked={motionOn} isLight={isLight} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* TOP RIGHT: Minimal light / dark icon */}
      <motion.button
        type="button"
        className="resonance-controls resonance-controls--theme"
        onClick={handleToggleTheme}
        aria-label={isLight ? "Chuyển sang chế độ tối" : "Chuyển sang chế độ sáng"}
        aria-pressed={isLight}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: "spring", stiffness: 460, damping: 28 }}
        style={{
          ...iconSurface,
          position: "fixed",
          right: "max(16px, 2.8vw)",
          top: "max(14px, env(safe-area-inset-top))",
          zIndex: 60,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "34px",
          height: "34px",
          padding: 0,
          borderRadius: "999px",
          cursor: "pointer",
          pointerEvents: "auto",
          transition: "background 0.35s ease, color 0.35s ease, border-color 0.35s ease",
        }}
      >
        <motion.svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          animate={{ rotate: isLight ? 0 : 90, scale: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 24 }}
        >
          {isLight ? (
            <>
              <circle cx="12" cy="12" r="4.2" />
              <line x1="12" y1="2.5" x2="12" y2="5" />
              <line x1="12" y1="19" x2="12" y2="21.5" />
              <line x1="4.9" y1="4.9" x2="6.7" y2="6.7" />
              <line x1="17.3" y1="17.3" x2="19.1" y2="19.1" />
              <line x1="2.5" y1="12" x2="5" y2="12" />
              <line x1="19" y1="12" x2="21.5" y2="12" />
              <line x1="4.9" y1="19.1" x2="6.7" y2="17.3" />
              <line x1="17.3" y1="6.7" x2="19.1" y2="4.9" />
            </>
          ) : (
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          )}
        </motion.svg>
      </motion.button>
    </>
  );
}
