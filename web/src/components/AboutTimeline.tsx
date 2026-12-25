import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useEffect, useState } from "react";

interface Chapter {
  id: string;
  year: string;
  title: string;
  body: string;
  note: string;
}

const CHAPTERS: readonly Chapter[] = [
  {
    id: "tevr",
    year: "2018 — 2023",
    title: "TEVR",
    body: "Mọi thứ bắt đầu từ việc tự viết, tự thu âm và học cách giữ trọn ý định ban đầu. Giai đoạn này khép lại vào ngày 03/04/2023.",
    note: "Bản phát hành cuối cùng: Lời Tạm Biệt Cuối Của Tevr (03/04/2023).",
  },
  {
    id: "luciingo",
    year: "2023",
    title: "LUCIINGO",
    body: "Một khoảng lặng ngắn để thử lại cấu trúc âm thanh, cách kể chuyện và nhịp phát hành trước khi bước sang tên gọi hiện tại.",
    note: "Đánh dấu bước chuyển từ thử nghiệm cá nhân sang quy trình gọn hơn.",
  },
  {
    id: "postlain",
    year: "HIỆN TẠI",
    title: "POSTLAIN",
    body: "Nơi gom toàn bộ âm nhạc, phần mềm phục vụ nhu cầu thực tế và những dự án dài hạn dưới một hệ thống thống nhất, không chạy theo tiếng ồn.",
    note: "Các sản phẩm công khai giữ tách biệt khỏi những ghi chép cá nhân.",
  },
];

export default function AboutTimeline() {
  const reducedMotion = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  const [activeId, setActiveId] = useState<string>(CHAPTERS[0].id);
  const [openNotes, setOpenNotes] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const elements = CHAPTERS.map((c) => document.getElementById(c.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.id) {
            setActiveId(entry.target.id);
          }
        }
      },
      { threshold: 0.45 },
    );
    for (const el of elements) io.observe(el);
    return () => io.disconnect();
  }, []);

  const toggleNote = (id: string) => {
    setOpenNotes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="about-layout">
      <aside className="archive-index" aria-label="Mục lục dòng thời gian">
        <span className="archive-index__track" aria-hidden="true">
          <motion.span
            className="archive-index__rail"
            style={{ scaleY: reducedMotion ? scrollYProgress : smoothProgress }}
          />
        </span>
        {CHAPTERS.map((c) => {
          const isActive = activeId === c.id;
          return (
            <a
              key={c.id}
              className={`archive-index__link${isActive ? " is-active" : ""}`}
              href={`#${c.id}`}
              aria-current={isActive ? "true" : undefined}
              onClick={() => setActiveId(c.id)}
            >
              {c.year}
            </a>
          );
        })}
      </aside>

      <article className="archive-content">
        <header className="archive-hero">
          <h1 className="archive-hero__title">Lưu trữ</h1>
          <p className="archive-hero__lead">
            Một hành trình đi từ âm thanh độc lập đến công cụ phần mềm tự xây.
          </p>
        </header>

        {CHAPTERS.map((c) => {
          const isOpen = Boolean(openNotes[c.id]);
          return (
            <section key={c.id} id={c.id} className="archive-chapter">
              <p className="archive-chapter__year">{c.year}</p>
              <h2 className="archive-chapter__title">{c.title}</h2>
              <p className="archive-chapter__body">{c.body}</p>
              <div className="margin-details">
                <button
                  type="button"
                  className="margin-toggle tap-target"
                  aria-expanded={isOpen}
                  aria-controls={`note-${c.id}`}
                  onClick={() => toggleNote(c.id)}
                >
                  {isOpen ? "− Ẩn ghi chú" : "+ Ghi chú"}
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.p
                      id={`note-${c.id}`}
                      className="margin-note"
                      initial={reducedMotion ? false : { opacity: 0, height: 0, y: -4 }}
                      animate={{ opacity: 1, height: "auto", y: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, height: 0, y: -4 }}
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                      }
                    >
                      {c.note}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </section>
          );
        })}
      </article>
    </div>
  );
}
