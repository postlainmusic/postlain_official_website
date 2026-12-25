/* POSTLAIN — Core Reset & Vietnamese Typography Safety */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}

html {
  background: var(--bg-void);
  color: var(--ink-light);
  font-family: var(--font-display);
  font-size: 16px;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  scroll-behavior: smooth;
}

body {
  min-height: 100svh;
  overflow-x: clip;
  background: var(--bg-dark);
  color: var(--ink-light);
}

/* Skip link (Accessibility) */
.skip,
.skip-link {
  position: fixed;
  top: -100px;
  left: 16px;
  z-index: 200;
  padding: 10px 16px;
  background: var(--ink-light);
  color: var(--bg-void);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  letter-spacing: 0.08em;
  transition: top 180ms var(--ease-out-expo);
}
.skip:focus,
.skip-link:focus {
  top: 16px;
}

/* Bảo vệ dấu tiếng Việt trên tiêu đề display */
h1, h2, h3, .display {
  line-height: 1.05;
  letter-spacing: -0.03em;
  overflow: visible;
}

.mono, time, data, .tabular {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.editorial {
  font-family: var(--font-editorial);
}

a {
  color: inherit;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
}

button {
  font: inherit;
  color: inherit;
  background: none;
  border: 0;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

img, svg, canvas, video {
  display: block;
  max-width: 100%;
}

/* Shared VI / EN Single-Glyph Split-Morph Switch */
.lang-switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  padding: 0 6px;
  background: transparent;
  border: 0;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  color: rgba(242, 239, 233, 0.88);
  user-select: none;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.lang-switch__glyphs {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.04em;
  transition: gap 220ms var(--ease-out-expo);
}

.lang-switch__glyph {
  display: inline-block;
  min-width: 0.62em;
  text-align: center;
  transition: transform 280ms var(--ease-out-expo), opacity 220ms ease;
  will-change: transform;
}

.lang-switch.is-morphing .lang-switch__glyphs {
  gap: 0.56em;
}

.lang-switch.is-morphing .lang-switch__glyph[data-glyph="0"] {
  transform: translate3d(-0.18em, -0.06em, 0);
}

.lang-switch.is-morphing .lang-switch__glyph[data-glyph="1"] {
  transform: translate3d(0.18em, 0.06em, 0);
}

.lang-switch__thumb,
.lang-switch__label {
  display: none;
}

/* Paper-surface override (About) */
.about-body .lang-switch {
  color: var(--ink-paper);
}

/* Shared minimal footer */
.site-footer {
  position: relative;
  z-index: var(--z-content);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 24px var(--gutter);
  border-top: 1px solid var(--line-dark);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  color: var(--ink-muted);
}

.site-footer__links {
  display: flex;
  gap: 20px;
}

.about-body .site-footer {
  border-top-color: var(--line-paper);
  color: var(--ink-paper-muted);
}

/* Vùng chạm mobile tối thiểu 44x44px */
.tap-target {
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.tap-target:active {
  transform: scale(0.985);
}

:focus-visible {
  outline: 1px solid rgba(242, 239, 233, 0.55);
  outline-offset: 4px;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.18ms !important;
  }
}
