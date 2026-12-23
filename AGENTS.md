# AGENTS.md — POSTLAIN Official Website

MANDATORY ENTRYPOINT FOR ALL AI/AGENT SESSIONS.

## Bootstrap: must read before any change
1. `docs/POSTLAIN_AGENT_ARCHITECTURE.md`
2. `docs/ECOSYSTEM_MASTER_BLUEPRINT.md`
3. `docs/WEB_CREATIVE_DECISION_LOG.md` when present
4. `docs/APPLE_GRADE_WEB_MASTER_PLAYBOOK.md` when present
5. Current creative/master directive under `docs/` when present
6. Relevant deployment/security documentation and recent `PLOG.md`
7. Actual current HTML/CSS/JS/build/tests for the affected surface
8. For Launcher claims/downloads, verify current release truth rather than copying stale marketing text

## Public ecosystem boundaries
- Main at `postlain.com` is the parent POSTLAIN identity and canonical first encounter.
- Main is one continuous authored journey. Its internal narrative order is overall POSTLAIN → Launcher → Artist → LOSTPAIN → About link, but these are not exposed as section-title navigation.
- Launcher is a public native-product surface at `launcher.postlain.com`. Its website explains truthful product capabilities and leads to download; it must not simulate or mock the native Launcher as a browser experience.
- Artist is a public identity/history surface intended for `artist.postlain.com`. It may present releases, projects, chronology, artwork, film/image and authorized archive material, but does not play music; listening/viewing/actions route to appropriate destinations.
- About at postlain.com/about is the shared public information page for Main and all public sub-sites. Main links to About without repeating its content. Future/Labs is not part of the current Main structure.
- LOSTPAIN is a public community/transparency surface intended for `lostpain.postlain.com`; financial/support behavior remains governed by the canonical ecosystem blueprint and live evidence.
- No shared/global ecosystem navigation is required across sub-sites. On each public sub-site, POSTLAIN in the header returns to Main.
- POSTLAIN ID is infrastructure, not a public product page unless owner policy changes.
- POSTLAIN Life/Finance is private/family and must not be presented, linked, marketed or semantically indexed as a public POSTLAIN ecosystem branch.
- User-facing copy that is new or materially revised must be shown to the owner for approval before commit/publication.

## Creative execution
Target original Awwwards-WOTY-level craft without cloning reference brands. Use POSTLAIN truth first. Apply the current creative directive and the four-reference synthesis where documented: Aesop for contextual direction, MUJI for restraint, Apple for motion discipline, Framer for interaction grammar. Never turn these into visual skins.

Main must communicate through real POSTLAIN material and continuous transformation rather than visible chapter headings, repeated cards or a sitemap-like sequence. Internal storyboard labels such as Launcher, Artist and LOSTPAIN are production planning labels, not automatic public headings.

## Skill routing
Load `.agents/skills/postlain-governance/SKILL.md` first. Then load only task-relevant web/design/performance/accessibility/SEO/Cloudflare skills.

## Engineering
Keep content crawlable, interactions interruptible, mobile separately composed, reduced-motion intentional, and performance budgets real. Avoid patch CSS and duplicated visual systems. Prefer the lowest-cost rendering layer that expresses the approved design. Fake/mock product interaction is not a substitute for real product evidence.
