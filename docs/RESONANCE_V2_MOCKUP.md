# POSTLAIN Resonance v2.0 — Demo / Mockup & Design Specification

**Status:** Implemented in working tree (pending verification & deploy)  
**Target Surface:** `S01_MAIN_HOME` (`/` — `web/src/pages/index.astro`, `web/public/resonance/audio-engine.js`, `web/public/resonance/resonance.js`)  
**Benchmark:** Awwwards Site of the Day / WOTY (40% Design · 30% Usability · 20% Creativity · 10% Content, target ≥ 8.0/10)

---

## 1. Diagnosis of v1.0 Feedback

| Area | v1.0 Feedback | Root Cause in Code | v2.0 Resolution |
| :--- | :--- | :--- | :--- |
| **Audio** | 1/10 — bland, noisy | `web/public/resonance/audio-engine.js` ran 3 raw continuous oscillators plus an always-on pink-noise bandpass loop (`shimmerGain` baseline `0.015`, up to `0.14` on scroll) directly into `ctx.destination` with no reverb, no limiter, and a dry sine blip `chime()`. | Overhauled into a warm, stereo-detuned D major 9 / pentatonic ambient synthesizer with a slow breathing low-pass filter, procedural stereo `ConvolverNode` reverb, `DynamicsCompressorNode` master limiter, smooth ~1.2s fade-in/out, and bell-like harmonic `chime()` routed through reverb at -14 to -18 dB. |
| **Wordmark `#mark`** | Blue overlay on click/tap | `#mark` (`<div role="button" tabindex="0">`) lacked `-webkit-tap-highlight-color: transparent`, `user-select: none`, and `touch-action: manipulation`. Global `:focus-visible` used `#8095ff`. | Added tap-highlight suppression, `user-select: none`, `touch-action: manipulation` on `#mark`, `button`, and `a`; replaced `#8095ff` focus ring with a refined theme-matched monochrome ring and subtle tactile `:active` opacity feedback. |
| **HUD / Controls** | `#replay` clutter, poor placement, `#mode` conflict | `<button id="replay" hidden>Phát lại</button>` remained in `<nav>`. `#mode` had two competing click listeners (`resonance.js` and `audio-engine.js`) and conflicting visibility rules (`hidden = r < 5.1` vs `display: inline-flex !important`). | Removed `#replay` from `index.astro` and `resonance.js`. Unified `#mode` ownership inside `audio-engine.js`. Grouped `#sound` and `#mode` into one quiet, balanced bottom-right corner rail with ≥ 44px touch targets and theme-adaptive contrast (no `!important` hacks). |
| **3D Objects** | 7/10 — not yet WOTY distinctive | `resonance.js` custom scene (line 3857) had no explicit tone-mapping/exposure tuning, static lighting across dark/light modes, and linear motion feel. | Kept minified Three.js r170 (lines 1–3856) untouched; elevated the custom app layer with refined `ACESFilmicToneMapping` exposure, theme-reactive directional/hemisphere light mood for dark & light modes, and subtle organic breathing motion. |
| **Overall** | 6/10 — solid base, needs deeper craft | Uncoordinated audio/HUD/theme layers reduced perceived polish and Usability (30% of Awwwards jury weight). | Cohesive v2.0 baseline aligning audio, HUD, theme tokens, and 3D lighting under one restrained art direction. |

---

## 2. Firecrawl Live Research Status

- **Current environment status:** `FIRECRAWL_API_KEY` is currently **UNSET** in this shell environment. Live scraping via `scripts/awwwards-watch.mjs` was **not executed** during this pass to avoid fabricating results.
- **Re-run command (when key is set):**
  ```bash
  FIRECRAWL_API_KEY="<your-key>" node scripts/awwwards-watch.mjs
  ```
- **Reference synthesis used instead:** The 4 installed Awwwards skills under `.agents/skills/` (`awwwards-build`, `awwwards-3d`, `awwwards-quality-sites`, `awwwards-scoring`).

---

## 3. v2.0 Audio Architecture (`web/public/resonance/audio-engine.js`)

**Design goal:** Warm, intentional, musical, non-fatiguing ambient soundscape that feels like a quiet room tone for POSTLAIN.

