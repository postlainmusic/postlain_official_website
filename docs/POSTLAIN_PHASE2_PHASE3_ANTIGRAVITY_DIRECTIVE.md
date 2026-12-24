# POSTLAIN Web — Phase 2/3 Creative & Engineering Directive for Antigravity

Version: 2026-12-24 consolidation. Status: implementation directive; Phase 2 creative acceptance **FAIL / OPEN**. Scope of this cycle: **postlain.com Main + /about**. Owner: LUCIINGO / POSTLAIN. Work in the existing `postlainmusic/postlain_official_website` repository on `main`; Cloudflare builds the canonical site. No Figma workflow is required or wanted.

## 0. Read this correctly

This file consolidates the owner interview, research, latest repository rules, failed live iterations and the agreed Phase 2/3 plan. It is not approval of the current website or of new public copy. It gives Antigravity an executable brief, not permission to claim a WOTY result.

Precedence: latest direct owner instruction → current product/financial/legal truth and `AGENTS.md` → `docs/POSTLAIN_AGENT_ARCHITECTURE.md` and current master blueprint → this consolidation → historical design/storyboard documents. Reconcile a conflict explicitly; do not blend contradictory versions.

Mandatory first reads in the repository: `AGENTS.md`, `.agents/skills/postlain-governance/SKILL.md`, `docs/POSTLAIN_AGENT_ARCHITECTURE.md`, `docs/ECOSYSTEM_MASTER_BLUEPRINT.md`, `docs/WEB_CREATIVE_DECISION_LOG.md`, `docs/APPLE_GRADE_WEB_MASTER_PLAYBOOK.md`, `docs/WEB_WOTY_CREATIVE_MASTER_BLUEPRINT.md`, recent `PLOG.md`, then actual current Main/About HTML, CSS, JS, build, tests and Cloudflare configuration. Read current Launcher release truth before any product claim. The older `docs/WEB_BIG_UPDATE_PHASE2_STORYBOARD.md`, `docs/MAIN_CREATIVE_DIRECTION_VNEXT.md`, `docs/B_C_DESIGN_GATE.md`, and `docs/WEB_BIG_UPDATE_PHASE3_DESIGN_GATE_STATUS.md` provide historical ideas, not current scope when they conflict.

### Superseded interpretations

- Main currently has three content groups: overall POSTLAIN introduction → Launcher / Artist / LOSTPAIN introductions → About link. The public journey may use more internal beats, but **Future/Labs is not part of current Main**, and Life/Finance and POSTLAIN ID are not public branches. Older diagrams with Future/Labs or Artist before Launcher do not govern.
- The old Figma Design Gate v3 was provisional historical input. The owner explicitly rejected the production result. The **actual web render and owner review** are the present visual gate. Do not cite old approval as acceptance.
- The metallic P is an available original asset, not an entire design system. It may change in the future. No fixed dark/luxury palette, emblem aperture, typography choice or editorial montage is locked merely because a prior build used it.
- Historical documents once called Phase 2 a storyboard and Phase 3 a visual gate or Phase 4 implementation. For this cycle, **Phase 2 = Creative Production; Phase 3 = Production Engineering**, as specified below.
- Previous build/test/deploy PASS was technical evidence only. The owner explicitly marked Phase 2 FAIL on actual mobile composition.

## 1. Owner interview — locked intent

