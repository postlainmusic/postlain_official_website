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
- Product art direction stays distinct: Main refined/product-led; Launcher cinematic and controller-aware; Life temporal/intimate; LOSTPAIN human, transparent and donation-led. POSTLAIN ID is an in-app Launcher identity capability, not a public product website.
- No generic glass cards, SaaS dashboard composition, meaningless glow, decorative blob fields or placeholder product screens.
- Progressive enhancement first. Core navigation and product comprehension must work without animation or JavaScript.

## Decisions in current redesign
1. Main is an ecosystem universe, not a stack of product cards.
2. Launcher uses landscape console space and a distinct portrait Personal space. Its website demonstrates the change of mode instead of describing it only in copy.
3. Life is organized as a day timeline rather than a fintech feature dashboard.
4. POSTLAIN ID is not a public web product surface. Identity belongs inside Launcher/account infrastructure per the ecosystem blueprint.
5. LOSTPAIN is a voluntary-support and charity-reporting surface. It explains the two independent funding sources, 96/4 voluntary-support policy, transfer states and evidence without claiming registered-charity status or fabricating totals.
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
- LOSTPAIN production visually checked at 390×844; public-record art direction remains separate and the skip-link styling is included in the accepted deployment.
- Main and Launcher Cloudflare production builds passed 35/35 repository tests and deployed successfully.
- Unreferenced legacy `assets/site.css` was removed after repository search found no live dependency.
- Signature Digital Matter scene is progressive CSS: static/reduced-motion composition remains complete without scroll animation.

## Remaining external coordination
- Reconcile any new Antigravity design/local skill files if they later land on main.
- Cross-site View Transition enhancement remains an engineering integration item and must not block ordinary navigation.


## Web 3.0 content truth correction — 2026-12-23
- Public product storytelling is limited to surfaces supported by blueprint truth. Identity is infrastructure, not a standalone marketing world.
- Main must explain POSTLAIN through real products and native principles before brand manifesto.
- Launcher web demonstrates the Console → Personal context shift and may describe only blueprint-backed capabilities.
- Life copy prioritizes understandable daily outcomes over fintech/AI slogans; uncertain automation is framed as reviewable, not omniscient.
- LOSTPAIN content follows blueprint section 8: eligible commercial allocation and voluntary support are independent sources; voluntary support uses the planned 96% charity / 4% project split before applicable costs; acceptance remains disabled until legal/payment gates; public reporting distinguishes reserved, payable, remitted, recipient and evidence.
- Visual qualification requires composition, typography, interaction and mobile art direction to remain strong with decorative effects removed.


## Apple-grade Playbook — Chapter 1 applied
- Normative source: `docs/APPLE_GRADE_WEB_MASTER_PLAYBOOK.md`.
- Clarity gate changed first-view copy on Main, Launcher, Life and LOSTPAIN so product/job/state precedes brand attitude.
- Deference gate removed the Main product hover scan because it added salience without product meaning.
- Depth is retained only where it communicates state: Launcher focus and the Main brand anchor.
- Public actions now respect system truth: LOSTPAIN no longer labels a disabled legal/payment path as an active donation CTA.
- Interaction geometry now includes explicit 44px-class hit areas, keyboard focus and mobile safe-area handling on the primary surfaces.
- Chapter 1 does not authorize typography/material/motion spectacle. Those are gated by Chapters 2 and 3.


## Apple-grade Playbook — Chapter 2 applied
- Geometry is now surface-specific: Main editorial, Launcher device-led, Life temporal/handheld, LOSTPAIN document-led.
- Semantic color roles were introduced at each public surface instead of letting raw hex values carry component meaning.
- High-contrast and forced-colors fallbacks are explicit on the core public CSS surfaces.
- Display typography uses balanced wrapping and controlled reading measure; metadata tracking is reduced and monospace remains reserved for system/time/ledger semantics.
- LOSTPAIN pills were deliberately reduced to document-like control geometry; charity/report content must not inherit Launcher-style hardware curvature.
- Numeric/report surfaces use tabular numerals where comparison matters.
- Material depth remains strongest on Launcher, moderate on Life, low on Main, and lowest on LOSTPAIN.


## Apple-grade Playbook — Chapter 3 applied
- Motion is classified as input response, state transition, narrative transform, or atmosphere; decorative loops are not part of the core language.
- Main scroll mapping is direct while fine-pointer response uses a small interruptible spring. The old CSS transform transition was removed because it introduced artificial input lag.
- Launcher focus geometry is now spring-state driven and interruptible. New keyboard/pointer focus changes replace the target instead of queueing animation.
- Launcher color feedback remains a short interpolation; geometry and color no longer pretend to share the same physical model.
- Reduced Motion removes travel while retaining focus/state contrast.
- 120Hz is treated as an 8.33ms frame-budget constraint, not a visual claim.
- LOSTPAIN remains motion-minimal by design because stable reading and evidence comparison outrank spectacle.


