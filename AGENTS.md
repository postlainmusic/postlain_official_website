# AGENTS.md — POSTLAIN Official Website

MANDATORY ENTRYPOINT FOR ALL AI/AGENT SESSION.

## Session Memory & Governance Hygiene (3-File Contract)
- Read order at session start: `AGENTS.md` -> `MEMORY.md` (1 latest log by default; 5 logs on context shift; deeper logs when ambiguous) -> `PLOG.md` at root.
- Write rule: After every code or architecture change, append 1 log entry to `MEMORY.md` (completed, pending, unfinished) and update `PLOG.md` at root when directory structure or constraints change. Do not scatter `PLOG.md` files across subfolders.
- Execution flow: Audit -> Contract -> Patch. If a tool payload fails (e.g., `422 Base64` on Contents API), retry with an alternative in the same turn (Git Data API) instead of stopping to report.
- Output cadence: Do not emit intermediate status reports mid-chain; report only at the end of the turn or when hard-blocked. For owner-facing replies, keep reporting plain and non-technical with 3 blocks: **Tình hình**, **Đã là hướng tốt nhất chưa**, **Cách xử lí giải quyết tốt nhất** (no 4-tier/SHA dumps unless explicitly asked).

## Bootstrap: must read before any change
1. `docs/POSTLAIN_AGENT_ARCHITECTURE.md`
2. `docs/ECOSYSTEM_MASTER_BLUEPRINT.md`
3. `docs/WEB_CREATIVE_DECISION_LOG.md` when present
4. `docs/APPLE_GRADE_WEB_MASTER_PLAYBOOK.md` when present
5. Current creative/master directive under `docs/` when present
6. Relevant deployment/security documentation and recent `PLOG.md`
7. Actual current HTML/CSS/JS/build/tests for the affected surface
8. For Launcher claims/downloads, verify current release truth rather than copying stale marketing text

## Superseded / Archive Docs (do not bootstrap by default)
Treat the following under `docs/` as historical/superseded unless explicitly requested for audit or migration traceability:
- `docs/B_C_DESIGN_GATE.md` (superseded by `docs/WEB_CREATIVE_DECISION_LOG.md` & `docs/WEB_WOTY_CREATIVE_MASTER_BLUEPRINT.md`)
- `docs/WEB_BIG_UPDATE_PHASE1_FOUNDATION_AUDIT.md` (historical Phase 1 audit)
- `docs/WEB_BIG_UPDATE_PHASE2_STORYBOARD.md` (marked superseded in `docs/WEB_CREATIVE_DECISION_LOG.md`)
- `docs/WEB_BIG_UPDATE_PHASE3_DESIGN_GATE_STATUS.md` (historical Phase 3 status)
- `docs/POSTLAIN_PHASE2_PHASE3_ANTIGRAVITY_DIRECTIVE.md` (historical directive)
- `docs/PHASE1_DEPLOYMENT.md`, `docs/PHASE1_IDENTITY.md`, `docs/QA_REPORT.md`, `docs/PHD.md` (historical records)
- `docs/FINANCE_SITE_UPDATE_5.0.md` (private/separate Finance surface; excluded from public POSTLAIN storytelling)

## Section Lock Table (Single Source of Truth — no separate lock `.md`)
**Owner override for Big Update / bigupdate (2026-12-29).** An explicit owner request for a Big Update activates every section S00–S06 for that update, including locked, pending and frozen paths. This supersedes section restrictions and separate design and copy approvals for in-scope work through publication. Preserve verified facts, data integrity and release checks. Default locks resume when the update ends.

Default rules outside Big Updates:
- Only edit files owned by `ACTIVE_SECTION` (plus `AGENTS.md` / `PLOG.md` / `MEMORY.md` when explicitly updating governance/status).
- DO NOT edit files in `LOCKED` or `FROZEN` sections without explicit owner unlock in the current turn.
- Keep `tsc --noEmit`, Biome, and `web/` build green; report *implemented*, *verified*, *deployed*, and *device-accepted* separately.