1. The ambition is original, deeply crafted work competitive with Awwwards Website of the Year, with no award guarantee. The strongest first-time memory should be that the UX/UI itself feels unlike another brand; then a sense of a larger world and a real person with something to say.
2. Direction **B+C: Living Artifact + Directed Reality**. Real POSTLAIN content and assets are the visual material. Framing, sequence, spatial continuity, editing, meaningful interaction and motion direct attention. This is not a fixed skin, AI concept poster, stock photography, fake product screen or a template with effects.
3. Emotional core, cinematic delivery, rebellious attitude in controlled amounts, future-facing but human. Contemporary and clear first, slight modern-retro/memory accent; pastel can appear where the real material and light warrant it. Dark/monochrome/pastel are possible scene states, not mandatory global themes.
4. POSTLAIN is the permanent identity. Music/art is its origin and DNA; product, experience and contribution grow from the same authorship. Internal reasoning model: **Expression → Utility → Value → Contribution**. This model is not automatically public copy.
5. Main is one directed storyboard, not a sitemap or a collection of colored sections. The internal order is **POSTLAIN → Launcher → Artist → LOSTPAIN → About**. Do not display these as chapter headings. Proper names may label destinations, actual works or evidence.
6. Main introduces; dedicated sites explain detail. Launcher is a real Android native product with Console landscape and Personal portrait contexts. The site must not simulate the app. Artist presents current work and selective TEVR/LUCIINGO history, with outward links, **no playback on Main**. LOSTPAIN is factual and dignified. About carries fuller information.
7. No top ecosystem navigation on Main. Normal links, direct destinations, deep links, keyboard access and an easy escape from the narrative remain available. On sub-sites, POSTLAIN header links home.
8. Mobile is independently composed: scene order within a beat, camera/crop, layer count, input and choreography may change while the semantic story stays the same. It cannot be a squeezed desktop or a long stack of prose.
9. Motion is causal, interruptible, reversible where scroll-linked, and settled when idle. Input responds immediately. Reduced Motion is authored, not a frozen intermediate animation. Sound, if later justified, is controllable, contextual and never autoplay blasting; this cycle does not require music/audio.
10. All new or materially revised public Vietnamese copy is presented to the owner for approval before commit/publication. Existing approved copy can be retained while creative architecture is rebuilt. No invented biography, product feature, release, metric, impact or legal state.
11. The owner authorized direct repository/Main implementation and Cloudflare deployment for this website; render on the actual web for review. Do not substitute Figma or make the owner approve abstract promises. A coherent, reviewable result precedes final acceptance.

## 2. Product and evidence boundaries

| Surface | Main's job | Truth boundary and destination |
| --- | --- | --- |
| POSTLAIN | Orient the visitor through real identity and work. | No generic manifesto or claim to be a corporation/registered charity. About: `/about`. |
| Launcher | Show why Console and Personal are two contexts of one native product. | Only current verified capabilities; actual captures/video when available. Do not build faux app UI, empty phone frames or an interactive browser demo. `launcher.postlain.com` owns detail/download. |
| Artist | Current POSTLAIN work carries most weight; earlier TEVR/LUCIINGO material provides selective context. | Verify release metadata, dates, rights, privacy and outward URLs. Do not fetch or play protected audio on Main. `artist.postlain.com` owns archive/detail. |
| LOSTPAIN | Introduce contribution and accountability with calm, checkable information. | Voluntary support 96% charity / 4% project before applicable costs is distinct from commercial allocation. Intake and remittance state must be checked live; no fake total/recipient/receipt, payment CTA or registered-charity claim. `lostpain.postlain.com` owns reports. |
| About | Reading-first reference for the shared public identity and policies. | Approved factual content, clear links, no invented contact address. |

Public Life/Finance is private family work and excluded. POSTLAIN ID is app identity infrastructure, not a public web world. Future/Labs is excluded from this Main scope; do not reinsert it merely because historical storyboards show it.

Evidence register per asset/claim: **V** verified current source/live truth; **O** owner-confirmed fact requiring approved public wording; **D** future direction clearly marked; **M** missing or insufficient evidence; **P** proposed visual interpretation; **T** actually measured test. Do not promote P/M to V/T. For each asset record source, rights/approval, date/version, resolution/aspect, destination, fallback and owner.

Known material: original brand P asset, verified current artist cover artwork already embedded in Main, existing approved Vietnamese copy and live site. The web repo did not contain current real Console/Personal captures at the last inspection; old launcher-repo feedback screenshots are not automatically current product evidence. Verify anew rather than assuming absence or reuse. No screenshot, fake outline or generic device can masquerade as current Launcher. Material scarcity is a design constraint, not permission to fill space with decoration.

## 3. Research synthesis and design principles

The 2026-12-23 master directive screened a broad corpus and recorded 140 named creative/developer/standards leads. This is an **index of leads**, not a claim that every individual award, current site state or implementation was independently revalidated. `docs/WEB_WOTY_CREATIVE_MASTER_BLUEPRINT.md` separates verified sources (V), historical leads (H), proposals (P) and measured experiments (M). Do not call an unmeasured prototype a successful benchmark.

