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

const bareBtnStyle = {
  background: "transparent",
  border: "none",
  outline: "none",
  padding: 0,
  margin: 0,
  cursor: "pointer",
  color: "inherit",
  boxShadow: "none",
  WebkitTapHighlightColor: "transparent",
} as const;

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
      try {
        if (window.sessionStorage.getItem("postlain_entered") === "1") {
          setShowChoice(false);
          return;
        }
      } catch {}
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
    try {
      window.sessionStorage.setItem("postlain_entered", "1");
    } catch {}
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
    const currentVal =
      !current.muted && (layer === "bg" ? current.bgEnabled !== false : current.motionEnabled !== false);
    if (api.setLayer) {
      api.setLayer(layer, !currentVal);
    }
    setAudio(api.getState());
  }, []);

  const isLight = theme === "light";
  const bgOn = !audio.muted && audio.bgEnabled !== false;
  const motionOn = !audio.muted && audio.motionEnabled !== false;
  const isPlaying = audio.active && !audio.muted && audio.ctxState === "running" && (bgOn || motionOn);
  const fg = isLight ? "#101319" : "#f7f8fc";

  return (
    <>
      <AnimatePresence>
        {showChoice && (
          <motion.div
            className="intro-sound-choice"
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 0, transition: { duration: 0.55, ease: "easeInOut" } }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 80,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "24px",
              pointerEvents: "auto",
              color: "#f2f3f5",
            }}
          >
            <div
              style={{
                fontSize: "12px",
                fontWeight: 400,
                letterSpacing: "0.08em",
                opacity: 0.68,
                userSelect: "none",
              }}
            >
              Bạn muốn trải nghiệm thế nào?
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "44px",
              }}
            >
              {/* Mute icon */}
              <motion.button
                type="button"
                aria-label="Im lặng"
                onClick={() => handleIntroChoice(false)}
                whileHover={{ opacity: 1, scale: 1.12 }}
                whileTap={{ scale: 0.92 }}
                style={{
                  ...bareBtnStyle,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "44px",
                  height: "44px",
                  opacity: 0.5,
                }}
              >
                <span className="choice-wave" aria-hidden="true">
                  {Array.from({ length: 13 }, (_, i) => (
                    <i
                      key={String.fromCharCode(97 + i)}
                      style={
                        {
                          "--beat": i,
                          "--height": 2 + 8 * Math.sin((i * Math.PI) / 12),
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </span>
              </motion.button>

              {/* Sound icon */}
              <motion.button
                type="button"
                aria-label="Âm thanh"
                onClick={() => handleIntroChoice(true)}
                whileHover={{ opacity: 1, scale: 1.12 }}
                whileTap={{ scale: 0.92 }}
                style={{
                  ...bareBtnStyle,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "44px",
                  height: "44px",
                  opacity: 0.88,
                }}
              >
                <span className="choice-wave" aria-hidden="true">
                  {Array.from({ length: 13 }, (_, i) => (
                    <i
                      key={String.fromCharCode(97 + i)}
                      style={
                        {
                          "--beat": i,
                          "--height": 2 + 8 * Math.sin((i * Math.PI) / 12),
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        ref={soundWrapRef}
        className="resonance-controls resonance-controls--sound"
        data-open={menuOpen}
        style={{ color: fg }}
        initial={false}
        animate={{ width: menuOpen ? 96 : 44 }}
        transition={{ type: "spring", stiffness: 390, damping: 31 }}
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
            setMenuOpen(false);
          }
        }}
      >
        <AnimatePresence initial={false}>
          {menuOpen ? (
            <motion.div
              key="layers"
              className="sound-layers"
              initial={{ x: 36, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 42, opacity: 0 }}
              transition={{ type: "spring", stiffness: 440, damping: 32 }}
            >
              {(["bg", "motion"] as const).map((layer) => {
                const on = layer === "bg" ? bgOn : motionOn;
                return (
                  <motion.button
                    type="button"
                    key={layer}
                    aria-label={layer === "bg" ? "Âm nền" : "Âm chuyển động"}
                    aria-pressed={on}
                    whileTap={{ scale: 0.78 }}
                    whileHover={{ scale: 1.09 }}
                    onClick={() => handleToggleLayer(layer)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      {layer === "bg" ? (
                        <path d="M9 17V6l11-2v11M9 10l11-2M9 17a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0M20 15a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0" />
                      ) : (
                        <path d="M12 10.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 1 1 0-3M8 8a6 6 0 0 0 0 8m8-8a6 6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14" />
                      )}
                      <motion.path
                        d="M3 3L21 21"
                        initial={false}
                        animate={{ pathLength: on ? 0 : 1, opacity: on ? 0 : 1 }}
                        transition={{ duration: 0.21 }}
                        strokeWidth="2.3"
                      />
                    </svg>
                  </motion.button>
                );
              })}
            </motion.div>
          ) : (
            <motion.button
              key="open"
              className="sound-trigger"
              type="button"
              aria-label="Cài đặt âm thanh"
              aria-expanded={menuOpen}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              whileTap={{ scale: 0.84 }}
              onClick={() => setMenuOpen(true)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {[4, 9, 14, 19].map((x) => (
                  <motion.path
                    key={x}
                    d={`M${x} 4v16`}
                    animate={{ scaleY: isPlaying ? [0.32, 1, 0.32] : 0.32 }}
                    transition={{ repeat: isPlaying ? Infinity : 0, duration: 1.25, delay: x / 25 }}
                  />
                ))}
                {!isPlaying && <path d="M3 3L21 21" />}
              </svg>
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>

      <motion.button
        type="button"
        className="resonance-controls resonance-controls--theme"
        onClick={handleToggleTheme}
        aria-label={isLight ? "Chuyển sang chế độ tối" : "Chuyển sang chế độ sáng"}
        aria-pressed={isLight}
        whileHover={{ opacity: 1, scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        transition={{ type: "spring", stiffness: 460, damping: 28 }}
        style={{
          ...bareBtnStyle,
          position: "fixed",
          right: "max(10px, 2.5vw)",
          top: "max(8px, env(safe-area-inset-top))",
          zIndex: 60,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "44px",
          height: "44px",
          color: fg,
          opacity: 0.78,
          pointerEvents: "auto",
        }}
      >
        <motion.svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          animate={{ rotate: isLight ? 0 : 90, scale: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 24 }}
          style={{ width: "17px", height: "17px", display: "block" }}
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
