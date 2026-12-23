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

## Pending creative qualification
- Browser-level visual QA at desktop and handheld widths.
- Reconcile any new Antigravity design/local skill files after they land on main.
- Audit legacy `assets/site.css` and older product CSS only after proving no live surface depends on them.
- Cross-site transition enhancement may be added only after routing/deployment topology is confirmed and no navigation is blocked.
