# POSTLAIN website change log

## Root Directory Map & Governance Sync
- Root surfaces: `web/`, `docs/`, `functions/`, `lib/`, `migrations/`, `sites/`, `sandbox/`, `scripts/`, `tests/`.
- Governance sync (2026-12-27): Aligned with `MEMORY.md` (`5fcb052b4ed12854259631ccabc302be5089b6e1`) and 4-tier report (`Code`, `Build/Test`, `Live/Preview`, `Device`).
- CI Gate (2026-12-27): Added `.github/workflows/ci.yml` and guarded root tests step in `5fcb052b4ed12854259631ccabc302be5089b6e1`; retired legacy `tests/build-sites.test.mjs` (`823f463d`), pruned `tests/platform-engineering.test.mjs` to `auth/lib` guard (`a01eb156`), and added `Verify web/dist surfaces` (`8f1b9b6e`), verified green on run `52098682891` and Cloudflare Pages deployment `d9665c5b`.

## 2026-12-28 | POSTLAIN v5.0 Resonance WOTY Organic Sculpture (`S01_MAIN_HOME`)
- Replaced legacy primitive objects (`c` 960 rounded boxes, `w` 36 rounded-rect tubes, `T`/`U` sine-wave plane + orange wireframe) in `web/public/resonance/resonance.js` with a unified 3-layer organic sculptural system: (1) GPU-shader Living Sculptural Core (`64×48` mobile / `96×72` desktop procedural sphere, 3D Simplex noise + harmonic morph across `M ∈ [0,6]`, finite-difference shader normals, Fresnel + iridescence + subsurface pulse), (2) 4 Articulated Kinetic Ribbons (`TubeGeometry` along modulated `CatmullRomCurve3` with flowing sheen shader and continuous scroll morphing), and (3) additive Atmospheric Halo billboard + velocity-reactive `_pts` dust field.
- Slowed and smoothed transition physics: `kSt: 34/56`, `kDp: 9.5/11.5`, idle snap delay `280ms`, snap ease `4.2`, session overlap `(In-n-0.08)/0.84`, text fade `(abs(g)-0.08)/0.38`, parallax damping `3.8`, wheel sensitivity `0.00105`.
- Updated `web/src/pages/index.astro` for mobile framing fixes: repositioned `#giving p` clear of center sculpture, strengthened `#future` gradient scrim, and added `env(safe-area-inset-bottom)` clearance for `#play h2` and `#future h1`.
- Preserved untouched: `S00_CORE_SHELL`, `S06_BACKEND_LEGACY`, and untracked `PROJECT.md`.

## 2026-12-28 | POSTLAIN v4.0 Resonance 3D & Mobile Physics (`S01_MAIN_HOME`)
- Upgraded `web/public/resonance/resonance.js` (line 3857 only; Three.js r170 lines 1–3856 untouched) with procedural 512x256 equirectangular studio `envMap`, Fresnel rim shader (`onBeforeCompile`), orbital particle field (`Points` `ShaderMaterial`), theme-aware 3-point lighting consolidated into `El()`, damped pointer parallax, mobile DPR/segment guardrails, and spring/momentum/magnetic-detent scroll physics (`[0..6]`, interruptible, `wheel`/`touch*`/`keydown`, `prefers-reduced-motion`, `main.dataset.cur` preserved).
- Updated `web/src/pages/index.astro` with `overscroll-behavior-y: none` to eliminate mobile rubber-band bounce interfering with custom scroll physics.
- Verification: `node --check` PASS, `tsc --noEmit` PASS, `biome check src` PASS, `astro build` PASS (7 pages), Reviewer 1 APPROVE, Reviewer 2 APPROVE, Forensic Auditor CLEAN.
- Pending: Physical mobile device visual & touch-feel check.

