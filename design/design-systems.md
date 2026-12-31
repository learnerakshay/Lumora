# Lumora — Design System
**Direction:** Midnight Spectrum / V5  
**Scope:** public marketing landing page, not the authenticated application  
**Status:** approved prototype direction + proposed production specifications  
**Companions:** [Motion system](motion-systems.md) · [Implementation plan](implementation-plan.md)

## 1. North star

Lumora is an AI knowledge and career workspace. The landing page should communicate one clear transformation: disparate documents, webpages, captions and notes become useful context, evidence-backed understanding and focused next steps. The galaxy is a metaphor for this transformation, not a decorative technology showcase.

Build a product-grade, cinematic interface that could stand on its own as a design portfolio centerpiece, while remaining believable as an everyday SaaS product. Aim for editorial typography, exact composition, deliberate movement and explicit proof of the product. The visitor should understand what Lumora does before being asked to admire how the page moves.

### Non-negotiable creative decisions

- Preserve the approved Midnight Spectrum direction: midnight-blue/navy surfaces, icy blue light, soft off-white text and occasional violet, aqua/mint and warm coral/amber source accents.
- Do not revert to an ivory, cream, monochrome grey, pure-black or predominantly purple page. Do not add an alternate light/dark switch for this landing-page scope.
- Keep the original Lumora identity and its connection to the authenticated black/dark application; do not redesign the application itself.
- One signature spatial galaxy; four genuine interactive source cards. No tablet-shaped centerpiece, generic 3D orb, stock astronaut, planet mockup or video of the entire hero.
- Keep the “Your knowledge, in focus.” section, functional evidence demo, asymmetric Bento and enriched closing composition.
- Remove the redundant “Make sense of material” section and any unwanted generic feature-card filler. The compact Learn / Scroll / Library strip stays.
- Use effects to communicate source relationships, retrieval, evidence and progress. Avoid gratuitous badges, invented metrics, repetitive glass cards and decorative text.
- High-quality mobile is a first-class deliverable; reduced-motion, keyboard and no-WebGL experiences are deliberate designs, not broken versions.
- The page must remain fast, accessible and truthful. Do not claim actual customer numbers, awards, performance, verified results or privacy guarantees without evidence.

## 2. Source of truth and handoff inventory

