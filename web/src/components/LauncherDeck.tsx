import { AnimatePresence, motion, useReducedMotion, useSpring } from "motion/react";
import { useState } from "react";

type DeckMode = "console" | "personal";

interface SlotItem {
  tag: string;
  title: string;
  desc: string;
}

const SLOTS: readonly SlotItem[] = [
  {
    tag: "GAME",
    title: "Thư viện chính",
    desc: "Tầng ưu tiên cho tay cầm, hiển thị ngang rõ từ xa.",
  },
  {
    tag: "MEDIA",
    title: "Âm thanh & Video",
    desc: "Chuyển nhanh giữa các nguồn phát cục bộ.",
  },
  {
    tag: "EMULATOR",
    title: "Giả lập",
    desc: "Gom các profile tay cầm theo từng hệ máy.",
  },
  {
    tag: "SYSTEM",
    title: "Cấu hình máy",
    desc: "Không quảng cáo, không đè rác.",
  },
];

const SPRING_LAYOUT = { type: "spring" as const, stiffness: 360, damping: 32, mass: 0.9 };
const SPRING_DETENT = { type: "spring" as const, stiffness: 520, damping: 36, mass: 0.6 };

export default function LauncherDeck() {
  const reducedMotion = Boolean(useReducedMotion());
  const [mode, setMode] = useState<DeckMode>("console");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const aspectRatioValue = useSpring(mode === "console" ? 16 / 9 : 4 / 5, {
    stiffness: 260,
    damping: 30,
  });

  const handleModeChange = (next: DeckMode) => {
    setMode(next);
    aspectRatioValue.set(next === "console" ? 16 / 9 : 4 / 5);
  };

  const transition = reducedMotion ? { duration: 0 } : SPRING_LAYOUT;

  return (
    <div className="launcher-deck-island">
      <div className="deck-controls">
        <div className="mode-switch" role="tablist" aria-label="Chế độ hiển thị">
          {(["console", "personal"] as const).map((item) => {
            const isActive = mode === item;
            const label = item === "console" ? "Console" : "Personal";
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`mode-btn tap-target${isActive ? " is-active" : ""}`}
                onClick={() => handleModeChange(item)}
              >
                {isActive && (
                  <motion.span
                    layoutId="launcher-mode-indicator"
                    className="mode-btn__bg"
                    transition={reducedMotion ? { duration: 0 } : SPRING_DETENT}
                    aria-hidden="true"
                  />
                )}
                <span className="mode-btn__label">{label}</span>
              </button>
            );
          })}
        </div>

        <p className="mode-spec" aria-live="polite">
          {mode === "console"
            ? "NGANG / LANDSCAPE — Ưu tiên tay cầm"
            : "DỌC / PORTRAIT — Thao tác chạm"}
        </p>
      </div>

      <motion.section
        layout
        transition={transition}
        className="deck-stage"
        data-mode={mode}
        aria-label="Khả năng cốt lõi theo chế độ"
      >
        <div className="deck-stage__frame" aria-hidden="true">
          <span className="deck-stage__meta">
            {mode === "console" ? "ORIENTATION: LANDSCAPE" : "ORIENTATION: PORTRAIT"}
          </span>
          <span className="deck-stage__meta">
            {mode === "console" ? "INPUT: GAMEPAD" : "INPUT: TOUCH"}
          </span>
        </div>

        <div className="deck-stage__grid">
          {SLOTS.map((slot, i) => {
            const isSelected = selectedIndex === i;
            return (
              <motion.button
                key={slot.tag}
                type="button"
                layout
                transition={transition}
                className={`deck-slot${isSelected ? " is-selected" : ""}`}
                aria-pressed={isSelected}
                onClick={() => setSelectedIndex(i)}
                whileTap={reducedMotion ? undefined : { scale: 0.985 }}
              >
                {isSelected && (
                  <motion.span
                    layoutId="deck-slot-accent"
                    className="deck-slot__accent"
                    transition={reducedMotion ? { duration: 0 } : SPRING_DETENT}
                    aria-hidden="true"
                  />
                )}
                <span className="deck-slot__tag">{slot.tag}</span>
                <h2 className="deck-slot__title">{slot.title}</h2>
                <p className="deck-slot__desc">{slot.desc}</p>
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.p
            key={`${mode}-${selectedIndex}`}
            className="deck-stage__caption"
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={reducedMotion ? { duration: 0 } : { duration: 0.22 }}
          >
            {SLOTS[selectedIndex].tag} — {SLOTS[selectedIndex].desc}
          </motion.p>
        </AnimatePresence>
      </motion.section>

      <section className="download-box" aria-label="Tải bản Android">
        <motion.a
          className="cartridge tap-target"
          href="https://launcher.postlain.com/download"
          whileHover={reducedMotion ? undefined : { y: -2 }}
          whileTap={reducedMotion ? undefined : { scale: 0.985 }}
          transition={reducedMotion ? { duration: 0 } : SPRING_DETENT}
        >
          <span className="cartridge__arch">ANDROID / ARM64</span>
          <span className="cartridge__status">Kiểm tra bản phát hành &amp; tải ↗</span>
        </motion.a>
        <p className="cartridge-note">
          Bản preview đang phát triển. Hash SHA-256 được khóa theo từng release trên R2.
        </p>
      </section>
    </div>
  );
}
