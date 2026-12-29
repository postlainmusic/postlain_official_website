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

export default function ResonanceControls() {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [menuOpen, setMenuOpen] = useState(false);
  const [audio, setAudio] = useState<AudioState>({
    active: false,
    muted: false,
    ctxState: "suspended",
    bgEnabled: true,
    motionEnabled: true,
  });
  const soundWrapRef = useRef<HTMLDivElement>(null);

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

  const handleToggleSoundMaster = useCallback(() => {
    const api = window.__POSTLAIN_AUDIO__;
    if (api) {
      api.toggle();
      setAudio(api.getState());
    }
  }, []);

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

  const pillSurface = {
    border: isLight ? "1px solid rgba(16, 19, 25, 0.14)" : "1px solid rgba(247, 248, 252, 0.16)",
    background: isLight ? "rgba(245, 245, 247, 0.68)" : "rgba(10, 12, 18, 0.58)",
    color: isLight ? "#101319" : "#f7f8fc",
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
    boxShadow: isLight ? "0 8px 28px rgba(16, 19, 25, 0.08)" : "0 8px 28px rgba(0, 0, 0, 0.34)",
  };

  return (
    <>
      {/* TOP LEFT: Sound control + reactive layer menu */}
      <div
        ref={soundWrapRef}
        className="resonance-controls resonance-controls--sound"
        style={{
          position: "fixed",
          left: "max(16px, 3vw)",
          top: "max(14px, env(safe-area-inset-top))",
          zIndex: 60,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: "8px",
          pointerEvents: "auto",
        }}
      >
        <div
          role="group"
          aria-label="Điều khiển âm thanh"
          style={{
            ...pillSurface,
            display: "inline-flex",
            alignItems: "center",
            borderRadius: "999px",
            padding: "2px",
            transition: "background 0.35s ease, color 0.35s ease, border-color 0.35s ease",
          }}
        >
          <motion.button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Mở menu âm thanh"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            style={{
              position: "relative",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              minWidth: "44px",
              minHeight: "44px",
              padding: "0 14px",
              borderRadius: "999px",
              color: "inherit",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              fontSize: "11px",
              fontWeight: 500,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            <span
              aria-hidden="true"
              style={{
                position: "relative",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "2.5px",
                height: "14px",
                width: "18px",
              }}
            >
              {[0.5, 1, 0.72, 0.42].map((baseScale, idx) => (
                <motion.span
                  key={baseScale}
                  animate={
                    isPlaying
                      ? {
                          scaleY: [baseScale, 1.15, 0.38, 0.92, baseScale],
                          opacity: 1,
                        }
                      : { scaleY: 0.22, opacity: 0.55 }
                  }
                  transition={
                    isPlaying
                      ? {
                          duration: 0.95 + idx * 0.14,
                          repeat: Number.POSITIVE_INFINITY,
                          ease: "easeInOut",
                          delay: idx * 0.08,
                        }
                      : { duration: 0.25, ease: "easeOut" }
                  }
                  style={{
                    display: "block",
                    width: "2px",
                    height: "14px",
                    borderRadius: "2px",
                    backgroundColor: "currentColor",
                    transformOrigin: "center",
                  }}
                />
              ))}
              {!isPlaying && (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  aria-hidden="true"
                  style={{ position: "absolute", inset: "-2px 0 0 0", pointerEvents: "none" }}
                >
                  <line
                    x1="3"
                    y1="15"
                    x2="15"
                    y2="3"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                </svg>
              )}
            </span>
            <span>{isPlaying ? "Sound" : "Muted"}</span>
          </motion.button>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              role="menu"
              aria-label="Cài đặt lớp âm thanh"
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              style={{
                ...pillSurface,
                minWidth: "212px",
                borderRadius: "18px",
                padding: "8px",
                display: "flex",
                flexDirection: "column",
                gap: "4px",
              }}
            >
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={!audio.muted}
                onClick={handleToggleSoundMaster}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  minHeight: "40px",
                  padding: "0 12px",
                  borderRadius: "12px",
                  border: "none",
                  background: !audio.muted
                    ? isLight
                      ? "rgba(16, 19, 25, 0.08)"
                      : "rgba(247, 248, 252, 0.12)"
                    : "transparent",
                  color: "inherit",
                  cursor: "pointer",
                  fontSize: "12px",
                  letterSpacing: "0.06em",
                  textAlign: "left",
                }}
              >
                <span>Âm thanh tổng</span>
                <span style={{ opacity: !audio.muted ? 1 : 0.45, fontSize: "11px" }}>
                  {!audio.muted ? "BẬT" : "TẮT"}
                </span>
              </button>

              <span
                aria-hidden="true"
                style={{
                  height: "1px",
                  margin: "2px 8px",
                  backgroundColor: "currentColor",
                  opacity: 0.12,
                }}
              />

              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={bgOn}
                onClick={() => handleToggleLayer("bg")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  minHeight: "40px",
                  padding: "0 12px",
                  borderRadius: "12px",
                  border: "none",
                  background: bgOn
                    ? isLight
                      ? "rgba(16, 19, 25, 0.06)"
                      : "rgba(247, 248, 252, 0.09)"
                    : "transparent",
                  color: "inherit",
                  cursor: "pointer",
                  fontSize: "12px",
                  letterSpacing: "0.04em",
                  textAlign: "left",
                }}
              >
                <span>Âm nền</span>
                <span style={{ opacity: bgOn ? 1 : 0.45, fontSize: "11px" }}>
                  {bgOn ? "BẬT" : "TẮT"}
                </span>
              </button>

              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={motionOn}
                onClick={() => handleToggleLayer("motion")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  minHeight: "40px",
                  padding: "0 12px",
                  borderRadius: "12px",
                  border: "none",
                  background: motionOn
                    ? isLight
                      ? "rgba(16, 19, 25, 0.06)"
                      : "rgba(247, 248, 252, 0.09)"
                    : "transparent",
                  color: "inherit",
                  cursor: "pointer",
                  fontSize: "12px",
                  letterSpacing: "0.04em",
                  textAlign: "left",
                }}
              >
                <span>Âm chuyển động</span>
                <span style={{ opacity: motionOn ? 1 : 0.45, fontSize: "11px" }}>
                  {motionOn ? "BẬT" : "TẮT"}
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* TOP RIGHT: Light / Dark toggle */}
      <div
        role="group"
        className="resonance-controls resonance-controls--theme"
        aria-label="Chuyển giao diện sáng tối"
        style={{
          ...pillSurface,
          position: "fixed",
          right: "max(16px, 3vw)",
          top: "max(14px, env(safe-area-inset-top))",
          zIndex: 60,
          display: "inline-flex",
          alignItems: "center",
          borderRadius: "999px",
          padding: "2px",
          pointerEvents: "auto",
          transition: "background 0.35s ease, color 0.35s ease, border-color 0.35s ease",
        }}
      >
        <motion.button
          type="button"
          onClick={handleToggleTheme}
          aria-label={isLight ? "Chuyển sang chế độ tối" : "Chuyển sang chế độ sáng"}
          aria-pressed={isLight}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: "spring", stiffness: 420, damping: 28 }}
          style={{
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "44px",
            height: "44px",
            minWidth: "44px",
            minHeight: "44px",
            padding: 0,
            borderRadius: "999px",
            color: "inherit",
            background: "transparent",
            border: "none",
            cursor: "pointer",
          }}
        >
          <motion.svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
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
      </div>
    </>
  );
}