- [Approved V5 live prototype](https://lumora-editorial-concept.trustworthypear5.chatgpt.site/) — primary reference for layout, visual treatment, choreography and interaction behavior.
- [Lumora repository](https://github.com/learnerakshay/Lumora) and [existing production site](https://www.getlumora.in/) — truth for routes, real product features, identity, pricing, legal copy and integrations. Inspect the current checkout before changing anything.
- The frozen screenshots below establish visual composition. Match the intention, proportions and hierarchy, not the current animation frame pixel for pixel. Pair them with the live prototype for motion.
- This document defines the design constraints. Values marked **observed** were read from the live V5 rendered page; values marked **target** are recommended production specifications, subject to mobile/accessibility testing. The original V5 source may have more precise fluid rules or font files; preserve them if available.

Recommended local folder (all documentation and reference assets inside a single root):

```text
design/
├── design-systems.md
├── motion-systems.md
├── implementation-plan.md
├── landing/
│   ├── 01-hero-desktop.jpg
│   ├── 02-hero-mobile.jpg
│   ├── 03-galaxy-detail.jpg
│   ├── 04-workflow.jpg
│   ├── 05-evidence-demo.jpg
│   ├── 06-bento-grid.jpg
│   ├── 07-career-intelligence.jpg
│   ├── 08-pricing.jpg
│   ├── 09-closing-section.jpg
│   └── 10-full-page.jpg
└── assets/
    ├── galaxy-nebula.webp
    └── evidence-proof.mp4
```

The ZIP contains only the 10 reference JPEGs. Extract it directly into `design/landing/`. The two named production assets are separate and may not exist yet; do not assume they were delivered. Asset files remain in `design/assets/` as a canonical source; import/copy only optimized production derivatives into the app's framework-specific asset directory during implementation. Never ship the reference JPEGs as actual UI, and do not load the external prototype in an iframe at runtime.

| Reference | Acceptance focus |
|---|---|
| 01-hero-desktop.jpg | Headline, action group, open galaxy stage and asymmetrical balance |
| 02-hero-mobile.jpg | Real responsive stacking, legible cards, full-width CTAs, source strip |
| 03-galaxy-detail.jpg | Organic spiral arms, localized light, readable source cards and connectors |
| 04-workflow.jpg | Editorial section lead, three chapters, horizontal journey |
| 05-evidence-demo.jpg | Short evidence film plus usable, clearly labeled local demo |
| 06-bento-grid.jpg | One large chat tile and two compact supporting modules |
| 07-career-intelligence.jpg | Two-column editorial/role-fit layout, example state |
| 08-pricing.jpg | Three equal-weight plans, Core emphasis, honest pricing language |
| 09-closing-section.jpg | Strong CTA balanced by a functional Workspace preview |
| 10-full-page.jpg | Section order, rhythm, transitions and scrolling journey |

The full-page reference is a static capture with space reserved for the desktop pinned horizontal sequence. Do not implement that empty space as literal padding. The mobile screenshot was captured from an emulated mobile-width rendering; verify on real devices as well.

## 3. Visual language: Midnight Spectrum

### 3.1 Semantic color palette

The V5 root variables observed on the live site map to the following semantic roles. Prefer explicit semantic variables instead of historical names such as `--white` (which was actually a blue surface). Use the actual values below as the baseline.

| Semantic token | Hex | Usage |
|---|---|---|
| bg-deep | #0D1829 | Deep canvas, dark separators, closing falloff |
| bg-base | #101D30 | Main page foundation |
| bg-paper | #132033 | Alternate section/quiet panels |
| surface-low | #1B2C41 | Elevated low-emphasis surfaces |
| surface | #1E3048 | Cards, panels and nested product UI |
| border | #375373 | Structural rules; low-opacity variants for decoration |
| text-primary | #EDF5FF | High-emphasis readable content |
| text-secondary | #BECDE0 | Descriptions, secondary metadata |
| accent-cyan | #60BFFF | Active source, links and primary interaction |
| accent-ice | #75CFFF | Core brand light / luminous edge |
| accent-pale | #ABE4FF | Soft light, emphasis, secondary glow |
| accent-glacier | #B2ECFF | Highlight and gradient endpoint |
| accent-aqua | #71E8DF | Evidence / linked source feedback |
| status-good | #80E7C6 | Supported/success state, always with label |

Observed broad canvas gradient: `#121F32 → #1A2A3F → #142136 → #14243A` at 135°. Hero: dark blue gradient from `#101C2B` toward `#14233C`, with a soft blue radial light near the stage and a very subdued violet upper-right light. Closing: tighter radial light blending back into `#0D1A30`. Reproduce these relationships rather than painting every section the same shade of steel grey. Blue is luminous, not an electric fill across the entire UI.

Observed emphasis gradient used on “understanding.”: `#D9F5FF 0% → #87DCFF 35% → #63BDFF 68% → #C0C6FF 100%`, 115°. Preserve a solid-color fallback, use selective text clipping and a soft restrained glow.

Suggested source-specific accents (**target**, tune against the galaxy reference):

| Source | Icon | Accent | Meaning |
|---|---|---|---|
| Research.pdf | file-text | #F4AA90 | PDF source, warm accent |
| Documentation | globe / book-open | #79CFFF | Web source |
| Learning notes | notebook-pen | #B8A1FF | Notes |
| Lecture video | video / play-square | #79E5C7 | Video transcript |

Use those accents on icon wells, 1px borders and active paths—not large blocks of colored text or four neon tiles of equal visual intensity. Choose a subdued deep background and one strong accent per interaction. A recommended balance is roughly 75% dark-blue canvas, 20% neutral/text/surface contrast and 5% vivid accent light. Semantic labels and icons must accompany color changes.

### 3.2 Gradients, light, depth

- Layer the hero background, star field, volumetric-looking nebula, galaxy particles, luminous streams and readable DOM cards in that order.
- Prefer natural edges, depth-dependent size/brightness and a convincing concentrated core over a flat rotation of a bright circular sprite.
- Use consistent cool light direction; source icons inject small warm and violet notes.
- Cards: solid or near-opaque navy with slight vertical tonal shift, thin cool border, limited rim light. Background blur is optional and should be cheap; avoid excessive translucent surfaces or stacked blurs.
- Keep areas behind long text calmer and darker. Avoid high-frequency particles directly beneath glyphs or CTAs.
- Selection glow: a source-colored fine outline plus a low-opacity spread shadow; do not turn a card into a laser outline permanently.
- Never let bloom blow out type, make borders disappear or make the hero look like a science-fiction dashboard. Use shadow and negative space for actual hierarchy.
- Decorative stars are noninteractive, low contrast, sparse and hidden from accessibility APIs. No glitter trails on every cursor movement.

## 4. Typography and hierarchy

### 4.1 Families

The live V5 uses font-family aliases `DM, system-ui, sans-serif` and `Editorial, Georgia, serif`. The display heading uses DM at weight 700; a key phrase uses Editorial italic at weight 400. Recover the exact licensed font assets/metadata from the prototype or existing project if available. DM Sans is the recommended interpretation of the DM alias, but verify the actual typeface; if the editorial face cannot be recovered, evaluate a licensed serif italic such as Newsreader against the reference before finalizing. Use one sans, one restrained italic, and only a system monospace for functional labels. Self-host WOFF2 where permitted; subset and preload only essential weights. Do not add a third display family or import many font weights.

| Style | Mobile target | Desktop target | Weight / treatment |
|---|---|---|---|
| Hero H1 | 38–42px / 1.04 | 60–72px / 1.02 | 700, -0.055em tracking |
| Hero emphasis | Same size as H1 | Same size as H1 | 400 italic serif, -0.065em, gradient |
| Section H2 | 34–43px / 1.08 | 56–76px / 1.04 | 700, -0.055em |
| Section italic emphasis | Inherit | Inherit | Editorial italic, selective |
| H3 / tile title | 24–28px / 1.15 | 30–36px / 1.1 | 600–700, -0.04em |
| Body / lead | 16–18px / 1.6 | 17–20px / 1.55–1.65 | 400 |
| UI body | 14–16px / 1.5 | 14–16px / 1.5 | 400–500 |
| CTA | 14–15px / 1.3 | 14–15px / 1.3 | 600–700 |
| Eyebrow / status | 11–12px / 1.4 | 11–12px / 1.4 | Functional uppercase, moderate tracking |
| Metadata | 12–13px / 1.45 | 12–13px / 1.45 | 400–500 |

At the measured desktop ~1348px content width, H1 was 63.38px with 64.65px line-height, H2 about 75px, H3 35px, base 16px / 25.6px, nav 14px, and primary CTA 15px. These are observations, not hard-coded breakpoint values. Suggested fluid H1 `clamp(2.375rem, 4.7vw, 4.5rem)`; use container/layout constraints to maintain the approved line breaks.

Keep the hero headline “Turn information into understanding.” as one semantic H1 with intentional wrapping. Do not replace it with “AI-powered productivity” language. Use serif italics only for pivotal words on major headings, never for labels, prices, controls or long paragraphs. H2s are visually large but not louder than the first-view CTA. Keep descriptive line lengths generally 45–65 characters. Use `font-variant-numeric: tabular-nums` for scores, quotas and prices.

## 5. Layout system

### 5.1 Grid and spacing

- Observed V5 container token: `--max: 1392px`; horizontal gutter `clamp(24px, 5.1vw, 84px)`. Use about 69px at a 1348px content width. On phone, intentionally reduce to 18–20px (16px at the narrowest usable width).
- Mobile-first breakpoints (**target**): 320–479 compact phone; 480–767 phone; 768–1023 tablet; 1024–1279 desktop; 1280–1535 wide desktop; 1536+ constrained large desktop. Use content-based breakpoints if better; no blind desktop scaling.
- Set page/content max-width 1392px; cap individual text blocks and preserve the stage's ample negative space. Use 4 mobile columns, 8 tablet, 12 desktop logically; use CSS Grid/Flex with actual spans.
- Core spacing steps: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 120, 144px. Prefer 16–24px control gaps, 24–36px card internals, 48–80px lead-to-content spacing. Desktop major sections ~96–128px vertical padding; at mobile ~56–72px. Workflow may have extra intentional scroll mechanics, not static blank space.
- Radii observed: base token 14px, CTA 8px, hero cards 13px, workflow cards 18px, Bento 16px, pricing 13px. Use semantic radii `control=8, panel=14, feature=16, cinematic=18`. Resist making everything a pill.
- Layer/z order: background/decoration 0; scene 1; connectors 2; DOM cards/content 3; local popovers 10; header 30; dialog 50. Decorative canvas must not steal scroll, keyboard focus or pointer events from real controls.
- Align section edges and visual baselines; ensure natural full-page vertical scroll. Use overflow clipping only inside a scene/rail, never globally to mask responsive overflow.

### 5.2 Desktop vs mobile

| Area | Desktop | Mobile |
|---|---|---|
| Header | Sticky wordmark, horizontal nav, sign-in + demo | Wordmark, compact demo CTA and accessible menu; no crowding |
| Hero | Text left ~42%, open stage right ~58%; min-height responsive to viewport | Text then stacked full-width CTAs, stage, Learn/Scroll/Library strip; stage visible without forced 100vh |
| Source network | ~697 × 572 stage at reference width; four cards orbit the spiral | Adapt stage to viewport; cards anchored to visible corners, no text collision or off-screen focus |
| Workflow | Pin track only on sufficient width/height; 3 authored panels | Native vertical chapters by default; tablet may use accessible native swipe if it fits |
| Evidence | Wide short film; three-part sources/result/excerpt panel | Stacked sources, question/actions, result, source excerpt; source on tap opens inline/drawer |
| Bento | Large left tile spanning 2 rows, 2 right tiles | One-column ordered tiles, content-based height |
| Career | Editorial copy + interactive role preview | Copy then full-width preview; role buttons wrap |
| Pricing | 3 equal-height columns | 1 column, Free → Core → Max; comparable quotas visible |
| FAQ | Clean accordion, aligned titles | Whole row usable/tappable, no tiny plus target |
| Closing | CTA left + illustrative connected workspace right; 3 benefits beneath | CTA then preview and stacked benefits |
| Footer | Brand + product/legal columns | Wrapped or stacked links; preserve legal routes |

At 320px, allow extra vertical height over overlapping cards or shrinking text. Preserve a comfortable 44px target for controls, and avoid fixed heights except for art surfaces with deliberate aspect ratios. At 200% text zoom all meaningful content and actions remain available.

## 6. Component library and states

Use native elements and existing accessible primitives first. If the project already uses shadcn/ui, customize its primitives with these tokens; do not paste its default white cards. Aceternity-inspired glow or grid effects can inform implementation but must be restrained and visually distinct. Use a coherent 1.5–2px-stroke icon set (e.g. existing Lucide-compatible icons) rather than mixed emoji and decorative icons. Preserve focus order.

| Component | Variants & anatomy | Interaction / accessibility |
|---|---|---|
| Logo | Original mark + wordmark, original blue highlights | Home anchor, accessible name, no independent decorative focus |
| Header / nav | Desktop links, active section, sign-in and demo; mobile menu | Sticky with subtle backdrop; links are anchors, menu button exposes expanded state; close on selection/Escape |
| Button | Primary icy gradient dark ink; secondary outline; tertiary text; icon-only | Rest, hover, active, keyboard focus, disabled, busy; no layout jump; min 44px target on touch |
| Source card | Icon well, title, type, tinted border, optional supporting path | Toggle/select with pressed state or radio semantics matching behavior; keyboard and touch have same feedback; selection not communicated only by color |
| Section lead | Functional eyebrow, H2, supporting copy | Heading hierarchy, calm negative space, no decorative numbering |
| Learn / Scroll / Library | Three links with small icons, separated by rules | Learn → evidence; Scroll → workflow; Library → features; active/hover/focus, mobile tap target |
| Workflow chapter | Title, descriptor, purposeful product diagram, stage status | All content readable without JS; stage nav/progress operable, no wheel hijack |
| Demo surface | Header/label, source toggles, suggested questions, form, results, excerpt, reset | Idle, working, matched, unsupported, no-source, validation/error, reset; live region for status; excerpt focus management |
| Citation | Numbered marker + source label/page/section | Real button when opens excerpt; focus/active, accessible label; no fabricated citation |
| Bento tile | Large feature, supporting card, nested UI or illustration | Static tiles not fake buttons; CTA links work; purely decorative graphics aria-hidden |
| Career preview | Role selector, illustrative score, skill list, staged recommendation | Accessible selected role, update data coherently, textual values not color only |
| Pricing card | Plan, price, period, quota list, CTA; Core featured | No fake offer/trial; verify live values; equal row alignment on desktop |
| FAQ | Disclosure heading/button + panel | Keyboard, expanded state, visible focus; natural height; avoid truncating answers |
| Closing flow | 3 selectable steps, response/detail area, benefit row | Click/tap/key changes detail; show selected state without removing access |
| Inputs | Label, placeholder, value, hint/error, submit | Label always present for assistive tech; clear error, enter submits, disabled only when necessary |

Target focus ring: visible ~2px cyan/ice outline with 2px offset, no clipping. Use a darker inner border when the control is a luminous fill. Target 4.5:1 text contrast for normal text and 3:1 for large text and essential UI boundaries; check actual rendered combinations with a contrast tool, including transparency, gradient and selected/disabled states. Do not remove outlines unless replaced with a tested visible treatment.

## 7. Section-by-section composition

### 7.1 Header & hero (#top) — references 01, 02, 03

Keep header and first fold as a single recognizable composition.

- Desktop header measured about 77px; wordmark ~126×30px, navigation in middle, Sign in and Explore the demo at right. Maintain horizontal alignment, don't increase height just for effects. Compact mobile header ~64–72px.
- Copy: small “AI KNOWLEDGE & CAREER WORKSPACE” with luminous dot; H1 “Turn information into understanding.”; one supporting paragraph: “Bring your sources together, explore answers grounded in evidence, and discover what to learn next.”
- Primary “Start your Workspace”; secondary “Try the live demo”. Use destination verified against real repo (prototype sign-in points to getlumora.in/sign-in; demo links to #evidence). Under actions: “Grounded answers · Private workspaces · Career insights”, subject to actual product verification.
- Reference stage caption “Explore the source network” + subtle “Interactive” label. Four readable cards: Research.pdf / PDF document, Documentation / Web source, Learning notes / Text source, Lecture video / Video transcript. Stage spans open background, no card-like outer tablet frame.
- Use real DOM cards over a canvas, position on a responsive stage with upper-left PDF, upper-right Documentation, lower-left Learning notes, lower-right Lecture video. Reference desktop dimensions were about 158–173 × 63px for cards; adapt within mobile stage (target approx. 116–142px width, at least 44px height). Use a compact icon and 12–14px readable titles on narrow phones; if needed switch to grid around/under galaxy.
- Main body of galaxy appears at center-right, luminous organic blue/violet spiral with warm/cool streams; soft star field merges into the page background. Connection paths enter the core from each source, not simply cross over the cards. Preserve clear text space on left.
- After hero, full-width compact Learn / Scroll / Library bridge. Remove redundant CTA prose and “read original context” standalone section; citation inspection belongs in demo.

### 7.2 Your knowledge, in focus. (#workflow) — ref 04

Heading pair, supporting text and three chapter stage indicators. Content order:
1. **Collect — Bring the pieces together.** Import supported material into a Workspace: PDFs, web pages, YouTube/video captions, VTT, plain text (verify accepted formats).
2. **Prepare — Find the relevant context.** Parse, organize and index; use a readable miniature visualization of source chunks.
3. **Understand — Ask a better question.** Explore summaries, comparisons, notes and citations against evidence.

Observed chapter cards about 721×382px at desktop reference, 18px radius; preserve strong scale and preview of neighboring chapters. Pin/translate horizontally on wide screens and return smoothly to natural vertical page flow. Mobile stacks all three chapters; no duplicate DOM for assistive tech and no giant pin spacer. Scroll indicators reflect actual progress.

### 7.3 Trust is built on evidence. (#evidence) — ref 05

This section is the product proof. Use a large editorial H2 plus short description, a shallow ~7:1 wide three-second illustrative evidence film (observed desktop video approx. 1207×172), then Evidence Lab. Film is supporting texture, not a replacement for the demo.

Demo desktop: sources column, question/result area, source excerpt column. Label “Interactive local demo · sample sources” unless it is actually connected to backend and accurately characterized. Sample inputs: Research.pdf (Page 3), Retrieval guide (Section 2), Learning notes (Note 1). Suggested question chips: How does retrieval work?, How are citations checked?, Ask beyond sources. Form accepts a user question; reveal process steps “Retrieve / Check evidence / Show passages”. Show coherent sample paragraphs and citation markers; citation click opens exact linked excerpt. Include honest unsupported/no-selected-source states. Reset to initial state and focus return. Clearly disclose local keyword retrieval is not a generated answer or full evidence sufficiency check when using deterministic sample data. No external calls or uploads in this sample experience; never imitate verified production AI. Avoid showing a fake spinner before input can be used. Use an optional poster when film unavailable.

### 7.4 Read more. Connect more. (#features) — ref 06

Bento narrative with three meaningful modules, no filler. At ~1348 width, observed left tile ~698×602px, right tiles ~493×289 and 493×295px. A CSS grid roughly 58%/42% with left tile spanning two rows and 16–20px gutter is the starting point. Stack on mobile. Large chat tile “Questions with context.”, miniature query + contextual response and a working link to example answer. Upper right “Trace the evidence.”, source snippet/citation with PDF page marker. Lower right “Private by design.”, workspace separation visualization. Verify the privacy phrasing; do not assert encryption, zero retention or guarantees without backend proof. Use nested product-like hierarchy, localized glints and purposeful variation, not endless animated copies of feature cards.

### 7.5 Know where you stand. See what comes next. (#career) — ref 07

Editorial text left and product preview on right, aligned. Explain role matching, skill gaps and learning path only insofar as supported. CTA “Explore Career Intelligence” uses verified auth/product entry. Preview is explicitly illustrative. Role options Frontend engineer and Full-stack engineer. Observed Frontend example 78%, React/TypeScript Strong, API integration/System design Developing; Now / Next / Later and focused recommendation. Role switch updates heading, score, skills and recommendation consistently from same sample record. Do not suggest a real employment prediction or qualification decision based on this illustrative sample; do not collect resumes here.

### 7.6 Room to learn. (#pricing) — ref 08

Three pricing cards, Core gently highlighted, other two equally readable. **Do not hardcode commercial facts from screenshots.** V5 showed Free ₹0, Core ₹499/30 days, Max ₹1,499/30 days, with five quota types and a rolling 12-hour capacity explanation. That is a historical prototype snapshot, not confirmation of currently active pricing. Pull names, currency, periods, quotas, reset policy, renewal language and plan links from the actual current repository/config or validated product copy. No external payment logic changes. Do not convert one-time access into recurring payments. If unverified, label draft/pricing unavailable in preview rather than publishing guesses. Keep price and time period adjacent, list consistent quota labels, align CTAs and avoid fake endorsements or recommended labels not approved.

### 7.7 Good to know. (FAQ)

Keep concise questions covering grounded answers, import types, free exploration and the demo's true behavior. Use real text/content validated against product. Full-width list rows, thin dividers, a disclosure indicator and inline answers. FAQ should reduce uncertainty rather than repeat every feature. Respect open-state height; links work and focus stays visible.

### 7.8 Make knowledge mean more. (#start) — ref 09

Do not leave the closing composition empty. Make a second cinematic moment with a quieter blue/violet radial background, subdued stars/stream paths and a functional “Workspace in action · Illustrative” preview. Strong headline and clear CTAs left, preview right; mobile copy then preview. Three clickable rows: Collect source material, Understand the evidence, Discover what comes next. Each row updates title, description and mini-state in detail area (source collection, evidence, learning direction). Finish with 3 concise benefit anchors: Source-grounded, Workspaces stay separate, Career-aware. Preserve visual density and readability; avoid a second full interactive galaxy competing with the hero.

### 7.9 Footer

Brand + Knowledge in focus. Product links and real About/Contact/Privacy/Terms routes. Back to top anchor. Remove “Design concept” and “Independent prototype” footer label only in genuine production integration; retain demo disclosures within the demo itself. Verify legal links and do not invent trust/security claims.

## 8. Asset specifications and ownership

| Canonical source | Purpose | Production target |
|---|---|---|
| design/assets/galaxy-nebula.webp | Original cinematic nebula base for static fallback / sampled texture | 1536–2048px wide master, dark-edge blend, no text/cards/marks, realistic fine stars, cool cyan/blue/violet; derivative 768–1024px mobile. Aim 180–350KB desktop, 80–180KB mobile; actual art quality decides. |
| design/assets/evidence-proof.mp4 | Muted 3-second illustrative “passages → highlighted evidence → citation → answer” sequence | MP4 H.264, no audio track, target 24–30fps, wide ratio to fit shallow band; deliver poster, optional alternative if efficient. Aim <500KB–1MB; once autoplay in-view if allowed, otherwise play/pause control/poster. |
| Original logo + licensed fonts | Identity and typography | Reuse actual repo brand, self-host licensed fonts where available; verify asset rights. |
| Reference JPEGs | Claude Code reference only | Excluded from production bundle, no runtime imports; no generated screenshot UI. |

Use a separate generated image or original procedural scene if assets are not yet ready; do not create a screen recording of the entire hero. A still nebula helps fallback realism but actual cards and animated resource flows stay live. The evidence proof film is specifically a short illustrative loop-free visual, not a third-party stock clip or fake product recording. Do not include copyrighted music; keep landing page silent.

## 9. Acceptance checklist

- [ ] Looks recognizably like V5 at the desktop and mobile reference sizes: rich blue, not grey, restrained serif emphasis, asymmetric hierarchy.
- [ ] Source-stage elements never overlap text, CTAs or each other; all source toggles work by pointer, touch and keyboard.
- [ ] Workflow combines vertical scrolling and horizontal chapter journey on wide screens, natural mobile flow and reduced-motion path.
- [ ] Demo handles relevant and unsupported questions; citations resolve to actual sample passages; no misleading AI status.
- [ ] Bento, role preview, pricing, FAQ and closing are composed and responsive; all meaningful interactions function.
- [ ] No placeholder CTAs, fake social proof, generic visual filler, fabricated claims, duplicate content or screenshot-as-UI.
- [ ] At 320/390/768/1024/1440px, text and controls are readable with zero unintended page overflow.
- [ ] Meets contrast, keyboard, touch, zoom, reduced-motion and fallback requirements.
- [ ] The separate [motion system](motion-systems.md) and [implementation plan](implementation-plan.md) govern animation budgets, testing and phased rollout.
