import { motion, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useState } from "react";

interface RatioItem {
  id: string;
  numeric: number;
  value: string;
  label: string;
  detail: string;
}

const RATIOS: readonly RatioItem[] = [
  {
    id: "charity",
    numeric: 96,
    value: "96%",
    label: "Quỹ thiện nguyện tại Việt Nam",
    detail: "Tỷ lệ phân bổ từ nguồn ủng hộ tự nguyện trước các chi phí áp dụng.",
  },
  {
    id: "project",
    numeric: 4,
    value: "4%",
    label: "Vận hành dự án",
    detail: "Phần chi phí vận hành trực tiếp cho dự án từ nguồn ủng hộ tự nguyện.",
  },
  {
    id: "reserve",
    numeric: 6,
    value: "6%",
    label: "Dự phòng mỗi giao dịch & hàng năm",
    detail: "Trích dự phòng từ doanh thu thương mại đủ điều kiện, đối soát theo kỳ năm.",
  },
];

function AnimatedPercent({ value, reducedMotion }: { value: number; reducedMotion: boolean }) {
  const spring = useSpring(value, { stiffness: 220, damping: 28, mass: 0.6 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reducedMotion) {
      setDisplay(value);
      return;
    }
    spring.set(value);
    const unsub = spring.on("change", (latest) => setDisplay(Math.round(latest)));
    return () => unsub();
  }, [value, reducedMotion, spring]);

  return <span className="beam-readout__num">{display}%</span>;
}

export default function LostpainLedger() {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const active = RATIOS[activeIndex];

  return (
    <div className="lostpain-ledger-island">
      <section className="beam-panel" aria-label="Thước cân tỷ lệ phân bổ">
        <div className="beam-bar" role="presentation">
          <motion.div
            className="beam-bar__segment beam-bar__segment--primary"
            animate={{ flexGrow: activeIndex === 0 ? 96 : activeIndex === 1 ? 82 : 68 }}
            transition={
              reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 280, damping: 32 }
            }
          />
          <motion.div
            className="beam-bar__segment beam-bar__segment--secondary"
            animate={{ flexGrow: activeIndex === 1 ? 18 : 4 }}
            transition={
              reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 280, damping: 32 }
            }
          />
          <motion.div
            className="beam-bar__segment beam-bar__segment--reserve"
            animate={{ flexGrow: activeIndex === 2 ? 28 : 6 }}
            transition={
              reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 280, damping: 32 }
            }
          />
        </div>

        <div className="beam-readout" aria-live="polite">
          <AnimatedPercent value={active.numeric} reducedMotion={reducedMotion} />
          <div className="beam-readout__copy">
            <span className="beam-readout__label">{active.label}</span>
            <span className="beam-readout__detail">{active.detail}</span>
          </div>
        </div>
      </section>

      <section className="ratio-grid" aria-label="Tỷ lệ phân bổ">
        {RATIOS.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              className={`ratio-cell${isActive ? " is-active" : ""}`}
              aria-pressed={isActive}
              onPointerEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex(idx)}
            >
              <span className="ratio-value">{item.value}</span>
              <span className="ratio-label">{item.label}</span>
            </button>
          );
        })}
      </section>

      <section className="support-gate" aria-label="Trạng thái ủng hộ">
        <span className="support-gate__status">ĐANG TẠM ĐÓNG</span>
        <p className="support-gate__note">
          Cổng tiếp nhận ủng hộ chưa kích hoạt cho tới khi hoàn tất đầy đủ các điều kiện pháp lý và
          đối soát.
        </p>
      </section>
    </div>
  );
}