## 2026-12-28 | POSTLAIN v3.0 Resonance product release (`S01_MAIN_HOME`)
- Shipped v3.0 directly as the live `/` product (no demo docs).
- Added `web/src/components/ResonanceControls.tsx` (`client:load` React island): minimal icon-only floating pill with 2-state Light/Dark toggle (no `Tự động`) and animated waveform Sound toggle (no visible `"Âm thanh"` label), synced in real time with `window.__POSTLAIN_AUDIO__` and `document.documentElement.dataset.theme`.
- Updated `web/src/pages/index.astro`: removed `#skip` ("Bỏ qua"), removed static `#sound`/`#mode` buttons and legacy CSS, added early inline `postlain_theme` initializer, and mounted `<ResonanceControls client:load />`.
- Updated `web/public/resonance/audio-engine.js`: removed default-OFF gate, attempted `audioCtx.resume()` on load with automatic one-shot unlock on first global gesture (`pointerdown`, `touchstart`, `keydown`, `wheel`, `scroll`), removed legacy `#mode`/`#sound` DOM ownership, exposed `window.__POSTLAIN_AUDIO__` + `postlain:audio-state` CustomEvent.
- Updated `web/public/resonance/resonance.js`: removed `#skip` handler and 8.5s forced auto-skip (keeping instant `prefers-reduced-motion` bypass), removed dead `#sound.onclick`, upgraded `Fm()` to genuinely preload real assets/routes (`font-m.ttf`, `brand-p-512.webp`, `brand-p-64.webp`, `wordmark-postlain.svg`, `compileAsync`, `/artist/`, `/launcher/`, `/lostpain/`, `/about/`), removed hard visibility cutoffs and the `M==4` gap in `us()` (`c.visible=M<2.8`, `w.visible=M>.65`, `T.visible=M>2.6&&M<5.6`), and synced `El()` theme with `document.documentElement.dataset.theme`.
- Verification: `node --check` PASS, `tsc --noEmit` PASS, `biome check src` PASS (21 files, 0 errors), `astro build` PASS (7 pages, 3.20s), `web/dist/index.html` grep PASS (no `Bỏ qua`, no `Tự động`, no `>Âm thanh<`).

## 2026-12-28 | Resonance v2.0 demo/mockup update (`S01_MAIN_HOME`)
- Added `docs/RESONANCE_V2_MOCKUP.md` documenting v1.0 diagnosis, Firecrawl key status (`UNSET`), v2.0 audio/HUD/3D architecture, and Awwwards `/jury` rubric.
- Overhauled `web/public/resonance/audio-engine.js` with a warm Dmaj9/pentatonic Web Audio synthesizer, procedural stereo `ConvolverNode` reverb, `DynamicsCompressorNode` limiter, soft harmonic bell `chime()`, gesture-gated default-OFF lifecycle, and exclusive `#mode` ownership.
- Updated `web/src/pages/index.astro`: removed `#replay`, suppressed `#mark` blue tap highlight/selection/focus overlay, and moved `#sound` + `#mode` into a quiet bottom-right utility rail (≥44px touch targets, no `!important` visibility hacks).
- Refined `web/public/resonance/resonance.js` (line 3857 only; Three.js r170 lines 1–3856 untouched): removed `#replay` and competing `#mode` handlers, added `ACESFilmicToneMapping` (exposure `1.12`), and added theme-reactive breathing light modulation.

## 2026-12-25 | Main `/` WOTY master plan implementation
Executed the approved POSTLAIN `/` Main WOTY master plan across copy, choreography, telemetry, accessibility, and SEO:
- `web/src/content/main.vi.ts`: updated to conceptual Vietnamese 6-beat copy; removed stale song title, lineage, and `96% / 4% / 6%` numbers from `/`.
- `web/src/layouts/BaseLayout.astro`: added JSON-LD `Organization` with verified `sameAs` links and 4 `<link rel="prefetch">` hints (`/artist/`, `/launcher/`, `/lostpain/`, `/about/`).
- `web/src/pages/index.astro`: added `transition:name="vessel"`, removed `.ledger-big`, replaced pressing override with `--press-s` (no `!important`), added `:focus-visible` rings, and refined `.origin-wordmark` `text-shadow` and `transform-origin`.
- `web/src/scripts/main.ts`: restored `postlain:ready` choreography, multiplied `--press-s` in `renderAt()`, cleaned up `pspButtons` listeners and timeouts in `cleanupMain()`, and added `ArrowUp`/`ArrowDown`/`Enter` keyboard navigation.
- `web/src/components/MainStage.tsx`: synced `tabular-nums` `01 / 06.06 / 06` telemetry with `--scene-p` / `postlain:stop`.
- Preserved untouched: `Curtain.astro`, `AmbientField.astro`, `OpticalDefs.astro`.
- Verification gates: `tsc --noEmit` PASS, biome check src PASS (20 files, 0 errors), `npm run build` PASS (7/7 pages), `web/dist/index.html` checks PASS (`application/ld+json`, 4 prefetches, 0 forbidden strings).

