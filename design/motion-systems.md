# Lumora — Motion System
**Direction:** Midnight Spectrum / V5  
**Scope:** motion and interaction engineering for the landing page  
**Status:** approved visual/interaction direction, proposed production choreography and budgets  
**Companions:** [Design system](design-systems.md) · [Implementation plan](implementation-plan.md)

## 1. Motion principle

Motion is Lumora's visual explanation: sources arrive, connect, become evidence and guide learning. Make the first view cinematic, but the entire page usable and confident. A premium product earns visual complexity through an understandable narrative. "Heavy animations" means richer spatial composition, carefully sequenced motion and strong feedback, not expensive effects applied to every object.

The approved [live V5 prototype](https://lumora-editorial-concept.trustworthypear5.chatgpt.site/) establishes interaction direction. The archived screenshot references in `design/landing/` establish static composition. The precise timing, WebGL architecture, resource limits and accessibility rules below are production targets; they are not claims that V5 uses Three.js, GSAP or Framer Motion internally.

### Signature vs supporting motion

| Class | Purpose | Frequency |
|---|---|---|
| Signature | Real-time galaxy + converging source streams; workflow scroll narrative; subtle cinematic closing | A few memorable sequences, tuned by device |
| Product proof | Evidence film; retrieval/citations demo; role/closing preview | Triggered by entry or explicit user action |
| Navigation | Sticky nav, anchor scroll, mobile menu, progress | Responsive and functional |
| Micro-feedback | Hover, focus, press, toggles, input, selected state | Fast and local |
| Ambient | Slow sparse stars, restrained rim light and gradient drift | Offscreen pause, reduced-motion off |

Never stack multiple transitions on the same property. No blocking loading screen, giant typographic intro, autoplay sound, animated custom cursor requirement, full-screen scroll hijacking, recurring video loop, constant full-page parallax or global animation dependency for content visibility.

## 2. Motion tokens

Observed V5 easing variable: `cubic-bezier(.2,.75,.25,1)`. The following reusable tokens establish a production vocabulary. Commit them in one landing motion module/CSS token layer; no arbitrary timings across dozens of components.

| Token | Starting target | Purpose |
|---|---:|---|
| instant | 0–80ms | Disable/focus change, selection begins |
| feedback | 120ms | Press and compact state change |
| fast | 180ms | Icon, underline, color/rim transition |
| normal | 240ms | Card, CTA, navigation feedback |
| panel | 320ms | Accordion/menu or inline detail |
| reveal | 520–620ms | Heading/group from 12–24px offset |
| cinematic | 760–1000ms | Initial art settle, staged reveal |
| stagger | 55–90ms | 2–4 related siblings only |
| ambient | 28–60s equivalent full revolution | Slow galaxy drift, no hard loop seam |

| Ease | Curve | Use |
|---|---|---|
| standard | cubic-bezier(.2,.75,.25,1) | General UI & reveal |
| enter | cubic-bezier(.16,1,.3,1) | Incoming panels/heading settle |
| exit | cubic-bezier(.4,0,1,1) | Brief exit |
| linear | linear | Progress driven by scroll/time; no double ease |
| spring | low overshoot, settle ~250–350ms | Optional icon/press response; never bounce layout |

Animate opacity, transform, targeted shader uniforms and modest shadow/rim changes. Avoid animating layout properties in loops. Keep keyframe states deterministic. Use `will-change` sparingly and remove it after active animations. Scale no more than 1.01–1.025 for hover, ~0.98 for a pressed button; translate 1–4px. Avoid moving text glyphs in ways that destabilize readability. Use CSS transitions for most micro-interactions; no physics library for trivial button hover.

## 3. Animation ownership and architecture

Choose libraries only after inspecting the actual repo's framework, versions, rendering model, bundle and existing animation utilities. Recommended ownership:

| Layer | Recommended owner | Reason |
|---|---|---|
| CSS | Buttons, focus, icon transitions, border/rim, static fallback | Low overhead; no hydration required |
| Three.js or compatible WebGL layer | Galaxy points, camera, star field and converging streams | Genuine spatial depth and GPU motion |
| GSAP + ScrollTrigger (if compatible) | Workflow pin/track, discrete scroll scenes | Precise progress and cleanup |
| Existing motion framework (e.g. Framer Motion/Motion if installed) | Discrete menu, preview and optional state transitions | Component state lifecycle, spring/exit where valuable |
| IntersectionObserver / native CSS | Lazy scene init, in-view once reveals, media trigger, pause | Lightweight |
| Native browser | Vertical scroll, anchors, horizontal touch rail only when appropriate, form focus | Accessibility and reliability |

Don't install all libraries by default. If the stack already provides equivalent behavior, reuse it; never load GSAP plus component motion library plus another smooth-scroll engine just for one animation. Verify imports/licenses and use compatible versions with existing lockfile. Never nest multiple competing smooth-scroll systems. Do not hijack scroll or fake a scroll position.

Suggested organization (names conceptual, not fixed repository paths):
- `motion-tokens`: timing/easing, reduced-motion helpers, scene eligibility.
- `useSceneVisibility`: IntersectionObserver, document visibility, intersection state, cleanup.
- `GalaxyScene`: renderer, camera, particles, streams, resize and disposal; only interactive layer.
- `SourceNetwork`: semantic DOM overlay, state, responsive anchors; receives scene capabilities but never depends on canvas for controls.
- `WorkflowJourney`: native baseline markup, progressive wide-screen pinned motion.
- `EvidenceFilm`: once-play state, actual HTML video, poster, accessible controls.
- `EvidenceLab`: UI state + local sample retrieval, no animation logic driving business correctness.
- `Reveal`: optional simple progressive entrance wrapper, disabled for reduced motion or when scripts fail.

Render semantic content and poster immediately. Lazy-load the WebGL chunk client-side, avoiding hydration mismatches. In a React server-rendered project, client boundaries should wrap interactive leaves, not entire landing page. Use stable IDs, no render-loop React state updates, and avoid excess global state.

## 4. Signature hero: the resource galaxy

**References:** `landing/01-hero-desktop.jpg`, `landing/02-hero-mobile.jpg`, `landing/03-galaxy-detail.jpg`.

### 4.1 Visual stack and scene design

The spatial scene must feel organic, not like a flat rotating circle or a plastic 3D model. Achieve a realistic-looking spiral with controlled randomness and rich gradations: fine particle distribution; two to four loosely defined spiral arms, concentrated bright center, variable radial density, colored dust and slight camera inclination; separate near, middle and far star layers; dark edges blending with the hero background. Use an approved `assets/galaxy-nebula.webp` texture for atmosphere/fallback when available, not as a substitute for real source streams, and never cover the layout with baked text or cards.

Layer order:
1. CSS radial midnight blue/violet atmospheric gradient, static poster with dark-edge blending.
2. Sparse background stars: dim, mostly static, depth variation.
3. A galaxy point cloud/billboard field with anatomically plausible density and varied hue/size.
4. Soft central light and low-cost selective halo (shader-produced glow preferred to full-screen postprocessing on mobile).
5. Four source-to-core curves with smoothly moving packets of light.
6. Four semantic HTML cards and their icon/label/active states, entirely outside the canvas.
7. Heading/CTA region, readable independent of canvas/frame.
8. Optional pointer spotlight localized to stage on fine-pointer devices; no intrusive custom cursor.

A suggested implementation: seeded deterministic particle positions (radius and angle with arm twist plus noise), use a single buffer geometry and shader material for point sprites; vertex perspective sizing with caps; center weighted light, hue shifts across radii. Avoid random creation per frame, thousands of individual DOM nodes or thousands of meshes/draw calls. Use time uniform for motion rather than updating every particle from JavaScript. Apply depth and additive blends sparingly to retain shape and prevent white-out. Cap pixel ratio and exposure; check legibility in actual screenshot comparison. Static image is an intentional fallback, not a blank canvas flash.

### 4.2 Connections: make source relationships visible

Each source card has an anchoring point on the inward edge (or closest edge to spiral center), resolved from the actual element rectangle and normalized to stage coordinates. Maintain a consistent mapping from screen positions to scene plane; recalculate with ResizeObserver and breakpoint changes rather than using fixed desktop pixel endpoints. Project the core and path endpoints coherently. Curve each path gently toward the nucleus (cubic Bezier or Catmull-Rom), retain distinct color, taper line opacity toward center, travel inward with small particle packets. Paths must visually meet cards and enter galaxy core; don't allow disconnected bright arcs or cross the headings.

- Default: balanced four dim streams with subtle moving packets; core rotates independently of cards. Cards are stable anchor points, not all orbiting continuously. Their text stays sharp.
- Hover/focus (fine pointer and keyboard): activate the respective border, icon and stream within 150–200ms; slightly increase path brightness/packet density, glow near core where it arrives; others gently recede but remain visible.
- Tap/click/Enter/Space: toggle/select the respective source with persistent semantic state and a visible response. Show concise contextual metadata already in card or small accessible inline detail if needed; do not add random popups. Re-press deselects when toggle behavior is chosen. Other source cards remain accessible. Decide whether independent multi-select or single active by matching the V5 behavior; never mix semantics.
- Pointer leaves / focus changes: transient emphasis returns over ~220ms. Persistent selection remains. Mobile never relies on hover.
- Core interaction: subtle response amplitude to active streams, not fake dramatic explosion or full layout shifts. A new active source may send one distinguishable pulse arriving at core in ~600–850ms; state changes immediately regardless of animation.

### 4.3 Entrance and idle timeline (proposed)

Time relative to first meaningful paint/hero ready, not mandatory loading delays:

| Time | Scene |
|---|---|
| 0ms | Header, H1 and CTA content immediately available; poster and layout reserved |
| 0–250ms | Subtle atmospheric gradient settles; do not fade whole hero from black |
| 80–600ms | H1/lead settle from ≤12px optional displacement; controls never blocked |
| 180–800ms | Galaxy renderer fades in over poster after first valid frame; stable core |
| 280–900ms | Source cards settle in group stagger (≤75ms each), labels remain visible/operable |
| 450–1200ms | First four converging packets establish network; no showy full-screen transition |
| After ~1.2s | Low-amplitude idle drift; user input takes priority |

Animations are progressive enhancements. Do not hide content behind `opacity:0` until JavaScript is ready without a no-JS fallback; animation and slow device failure may never withhold a CTA. If the scene is delayed beyond ~1s, retain poster as complete visual; swap only when render is ready. Avoid animating the whole hero again when user scrolls back.

### 4.4 Desktop, touch and graceful fallbacks

- Fine pointer desktop: camera/parallax target ~±4–8px apparent displacement or a few degrees maximum, smoothed; clamp within stage. Independent slow rotation, no sudden acceleration. Allow touch/scroll to remain native.
- Touch: no cursor tracking, tilt or hover-driven movement; use stable art anchors and taps. Stage fits width and becomes more compact; reduce particle counts/DPR and postprocessing.
- Reduced motion: stable composition, no galaxy idle rotation/stream travel, no parallax/pin, no automatic film; static paths and light contrast communicate selected states.
- No WebGL/context loss/memory pressure: show nebula poster/CSS field plus accessible DOM cards and static or lightweight CSS/SVG configured connectors; restore only when safe. Handle context loss without a console-error loop; don't require GPU support for the page.
- Offscreen or hidden tab: stop RAF/renderer updates and any timeline that does not need wall-clock time. Restart cleanly only if in view and user settings permit.
- If a focusable card is offscreen, native focus scroll should bring it into view; no invisible clipping of cards, focus rings or tap targets.

## 5. Scroll direction: “Your knowledge, in focus.”

The page uses normal vertical scroll overall. The workflow is one intentional horizontal chapter passage inside it. A visitor should never need both a trackpad horizontal gesture and wheel simultaneously.

### Desktop wide-screen choreography

1. Section lead enters normally (“Your knowledge, in focus.” + description). Retain readable type before pin begins.
2. Establish a track with Collect / Prepare / Understand cards and accessible progress markers. At least one card and a neighboring glimpse where appropriate; match reference 04.
3. On sufficient width AND height (proposed >=1024px wide and >=650px viewport height, fine to tune based on actual content), pin a track/inner wrapper using scroll-linked progress. Keep header offset/focus visible. Calculate travel as `max(0, track.scrollWidth - viewport.clientWidth)`. End based on measured travel, not magic fixed 300vh. Start only once measured/fonts ready.
4. Map vertical scroll progress 0→1 to horizontal transform 0→−travel. Suggested scrub smoothing 0.2–0.45s, no bounce. Render progress/chapter highlight from actual normalized track location; do not set React state every frame (update only on stage change).
5. At each chapter, highlight its actual product miniature (source stack, indexing/chunks, grounded answer), perhaps a one-time reveal of essential elements. Keep full chapter copy readable at rest and while scrubbing.
6. On reaching last card, release pin cleanly into Evidence section. Reverse scroll rewinds naturally without jump, duplicate events or locked page.
7. If chapter controls are clickable, make them actual links/buttons mapping to corresponding progress/scroll positions; support focus and activation without trapping navigation. If complex pinned keyboard navigation fails, prefer native unpinned layout when users focus offscreen chapters.

### Mobile / fallback

At small widths, short landscape heights, reduced-motion or unsupported pin conditions, render the same chapters in natural vertical sequence. Optional tablet native horizontal overflow-snap is allowed only if it improves usability and all chapter content remains reachable; show next/previous and progress, permit ordinary vertical scrolling, avoid nested scroll traps. No giant blank spacer or hidden overflow page-wide. Never intercept wheel, touchstart or arrow keys globally. Anchor links must navigate correctly with sticky header `scroll-margin-top`. Refresh positions on resize, orientation, font load and layout changes; teardown/recompute only as needed. Use scroll position management that preserves user position across responsive change.

## 6. Motion per section

| Section/component | Trigger | Motion target | Reduced motion / no JS |
|---|---|---|---|
| Header | Scroll beyond hero top threshold | Backdrop darkens/rule appears; no height change | Instant |
| Header link / CTA | Hover/focus/press | Underline, edge glint, arrow 2px, press 0.98; 120–240ms | Color/outline only |
| Mobile menu | Button / Escape / selection | 160–240ms reveal; focus management before/after | Instant accessible open/close |
| Learn / Scroll / Library | Hover/focus/tap | Icon and underline brighten, restrained lift | Static selected/focus |
| Section lead | In-view ~15–25% | Single 520–620ms settle ≤20px, heading/lead stagger ≤80ms | Already visible |
| Workflow | Scroll | Pinned track + measured progress on desktop; mobile chapters | Unpinned flow |
| Evidence film | In view ≥50%; once per mount/page visit | 3s silent evidence sequence, then hold final frame | Poster/manual play |
| Evidence lab | Submit/choice change | Immediate busy state, stage labels then result; small response fade | Immediate status/content |
| Citation | Click/focus | Source marker highlight, excerpt border; optional 180ms panel reveal | Content update + focus |
| Bento | In view then hover/focus | Group reveal, tiny localized rim/illumination, no simultaneous all-card motion | Visible static tiles |
| Career | Role change | Score/skill panel transition 200–300ms, coherent values | Instant complete update |
| Pricing | Hover/focus | Outline, small CTA feedback; no card jump/animated prices | Focus color |
| FAQ | Toggle | Measured panel expand/collapse 220–300ms, chevron rotate | Instant disclosure |
| Closing | In view | Subtle radial atmosphere and one brief flow pulse; no second heavy renderer | Static gradient |
| Closing workspace | Step selection | 180–260ms highlight and detail crossfade, immediate content | Instant |
| Back to top | Click/activation | Native smooth scroll only if motion allowed; anchor/focus correctly | Instant native anchor |

Avoid simultaneous big animations: when workflow/evidence comes into viewport, the hero renderer should already be paused. Do not make every section animate if it distracts from reading.

## 7. Evidence proof film: separate production asset

File: `design/assets/evidence-proof.mp4` (not included in screenshot ZIP). This is an original, short illustrative film for the wide strip under “Trust is built on evidence.” It is not a video of full hero and is not required to implement the live source galaxy. If asset is absent, build static accessible visual or original lightweight SVG/CSS illustration until supplied. Do not screen-record the entire website; a targeted original animation/capture of the evidence sequence is acceptable if needed. No copyrighted external music, no audio/soundtrack; prefer no audio stream.

Storyboard (~3.0s):
- 0.0–0.7s: quiet source strips are visible; they gather subtly into the center.
- 0.7–1.5s: one actual example passage receives a cyan/aqua highlight; other passages dim moderately.
- 1.5–2.3s: a small evidence marker connects highlighted passage to answer block with coherent motion.
- 2.3–3.0s: land on calm final answer/evidence connection; hold frame.

Use wide crop safe zone (roughly 7:1 region in V5 at desktop; source master can be wider/taller for safe mobile crop). Use H.264 MP4, 24–30fps, muted, playsInline, no loop, preload none/metadata based on testing, actual poster. Provide concise accessible description adjacent or via appropriate labeling. Autoplay only once per page visit when sufficiently in view, motion allowed, playback permitted and media file valid. If muted playback is rejected, offer manual Play and accessible Pause/replay only if wanted; don't retry continuously. If user scrolls away during playback, pause and resume at same position when it returns, not restart. Final frame stays in place, no black screen. Under reduced motion show poster and optional explicit manual play. Keep the demo below usable irrespective of video availability.

## 8. Product demo behavior and feedback contract

### 8.1 Evidence Lab

The lab must be interactive, not a video or sequence of fake screens. If using V5 sample mode, process only local authored passages and label it clearly. For implementation, separate business/sample state from animation:

```text
idle / initial example
  ├─ input validation (empty/no sources) → helpful status
  ├─ submit → retrieving → checking → result (matched + source IDs)
  │                                └→ unsupported / insufficient local match
  ├─ select citation → exact excerpt (same ID, document/page metadata)
  ├─ toggle source / select question → recompute or mark stale; no misleading old result
  └─ reset → initial example, cancel stale transitions
```

For deterministic local retrieval, status changes may be near-instant; a short 300–650ms staged visualization is optional only while it is truthful as a sample. Do not intentionally introduce long progress delays or fake “AI reasoning” to impress visitors. Use clear aria-live polite updates for search completion and status, not every animation tick. Do not announce decorative particles. Use input label, submit button, and keyboard form submission. Citation buttons reference stable exact local excerpts; unsupported question must report lack of matching evidence, not invent an answer. If results re-render, preserve focus logically; if a mobile drawer opens, focus its title/close, allow Escape, return focus. No API request, file upload or PII needed for sample demo. If later integrating real backend, require explicit implementation scope and genuine security/accuracy review.

### 8.2 Career and closing

Role switch uses one sample data record keyed by role: heading, illustrative score, skill labels and Now/Next/Later guidance change together. For reduced-motion users no animated number count; status and final value display immediately. Do not imply a personal assessment.

Closing switch is semantic selection, not forced timed slideshow. Update detail title/body and path emphasis in the same state; allow repeated switching, quick clicks and keyboard. Store only local UI state. Do not claim a workspace was created. Preview visual should not rely on pointer hover or reveal content only on animation completion.

## 9. Performance, accessibility and quality budgets

These are engineering goals, not measured results; gather baseline and record environment when testing.

| Metric / resource | Target |
|---|---|
| Core Web Vitals | LCP <=2.5s, INP <=200ms, CLS <=0.1 at 75th percentile when field data available; lab proxies until then |
| Main thread | Avoid nonessential long tasks >50ms; do not block actions with scene initialization |
| Animation target | Smooth ~60fps on capable devices; aim stable ~30fps minimum on lower-tier touch devices, dynamically simplify if repeatedly below budget |
| Pixel ratio | Cap desktop 1.5–2; mobile 1–1.5; adjust according to actual frame timing |
| Particles initial tuning | Desktop ~18k–40k instanced/point sprites; mobile ~4k–10k; reduce or disable until frame budget met |
| Draw calls | Keep hero renderer in low tens or fewer; batch streams/particles; no per-source DOM particle explosions |
| Landing initial JS | Prefer <=150KB compressed incremental base over existing shared framework; lazy WebGL/scroll chunks separately and measure true delta |
| Art | Mobile nebula target 80–180KB; desktop 180–350KB; film target <=500KB–1MB fetched near view |
| Layout shifts | Reserve canvas/video dimensions; load fonts predictably; preserve source and CTA positions as scene hydrates |
| Battery-saving posture | Pause offscreen/hidden and use simpler mobile renderer; no continuous animation for entire page |

Quality tiers:
- Full: capable desktop + fine pointer + motion allowed → controlled full particles, depth and scroll chapter.
- Balanced: phone/tablet or low measured FPS → lower DPR/count, no costly bloom/parallax, native scroll flow.
- Static: reduced-motion, context failure, unsupported GPU or extremely slow renderer → poster/static connectors, operational controls and all narrative content. Avoid inference that hardware detection is infallible; actual performance and user preference matter.

Respect `prefers-reduced-motion` changes at runtime; cancel timers, remove pin transforms/spacers, pause/stop video, show all content. If sustained nonessential movement lasts >5 seconds, provide an unobtrusive accessible pause/reduce animation control where required; native OS preference is the default, not the only way to stop ongoing animation. Never flash or rapidly pulse large areas. Do not render text in WebGL. Ensure keyboard focus never moves just because a scroll animation advanced. Native buttons/links remain functional without effects. Use semantic DOM descriptions rather than exposing canvas decorative internals.

## 10. Motion QA matrix / sign-off

- [ ] Hero first meaningful content paints before GPU initializes. Poster and selected card feedback work with renderer disabled.
- [ ] Compare galaxy against reference 03: visible tapered spiral depth, gentle hue variation, four links terminate correctly, no flat tablet or unnecessary frame.
- [ ] Hover and keyboard focus each source independently; rapidly toggle with mouse/touch; observe selected outline and actual relevant stream, not unrelated movement.
- [ ] Resize 1440→390→1440 and rotate phone; anchors and paths realign, no overlapping cards, stale pin spacers or resource leaks.
- [ ] Workflow scroll forward/backward, fling, pause mid-stage, click stage links, use keyboard and direct hash navigation; natural page flow resumes before Evidence.
- [ ] Reduced motion before load and during session: content stays visible, no pin, no auto video/ambient drift, no trapped focus.
- [ ] Film starts once in view if allowed; scroll away/return, block autoplay, remove file and test poster. No looping, no sound.
- [ ] Submit matched/unsupported/empty questions, toggle source, inspect citations, reset repeatedly while an animation is underway; no stale content or lost focus.
- [ ] Role switch, Bento links, FAQ, closing step and CTA feedback are responsive independent of frame rate.
- [ ] Background/offscreen pause, context-loss fallback, duplicate mount/unmount, 5 repeated route visits; no duplicate listeners/RAF/ScrollTriggers or growing GPU allocations.
- [ ] Record Performance traces on representative desktop and real or emulated lower-tier mobile. Fix actual bottlenecks, not just scores. Compare reduced-motion screenshots and touch behavior.
- [ ] No animation instructions conflict with [design system](design-systems.md) or [implementation plan](implementation-plan.md).

The final test is simple: turn all motion off. If the page still communicates Lumora clearly and is responsive, the choreography is serving the design rather than carrying it.
