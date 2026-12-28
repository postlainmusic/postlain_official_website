import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";

type ThemeMode = "light" | "dark";

interface AudioState {
  active: boolean;
  muted: boolean;
  ctxState: string;
}

declare global {
  interface Window {
    __POSTLAIN_AUDIO__?: {
      getState: () => AudioState;
      toggle: () => void;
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
  const [audio, setAudio] = useState<AudioState>({
    active: false,
    muted: false,
    ctxState: "suspended",
  });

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
        setAudio(custom.detail);
      }
      if (!unsub) {
        syncFromApi();
      }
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

  const handleToggleTheme = useCallback(() => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  }, [theme]);

  const handleToggleSound = useCallback(() => {
    const api = window.__POSTLAIN_AUDIO__;
    if (api) {
      api.toggle();
      setAudio(api.getState());
    }
  }, []);

  const isPlaying = audio.active && !audio.muted && audio.ctxState === "running";
  const isLight = theme === "light";

  return (
    // biome-ignore lint/a11y/useSemanticElements: control pill uses div role="group" instead of fieldset to avoid default fieldset styles
    <div
      role="group"
      className="resonance-controls"
      aria-label="Điều khiển giao diện"
      style={{
        position: "fixed",
        right: "max(18px, 3vw)",
        bottom: "max(16px, env(safe-area-inset-bottom))",
        zIndex: 50,
        display: "inline-flex",
        alignItems: "center",
        gap: "2px",
        padding: "4px",
        borderRadius: "999px",
        border: isLight
          ? "1px solid rgba(16, 19, 25, 0.14)"
          : "1px solid rgba(247, 248, 252, 0.16)",
        background: isLight ? "rgba(245, 245, 247, 0.62)" : "rgba(10, 12, 18, 0.54)",
        color: isLight ? "#101319" : "#f7f8fc",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        boxShadow: isLight ? "0 8px 28px rgba(16, 19, 25, 0.08)" : "0 8px 28px rgba(0, 0, 0, 0.32)",
        pointerEvents: "auto",
        transition:
          "opacity 0.5s ease, background 0.35s ease, color 0.35s ease, border-color 0.35s ease",
      }}
    >
      <motion.button
        type="button"
        onClick={handleToggleSound}
        aria-label={isPlaying ? "Tắt âm thanh" : "Bật âm thanh"}
        aria-pressed={isPlaying}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: "spring", stiffness: 420, damping: 28 }}
        style={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "40px",
          height: "40px",
          minWidth: "40px",
          minHeight: "40px",
          padding: 0,
          borderRadius: "999px",
          color: "inherit",
          background: "transparent",
          border: "none",
          cursor: "pointer",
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
      </motion.button>

      <span
        aria-hidden="true"
        style={{
          width: "1px",
          height: "16px",
          backgroundColor: "currentColor",
          opacity: 0.16,
        }}
      />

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
          width: "40px",
          height: "40px",
          minWidth: "40px",
          minHeight: "40px",
          padding: 0,
          borderRadius: "999px",
          color: "inherit",
          background: "transparent",
          border: "none",
          cursor: "pointer",
        }}
      >
        <motion.svg
          width="17"
          height="17"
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
  );
}