## 2026-12-25 | Ecosystem blueprint
Added shared ecosystem specification and documentation map. Documentation only; no source or deployment configuration changes. Commit recorded in Git history.

## 2026-12-25 | Phase 1 web source foundations
Split deployable static outputs for official main and Launcher public website/download; reuse brand asset, release metadata selector and Pages function. Fixed real GitHub developer APK asset-name mismatch, made stable fail closed, added Node tests and build command plus deployment contract. Documentation and web-only change; Cloudflare deployment, real domain and runtime checks: NOT RUN.

## 2026-12-25 | Phase 1 independent Pages staging
Verified non-destructive Cloudflare config: existing official preview project builds dist/main, newly created Launcher preview project builds dist/launcher from this monorepo. Commit updates deployment instructions and triggers staging build. No apex, launcher DNS or email changes; build/runtime status checked separately.

## 2026-12-25 | Phase 1 Launcher hostname
Registered launcher.postlain.com for newly deployed Launcher Pages project and created proxied CNAME without changing existing apex, mail or other services. Pages deploy success verified; custom-domain validation was pending. Documentation/status update only.

## 2026-12-25 | Authenticated developer preview distribution
Replaced private GitHub release links with fail-closed R2 metadata and OIDC-authenticated publisher. Added signature/claim validation, immutable preview objects, checksum verification and tests. Migrated main Pages hostname in Cloudflare; R2 public hostname and binding require live confirmation. Updated shared ecosystem policies, build/deployment contract and accessibility disabled state. CI/upload outcome tracked separately in the launcher workflow; no stable, phone verification or production ID implied.

## 2026-12-25 | Verified Phase 1 deployment and clean-slate results
Official apex/www/launcher Pages custom domains active, R2 downloads domain active, both Pages builds and five Node tests successful. Authenticated Android CI published first SHA-256-verified preview to R2 and latest pointer. Old POSTLAIN Workers/Pages/KV cleared with unrelated projects protected. Free verified-only Email Sending configured but live test send returned 409 not-ready. Actual public browser GET and device tests remain unverified. Full evidence in docs/PHASE1_DEPLOYMENT.md.

## 2026-12-25 | Canonical APK path and POSTLAIN ID backend
Moved APK path under launcher.postlain.com and removed public R2 custom hostname. Added Google OIDC + D1 account/session foundation with issuer/signature/state/PKCE checks and conditional username. Google Client Secret and live OAuth callback remain owner gates. Native K07, online browser acceptance and website redesign not completed.

## 2026-12-25 | Ecosystem site editorial experience
Replaced generic main-site hero/cards with a distinct four-scene brand journey, original P emblem, editorial white/dark transitions, bounded pointer parallax, scroll progress and reduced-motion support. No fictitious business claims, analytics, placeholder products or new dependencies; launcher download remains a separate independent surface. UI quality require human mobile/desktop acceptance, not CI alone.

## 2026-12-25 | Interactive Launcher browser console and distinct download terminal
Replaced Launcher generic hero/card site with a keyboard/controller-navigable fullscreen concept: Home/Library/System/Download tiles, edge-push focus rail, working contextual Hub, true clock and semantic keyboard/controller behavior. Distinct technical Download layout retains the real authenticated release catalog, checksum and fail-closed state. Site labels the experience as a web concept and does not claim real game scanning or finished native UI. No new third-party dependencies.

## 2026-12-25 | Immutable APK rollback-link correctness
Fixed R2 private Pages download Function to serve verified old and latest release-specific APK by immutable commit hash, with HEAD support and safety checks; stopped gating old files on latest pointer. Added tests for old/new links and metadata mismatch. Requires live public HTTP and K07 installation acceptance.

## 2026-12-25 | Fix unstyled Launcher in mobile Chrome
User screenshot showed functioning JavaScript clock but absent CSS; production network status could not be independently inspected from this runtime. Build now inlines the full original Launcher stylesheet into both Launcher HTML entrypoints, with an exact SHA-256 Content Security Policy hash and no `unsafe-inline`. Added build-time fail-closed validation and tests proving each output is fully styled without a separate CSS request. Other websites, account/OAuth, R2 and APK workflow are untouched. External mobile browser acceptance remains mandatory.

## 2026-12-25 | K07 viewport overflow regression
Screenshot from physical Android Chrome demonstrated page-level horizontal viewport scrolling despite previous synthetic screenshots. Constrained root/body/console and background floor widths, isolated rail overflow and removed initial auto edgePush, preserving controller-triggered edge-push. Added guard test for initial focus. Browser/physical device follow-up required.