### Findings to apply

- The strongest digital work turns subject matter into its interaction model. The work, archive, product behavior and evidence should cause the interface; an effect library must not cause the concept.
- One governing idea must connect the journey. Different scenes can have different density/material, but random 3D, cursor tricks, parallax, shader, cards and a conventional mega-footer do not add up to one world.
- Worldbuilding must preserve agency. Orient fast, permit direct links, make narrative exploration optional, and keep download/factual routes immediately usable.
- Depth means relationship, occlusion, hierarchy and continuity; it is not synonymous with shadow, blur, chrome, glass or a large P watermark.
- Dynamic density is **silence → tension → build → density → release**. Whitespace must perform a temporal or semantic job; dead empty viewport space fails.
- Performance is part of art direction. Technique follows the required image and behavior. Some award-level work is film, typography or DOM rather than WebGL.
- Archive is evidence, not a corporate timeline. Current work leads; the past is selected when it changes how the present is understood.
- Sound is a structural possibility only when rights, generation, controls and mute equivalence are resolved. Do not add stock whooshes or protected music.

### Four reference schools — narrow roles, no imitation

1. **Aesop:** contextual art direction; different subjects may deserve different material worlds. Do not borrow packaging/retail aesthetics.
2. **MUJI:** editing and restraint; emptiness is capacity only when it has purpose. Do not copy beige or starve the page of meaning.
3. **Apple:** immediate feedback, continuity, hierarchy and agency; do not copy a product-page layout, glass or type scale.
4. **Framer:** explicit state/variant thinking and grouped interaction choreography; do not apply preset fades, scale entrances or template aesthetics.

Order: POSTLAIN truth → contextual direction → editing → motion discipline → state grammar → original POSTLAIN art direction.

### Working design language, not a skin

- Personality: emotional → cinematic → restrained rebellion → future-facing → occasional provocation.
- Form: organic and alive, fluid when it transforms, engineered beneath; tension only with narrative reason.
- Material: defined by response, mass, resistance, light and surface behavior. No global chrome/glass/metal mandate.
- Color: image/material/context-led; pastel and faded/filmic possibilities, contemporary foundation, retro accent. Avoid luxury-black and SaaS-candy defaults.
- Typography: neutral and precise for function; editorial/cinematic expression when it carries a scene. Vietnamese diacritics, line measure and zoom are designed. No giant sans headline plus monospace eyebrow as default.
- Images: directed, human, specific; imperfections only with meaning. No AI emotional stock, fake grain or faux analog costume.
- Shared identity across Main/sub-sites lives in craft, pacing, interaction quality, motion physics, typography logic and worldview, not identical cards or colors.

### Research sources and use

