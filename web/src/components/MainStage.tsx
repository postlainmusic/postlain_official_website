import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { type KeyboardEvent, type PointerEvent, useCallback, useEffect, useState } from "react";

const STOPS = [
  { index: 0, code: "01", label: "Điểm dừng 1" },
  { index: 1, code: "02", label: "Điểm dừng 2" },
  { index: 2, code: "03", label: "Điểm dừng 3" },
  { index: 3, code: "04", label: "Điểm dừng 4" },
  { index: 4, code: "05", label: "Điểm dừng 5" },
  { index: 5, code: "06", label: "Điểm dừng 6" },
] as const;

interface DetentButtonProps {
  index: number;
  code: string;
  label: string;
  isActive: boolean;
  onSelect: (index: number) => void;
  onKeyNav: (e: KeyboardEvent<HTMLButtonElement>, index: number) => void;
  reducedMotion: boolean;
}

function DetentButton({
  index,
  code,
  label,
  isActive,
  onSelect,
  onKeyNav,
  reducedMotion,
}: DetentButtonProps) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 420, damping: 28, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 420, damping: 28, mass: 0.45 });

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    rawX.set(dx * 0.22);
    rawY.set(dy * 0.22);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.button
      type="button"
      className={`detent-btn${isActive ? " is-active" : ""}`}
      aria-label={label}
      aria-current={isActive ? "step" : undefined}
      style={reducedMotion ? undefined : { x, y }}
      whileTap={reducedMotion ? undefined : { scale: 0.88 }}
      transition={{ type: "spring", stiffness: 520, damping: 32 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={() => onSelect(index)}
      onKeyDown={(e) => onKeyNav(e, index)}
    >
      <span className="detent-tick" aria-hidden="true" />
      <span className="detent-code" aria-hidden="true">
        {code}
      </span>
    </motion.button>
  );
}

export default function MainStage() {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeStop, setActiveStop] = useState(0);

  useEffect(() => {
    const rawP = getComputedStyle(document.documentElement).getPropertyValue("--scene-p").trim();
    const p = Number.parseFloat(rawP);
    if (Number.isFinite(p)) {
      const initialStop = p < 0.11 ? 0 : p < 0.3 ? 1 : p < 0.5 ? 2 : p < 0.7 ? 3 : p < 0.88 ? 4 : 5;
      setActiveStop(initialStop);
    }

    const onStop = (e: Event) => {
      const detail = (e as CustomEvent<{ stop?: number }>).detail;
      if (typeof detail?.stop === "number") {
        setActiveStop(Math.max(0, Math.min(STOPS.length - 1, detail.stop)));
      }
    };
    window.addEventListener("postlain:stop", onStop);
    return () => window.removeEventListener("postlain:stop", onStop);
  }, []);

  const jumpToStop = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(STOPS.length - 1, index));
      const target = document.querySelector<HTMLElement>(`.snap-stop[data-stop="${clamped}"]`);
      if (!target) return;
      target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
      setActiveStop(clamped);
    },
    [reducedMotion],
  );

  const handleKeyNav = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        jumpToStop(index + 1);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        jumpToStop(index - 1);
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        jumpToStop(index);
      }
    },
    [jumpToStop],
  );

  const activeCode = STOPS[activeStop]?.code ?? "01";

  return (
    <motion.nav
      className="detent-rail"
      aria-label="Điều hướng nhịp trang"
      initial={reducedMotion ? false : { opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
    >
      <span className="detent-telemetry" aria-live="polite">
        {activeCode} / 06
      </span>
      <div className="detent-rail__body">
        <div className="detent-track" aria-hidden="true">
          <motion.span
            className="detent-indicator"
            animate={{ y: activeStop * 44 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 360, damping: 32, mass: 0.6 }
            }
          />
        </div>
        <div className="detent-list">
          {STOPS.map((stop) => (
            <DetentButton
              key={stop.code}
              index={stop.index}
              code={stop.code}
              label={stop.label}
              isActive={activeStop === stop.index}
              onSelect={jumpToStop}
              onKeyNav={handleKeyNav}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>
    </motion.nav>
  );
}