## 2026-12-25 | Download SSR and K07 navigation correctness
Added read-only Pages Function at `/download/` that reads R2 verified latest pointer, renders a safe APK link, SHA256, version directly into HTML before browser JavaScript. Client JS keeps the server link if fetch fails; no fake latest or exposed storage. Existing `/api/releases` remains for programmatic clients. Added SSR tests and retain JS progressive enhancement. Browser/physical phone verification still required.

## 2026-12-25 | Correct website roles and Launcher product focus
Replaced the misleading interactive browser Console with a truthful native product introduction, keeping verified APK distribution under launcher.postlain.com/download. Updated mobile responsive styling, build checks, and isolated website shell assets. Main postlain.com now introduces the separate LOSTPAIN initiative without activating an unverified donation destination. Native APK source and public release pointer unchanged. Browser acceptance requires follow-up.

## 2026-12-25 | POSTLAIN ID device registry foundation
Added D1 migration for one pseudonymous installation hash per account/platform, authenticated same-origin GET/POST device API, strict conflict (no silent device transfer), test fixtures and docs. Cloudflare schema applied with pre-migration Time Travel bookmark. Native login and provider/possession verification are not claimed; restore proof requires separate non-production drill.

## 2026-12-24 | POSTLAIN Web Big Update Phase 4
- Owner provisionally approved Design Gate v3 as the production implementation baseline.
- Replaced the obsolete Main landing-page/product-card architecture with the continuous POSTLAIN -> Launcher -> Artist -> LOSTPAIN -> Future narrative. Removed public POSTLAIN Life marketing, fake Console/Daily product demo, Foundation marketing section and explicit product-section navigation from Main.
- Added independent Artist source/build surface for artist.postlain.com with a distinct editorial dialect and no on-site music playback.
- Main Launcher material remains capture-ready rather than fabricating native UI while the Android product is still changing.
- LOSTPAIN preview uses current blueprint state and does not invent support intake, transfers or evidence.
- Production deployment/live browser/device qualification is not claimed here; that remains Phase 5 evidence.

## 2026-12-24 | Main and About mobile composition correction
- Rebuilt Main's editorial geometry after the owner showed the oversized mobile screenshot: removed viewport-height holding spaces, resized the emblem and narrative copy, composed Console/Personal on one mobile axis, kept the verified release artwork full-bleed, and brought routes into the reading flow. About's mobile opening is now content-sized.
- Preserved approved copy and the same destinations. Local build tests pass 9/9. Browser-rendered visual checks used 360x780 portrait, 844x390 landscape, and 1366x900 desktop for Main, plus 360x780 About. These are browser previews, not K07 physical device or owner WOTY acceptance.

## 2026-12-24 | Main creative direction reset after owner device feedback
- Abandoned the equal-weight editorial columns and repeated oversized text blocks. The new Main uses the original emblem as a cropped spatial object and a perpendicular Console/Personal axis; actual release artwork anchors Artist. Source order, approved copy, native links, reduced-motion path and About remain intact.
- Rendered the candidate at 360px portrait and 1366px desktop; caught and corrected a Launcher link overlap before commit. Build tests pass 9/9. Owner visual acceptance and WOTY qualification remain open.

## 2026-12-24 | Artist image delivery correction
- Live custom-domain verification showed the prior runtime lookup could fail and leave the release figure without artwork. The already verified Deezer CDN image is now referenced directly in semantic HTML, with a JS image-error fallback to readable caption. The artwork worker remains deployed but Main no longer depends on the live provider lookup to reveal its visual material.
- Build tests pass 9/9; deployment-domain and custom-domain visual checks are required before treating the correction as live.