High-weight case-study families: Locomotive (Pangram Pangram, Editorial New, K72, Haven); Dogstudio KIKK; Immersive Garden (Amazon New World, David Whyte); Stink Studios (Inside Abbey Road, Spotify Year in Music, National Parks); UNIT9 HelloRun; Basement; Noomo; Codrops analyses of Crosswire, Podium, MERSI, The Spark, Nomadic Tribe and related creative engineering. Their role is to test principles of narrative, material and runtime, **never to clone a page**. Full 140-lead registry and source URLs remain in the source directive `POSTLAIN_MASTER_CREATIVE_EXPERIENCE_WEB_ENGINEERING_DIRECTIVE_v2.1.md` (owner's saved file; not a repository rule). Core verified web references:

- Chrome Scroll/View Timelines: https://developer.chrome.com/docs/css-ui/scroll-driven-animations/ — reversible position-linked animation; feature detection/fallback and compositor-eligible properties still matter.
- Chrome performance case study: https://developer.chrome.com/blog/scroll-animation-performance-case-study — conventional main-thread scroll handlers can jank; case-study results are not POSTLAIN measurements.
- web.dev Web Vitals: https://web.dev/articles/vitals — LCP, INP and CLS targets at p75, mobile and desktop separately.
- W3C WCAG 2.2: https://www.w3.org/WAI/WCAG22/quickref/ and https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions — AA baseline, meaningful reduced-motion alternative.
- Three.js cleanup: https://threejs.org/manual/pages/cleanup.html — only relevant if an approved scene genuinely needs WebGL.

## 4. Phase 2 — Creative Production (current priority)

**Outcome:** a complete, distinctive Main + About experience on the actual web, with desktop/mobile/reduced-motion design and owner visual acceptance. Build green is insufficient. Do not start Phase 3 because a subtask landed.

### 2.1 Truth mining and creative architecture

Inspect live/source/product state and the latest release; inventory usable assets and claims. Establish the visitor's question, evidence and exit for every beat. Compare at least three **meaningfully different** blocking directions: continuity through one artifact; a spatial journey; editorial/cinematic montage. These are experiment families, not mandated final forms. Develop the strongest two into implementation-intent desktop/mobile compositions and review them against the replacement test. Choose one governing idea based on visual evidence, not an agent adjective.

Deliver: asset/claim register; narrative score; two rendered candidates with start/middle/end frames and reverse/fast-scroll behavior; documented choice and rejected risks.

### 2.2 Main — continuous authored journey

Internal beat contract:

1. **First encounter:** actual POSTLAIN material and meaningful first five seconds; no predetermined logo hero, forced intro, autoplay film or huge empty stage.
2. **Utility resolves:** show a truthful relation to Launcher, then the real Console/Personal distinction. If captures are unavailable, do not present a finished product scene; design a truthful, intentional equivalent from verified material without empty screen rectangles.
3. **Origin becomes present:** the transition to current artist material must explain why artistic practice and native product belong to one identity. Current work dominates; selective archive is context.
4. **Value becomes accountable:** artistic density resolves into the clearer LOSTPAIN register. Real mechanism/state, no guilt cinema or simulated impact.
5. **Release:** About destination and utility/legal links remain accessible; no sitemap-like finale.

For every beat specify subject, information gained, real material, visual composition, incoming/outgoing handoff, link availability, mobile choreography, reduced-motion frame, no-JS fallback and runtime cost. Different stages must feel related by causality, not merely by sharing a background color.

### 2.3 About — reading-first counterpart

Use the existing approved factual content. Create clear reading hierarchy, sensible index/anchors, responsive long-form layout, semantic headings, source-backed claims, privacy/legal routes and stable mobile reading. It is a reference document, not a duplicate Main or another cinematic spectacle. New copy requires owner approval.

### 2.4 Experience coordination

Native scroll, normal anchors and HTML links are the authority. Scroll state is deterministic and reversible; input/hover/tap focus state is separate and immediately responsive. For each handoff define outgoing/incoming subject, eye trace, overlap, hold for reading, reverse, fast flick, resize and interruption. Use a cinematic cut when continuity would be meaningless. No mandatory loader, scroll hijack, artificial delay, permanent idle animation or pointer-only action. Hover enriches; touch and keyboard preserve meaning.

Rendering ladder: semantic HTML → CSS layout/type/material → CSS scroll/view timelines where supported → small bounded JS/WAAPI → media/canvas/WebGL only for demonstrated expressive need. Do not introduce GSAP, Lenis, Three.js or a framework migration by fashion.

### 2.5 Adaptive art direction

Compose desktop, tablet, 320–430px portrait phones and short landscape phones as related **but distinct** arrangements. A wide Console capture may travel through a narrow viewport rather than becoming an unreadable thumbnail; a portrait Personal capture gets its own treatment. Design image failure, slow loading, large text/200% zoom, touch targets, focus order, high contrast, reduced motion and no-JS states. Static mode uses discrete authored frames, not a paused transition.

### 2.6 Creative qualification / owner gate

Render and inspect first/mid/last frames, every handoff, reverse scroll and fast scroll on desktop and mobile, plus About and static/reduced-motion paths. Run ablation: remove logo, color, motion and optional depth; identify whether the actual concept survives. Compare against the approved B+C intent, the owner's physical-phone screenshots and the anti-slop veto. Owner reviews the complete live experience; fix failed concept/composition before polishing offsets.

**Hard veto:** generic hero/paragraph/cards; long vertically stacked prose; empty aspect frames; fake UI/evidence; giant logo as the sole idea; background-color changes pretending to be transitions; mobile overflow or desktop stacking; unreadable Vietnamese; hidden links; decorative loops; copy drift; weak material provenance. Two weak scene-qualification answers mean redesign.

Phase 2 passes only when the full Main/About journey reads as an unmistakable POSTLAIN experience, is independently composed on mobile, works as static/reduced-motion, uses truthful material and approved copy, and the owner accepts the actual visual result. Record pass/fail evidence. The current site does **not** meet this gate.

## 5. Phase 3 — Production Engineering (after Phase 2 acceptance)

### 3.1 Architecture and implementation integrity

Consolidate the accepted experience into one coherent source structure. Remove abandoned CSS override strata, duplicate state owners, temporary shims and dead prototypes. Semantic/crawlable HTML carries the story; JS is progressive enhancement. Preserve site routes, security, CSP and Cloudflare deployment contracts. Do not mutate generated `dist` as the source.

### 3.2 Media pipeline and delivery

Verify source/rights, resolution, decoding, responsive encodes, aspect reservation, poster/fallback, preload priority, lazy loading, CDN/CSP exact origins and cache versioning for each asset. Treat a remote image failure as a designed state, not an invisible blank. Record provenance and failure path. No protected audio is fetched or embedded without authorized files.

### 3.3 Adaptive runtime and performance

Measure rather than claim: initial rendering, scroll frame pacing p95/p99, input responsiveness, memory, idle CPU, offscreen/hidden suspension and thermal symptoms on representative hardware including TECNO KL7. 60Hz requires 16.67ms frame interval, 120Hz 8.33ms; neither display rate proves achieved fps. Prefer transform/opacity where appropriate, avoid layout/paint storms, cap DPR/texture cost only when justified, and settle every animation. Static/lower tier must look intentional.

Core Web Vitals reference targets at p75 field data: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1. Label lab proxies separately; if traffic is insufficient, do not fabricate field acceptance.

### 3.4 Accessibility and compatibility

WCAG 2.2 AA baseline, reduced-motion accommodation, keyboard/focus, touch targets, contrast/forced colors, semantic reading order, zoom, browser history and deep links. Test Chrome Android, Safari/iOS and desktop engines; test no-JS, image failure, slow network and landscape. A visual-only audit does not establish accessibility.

### 3.5 Deployment, security and recovery

Verify exact GitHub commit → Cloudflare deployment → canonical `postlain.com` and `/about`; inspect normal URL without a cache-busting query. Check CSP, headers, redirects/canonicals, error states, SEO, asset delivery and rollback to known-good. Observe after deployment. Green build, deploy success and browser screenshot are separate evidence classes.

### 3.6 Final acceptance

Compare production with Phase 2's accepted frames and behavior, including mobile physical-device review. Verify all public claims and destinations, tests, performance/accessibility, recovery and visual craft. Only then call the result complete or a credible WOTY submission candidate. An award cannot be guaranteed.

## 6. Experiments and evidence ledger

Carry these from the current master blueprint; each record needs input, expected result, observed result, environment, artifact, status and remediation.

| ID | Design/prototype check | Primary phase |
| --- | --- | --- |
| E01 | Compare three blocking concepts, strongest two in renders; inspect start/mid/end and reverse. | 2 |
| E02 | Typography/Vietnamese glyphs at 320/390/768/1440 and zoom. | 2 |
| E03 | Material/light and hierarchy consistency; ablation. | 2 |
| E04 | Spring retarget/cancel at simulated 30/60/120Hz, if spring used. | 2 |
| E05 | Scroll bounds, reverse, fast flick and determinism. | 2 |
| E06 | Handoff eye trace/intermediate readability. | 2 |
| E07 | No-JS, static and reduced-motion equivalence. | 2 |
| E08 | Touch, keyboard and non-drag alternative. | 2–3 |
| E09 | Resize, hidden/offscreen lifecycle and cancellation. | 2–3 |
| E10 | Artwork decode, network failure and CSP. | 2–3 |
| E11 | Browser trace and actual KL7 performance. | 3 |
| E12 | Remove logo/color/motion/3D/sound and perform comparative human review. | 2 |

No experiment is marked PASS because code contains a matching assertion or a preview was generated. Record an observed result. Prior analytical comparisons and source inspections are not field measurements.

## 7. Execution protocol for Antigravity

1. Bootstrap rules and inspect current source/live truth. Do not begin with a CSS patch.
2. Resolve this cycle's scope and collect evidence; make an asset/claim register.
3. Design narrative beats and at least two implementation-intent visual candidates; show mobile and reduced motion as designed states.
4. Reject generic concepts internally. Implement the coherent approved direction in the repo, using existing copy until any replacement copy is owner-approved.
5. Render the actual web at meaningful scroll positions and repair composition/motion problems, then run focused tests and broader required checks.
6. Commit coherently to `main` without force/history rewrite. Watch Cloudflare and inspect the canonical production URL on desktop/mobile. Record commit, deployment, visual evidence, tests and limits separately.
7. Do not stop after a small patch and call it Phase 2. Keep working until the **whole** Phase 2 gate is reviewable and accepted, or name a verified external evidence blocker. Do not cross into Phase 3 while the creative gate fails.
8. Update `PLOG.md` and affected durable docs to reflect actual state, not an aspiration. If older documents conflict, mark the historical ones as superseded rather than silently following them.

### Scene review questions

Why does it exist? What does the visitor understand afterward? Which POSTLAIN truth caused this form/behavior? Would the concept survive if another brand replaced the name? What happens without motion, on portrait mobile, on weak hardware, with keyboard and with reduced motion? What is the measured cost? Is every public claim supported? If answers are weak, redesign the scene before polishing it.

### Status at handoff

Current Main production and prior screenshots were rejected by the owner: vertical content blocks, excessive dead space, logo as visual crutch and insufficient mobile composition. A later local alternative with empty Console/Personal frames was also rejected internally and **not committed**. Existing deployment success, artwork loading and cache corrections do not change the Phase 2 verdict. The next agent must first solve art direction and narrative with real material; a CSS-only visual pass is not completion.

## Appendix A — complete archival research lead index

This is the 140-entry lead registry from the 2026-12-23 directive. It is included so Antigravity has the research map in **this one file**. A name in this list does not certify that its current site, award status or implementation has been rechecked. Validate a specific primary case study before citing a technical detail. These are reference leads, never components to copy.

**01–30, studio/campaign leads:** 01 Locomotive Pangram Pangram Foundry; 02 Locomotive Editorial New; 03 Locomotive K72; 04 Locomotive Haven Studios; 05 Locomotive Webisoft; 06 Locomotive Sundae Creative; 07 Locomotive Baillat Studio; 08 Locomotive Elektra Virtual Museum; 09 Locomotive Destigmatize; 10 Dogstudio KIKK Festival 2016; 11 Immersive Garden Amazon New World; 12 Immersive Garden Aten7 / Toom Archives; 13 Immersive Garden Masar Destination; 14 Immersive Garden Rain Forest Food; 15 Immersive Garden Longines Spirit Flyback; 16 Immersive Garden David Whyte Experience; 17 Stink Studios Inside Abbey Road; 18 Stink Studios Spotify Year in Music; 19 Stink Studios Google National Parks Centennial; 20 Stink Studios Far Cry 4: What Are You Made Of?; 21 Stink Studios Polaroid: The Fishbowl; 22 Stink Studios Fly Victor Data Stories; 23 Stink Studios The New School: Be A Force Of The New; 24 UNIT9 HelloRun; 25 UNIT9 Heels: Duffy Wrestling League; 26 UNIT9 Nissan Rogue: The Detour; 27 UNIT9 Schneider Electric Wiser Interactive; 28 UNIT9 Lanificio Luigi Ricceri; 29 UNIT9 Bali Temple Explorer; 30 Basement Daylight.

**31–60, studio/developer case leads:** 31 Basement Next.js Conf; 32 Basement Ranboo; 33 Basement MrBeast; 34 Basement Chronicles; 35 Noomo Website of the Year / technical write-up; 36 abeto / Igloo Inc. technical reconstruction; 37 Vicente Lucendo Igloo / Messenger / Summer Afternoon; 38 Merci-Michel / KODE technical archive; 39 Adoratorio Awwwards Conference case study; 40 Unseen Studio Crosswire; 41 Codrops Phantom.land; 42 Codrops Aurel's Grand Theater; 43 Codrops Ronin161 Portfolio; 44 Codrops Design Embraced; 45 Codrops Federico Pian Portfolio; 46 Codrops Studiogusto; 47 Codrops Akaru 2019; 48 Codrops Ciel Rose; 49 Codrops Gabriel Contassot Portfolio; 50 Codrops Podium; 51 Codrops Metalab / Nathan Dallaire; 52 Codrops makemepulse / Nomadic Tribe; 53 Codrops Gabriel Norman / MONOGRID; 54 Codrops 14islands; 55 Codrops Clay Boan / single-canvas adaptive WebGL; 56 Codrops Stas Bondar; 57 Codrops More Than a Portfolio / Joseph Santamaria; 58 Codrops Kononenko Architectural Bureau; 59 Vide Infra ERA WebGL case study; 60 Digital Disruptors UltraSuperNew / UltraSuperCity.

**61–100, screened creative-development leads:** 61 Windsurf × Metalab; 62 FUTURE THREE® self-redesign; 63 Weisdevice; 64 Forged.build / WebGPU; 65 OPTIKKA scroll-synchronized frames; 66 Eloy Benoffi; 67 Ponpon Mania; 68 Martin Laxenaire portfolio game; 69 Daiki Fujita Portfolio 2025; 70 Shader.se; 71 New Obys identity; 72 Thibault Guignand; 73 Artem Shcherban; 74 Susurrus; 75 4WIDE; 76 False Earth; 77 Giulio cyberpunk portfolio; 78 Exat; 79 R---K '26; 80 Arnaud Rocca; 81 Pell Mell; 82 San Rita; 83 Maria Vasilyeva; 84 Noho; 85 Heron AI; 86 Chasing the Moment; 87 Yichen Xie; 88 ULTRAGRID; 89 bleibtgleich '26; 90 House of Yellow; 91 Vivid; 92 Depth / renderer in Figma; 93 Yestalgia / Decathlon; 94 Still / WebGPU garden; 95 Goodgrowth; 96 Sixty Frames for the Record; 97 Run Rob Run; 98 HAOQI.DESIGN; 99 Chems.Studio; 100 PX PUSH.

**101–130, screened creative-development leads:** 101 Cerebrium; 102 Dash Creative; 103 ZERO; 104 Trionn; 105 The Sleepers; 106 Ten Years Away; 107 Stefanos Tsitsipas digital athlete; 108 Bisous; 109 Shopify Spring '26 Edition; 110 A Better Lou; 111 Sketching the Impossible; 112 Horeca; 113 Corentin Bernadou; 114 Better Off® Lookback; 115 Three.js Conference; 116 Telha Clarke; 117 Flim; 118 Obys Design Books; 119 The Spark; 120 Frequency Breathwork; 121 UntilLabs; 122 The Monolith; 123 Arts Corporation; 124 24/7 Artists; 125 Nite Riot; 126 Warhol Arts; 127 Troa '25; 128 Green Stack; 129 Gentle Rain; 130 Dondre Green.

**131–140, engineering/accessibility references:** 131 Chrome CSS Scroll-Driven Animations; 132 web.dev Animation Performance Overview; 133 web.dev High-performance CSS Animations; 134 Three.js Manual Resource Cleanup; 135 Three.js Manual Responsive Rendering; 136 W3C WCAG 2.2 Animation from Interactions; 137 W3C Focus Appearance; 138 W3C Target Size Minimum; 139 W3C Target Size Enhanced; 140 W3C SCR40 Reduced Motion in JavaScript.

Primary discovery locators: https://tympanus.net/codrops/tag/case-study/ ; https://locomotive.ca/en/work ; https://immersive-g.com/projects/ ; https://www.stinkstudios.com/work ; https://archive.unit9.com/ ; https://basement.studio/showcase ; https://www.awwwards.com/ . Revalidate specific pages before relying on them. The separate current master blueprint records verified primary reads and newer research refinement; this appendix is archival coverage, not 140 verified findings.