```
[Harmonic Voices (Dmaj9 / pentatonic, detuned stereo pairs)]
        │
        ▼
[Warm Low-Pass BiquadFilter] ◄── [Slow Breathing LFO (0.09 Hz)]
        │
        ├── Dry Bus (subtle) ─────────────────────────┐
        │                                             ▼
        └── Wet Send ──► [Procedural Stereo ConvolverNode Reverb]
                                │                     │
[Harmonic Bell chime()] ────────┴──► [Master Gain] ◄──┘
                                          │
                                          ▼
                            [DynamicsCompressorNode Limiter]
                                          │
                                          ▼
                                 [ctx.destination]
```

- **Removed:** Always-on pink-noise bandpass shimmer loop.
- **Voicings:** Scene-reactive D major 9 / pentatonic harmonic chords mapped smoothly to `main[data-cur]` with `setTargetAtTime` glides.
- **Gain staging:** Ambient bed at -18 dB to -24 dB; soft bell `chime()` (fundamental + gentle 2nd/3rd partial) through reverb at -14 dB to -18 dB.
- **Controls & lifecycle:**
  - Default **OFF** on first visit; strictly gesture-gated (`AudioContext` created only on user click).
  - Preference persisted in `localStorage` (`postlain-theme` for theme mode; audio starts OFF on new session for browser autoplay/comfort policy).
  - Smooth fade-in/out (~1.2s ramp).
  - Pauses on `document.hidden` (`visibilitychange`) and resumes only if `active === true`.
- **Single owner of `#mode`:** `audio-engine.js` exclusively handles `#mode` (`Tự động` / `Sáng` / `Tối`), syncing `document.documentElement.dataset.theme` and `localStorage`.

---

## 4. v2.0 HUD & Controls Layout (`web/src/pages/index.astro`)

```
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│                     [ POSTLAIN ]                         │
│             (no tap highlight / clean focus)             │
│                                                          │
│                                                          │
│ [Bỏ qua (intro only)]         [ ● Âm thanh | Tự động ]   │
└──────────────────────────────────────────────────────────┘
```

- **`#replay`:** Removed completely.
- **Corner rail (`nav.utility-rail`):** Positioned bottom-right with safe-area padding (`bottom: max(16px, env(safe-area-inset-bottom)); right: max(18px, 3vw);`).
- **Accessibility:** ≥ 44px touch targets (`min-height: 44px`), refined monochrome `:focus-visible` ring, subtle theme-matched scrim/border so AA contrast holds in both light (`#f5f5f7`) and dark (`#060609`) modes.
- **No `!important` visibility hacks:** `#mode` is visible by default without `display: inline-flex !important`.

---

## 5. v2.0 Bespoke 3D Art Direction (`web/public/resonance/resonance.js`)

- **Constraint honored:** Minified Three.js r170 (lines 1–3856) is completely untouched.
- **Immediate v2.0 upgrades (line 3857):**
  - Removed `#replay` listener and null-reference hazard.
  - Removed competing `#mode` click listener and `hidden = r < 5.1` override.
  - Enabled `ACESFilmicToneMapping` (constant `4`) with balanced exposure (`1.12`) for richer highlight roll-off.
  - Theme-reactive directional & hemisphere light mood so light mode feels soft/editorial and dark mode feels sculptural/cinematic.
  - Subtle organic breathing modulation on scene light intensity/warmth synced to the single animation clock.
- **Next-phase WOTY sculpture roadmap (v2.1+):**
  - Custom `RoomEnvironment`/PMREM HDRI for true metallic/glass reflections.
  - `MeshPhysicalMaterial` (`transmission`, `dispersion`) for refractive acoustic resonance forms.
  - Restrained `EffectComposer` pass (`UnrealBloomPass` strength ≤ 0.42 + subtle film grain) with mobile half-pass fallback.

---

## 6. Awwwards `/jury` Evaluation Rubric Checklist

| Criterion | Weight | v2.0 Check | Status |
| :--- | :--- | :--- | :--- |
| **Design** | 40% | Clean poster frame; refined monochrome focus ring; no blue tap overlay on `#mark`; light/dark contrast AA; quiet bottom-right corner rail (no `#replay`). | Ready for visual QA |
| **Usability** | 30% | Gesture-gated audio (default OFF, pauses on tab hide); ≥ 44px touch targets; keyboard operable; no console errors from removed `#replay`; single `#mode` owner. | Ready for device QA |
| **Creativity** | 20% | Warm Dmaj9/pentatonic Web Audio soundscape with procedural stereo reverb; theme-reactive 3D lighting mood & ACESFilmic tone mapping. | Ready for review |
| **Content** | 10% | Real POSTLAIN copy & verified ecosystem links (`/artist/`, `/launcher/`, `/lostpain/`, `/about/`); zero placeholder text. | Preserved |