## 2026-12-24 | Phase 2/3 engineering hardening (SEO, CSP, assets, structural gates)
- Fixed live `artist.postlain.com` SEO bug in `scripts/build.mjs`: replaced literal `\n` with real newlines in `robots.txt`/`sitemap.xml`, added HTML `no-cache` headers, and added fail-closed SEO file checks in `verifySurface()`.
- Generated derived WebP brand emblems (`assets/brand-p-64.webp` 1.4 KB, `assets/brand-p-512.webp` 13.1 KB) while preserving original `assets/brand-p.png` byte-for-byte; wired `<picture>`, WebP icons, and explicit `width`/`height` across Main, About, Privacy, and Terms. Added `.artifact picture{display:contents}` and 44px touch targets on Artist header/footer links.
- Restored OG/Twitter metadata and `Organization` JSON-LD on Main; added OG/Twitter/canonical metadata across About, Privacy, Terms, and Artist; unified `/about/` trailing slash across `index.html`, `sites/about/index.html`, and `sitemap.xml` (eliminating live 308 redirect).
- Tightened `_headers` CSP (`connect-src 'self'; img-src 'self' data: https://cdn-images.dzcdn.net;`) and removed unused `platform.css`/`platform.js` from `dist/main/`.
- Replaced brittle layout-selector assertions in `tests/build-sites.test.mjs` with structural governance, SEO, escaped-newline, asset, image-dimension, and animation-property gates.
- Marked superseded `docs/WEB_BIG_UPDATE_PHASE2_STORYBOARD.md` and `docs/B_C_DESIGN_GATE.md`; updated `docs/ARCHITECTURE.md` to match current topology and open Owner Gates (real Launcher captures, Artist archive metadata, official contact email, stale `/lostpain/` and `/id/` cache check).
- Verified `node --test tests/*.test.mjs` (43/43 pass) and `node scripts/build.mjs all` (all 5 targets green). Live deployment, K07 device benchmark (E11), and Owner Design Gate (E12) remain open.

## 2026-12-25 | Core Concept Blueprint & Phase A baseline hygiene
- Added `docs/CORE_CONCEPT_BLUEPRINT.md` locking in non-negotiable creative concepts (Curtain v9.9 preloader, wordmark laser reveal, Ambient Field offscreen sprite, Persistent Vessel 6-stop morph, `@psp-controls` hardware affordance, single-glyph VI/EN toggle) and target WOTY architecture (Astro + TypeScript + React Islands + Scoped CSS `@layer` + `<ClientRouter />` + VI-first).
- Fixed `scripts/build.mjs`: added missing `assets/brand-p-512.webp` to `CORE_ASSETS` and added `sitemap.xml`/`robots.txt` generation to `buildArtist()`.
- Fixed OCR/typo corruption in static Vietnamese metadata and captions in `index.html` to match `assets/data/i18n.main.json`.
- Synced module query version in `assets/pages/main.js` (`20261225-46` -> `20261225-48`) to match `index.html` and `assets/core/router.js`.
- Updated stale `assets/platform.css` assertion in `tests/build-engineering.test.mjs` to check `assets/core/curtain.css` reduced-motion support.
- Verified `node scripts/build.mjs all` (exit 0) and `node --test tests/*.test.mjs` (**34/34 pass, 0 fail**). Next: Phase B Astro + TypeScript + Biome scaffold.

## 2026-12-25 | Phase B & C — Astro + TypeScript + Biome WOTY scaffold (`web/`)
- Scaffolded `web/` with Astro 5, TypeScript (strict), React Islands (`@astrojs/react`), Biome, and Vite automatic content hashing (`/_astro/*`).
- Created single sources of truth: `web/src/styles/layers.css` (`@layer reset, tokens, base, components, motion, pages;`), `web/src/lib/wordmark.ts`, and `web/src/content/main.vi.ts`.
- Ported Curtain v9.9 preloader (`Curtain.astro`) and offscreen-sprite Ambient Field (`AmbientField.astro`) as persisted components via Astro `<ClientRouter />` (`transition:persist`).
- Ported lifecycle-safe Vessel 6-stop morph + Section 1 reveal (`web/src/scripts/main.ts`) with `astro:page-load` / `astro:before-swap` cleanup, plus all 7 routes (`/`, `/launcher/`, `/artist/`, `/lostpain/`, `/about/`, `/privacy/`, `/terms/`) and `web/public/_headers`.
- Verified `npm run build` in `web/` (**7/7 pages built in 3.03s, exit 0**). Root legacy build and `34/34` tests remain intact until Cloudflare Pages cutover.

## 2026-12-25 | Full Astro sub-surface port & SEO completion (`web/`)
- Ported full real content into Astro pages: `/about/` (sticky timeline + native `<details>` margin notes), `/artist/` (3 eras + `postlain:tint` bleed + official streaming links), `/launcher/` (`Console`/`Personal` mode switch + 4 capability slots + verified Android download link), and `/lostpain/` (96/4/6 ratio grid + 5-column reconciliation table with OCR typos fixed).
- Added `web/public/robots.txt` and `web/public/sitemap.xml` covering all 7 canonical routes.
- Verified `npm --prefix web run build` (**7/7 pages in 3.56s, exit 0**), `node --test tests/*.test.mjs` (**34/34 pass, 0 fail**), `ZERO_OCR_OK`, and presence of `_headers`, `robots.txt`, `sitemap.xml`, and `brand-p-512.webp` in `web/dist/`.

