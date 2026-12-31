# Lumora — Landing Page Implementation Plan
**Project:** Lumora ✦ Midnight Spectrum (approved V5 direction)  
**Scope:** production-quality marketing landing page redesign, with a safe staged integration into the existing repository  
**Status:** executable handoff for Claude Code or another coding assistant; no repository modifications are made by this documentation  
**Companions:** [Design system](design-systems.md) · [Motion system](motion-systems.md)

## 1. Objective and boundaries

Implement the approved landing page as original, maintainable, mobile-first product UI at the visual standard of a flagship design case study. Preserve the functioning hackathon-winning product underneath it. This phase is not an app rewrite, new business model, billing migration, backend redesign or release authorization.

### Read before touching any code

1. Read these three documents fully, following cross-references.
2. Open the [approved live V5 prototype](https://lumora-editorial-concept.trustworthypear5.chatgpt.site/) at desktop and a mobile viewport. Explore the hero's four source nodes, workflow transition, evidence demo and citations, role selector, FAQ and closing preview. Record behavior and screenshots if permitted. Do not modify the prototype.
3. Inspect the ten screenshot references under `design/landing/`. They are visual review inputs, not app assets.
4. Inspect the actual checked-out [Lumora repository](https://github.com/learnerakshay/Lumora), including current branch, dirty state, actual route and framework architecture, dependencies, auth, feature/plan data, original logo and legal destinations. Compare existing [production landing page](https://www.getlumora.in/) non-destructively if useful. Do not assume the repository's technologies from this document.
5. Verify the two canonical assets under `design/assets/`; the prior screenshot ZIP does not contain them. They are expected inputs, not confirmed files. Use temporary authored fallbacks when absent; report missing assets explicitly.
6. Read applicable repo instructions, including AGENTS.md, CLAUDE.md and contribution conventions. Do not overwrite user changes or expose configuration secrets.

### Precedence when sources differ

| Decision | Source of truth |
|---|---|
| Product functionality, routes, authentication, pricing, legal, privacy | Current verified repository/product config and user-approved copy |
| Visual layout, section order, interaction feel | Approved live V5 + frozen reference JPEGs |
| Target semantic tokens, accessibility, components | Design system; use accessibility improvements even if a prototype state is weaker |
| Timing, progressive enhancement, realistic 3D implementation | Motion system (recommended engineering targets) |
| Rollout, phase gates, testing | This plan and actual repo constraints |
| New business/product claims or scope expansion | Owner approval; do not guess |

If the live prototype changes, retain the frozen V5 references as the visual baseline and flag the mismatch. Preserve approved design; do not independently redesign to a generic theme, use references as background screenshots, or invent features to fill space.

### Out of scope until approved separately

- Authenticated Workspace, chat, notes/library, career app screens, account settings or dashboard redesign.
- Changing API endpoints, auth providers, DB schema, quotas, pricing, payments, data retention or secret handling.
- Major framework upgrade, package-manager migration, UI library replacement or application-wide theme reset.
- Public deployment, pushing to production/main, opening paid service subscriptions or changing production environment variables.
- Adding fabricated users, ratings, testimonials, performance/security claims, unverified badges, third-party copied visuals, intrusive tracking or sound.
- Generating unrelated imagery. Create/supply original art and film separately; no hero video.

## 2. Folder contract

Use one documentation/design root as requested:

```text
repo/
├── design/
│   ├── design-systems.md
│   ├── motion-systems.md
│   ├── implementation-plan.md
│   ├── landing/
│   │   ├── 01-hero-desktop.jpg
│   │   ├── 02-hero-mobile.jpg
│   │   ├── 03-galaxy-detail.jpg
│   │   ├── 04-workflow.jpg
│   │   ├── 05-evidence-demo.jpg
│   │   ├── 06-bento-grid.jpg
│   │   ├── 07-career-intelligence.jpg
│   │   ├── 08-pricing.jpg
│   │   ├── 09-closing-section.jpg
│   │   └── 10-full-page.jpg
│   └── assets/
│       ├── galaxy-nebula.webp
│       └── evidence-proof.mp4
└── (existing app source, public assets and tests; retain actual repo conventions)
```

Place the three markdowns directly under `design/`. Extract all ten JPEGs from the screenshot ZIP directly into `design/landing/`. Put the two future production assets in `design/assets/`. If asset names differ, update all local references intentionally rather than silently depending on a renamed file. Asset derivatives (compressed mobile/desktop images, video poster, transcode if necessary) may be stored in the framework's normal served assets location; canonical originals remain in design/assets. Reference JPEGs must not be imported into the page or copied into public distribution. Use an explicit asset mapping if the framework cannot resolve files outside its source directory. Check licenses and include only assets authorized for usage.

## 3. Phase 0 — repository audit and baseline (no feature work)

**Goal:** know exactly what exists, prevent regression, and make implementation realistic.

### Steps

- [ ] Run read-only repo inventory; record `git status --short`, branch, current commit, package manager and lockfile. If uncommitted user edits overlap landing scope, stop and ask how to proceed. Never discard work, use destructive reset, or overwrite generated/current config.
- [ ] Read package manifests/scripts, route files, app shell, CSS strategy, UI components, icons, motion dependencies, bundler, TypeScript settings, SSR/CSR approach, tested browser support, asset hosting and CI.
- [ ] Trace root/public marketing layout, shared nav/footer, auth links, pricing config, active legal pages and actual destinations. Identify CSS or layout coupling into authenticated app.
- [ ] Run the repo's documented install/build/test commands using its existing package manager and lockfile; no new packages yet. Use appropriate frozen/locked installation where the repo supports it. Inspect dependency warnings and note existing failures.
- [ ] Run the existing site locally using documented scripts, record baseline desktop/mobile screenshots, performance trace and console issues. Verify existing non-landing routes work without collecting private account data; use existing local test configuration and authorized test account only if needed.
- [ ] Inventory all approved JPEG filenames and media. Report missing files, dimensions, formats, rights/ownership and estimated optimized sizes. Check actual font family/license possibilities. Do not fetch random assets or edit original app files to simulate missing functionality.
- [ ] Produce an audit summary: actual stack, current route files, proposed landing-only files, reusable components, pricing/route truth, dependencies and rationale, known test failures, risk/rollback plan.
- [ ] Until approved for changes, provide the audit and wait for owner to confirm any consequential integration changes. A separate working branch should be used once authorized (e.g. `feat/midnight-spectrum-landing`), based on the appropriate existing commit. No push/deploy without explicit approval.

**Gate:** all paths and dependencies grounded in current checkout; original app builds or baseline failures documented; scope is confined to landing. Unknowns identified, no architecture guessed.

## 4. Target architecture (adapt to existing stack)

Do not convert the repository to a different framework just because the prototype is built differently. Example conceptual structure (use actual conventions):

```text
<existing marketing route>/
  LandingPage                    # composition + landmarks
  components/
    LandingHeader
    Hero
      SourceNetwork              # accessible DOM nodes and interaction state
      GalaxyScene                # client-only/lazy, renderer and lifecycle
    ExploreStrip                 # Learn / Scroll / Library anchors
    WorkflowJourney
      WorkflowChapter
    EvidenceSection
      EvidenceFilm
      EvidenceLab
      SourceExcerpt
    FeatureBento
    CareerPreview
    PricingSection
    FaqSection
    ClosingSection
    LandingFooter
  data/
    sampleEvidence               # authored sample passages, examples and IDs
    illustrativeCareerRoles      # consistent sample score / skill / path
    closingSteps
    pricingAdapter               # read actual current config, no duplicate pricing
  styles/
    landing-tokens
    landing-layout
    landing-motion
  hooks/
    useReducedMotion
    useSceneVisibility
    useResponsiveMotionTier
  tests/
    landing-interactions
    landing-visual
    landing-accessibility
```

Use semantic HTML/accessible primitives, CSS Grid/Flex and existing router links; preserve heading hierarchy and existing application chrome. Scope all new tokens/styles to landing or use theme-specific module so the authenticated UI never inherits new styling unexpectedly. Do not use broad selectors overriding every button or body across the app. Use existing primary component primitives where compatible and wrap custom visual components.

### Technology decisions

- React/Next.js or another framework: use the **actual discovered stack**; names above are conceptual. If using SSR, static headings/nav/CTA/sections should be server-renderable or otherwise visible before animation hydration. Interactive leaf islands only.
- Three.js (or existing WebGL utility, React Three Fiber if already sensible) is recommended for genuine runtime galaxy; load only in client scene. Prefer one renderer with a static fallback rather than video. Use compatible peer dependencies, if installation approved.
- GSAP ScrollTrigger if existing or justified for pinned desktop narrative; CSS/native scroll alternative if simpler. Review dependency size and lifecycle. Avoid globally overriding native vertical scroll.
- CSS transitions for micro-feedback; use the project's existing Motion/Framer Motion where already available or justified for complex component presence. Avoid importing both animation frameworks for a simple 120ms hover.
- Existing icon system, or one coherent vector icon library. Reuse actual logo; no fake branded logo.
- Small deterministic local data model for Evidence Lab and career preview, not runtime AI API calls. Do not transmit arbitrary demo questions or collect resume content. Use present product service only if explicitly approved and accurately represented.
- A local preview must run without secrets or paid backend dependencies where feasible. Integrate existing router/auth destinations without simulating logged-in state. Legal/pricing links from real app.

## 5. Phase roadmap (eight gated implementation prompts)

Implement in reviewable increments, not one massive prompt. Each phase starts by reading relevant documents and reference JPEGs, inspecting existing work and preserving already approved sections. Each phase ends with a working local preview, small review report, tests and diff summary. Ask for owner approval at gates before progressing when visual or architecture decisions change. Use small commits if authorized; suggested commit names below. Do not claim testing you did not execute.

| Phase | Concrete output | Proposed commit (if authorized) |
|---|---|---|
| 0 | Audit and baseline, no feature edits | docs: audit landing redesign |
| 1 | Scoped tokens, full semantic skeleton, nav and static responsive hero | feat: establish midnight spectrum landing |
| 2 | Real-time galaxy and interactive source network | feat: add interactive source galaxy |
| 3 | Horizontal desktop / vertical mobile workflow | feat: implement responsive workflow journey |
| 4 | Evidence proof film + functioning lab and Bento | feat: build evidence lab and feature grid |
| 5 | Career, pricing, FAQ, closing, footer | feat: complete landing content and interactions |
| 6 | Polish, accessibility, optimization and regression tests | test: harden landing experience |
| 7 | Final reference QA, owner review, release preparation | chore: prepare landing release |

### Phase 1 — Foundation, static fidelity and mobile-first layout

**Read:** design-systems sections 1–6 and 7.1; motion-systems 1–3. Refs 01, 02, 10.

**Tasks:** set scoped midnight tokens using observed V5 colors, use actual typography and logo, implement grid/breakpoints and CTA variants, build header/nav/menu and full-page semantic section skeleton, add hero headline/lead/actions, reserve nebula stage with CSS fallback and four accessible DOM nodes, add ExploreStrip. Build basic content (not empty fake cards) in later sections until their phases supersede it. No WebGL or GSAP needed yet. Implement styles mobile-first and maintain original app routes.

**Acceptance gate:**
- Desktop 1348-ish and mobile 390 reference comparisons; overall section order matches 10; visible H1, hierarchy and CTA placement. Midnight blues (not grey/cream) and gradients are correct.
- 320px and 390px clean, no overlap or horizontal scroll; mobile menu keyboard/touch workable; all CTAs actual links. One H1, proper landmarks, skip link.
- Authenticated app styles unaffected; existing route smoke tests and typecheck/build pass or baseline issues clearly isolated.
- Static hero already compelling before animation. Do not “fix” weak composition with motion.

### Phase 2 — Hero galaxy and resource network

**Read:** design-systems 3, 7.1, 8; motion-systems 3–4, 9. Refs 01–03.

**Tasks:** verify dependencies and justify chosen renderer. Build responsive stage with deterministic layered galaxy, real depth, soft stars, limited source colors, shader or efficient buffers, converging paths anchored to live DOM card geometry. Use nebula asset if present, otherwise approved-looking procedural/static gradient fallback. Wire source hover/focus/click states to actual paths, use touch parity and selected semantics. Add restrained heading/stage settle, offscreen and tab pause, quality tiers, reduced motion and WebGL context fallback. Do not animate DOM positions in render loop or create a second hero video.

**Acceptance gate:**
- Realistic spiral/volume, localized glow and path interaction; no tablet, fake circle, giant gradient bar or competing neon.
- All 4 sources work independently; focus and tap feedback equivalent to hover. Rapid selection, resize/orientation and 5 repeated route visits verified; no stale geometry.
- Static mode remains visually complete and interactive. Primary CTA available before GPU scene initializes. Capture reference 01/02/03 equivalents and short optional recording solely for review (not production asset).
- Record frame rate/CPU/GPU profile on desktop and representative mobile. Tune counts, DPR and postprocessing rather than arguing a visual effect requires poor responsiveness.

### Phase 3 — “Your knowledge, in focus.”

**Read:** design-systems 7.2; motion-systems 5. Ref 04.

**Tasks:** implement actual three workflow chapters (Collect, Prepare, Understand), heading/line and stage indicators. Ensure desktop native vertical scroll drives pinned horizontal track only on suitable viewport size, using measured travel and natural release. Add meaningful miniature product visuals, real progress and keyboard-accessible chapter navigation if present. Mobile natural vertical flow, reduced-motion and short viewport fallback. Refresh after size/font/layout changes; clean all pins and observers on unmount.

**Acceptance gate:** scroll forward and backward; pin releases before Evidence, no jump/blank gap; touch and horizontal chapter flow responsive, no scroll hijack; anchor links work, keyboard never trapped; on mobile all chapters visible sequentially with no fake horizontal space. Screenshot at each chapter, not only first. Test direct hash, fast scroll, resize mid-pin and reload from section.

### Phase 4 — “Trust is built on evidence” + Bento

**Read:** design-systems 7.3–7.4, asset specs; motion-systems 6–8. Refs 05–06.

**Tasks:** construct shallow evidence film wrapper with poster and once-play state. If MP4 is not supplied, use still or short original authored placeholder, flag asset pending and do not fake actual film delivered. Use local sample records with exact passage IDs, source metadata, related question matching; label local sample, no external APIs/uploads, no fabricated evidence. Implement sample source selection, example question chips, free text form, status stages, grounded excerpt panel, unsupported/no-source/error and reset states; handle rapidly changing selection without stale results. Build responsive asymmetric Bento with chat/evidence/workspace mini-compositions and functional demo CTA. Do not introduce extra “make sense of material” section.

**Acceptance gate:**
- Film plays once in view if allowed; final still holds, missing file/autoplay/reduced-motion work; silent. Demo usable independently.
- All source toggles, questions, citation markers and reset work; unsupported returns honest no-evidence message. No sample user input sent externally. On mobile, input/keyboard, result and excerpt accessible with no cramped three-column layout.
- Bento grid matches ref 06 (large left, two right) on wide; mobile ordered single column. Use real HTML, not static card screenshot. Test via local fixture tests and interaction tests.

### Phase 5 — Career preview, pricing, FAQ, CTA closing and footer

**Read:** design-systems 7.5–7.9; motion-systems 6 and 8. Refs 07–10.

**Tasks:** build career editorial layout and role-switching preview from consistent explicitly illustrative sample data. Verify actual CTA routes. Source plan pricing/quotas/period/reset/payment language from existing verified configuration; adapt visual cards without editing billing behavior. Keep actual legal copy; do not present prototype old prices as verified. Build accessible FAQ with factual answers, no fabricated testimonials or guarantees. Finish closing with strong copy + interactive three-step Workspace preview and subdued stars; add benefits and working CTAs/footer. Ensure no duplicate section and no placeholder links.

**Acceptance gate:** role changes update all content coherently, FAQ expands safely, closing picks each step, free/paid cards reflect current confirmed plan data or clearly labeled preview drafts. Every nav/section/footer destination verified. Layout mobile (no cut-off buttons/tiny text) and desktop (closing feels substantial not empty). No authenticated app side effects.

### Phase 6 — Refinement, performance and actual QA

**Read:** both documents' acceptance checklists and sections 6–9 here. Refs all ten.

**Tasks:** implement consistent micro-interactions and in-view motion, fix typography and alignment, verify contrast/focus/reduced motion, profile resources and scene lifecycle, optimize images/fonts/media and chunk boundaries, test real device where possible. Write targeted visual/interaction/regression tests using repo's tools; install testing dependencies only if needed and compatible. Compare static and interactive screenshots and motion clips. Fix P0/P1 issues before calling phase done.

**Acceptance gate:** all required device viewport tests, navigation, demo states, asset fallbacks, accessibility and build/type/lint results recorded; no known P0/P1 regression; meaningful motion budget measured, not just claimed.

### Phase 7 — Release candidate and owner review

**Tasks:** create final review package: before/after and reference-vs-implementation screenshots, visual deviations and reasons, desktop/mobile recordings for checking (not source assets unless separately approved), full audit/test matrix with actual results, performance trace and bundle changes, git diff/file inventory, missing inputs and production check notes. Confirm only marketing landing scope changed. Stage in local or authorized preview; check links/config without executing any purchase or collecting user data. Obtain explicit permission before production deploy/push/merge. Keep rollback to previously tested release/commit; do not revert unrelated user work.

**Gate:** owner approves visual, functionality, performance, pricing/legal and deployment separately; all required tests pass or documented owner-accepted low-priority limitations. If assets still missing, do not silently mark production complete.

## 6. Prompt templates for Claude Code

Start in the existing Lumora repository with the `design/` folder present. Use one phase per session/task so Claude does not reinterpret the entire project, redo approved work or lose context. These prompts are intended for use with the files and actual repo; paste the relevant next prompt after reviewing the previous output.

### Prompt 0 — audit only

> Read design/design-systems.md, design/motion-systems.md and design/implementation-plan.md completely. Inspect all 10 images in design/landing/ and access the approved V5 live prototype if your tools allow it. Inspect existing project conventions, current git diff/status, framework, package manager, route/landing components, shared styles, existing auth links, pricing source and available assets in design/assets. Do not change code, dependencies, backend or deployment yet. Provide Phase 0 audit, proposed exact file map for this repo, baseline build/test status, dependencies actually needed, risks, missing inputs and Phase 1 approach. Do not make up paths or product facts. Wait for approval before implementation.

### Prompt 1 — foundation and static layout

> Execute Phase 1 only. Read all three design docs and references 01, 02, 10. Preserve current product behavior/auth/routes. Implement the scoped Midnight Spectrum tokens, typography, responsive grid, sticky accessible navigation/mobile menu, section structure and static hero + four source cards, CTAs and Learn/Scroll/Library bridge. Use actual repo stack and logo. Do not implement WebGL, pinned workflow or later phases yet. Make the static view excellent at 390px, 768px and reference desktop size. Deliver actual preview, screenshots, build/type/lint results, changed files, deviations, and stop for review.

### Prompt 2 — galaxy

> Execute Phase 2 only. Read the galaxy, assets, motion ownership and fallback sections; compare references 01, 02, 03. Implement a real-time original, organic-looking 3D galaxy with converging sources using appropriate WebGL/Three.js and live accessible HTML cards. Match Midnight Spectrum, keep blue with mint/violet/warm accents, make hover/focus/tap and source selection drive relevant path effects. No pre-rendered hero video, tablet frame, fake UI bitmap or unrelated animation. Use original nebula asset if available, otherwise a documented static fallback. Optimize mobile, handle no WebGL, reduced motion, offscreen pause and cleanup. Report actual performance and comparison screenshots; stop for review.

### Prompt 3 — workflow

> Execute Phase 3 only. Implement “Your knowledge, in focus.” and Collect/Prepare/Understand like reference 04. Preserve natural vertical page scroll, use measured horizontal progress on sufficiently wide desktop, and natural vertical chapters on phone/reduced-motion. Test forward/reverse, direct anchors, key navigation, resize/short viewports and last-card release. No global wheel/touch interception or permanent spacer. Report comparison and test results; stop.

### Prompt 4 — proof and Bento

> Execute Phase 4 only. Build “Trust is built on evidence.” short once-play illustrative video strip using evidence-proof.mp4 if supplied (poster/fallback if not) and a real interactive local Evidence Lab with correct sample passages, exact citation links, no-source/unsupported states and reset. Clearly label sample mode; do not pretend external AI is called or invent citations. Implement the responsive three-tile Bento closely matching references 05, 06. Keep all UI functional and readable on phones. Deliver tested state matrix/screenshots; stop.

### Prompt 5 — complete the narrative

> Execute Phase 5 only. Build illustrative career role selector, verified pricing cards, factual accessible FAQ, “Make knowledge mean more.” closing with three-step interactive Workspace preview, and footer like references 07–10. Do not hardcode stale prices, alter billing/auth/backend, invent testimonials or add filler. Verify all real CTA/anchor/legal destinations and visual contrast. Keep app routes unchanged. Deliver desktop/mobile comparisons and functionality report; stop.

### Prompt 6 — polish and QA

> Execute Phase 6 only. Read the QA gates, motion budgets and quality tiers. Improve only measured/visible issues against V5 and screenshots: typography, spacing, contrast, source motion realism, mobile composition, scroll, focus, reduced motion, all demo states and lifecycle. Run actual build/lint/typecheck, visual and interaction/accessibility tests if available, profile performance and report device/test conditions. No unrelated refactor, no altered design direction. Fix critical/high-priority defects and show evidence and remaining limitations.

### Prompt 7 — final release candidate

> Execute Phase 7 only. Compare final landing page to approved reference at desktop, mobile and tablet. Produce final review: changed file map, actual test and performance reports, screenshots, any unresolved assets/claims and carefully explained intentional differences, rollback plan, and production checklist. Do not push, merge, purchase services, rotate secrets or deploy without explicit authorization. Wait for owner approval.

## 7. Testing strategy and acceptance criteria

Start testing with Phase 1, not at the end. Use existing test runner or compatible browser automation (e.g. Playwright if already available/justified) and screenshot testing. Record exact browser/OS, viewport, DPR, device/network/CPU throttle, date, commit and build variant. Real devices trump emulation; be explicit which was used. Lab metrics are not field data.

### 7.1 Viewport and device matrix

| Viewport (CSS px) | Priority | Inspect |
|---|---|---|
| 320×640 | P0 | Narrow phone; headings, cards, CTA width, source excerpt, FAQ, no clipping |
| 360×800 | P0 | Common Android-like layout; touch taps, no overflow |
| 390×844 | P0 | Primary mobile reference; hero stage density, full flow and nav |
| 430×932 | P1 | Large phone; proportions and wrapping |
| 768×1024 | P1 | Tablet portrait; stacked/partial grid transition |
| 844×390 or similar | P1 | Landscape short height; pinned workflow disabled if awkward |
| 1024×768 | P0 | Desktop breakpoint; appropriate pin and nav |
| 1280×800 | P0 | Laptop fold, spacing, stage and CTAs |
| 1348×926 approx. | P0 | Closest approved desktop screenshot size; compare composition |
| 1440×900 | P0 | Standard wide desktop; full page and motion |
| 1920×1080 | P1 | Max container and hero art; no excessive empty/wide layout |

Run Chromium, Firefox and Safari/WebKit where available; test actual iOS Safari and Android Chrome where feasible for touch, video and GPU. Check keyboard-only (Tab, Shift+Tab, Enter, Space, Escape), mobile screen reader or desktop screen reader representative checks, pointer, no-hover emulation, 200% text zoom and prefers-reduced-motion. Long labels, missing font, slow asset delivery, disabled WebGL and JavaScript failure must not remove critical content.

### 7.2 Visual regression workflow

1. Capture after fonts settle; ensure screenshot state is reproducible. For visual baselines, freeze seeded procedural stars/canvas at deterministic time or use a documented static snapshot/reduced-motion mode, not a random particle frame. Keep normal-motion captures too.
2. Match desktop and mobile reference dimensions as closely as possible, and record any viewport scaling. Side-by-side compare hierarchy, gutters, headline wrapping/size, composition, stage/card paths, palette, and distinctive interaction states; no pixel-diff-only approval for animated visuals.
3. Capture one viewport per section plus full page; workflow at each chapter and Evidence default/match/unsupported/citation. Desktop full page may show actual pin space in a single frame; document it as scroll mechanics, not literal padding. Inspect actual scroll video.
4. Use automated screenshot tolerance only for font/browser antialiasing and seeded variation; do not permit unexplained substantial differences. Human visual review at actual width is the final gate.
5. Do not overwrite frozen V5 screenshots with current test results. Store QA outputs outside canonical reference folders (e.g., gitignored existing test reports directory). Re-run screenshots after fixes.
6. Intentional differences should improve mobile/readability/real product correctness or performance; log each significant deviation for approval.

| Visual gate | Pass criteria |
|---|---|
| Hero desktop & mobile | Same main copy, editorial/icy emphasis, natural spiral, readable four cards, functional CTAs, open background, appropriate negative space |
| Workflow | Actual three chapters and both directions; not a static row with unusable overflow |
| Evidence | Video strip + credible interactive lab, real selected excerpts, honest lack of evidence |
| Bento | Modular 2-row/2-column hierarchy on wide, no decorative filler, meaningful mini UI |
| Career | Illustrative role panel readable, updates coherently |
| Pricing | Consistent card geometry, Core accent, verified configuration, no unauthorized pricing changes |
| Closing | Strong composition with interactive preview and benefits; not just giant text in empty background |
| Global | Coherent navy/cyan/violet/aqua aesthetic, crisp type, purposeful icon set, stable alignment, no unintentional overflow |

### 7.3 Functional test matrix

| Test | Expected |
|---|---|
| Header brand, nav anchors, sticky offset | Correct destination, visible header/target title and usable browser navigation |
| Hero primary / secondary | Real existing route / Evidence anchor; no fake success state |
| Source card hover / focus / press / tap | Correct accent/path and selection; all 4 reachable, rapidly toggle reliably |
| Explore strip | Learn/#evidence; Scroll/#workflow; Library/#features; actual scroll & focus |
| Workflow | Forward/reverse progress, last-card release, mobile vertical, no trap or orphaned pin |
| Evidence film | Once autoplay in view if allowed; silent, pause/resume, final frame, poster, reduced-motion/manual state |
| Example and custom question | Actual local matched passages, coherent sample sufficiency label and status |
| Unsupported / empty / no source | Explicit helpful no-match/validation message, no fabricated citation |
| Source citation / toggle / reset | Correct excerpt resolves, source metadata true, stale state canceled, reset restores initial view |
| Career role toggle | Score, skills, heading and action all update from same illustrative record |
| Pricing and legal | Confirmed plan data/routes, no billing behavior changes, no transaction executed during test |
| FAQ | Expand/collapse by pointer/keyboard; assistive state and no clipping |
| Closing selectors | Each step shows correct detail, all visible with reduced motion |
| Menu and keyboard | Open/close, Escape, focus restore, no trapped or hidden controls |
| Back/forward, reload, direct fragment | Works with sticky/header and scroll scene; no duplicate listeners |
| Missing assets/slow GPU/no JS | Content and fallbacks; no dead interaction dependent on motion (native links/FAQ baseline) |
| App smoke regression | Existing landing-independent routes, auth entry, app CSS, existing tests unchanged; no secrets or private data exposed |

Test sample retrieval independently: deterministic input fixture has known output IDs exactly from selected sources; an unsupported query produces no invented reference; no selected source yields appropriate state; repeated quick queries reset stale timers; citations always resolve to existing passage. Test UI transitions independently of timing (assert final state, avoid brittle fixed sleeps). Keep tests maintainable.

### 7.4 Accessibility gate

- Verify correct landmarks (header/nav/main/footer), one H1, ordered H2/H3 sections, skip link and accessible names.
- Keyboard focus visible and unclipped; nav menu disclosure, demo toggles, role/closing switch, FAQ and citations correct semantics and focus management. No custom cursor conceals default pointer.
- Decorative canvases, stars and miniature illustrations hidden from screen reader when no information; text/explanations for meaningful visuals.
- Targets generally at least 44×44 CSS px on touch, good spacing and no hover-only actions. Test 320px and zoom, long labels, mobile device safe areas and sticky offsets.
- Check normal text contrast target >=4.5:1, large text >=3:1, essential non-text indicators >=3:1; manually verify gradient text and glass surfaces, do not rely solely on a scanner. Keep focus ring and selected state visible.
- No rapid flashing, unexpected audio, repeating autoplay video or perpetual unpausable nonessential motion; support OS reduced-motion and effective manual pause where needed.
- Media captions/descriptions appropriate to content; silent illustrative film conveys no unique critical information.
- Test assistive/keyboard paths from first CTA through footer. Accessibility scanner (e.g. axe if available) plus manual checks; a score alone is not compliance.

### 7.5 Performance and engineering gate

Use production build for meaningful metrics (development tool overhead is not representative). Target LCP <=2.5s, INP <=200ms, CLS <=0.1 when p75 field data available; lab tests until then with conditions noted. Run multiple lab samples and report median; Lighthouse mobile Performance >=90 and Accessibility >=95 are aspirational review targets, not guarantees. If an appropriate device cannot meet the motion budget, simplify effects by tier, not content.

- Initial content visible before animation chunk; pre-reserve hero/video surfaces; avoid downloading film before near section and avoid preloading every font.
- Measure JS/CSS transfer size and delta from baseline, optimized assets and WebGL chunk; target incremental base JS <=150KB compressed where viable, lazy heavy code separately.
- Inspect actual flame chart/FPS/long tasks during interactions and scroll; aim ~60fps capable desktop, smooth ~30fps lower tier or static. Check browser FPS trends, not a single reading.
- Inspect texture/geometry/material disposal, context-loss handling, offscreen idle, hidden document, repeated route visits, observers, GSAP context cleanup, DOM listeners and resize teardown. Consistent memory, no duplicate loops.
- Verify build, typecheck, lint, existing tests and new tests using repository's real commands. Report exact commands and exit codes. Do not disable lint/type/error checks to get green output. Separate baseline existing failures from newly introduced failures.
- No broken assets/links, unexpected network requests, console errors, hydration warnings, duplicate IDs, uncaught promises or leaked secrets. Sample demo does not contact external APIs.
- Ensure source maps/static exports/deployment mode align with existing project. Only marketing changes, verify no global style regression.

### 7.6 Defect severity

| Severity | Examples | Release rule |
|---|---|---|
| P0 critical | Broken page/CTA/auth route, hidden content, wrong commercial data, privacy leak, scroll/focus trap, inaccessible primary demo, crash | Block |
| P1 high | Major reference mismatch, overlapping mobile hero, unusable responsive section, repeated film, incorrect citation/state, major GPU jank, failing new build/tests | Block until fixed |
| P2 medium | Minor spacing/typography, noncritical animation desync, small aesthetic differences, missing optional art refinement | Fix if feasible; document and obtain owner acceptance |
| P3 low | Cosmetic nuance, nonessential future enhancement | Backlog explicitly |

Missing canonical nebula/film may be acceptable for development with a good fallback, but final approval must explicitly account for it; never silently declare asset-complete.

## 8. Data integrity, privacy and product correctness

- Current repository is authoritative for product features, actual auth entry, supported file types, pricing, quotas/reset window and legal promises. Keep the prototype wording only if verified. The live V5 historically rendered Free ₹0, Core ₹499/30 days and Max ₹1,499/30 days; do not publish that as current without checking. Never change billing/plan config or payment logic to match a screenshot.
- Local Evidence Lab uses original authored sample passages with source IDs and explicit sample label. It demonstrates concepts; it must not report fake LLM calls, confidence, guaranteed citations or external source verification. Arbitrary questions may be unsupported; this is a meaningful state.
- Career preview uses illustrative roles/sample competencies, no personalized result, no hiring recommendation, no request for real resume. Closing preview is illustrative too.
- Keep users on existing routes and legal policies, including contact/privacy/terms. No speculative security claims or fake brand endorsements. Preserve accessibility/legal copy in production; remove only concept-only footer labeling once appropriate, retain sample disclaimers.
- Preserve all existing account/data flows. Do not log typed questions, secrets or private data. No trackers without existing approved consent/config. No unauthorized external media or API calls.
- Keep the landing silent. No copyrighted tracks, stock hero clips or third-party visual copying. Use own original assets or rights-cleared files.

## 9. Review reporting template (end of every phase)

```markdown
## Phase [n] review
- Goal / status: [complete, blocked, or partial]
- Base commit / working branch:
- Files changed (actual paths) + why:
- Ref(s) checked and preview URL (local/authorized preview):
- Verified behaviors:
- Screenshots / test evidence path and viewport:
- Build/type/lint/test commands + real results:
- Performance results + conditions (if applicable):
- Accessibility checks:
- Known baseline issues:
- Remaining defects / missing assets / exact uncertainties:
- Design deviations from V5 + justification:
- Confirm no out-of-scope changes:
- Next phase prerequisites (do not start yet without review where required):
```

At final review include a compact before/after case-study-quality artifact: problem (older landing experience), decisions (Midnight Spectrum, galaxy metaphor and responsive flow), practical proof (interaction, evidence, verified testing), and honest measured results. Do not invent revenue, customer adoption or performance improvements. No production publish until approved.

## 10. Definition of done

- [ ] All sections in approved order: Header/Hero + ExploreStrip, Workflow, Evidence + Evidence Lab, Bento, Career, Pricing, FAQ, Closing and Footer.
- [ ] V5 reference fidelity on all ten images (appropriate to viewport/state); significant deviations explained and approved.
- [ ] Real 3D source galaxy connected to semantic cards; smooth local source state, static fallback, no required hero video.
- [ ] Genuine responsive horizontal + vertical experience with correct short viewport/mobile and reduced motion behavior.
- [ ] Accurate three-second evidence film or explicitly owner-approved fallback; working local demo, citation/role/closing interactions.
- [ ] Midnight palette, loaded licensed typography, coherent icons/tokens/components, no generic filler and no broken routes.
- [ ] Verified current product/plan/link/copy facts; sample states truthful and no changes to back end, auth or billing.
- [ ] Mobile and desktop functional and visual QA complete; performance and accessibility tested honestly; P0/P1 defects resolved.
- [ ] Existing product still works; only intended landing source/dependencies touched; review report and rollback plan ready.
- [ ] Owner confirms missing assets handled, agrees with intentional differences, and separately authorizes deployment if desired.

**Implementation order matters:** establish static design first, then genuine spatial motion, then scroll, then functional proof, then rest of page, then measured polish. No amount of animation compensates for incorrect layout or broken product behavior.
