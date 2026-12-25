import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState } from "react";

interface EraItem {
  id: string;
  period: string;
  name: string;
  note: string;
  rgb: readonly [number, number, number];
}

const ERAS: readonly EraItem[] = [
  {
    id: "tevr",
    period: "2018 — 03/04/2023",
    name: "TEVR",
    note: "Giai đoạn đầu viết và thu âm. Khép lại ngày 03/04/2023 bằng bản phát hành Lời Tạm Biệt Cuối Của Tevr.",
    rgb: [29, 24, 22],
  },
  {
    id: "luciingo",
    period: "2023",
    name: "LUCIINGO",
    note: "Chặng chuyển tiếp mở âm và cách đặt lời trước khi hình thành toàn bộ danh mục hiện tại.",
    rgb: [21, 25, 29],
  },
  {
    id: "postlain",
    period: "HIỆN TẠI",
    name: "POSTLAIN",
    note: "Danh tính hiện hành kết nối âm nhạc độc lập và các công cụ phần mềm tự xây.",
    rgb: [20, 19, 18],
  },
];

const CHANNELS = [
  {
    label: "Spotify ↗",
    href: "https://open.spotify.com/artist/1GXZL8RGTHaxQVbo6yFB9n",
  },
  {
    label: "Apple Music ↗",
    href: "https://music.apple.com/vn/artist/postlain/1857356536?l=vi",
  },
  {
    label: "YouTube ↗",
    href: "https://youtube.com/@postlain",
  },
] as const;

const WAVE_BARS = [0.42, 0.78, 0.56, 0.94, 0.62, 0.85, 0.48, 0.72, 0.58, 0.36] as const;

export default function ArtistDarkroom() {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(2);
  const [dossierOpen, setDossierOpen] = useState(false);

  const activeEra = ERAS[activeIndex];

  const activateEra = useCallback((idx: number, openDossier = false) => {
    const era = ERAS[idx];
    if (!era) return;
    setActiveIndex(idx);
    window.dispatchEvent(new CustomEvent("postlain:tint", { detail: { rgb: [...era.rgb] } }));
    if (openDossier) setDossierOpen(true);
  }, []);

  useEffect(() => {
    if (!dossierOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDossierOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dossierOpen]);

  return (
    <div className="artist-darkroom-island">
      <div className="wave-rail" aria-hidden="true">
        {WAVE_BARS.map((height, i) => (
          <motion.span
            key={height}
            className="wave-rail__bar"
            animate={
              reducedMotion
                ? { scaleY: height }
                : {
                    scaleY: [
                      Math.max(0.2, height * 0.55),
                      height,
                      Math.max(0.25, height * (0.65 + (activeIndex % 2) * 0.2)),
                    ],
                  }
            }
            transition={
              reducedMotion
                ? { duration: 0 }
                : {
                    duration: 0.46 + i * 0.03,
                    ease: [0.22, 1, 0.36, 1],
                  }
            }
          />
        ))}
      </div>

      <section className="era-list" aria-label="Các chặng phát hành">
        {ERAS.map((era, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={era.id}
              type="button"
              className={`era-item${isActive ? " is-active" : " is-receded"}`}
              aria-pressed={isActive}
              onPointerEnter={() => activateEra(idx, false)}
              onFocus={() => activateEra(idx, false)}
              onClick={() => activateEra(idx, true)}
            >
              <span className="era-item__period">{era.period}</span>
              <div className="era-item__content">
                <h2 className="era-item__name">{era.name}</h2>
                <p className="era-item__note">{era.note}</p>
              </div>
              <span className="era-item__action" aria-hidden="true">
                {isActive ? "Mở hồ sơ →" : ""}
              </span>
            </button>
          );
        })}
      </section>

      <footer className="channel-row">
        <span className="channel-label">Nghe chính thức</span>
        {CHANNELS.map((ch) => (
          <a
            key={ch.href}
            className="channel-link tap-target"
            href={ch.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {ch.label}
          </a>
        ))}
      </footer>

      <AnimatePresence>
        {dossierOpen && (
          <motion.dialog
            open
            className="dossier-backdrop"
            aria-labelledby="dossier-title"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.24 }}
            onClick={() => setDossierOpen(false)}
          >
            <motion.div
              className="dossier-sheet"
              initial={
                reducedMotion ? false : { opacity: 0, scale: 0.96, filter: "blur(10px)", y: 12 }
              }
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)", y: 0 }}
              exit={
                reducedMotion ? undefined : { opacity: 0, scale: 0.97, filter: "blur(8px)", y: 8 }
              }
              transition={
                reducedMotion ? { duration: 0 } : { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
              }
              onClick={(e) => e.stopPropagation()}
            >
              <div className="dossier-sheet__top">
                <span className="dossier-sheet__period">{activeEra.period}</span>
                <button
                  type="button"
                  className="dossier-sheet__close tap-target"
                  onClick={() => setDossierOpen(false)}
                  aria-label="Đóng hồ sơ"
                >
                  Đóng ×
                </button>
              </div>
              <h2 id="dossier-title" className="dossier-sheet__title">
                {activeEra.name}
              </h2>
              <p className="dossier-sheet__note">{activeEra.note}</p>
              <div className="dossier-sheet__links">
                {CHANNELS.map((ch) => (
                  <a
                    key={ch.href}
                    className="channel-link tap-target"
                    href={ch.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {ch.label}
                  </a>
                ))}
              </div>
            </motion.div>
          </motion.dialog>
        )}
      </AnimatePresence>
    </div>
  );
}
