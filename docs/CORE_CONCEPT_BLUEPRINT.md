# POSTLAIN — Core Concept & WOTY Architecture Blueprint

Version: 1.0  
Date: 2026-12-25  
Status: Approved by Owner (Execution Baseline)

---

## 1. Creative Ideas to Preserve (Non-Negotiable)

These are the authored signature ideas already invested in the site. Any rebuild MUST preserve their spirit, cadence, and tactile feel — only the underlying engineering is rebuilt.

### 1.1 Global Curtain Preloader (Curtain v9.9)
- **Sequence:**
  1. Initial black pause (`620ms`)
  2. Wordmark SVG emerges from darkness via locked-center opacity dissolve (multi-layer vector neon tube: outer, mid, outline — zero heavy blur)
  3. Fill clip-rect sweeps left-to-right tracked against real assets (`document.fonts.ready`, `img.decode()`, `window.load`) with minimum fill duration (`1850ms`)
  4. Physical tungsten/neon bulb dropout flicker **only on letter `P`** (`1320ms`)
  5. Complete wordmark dissolves back into darkness (`1420ms`)
  6. Full black silence beat (`760ms`) before Section 1 enters
- **Respects:** `sessionStorage` (`once per session`) and `prefers-reduced-motion: reduce`.

### 1.2 Section 1 — POSTLAIN Wordmark Laser Reveal
- Wordmark SVG paths trace with a measured laser beam stroke before filling in solid `#f2efe9`.
- Header, Ambient Field, and top edge progress hairline enter after the reveal settles.
- Reduced-motion shows the complete wordmark immediately without tracing.

### 1.3 Ambient Field
- Full-viewport background canvas rendered from a **baked 512px offscreen radial-gradient sprite** (zero `createRadialGradient()` per frame).
- Adaptive DPR: `1.0` on mobile/low-core (~30fps throttle), `1.5` max on desktop.
- Persists seamlessly across page transitions (`transition:persist` in Astro `<ClientRouter />`).
- Responds to `postlain:tint` events for subtle scene color shifts.

### 1.4 Persistent Vessel & 6-Stop Narrative Runway
- One fixed GPU-composited object (`clip-path: inset(... round ...)` + `translate3d`, zero width/height reflows) morphs across 6 narrative states:
  1. Origin (`POSTLAIN` wordmark)
  2. Music (`Cửng Không Biệt` / catalog continuity: TEVR → LUCIINGO → POSTLAIN)
  3. Console (landscape Android handheld mode)
  4. Personal (portrait daily mode)
  5. Ledger (`LOSTPAIN` transparency commitment)
  6. Archive (`About` paper threshold)
- Includes `#psp-controls` as an abstract **hardware affordance** for the handheld identity (NOT fake telemetry or mocked native UI data).

### 1.5 Single-Glyph Split-Morph Toggle (VI / EN ready)
- Frameless 2-character glyph slot (`[data-glyph="0"]`, `[data-glyph="1"]`).
- On toggle: split → scramble morph → merge into target code.
- Current rebuild phase is **VI-first**; EN routing (`/en/`) activates later on the same typed data layer.

### 1.6 Surface Dialects
- **Main (`postlain.com`)**: Dark void (`#080808` / `#141312`), one continuous authored journey.
- **Launcher (`launcher.postlain.com`)**: Truthful native product capabilities & verified download.
- **Artist (`artist.postlain.com`)**: Editorial identity/archive; no on-site music playback.
- **LOSTPAIN (`lostpain.postlain.com`)**: Community transparency & separate ledgers.
- **About (`postlain.com/about/`)**: Shared paper threshold (`#dedad0`) for all public sub-sites.

---

## 2. Target Technical Architecture (Awwwards WOTY Rebuild)

| Layer | Technology | Rationale |
|---|---|---|
| Framework | **Astro + TypeScript** | Zero-JS static SSR by default (no black screens), best-in-class LCP/SEO, clean component boundaries. |
| Interactive Islands | **React (`@astrojs/react`)** | Mounts only where stateful UI is needed (Admin, future Commerce/ID) without slowing editorial pages. |
| Tooling | **Biome** (Rust) + **Vite** | Instant linting/formatting + automatic content hashing (eliminates manual `?v=` drift). |
| Styling | **Scoped CSS + `@layer`** | `@layer reset, tokens, base, components, motion, pages;` — zero specificity wars, zero `!important`. |
| Navigation | **Astro `<ClientRouter />` + `transition:persist`** | Seamless unbroken storytelling with `Ambient Field` persisted across routes and proper cleanup hooks. |
| Content / i18n | **VI-first typed data** (`src/content/`) | Single source of truth eliminates OCR drift between HTML fallback and JSON dictionaries. |
| Deployment | **Cloudflare Pages + Workers** | Preserves existing `functions/`, `lib/`, `migrations/`, `sandbox/`, and isolated `finance` worker. |

---

## 3. Execution Phases
1. **Phase A (Baseline Hygiene — Now):** Lock this blueprint, fix current build/test/copy drift so the existing repo is 100% green (`build.mjs` assets & artist SEO, clean `index.html` VI copy, `platform-engineering.test.mjs`, accurate `PLOG.md`).
2. **Phase B (Astro Scaffold & Core Port):** Scaffold Astro + TypeScript + Biome with `@layer` CSS architecture, shared `wordmark` module, and port Curtain v9.9 + Ambient Field (`transition:persist`) + Vessel runway.
3. **Phase C (Sub-surfaces & Cutover):** Port `/launcher/`, `/artist/`, `/lostpain/`, `/about/`, `/privacy/`, `/terms/` into Astro layouts, verify all routes, Lighthouse/Core Web Vitals, and mobile/desktop visual QA before Cloudflare cutover.
