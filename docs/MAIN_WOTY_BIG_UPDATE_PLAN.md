# POSTLAIN Main Big Update Plan

Updated: 2026-12-27
Status: Planning baseline, pending owner review

## Objective

Rebuild the Main experience as a cinematic first encounter with POSTLAIN. The new experience must make people interested immediately, explain the four public ideas clearly, and hand visitors into the existing sub-sites. It must not be a visual reskin or a longer version of the current six-scene morph.

## Fixed information architecture

1. Real preloader
2. Wordmark-only opening
3. Artist introduction
4. Launcher introduction
5. LOSTPAIN introduction
6. Future / Labs
7. About handoff

The public Main does not show visible labels such as “Launcher”, “Artist”, “LOSTPAIN” and “Future” as a repeated section-heading system. These names may appear where clarity requires a link or compact context label. The story should make each idea recognizable through its material and content.

## Storyboard proposal

### 00 — Arrival / preloader

Purpose: create anticipation while the browser loads real assets.

Visual language: a small controlled field derived from the POSTLAIN wordmark geometry. The field assembles only as assets become ready. No fake percentage. The browser can skip to content if loading is slow. The final state hands into the wordmark opening with the same visual subject.

Required states: cold start, loading, ready, slow network, error fallback, reduced motion, keyboard focus and direct skip.

### 01 — Wordmark opening

Purpose: establish POSTLAIN before explanation.

Only the POSTLAIN wordmark is visible. Its behavior should be an authored transformation or spatial event that makes the wordmark feel alive. The event must have a beginning, a stable pose and a clean handoff. No scroll hint, progress bar, section number or introductory paragraph competes with it.

Exit: the wordmark creates or reveals the material used in the Artist beat.

### 02 — Artist

Purpose: communicate that POSTLAIN is an indie music artist with an international artistic point of view.

Content: one concise approved statement about the artist and music origin. Main does not present a release catalogue, named eras or detailed biography. The visual material should feel like listening, authorship and presence, using verified artwork or a deliberately abstract system that does not pretend to be an album cover.

Exit: the same material changes function and becomes a tool or interface-like field, introducing the idea that POSTLAIN also builds applications.

### 03 — Launcher

Purpose: make the application ecosystem understandable in one glance.

Content: Launcher supports more than one context. The story demonstrates the transition between gaming, work and daily use, including the relationship between landscape and portrait without pretending to show a finished screen that does not exist.

Interaction: the visitor selects or moves between contexts. Main explains and links. It does not contain a fake playable console, fake app data or fake feature dashboard.

Exit: an organized system of moving elements settles into a human-centered, communal composition. This transition introduces LOSTPAIN.

### 04 — LOSTPAIN

Purpose: show the social intention without turning Main into an accounting page.

Content: a short statement about setting aside part of POSTLAIN's revenue to support positive community outcomes. No percentages or detailed finance language on Main.

Visual material: human, calm and documentary in feeling. Avoid charity clichés, heart icons, emotional manipulation and decorative generosity. The CTA leads to the detailed LOSTPAIN page.

Exit: contribution becomes continuity. The visual field opens outward toward work still being made.

### 05 — Future / Labs

Purpose: give visitors a credible reason to explore what is coming next.

Content: only real products, repositories or upcoming surfaces verified from POSTLAIN sources. Each item is a doorway to a real page or truthful status. No invented product roadmap and no generic “future is now” copy.

Interaction: visitors browse active work directly inside the section and choose a surface to research further. The section must feel like an editorial window, not a card grid.

### 06 — About handoff

Purpose: close the first encounter with direction and invite deeper reading.

Content: a short statement about what POSTLAIN is trying to build and contribute. The full explanation belongs to About. The final composition should resolve back to the wordmark, leaving the visitor with a clear next choice.

## Visual system direction

Do not lock a theme before the storyboard blocking is approved. First test three materially different directions.

A. Printed matter and optical structure
A restrained editorial world with paper, ink, crop, fold, registration and spatial typography.

B. Living instrument
A precise field of light, vibration and responsive geometry where every movement reflects attention, sound or state.

C. Directed reality
Real verified POSTLAIN material, filmed or photographed, connected by match cuts and physical transformations.

Each direction must be tested against the same seven beats and the same copy. Select the strongest two for an implementation-intent prototype, then select one after owner review. Do not combine all three into a visual soup.

## Interaction contract

- Native page scroll remains available.
- No visible scrollbar, progress UI or scene counter in the visual design.
- Keyboard arrows, Tab and Enter have equivalent routes.
- Touch has tap alternatives for every pointer or drag behavior.
- Motion is interruptible and reversible.
- Reduced motion keeps the same information and complete composition.
- Dark and light themes are explicit modes, not a CSS filter.
- Focus states remain visible and do not look like generic browser defaults.
- The preloader never blocks content indefinitely.

## Content workflow

1. Verify current truth from Main, Artist, Launcher and LOSTPAIN sources.
2. Write Vietnamese copy for each beat.
3. Owner approves copy before visual polish.
4. Produce two blocking prototypes with the same copy.
5. Review desktop, portrait mobile and landscape mobile.
6. Replace temporary material with verified assets.
7. Implement the chosen direction in the canonical Main.
8. Run accessibility, static fallback, performance and visual checks.

## Hard rejection criteria

Reject a build when it uses repeated cards, visible progress counters, scroll instructions, underlined editorial links, fake product screens, generic gradients, decorative blobs, unsupported claims, duplicated sub-site content, a single desktop layout squeezed onto mobile, or motion with no narrative purpose.

Reject it when the visitor cannot explain what POSTLAIN, Artist, Launcher and LOSTPAIN are after one complete visit.

## Acceptance evidence

Capture the preloader, opening, every handoff, both themes and all four responsive classes. Test cold load, slow load, no JavaScript, reduced motion, keyboard navigation, touch navigation, reverse scroll, resize and failed asset loading. Record actual results. Do not claim WOTY or device acceptance before evidence exists.