| Section ID | Status | Scope / Owned Paths |
| :--- | :--- | :--- |
| `S00_CORE_SHELL` | `LOCKED` | `web/src/layouts/BaseLayout.astro`, `web/src/components/Curtain.astro`, `web/src/components/AmbientField.astro`, `web/src/components/OpticalDefs.astro`, `web/src/styles/layers.css`, `web/public/_headers` |
| `S01_MAIN_HOME` | `ACTIVE` | `web/src/pages/index.astro`, `web/src/components/MainStage.tsx`, `web/src/scripts/main.ts`, `web/src/content/main.vi.ts` |
| `S02_LAUNCHER` | `PENDING` | `web/src/pages/launcher/index.astro`, `web/src/components/LauncherDeck.tsx` |
| `S03_ARTIST` | `PENDING` | `web/src/pages/artist/index.astro`, `web/src/components/ArtistDarkroom.tsx` |
| `S04_LOSTPAIN` | `PENDING` | `web/src/pages/lostpain/index.astro`, `web/src/components/LostpainLedger.tsx` |
| `S05_ABOUT_LEGAL` | `PENDING` | `web/src/pages/about/index.astro`, `web/src/pages/privacy/index.astro`, `web/src/pages/terms/index.astro`, `web/src/components/AboutTimeline.tsx` |
| `S06_BACKEND_LEGACY` | `FROZEN` | `functions/`, `lib/`, `migrations/`, `sites/`, `sandbox/`, `scripts/`, `tests/` |

## Public ecosystem boundaries
- Main at `postlain.com` is the parent POSTLAIN identity and canonical first encounter.
- Main is one continuous authored journey. Its internal narrative order is overall POSTLAIN -> Launcher -> Artist -> LOSTPAIN -> About link, but these are not exposed as section-title navigation.
- Launcher is a public native-product surface at `launcher.postlain.com`. Its website explains truthful product capabilities and leads to download; it must not simulate or mock the native Launcher as a browser experience.
- Artist is a public identity/history surface intended for `artist.postlain.com`. It may present releases, projects, chronology, artwork, film/image and authorized archive material, but does not play music; listening/viewing actions route to appropriate destinations.
- LOSTPAIN is a public community/transparency surface intended for `lostpain.postlain.com`; financial/support behavior remains governed by the canonical ecosystem blueprint and live evidence.
- No shared/global ecosystem navigation is required across sub-sites. On each public sub-site, POSTLAIN in the header returns to Main.
- POSTLAIN ID is infrastructure, not a public product page unless owner policy changes.
- POSTLAIN Life/Finance is private/family and must not be presented, linked, marketed or semantically indexed as a public POSTLAIN ecosystem branch.
- Outside Big Updates, user-facing copy that is new or materially revised must be shown to the owner for approval before commit/publication.

## Creative execution
Target original Awwwards-WOTY-level craft without cloning reference brands. Use POSTLAIN truth first. Apply the current creative directive and the four-reference synthesis where documented: Aesop for contextual direction, MUJI for restraint, Apple for motion discipline, Framer for interaction grammar. Never turn these into visual skins.

Main must communicate through real POSTLAIN material and continuous transformation rather than visible chapter headings, repeated cards or a sitemap-like sequence. Internal storyboard labels such as Launcher, Artist and LOSTPAIN are production planning labels, not automatic public headings.

## Skill routing
Load `.agents/skills/postlain-governance/SKILL.md` first. Then load only task-relevant web/design/performance/accessibility/SEO/Cloudflare skills.

## Engineering
Keep content crawlable, interactions interruptible, mobile separately composed, reduced-motion intentional, and performance budgets real. Avoid patch CSS and duplicate visual systems. Prefer the lowest-cost rendering layer that expresses the approved design. Fake/mock product interaction is not a substitute for real product evidence.
