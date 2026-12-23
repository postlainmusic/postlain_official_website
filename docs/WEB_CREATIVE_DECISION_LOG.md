# POSTLAIN Web Creative Decision Log

Updated: 2026-12-23

## Authority
Creative work follows `docs/ECOSYSTEM_MASTER_BLUEPRINT.md`, especially section 3 and execution rules in sections 1 and 11. No standalone design skill file is currently exposed on `main`; if one is added, it becomes an additional local rule and this log must be reconciled with it before further visual changes.

## Creative constitution applied
- Signature: cinematic immersion with minimal functional interaction.
- Preserve the original metallic P as the ecosystem anchor.
- Depth and material must communicate hierarchy or state, not decorate empty space.
- Motion stays restrained, interruptible, reduced-motion safe and low-idle-cost.
- Shared grammar: typography hierarchy, spacing, focus/press response, navigation logic and accessibility contracts.
- Product art direction stays distinct: Main refined; Launcher cinematic/machine-like; Life temporal/intimate; ID precise; LOSTPAIN transparent/editorial.
- No generic glass cards, SaaS dashboard composition, meaningless glow, decorative blob fields or placeholder product screens.
- Progressive enhancement first. Core navigation and product comprehension must work without animation or JavaScript.

## Decisions in current redesign
1. Main is an ecosystem universe, not a stack of product cards.
2. Launcher uses landscape console space and a distinct portrait Personal space. Its website demonstrates the change of mode instead of describing it only in copy.
3. Life is organized as a day timeline rather than a fintech feature dashboard.
4. ID is intentionally the quietest product surface.
5. LOSTPAIN uses editorial/public-record language and does not inherit the dark product aesthetic wholesale.
6. Mobile layouts are composed separately where the product metaphor changes, rather than merely stacking desktop columns.
7. Launcher download is part of the Machine visual system and is included in the production build with existing CSP hashing.
8. Ecosystem portal uses semantic `details` and ordinary links, avoiding SPA dependency.

## Anti-slop review gate
Before accepting a creative change:
1. Remove the logo: does composition still have POSTLAIN character?
2. Remove gradients/glow: does hierarchy still work?
3. Does motion explain presence, focus, transform, travel or rest?
4. Is the product surface materially different from the other POSTLAIN products for a reason?
5. Could this section be mistaken for a common Framer/SaaS template?
6. Does mobile have its own composition when interaction context changes?
7. Does reduced-motion retain a deliberate finished composition?
8. Is every capability claim supported by current product/backend truth?

Failing three or more means redesign, not polish.

## Qualification evidence — 2026-12-23
- Main production visually checked at 1440×1000 and 390×844. Handheld wordmark overflow found and corrected before acceptance.
- Launcher production visually checked at 1440×1000 and 390×844; landscape-machine metaphor and handheld composition remain distinct without horizontal overflow.
- Life production visually checked at 390×844 after deploying the repo-owned Worker build; the Worker custom domain and existing R2 release binding were preserved.
- ID production visually checked at 390×844; keyboard skip/focus path added without changing auth element contracts.
- LOSTPAIN production visually checked at 390×844; public-record art direction remains separate and the skip-link styling is included in the accepted deployment.
- Main and Launcher Cloudflare production builds passed 35/35 repository tests and deployed successfully.
- Unreferenced legacy `assets/site.css` was removed after repository search found no live dependency.
- Signature Digital Matter scene is progressive CSS: static/reduced-motion composition remains complete without scroll animation.

## Remaining external coordination
- Reconcile any new Antigravity design/local skill files if they later land on main.
- Cross-site View Transition enhancement remains an engineering integration item and must not block ordinary navigation.