## Apple-grade Playbook — Chapter 4 applied
- Added `assets/design-system.css` as a deliberately small shared primitive/accessibility layer, not a universal visual component library.
- Shared contracts cover font roles, spacing primitives, minimum hit target, focus geometry, safe areas, reduced-motion behavior and visually-hidden content.
- Main, Launcher and LOSTPAIN consume the shared asset; Launcher build inlines it with product CSS and recomputes strict CSP hash.
- Life remains a self-contained Worker surface and embeds the same primitive contract rather than changing deployment architecture for styling convenience.
- Product composition, radius, depth and storytelling remain product-owned. No shared Card/Hero/Glass abstraction was introduced.
- Build tests now enforce shared primitive distribution where external assets are part of the surface contract.


## Apple-grade Playbook — Chapter 5 applied
- Storytelling is now specified as question → evidence → transition, not a sequence of decorative sections.
- The POSTLAIN signature interaction is Context Shift: one computational/device object changes geometry and interaction model as context changes.
- Main now contains a product-truth Context Stage that moves from PLAY/landscape to DAILY/portrait using CSS scroll-driven animation when supported.
- Launcher carries the same signature language as direct product evidence: Console landscape transforms into Personal portrait.
- Both signature scenes progressively enhance: unsupported browsers retain meaningful static composition; mobile and Reduced Motion use a deliberate portrait/static alternative.
- No WebGL, Canvas or video was added because current product truth can be communicated with DOM/CSS at materially lower runtime cost.
- Native scrolling remains untouched; sticky regions provide a reference frame but do not hijack scroll.
- LOSTPAIN remains outside cinematic storytelling; its narrative is money flow and evidence.


## Apple-grade Playbook — Chapter 6 applied
- Anti-patterns are now a qualification gate, not aesthetic preference: unjustified glass, radius inflation, giant-type syndrome, decorative motion, cardification, fake-premium copy, AI decoration, monospace costume, gradient hierarchy, scroll hijacking, fake product UI and award-first engineering are explicitly rejected.
- LOSTPAIN residual 999px capsule styling was removed from navigation/actions/disabled support controls; its geometry now remains document-like.
- Launcher download navigation CTA no longer uses the generic universal pill treatment.
- Life natural-language capture text moved from monospace to the UI reading face because it represents human input, not machine metadata.
- Existing shadows/gradients on Main and Launcher were reviewed rather than mechanically deleted: device/material depth and the signature Context Shift retain only effects with a spatial job.
- No custom cursor, decorative infinite loop, particle field, WebGL, fake donation totals, testimonials or public POSTLAIN ID surface is authorized.


## Ecosystem-wide visual language correction
- The Apple-grade playbook applies to the complete public POSTLAIN ecosystem, not only Main and Launcher.
- Shared POSTLAIN DNA is defined as typography roles, spacing rhythm, metadata treatment, focus/hit geometry, action language, safe areas, motion rules and accessibility behavior.
- Product surfaces retain distinct dialects: Main = editorial/spatial; Launcher = device/tactile; Life = temporal/calm; LOSTPAIN = documentary/trust.
- Launcher Download, Terms and Privacy are now explicitly inside the same design language instead of behaving like detached utility pages.
- Life's self-contained Worker keeps its deployment architecture but maps to the same visual grammar.
- CV remains outside the public product design system because it is a noindex personal document, not an ecosystem/product surface.
- Consistency means recognizable authorship and behavior, not identical layouts, colors or cards.


## Full-ecosystem Apple × Awwwards big-update pass
- The six-chapter Apple-grade playbook remains the governing design standard for every public POSTLAIN web surface.
- Consistency is now enforced at composition level, not only token level: page inset, nav height, display weight/tracking, reading leading, metadata grammar, hit targets and action behavior share one system.
- Main remains spatial/editorial; Launcher tactile/device-first; Life temporal/human; LOSTPAIN documentary/trust; legal/download utility surfaces use a restrained document dialect.
- Product dialects may change palette, depth and scene structure, but may not invent incompatible typography, spacing, focus, action or accessibility behavior.
- No surface may gain spectacle by violating the Anti-Slop gate: no default glass, universal pills, scroll hijacking, decorative WebGL or animation without semantic work.


## Live browser visual qualification — correction pass
- Production browser rendering is now part of the design gate; source-level correctness is insufficient.
- Main desktop failed the first visual pass for giant-type hierarchy and excessive emblem competition. Desktop display scale/object proportion were reduced; mobile emblem pacing was reduced earlier.
- Launcher desktop focus hierarchy was strengthened so Recent is current focus and Library/Discover are supporting context. Console-landscape received a dedicated <=520px-height composition so product evidence fits the first physical frame.
- Life mobile gained quiet live-state evidence. Desktop headline/card proportions were reduced after giant-type syndrome appeared in production render.
- LOSTPAIN mobile now surfaces the 96% allocation evidence in the first viewport. Desktop was recomposed so purpose, evidence and current support status can coexist in the first trustworthy frame.
- These corrections follow Clarity, Deference, Depth, hardware/software symbiosis and the Anti-Slop gate rather than adding spectacle.