## 2026-12-25 | 1:1 Main visual/motion port & legacy frontend cleanup
- Ported exact original Main visual & motion details into `web/src/pages/index.astro` and `web/src/scripts/main.ts`: reactive ambient glow (`.vessel-stage::before`), sweeping `.vessel-sheen`, PSP shoulder buttons (`L`/`R`), exact D-pad/face grid, `.vessel-screen` (`CONSOLE`/`PERSONAL`), `.vessel.is-pressing`, staggered caption reveals, scroll-snap, and full SVG laser stroke trace.
- Removed legacy root frontend files (`index.html`, `assets/`, `sites/about`, `sites/artist`, `sites/lostpain`, `sites/privacy`, `sites/terms`, `prototypes/`). Backend (`functions/`, `lib/`, `migrations/`, `sandbox/`) remains intact.
- Cloudflare Pages `postlain-official-website` builds directly from `web/dist` (`npm ci --prefix web && npm --prefix web run build`).
- Verified `npm --prefix web run build` (**7/7 pages built in 3.43s, exit 0**).

## 2026-12-29 | S01_MAIN_HOME Mechanics v2
- Opt in through /?mechanics=2 in web/src/pages/index.astro. Public root retains the reverted Resonance assets. Preview uses projected 3D leaves on Canvas 2D and gesture-driven Web Audio through the current controls. No new route, content or third-party dependencies. Pending device acceptance.

## 2026-12-29 | S01_MAIN_HOME material pass
- Replaced the opt-in Canvas renderer with a material callback on the existing Main-only Resonance scene. Preserved the SVG scan, 320 columns, 36 nested frames, terrain and scene transforms. Preview only, no new surface or copy.

## 2026-12-29 | S01_MAIN_HOME production
- Main now serves the layered Resonance material pass directly without query routing. The existing control island uses one Web Audio graph including the atmosphere and transition sounds, with persistent mute and gesture resume. No changes to subpages.

## 2026-12-29 | S01_MAIN_HOME intro, layer separation and sound
- Restored liquid preloader on Main, removed preview rail and added damped instance movement. web/public/resonance/layers-v4.mp3 is an original 7.2 s effect sprite (five synthesized Foley gestures and one filtered-air segment). Sound follows motion, preserves explicit mute and falls back to filtered texture if decoding fails.

## /2026-12-29/ | Big Update · S00–S06
- Owner mở toàn bộ phạm vi trong mỗi Big Update và giao quyền biên tập đến khi xuất bản.
- Main giữ hình gốc, thêm quán tính theo lớp, âm ma sát và khôi phục cảnh. Trang con bỏ chờ lặp, thêm bìa phát hành, đường tải Android, giải thích LOSTPAIN và câu chuyện cá nhân.
- Cần nghe và đo trên máy thật. Ảnh nền Launcher lấy từ APK, không phải video thao tác.

- Kiểm thử quay lại phát hiện lỗi khởi tạo âm thanh trước khi mở cảnh. Đã chuyển khai báo lên đầu và tách chuyển hướng tên miền sang Cloudflare.

- 2026-12-29: web/public/404.html supplies the root Pages fallback for unknown URLs. Preserve /download and Functions routes.

- 2026-12-29: web/public/resonance/continuity.js manages six same-origin edition routes, shadow style isolation from Main, history restoration and the existing latest.json release checks. Static Astro pages remain direct destinations. Download, external links and Functions bypass routing.

- 2026-12-29: web/public/resonance/studio.js owns projected filaments, chapter controls and scene cleanup for six editions and the 404 canvas. Native HTML remains available if scripts fail. The intro keeps underlying links inert and prepares route documents and large images before reveal.

- 2026-12-29: contact-v5.mp3 in web/public/resonance is a 157484-byte original sound-effect sprite. Main owns its decode and the live world while visiting an edition. Studio retains standalone direct navigation and reduced-motion behavior.

- 2026-12-29: web/public/resonance/afterglow.mp3 supplies the standalone wordmark and background sound effect. Studio no longer creates outbound end slides.