## POSTLAIN Web Big Update — Phase 1 foundation lock — 2026-12-24
Owner decisions supersede stale creative assumptions:
- Main is the canonical overall introduction to POSTLAIN, not a hub that reproduces full branch experiences.
- Internal Main story order is overall POSTLAIN → Launcher → Artist → LOSTPAIN → Future/Labs, while public presentation stays continuous and does not announce those worlds with section-title signposts.
- Launcher web exists to explain truthful features/product experience and lead to download. Browser simulation/mock Launcher interaction is explicitly rejected as wasteful and misleading.
- Artist is a dedicated public surface; it may present chronology, releases, projects, image/film/artwork/archive and routes listening/viewing/actions outward. It does not play music.
- Future/Labs is Main-only. It presents real projects currently in development and their truthful state/evidence; there is no Future/Labs sub-site.
- LOSTPAIN mechanics are not re-designed ad hoc. Canonical blueprint/live evidence governs support, allocation, transfer, reporting and evidence semantics.
- POSTLAIN Life/Finance remains private/family infrastructure and is excluded from public POSTLAIN storytelling even if its separate code/deployment continues to exist.
- No shared/global ecosystem navigation is required. Public sub-sites use POSTLAIN in the header as the return path to Main.
- Public copy must carry information or narrative meaning. Generic premium-tech slogans and filler copy are rejected.
- Design Gate remains mandatory before production UI implementation. No replacement public copy is authorized by this documentation update.

### Phase 1 source audit
- Current Main source still contains public Life marketing, explicit product-section navigation, staged/fake UI objects and repeated landing-page section grammar. These are confirmed Big Update removal/rebuild targets.
- No Artist public source/site currently exists in the repository.
- Launcher has an existing product/download engineering foundation that should be preserved while its storytelling/design is rebuilt after approval.
- LOSTPAIN has an existing static factual foundation; financial/support truth remains governed by the ecosystem blueprint and live state.
- Existing Finance/Life deployment is preserved as a separate private/family surface; Phase 1 does not delete or mutate it.


## POSTLAIN Web Big Update — Phase 2 storyboard lock — 2026-12-24
- Added `docs/WEB_BIG_UPDATE_PHASE2_STORYBOARD.md` as the implementation-intent content/storyboard contract.
- Main is storyboarded as one continuous journey: first contact → real Launcher evidence → artistic origin/presence → LOSTPAIN accountability → real Future/Labs WIP → release/end.
- Desktop, mobile and Reduced Motion are explicitly separate compositions. Mobile is not a stacked desktop derivative.
- Launcher sub-site is storyboarded around real capture/evidence and verified download state; browser simulation is forbidden.
- Artist sub-site is storyboarded as current identity/work → living archive → authored chronology → individual work → current horizon, with no on-site music playback.
- LOSTPAIN sub-site is storyboarded current-state-first with 96/4/source separation/ledger/evidence/support state, without donation theater.
- Artist visual acceptance is blocked until real asset inventory, verified chronology/metadata and destination URLs are supplied.
- Future/Labs visual acceptance is blocked until actual public-approved WIP projects and evidence are identified.
- Existing mock UI in current Main/Launcher is not accepted as Phase 3 evidence.
- Phase 2 contains no final marketing copy and authorizes no production UI change.


## 2026-12-24 — WOTY research consolidation supersedes historical creative locks
Canonical creative research: docs/WEB_WOTY_CREATIVE_MASTER_BLUEPRINT.md, commit 0224b26085b7f677ded75e87c5c28b29b405c9cb. Current Main has three groups only: introduction; Launcher → Artist → LOSTPAIN; About link. Future/Labs and public Life/Finance are excluded. Continuous Identity and signature interaction remain hypotheses. Owner authorized remote artwork reuse; exact image delivery remains unverified. Phase 1 research is consolidated, but source revalidation and empirical gates remain open. No production changes, no owner design acceptance or device benchmark claimed. Historical phase locks are not current acceptance evidence.


## 2026-12-24 — Owner-approved Phase 2 activation
Phase 1 research foundation accepted for transition. Phase 2 owns design/prototype validation; Phase 3 owns production engineering and device qualification. Outstanding source/artwork checks follow dependent design decisions without reopening Phase 1. Canonical gate: docs/WEB_WOTY_CREATIVE_MASTER_BLUEPRINT.md at 6c8b8bb475e1266cc64c16c68a133b584ef70a5f. Owner implementation-intent Design Gate remains mandatory. No production change or design acceptance claimed.
