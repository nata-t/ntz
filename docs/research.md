# Research — inspirations

Phase 1 notes for **ntz**. Six code inspirations read at source level, plus the two
live style references (onseis.com, td-alexfolio.framer.website) inspected in a
browser at 1440×900 (computed fonts, colors and blend modes pulled via JS).

Every entry covers the same five lenses — animation, scroll/transition
architecture, 3D/WebGL, performance, and what makes it feel premium — and ends with
**Take / Leave**: what ntz borrows as *technique* and what it must not reproduce as
*look*.

---

## 1. GSAP-Awwwards-Website (SPYLT protein milk)

Vite + React 19, GSAP 3.13 (ScrollTrigger, **ScrollSmoother**, **SplitText**),
Tailwind 4. One long page, no routes.

**Animation techniques**
- `SplitText` everywhere: hero title by chars (`yPercent: 200`, `stagger: 0.02`),
  paragraphs by `words, lines` with a `linesClass` that sets `overflow:hidden` so
  each line acts as its own mask (`yPercent: 300, rotate: 3`).
- **Clip-path wipe boxes**: tilted (`rotate(-3deg)`) colored title plates start at
  `polygon(50% 0, 50% 0, 50% 100%, 50% 100%)` (a zero-width center line) and open to
  a full rect. Repeated as a component (`ClipPathTitle`) for a stacked list of
  benefits revealed one after another on a scrubbed timeline.
- **Word color scrub**: a heading split into words, each tweened from 10% alpha to
  full color with `stagger: 1` on a scrubbed trigger — reading progress = scroll.
- Video "portal": a pinned section whose video is masked by
  `clip-path: circle(6%)` and scrubs to `circle(100%)`.

**Scroll / transition architecture**
- `ScrollSmoother.create({ smooth: 3, effects: true })` on a
  `#smooth-wrapper/#smooth-content` pair — the whole page is a transformed layer.
- Horizontal flavor slider: section pinned, inner track translated by
  `scrollWidth - innerWidth + 1500px`, `scrub: true`; three title rows parallax at
  different `xPercent` on the same scroll range.
- Overlap trick: testimonials pulled up with `marginTop: -140vh` so a pinned section
  slides *over* the previous pinned video.

**3D/WebGL** — none. All depth is layered PNG/WebP + video.

**Performance** — mobile/tablet swap video for static PNG via `useMediaQuery`;
slider disabled under 1024px. No lazy video, heavy MP4s; no reduced-motion path.

**Premium feel** — confident type at poster scale (Antonio, `tracking -0.35vw`),
a tight 6-color brown/milk palette, every headline has a choreographed entrance.

**Take** — SplitText line masks; scrubbed word-fill for a thesis statement;
clip-path center-line wipes as a reveal primitive; negative-margin overlap of
pinned sections.
**Leave** — tilted color plates, circle-video portal, bottle/product layering,
condensed all-caps poster voice.

---

## 2. award-winning-website (Zentry clone)

Vite + React 18, GSAP 3.12 (ScrollTrigger), Tailwind 3, `react-use`.

**Animation techniques**
- **3D word reveal**: each word starts at
  `translate3d(10px, 51px, -60px) rotateY(60deg) rotateX(-40deg)` with
  `transform-origin: 50% 50% -150px` → animated to identity, stagger 0.02. Words
  swing in from behind the page plane.
- **Polygon frame morph**: the hero video frame is set to a skewed
  `polygon(14% 0, 72% 0, 88% 90%, 0 95%)` + asymmetric `border-radius` and scrubbed
  *from* a full rect as you leave — the page "peels".
- Hover parallax with inverse layers (`VideoPreview`): container follows cursor with
  `rotationY/X` + `transformPerspective: 500` while inner content moves opposite.
- `BentoTilt`: per-card `perspective(700px) rotateX/Y` from cursor position.
- Button label swap: two stacked copies, hover slides one out with `skew-y-12` and
  the other in — a cheap, very tactile micro-interaction.
- Goo/round-corner SVG filter (`feGaussianBlur` + `feColorMatrix` alpha 19/-9) to
  round the corners of a clip-pathed image.

**Scroll / transition architecture** — native scroll, no smoothing. About image
pinned and scrubbed from a 30vw card to 100vw×100vh (`end: "+=800"`). Nav hides on
scroll-down / returns on scroll-up as a floating pill.

**3D/WebGL** — none; "3D" is CSS perspective only.

**Performance** — loader waits for N videos' `loadeddata` (blocks first paint on
video). React state updates per mousemove for tilt (re-renders) — not ideal.

**Premium feel** — the custom display face with alternate glyphs (`<b>` swaps to a
stylistic set mid-word), the audio toggle with animated bars, constant micro-motion.

**Take** — the double-label button swap; transform-origin pushed behind the plane
for text that "turns" into place; nav hide/reveal by scroll direction.
**Leave** — skewed polygon frames, bento grid, gaming-maximalist video, purple/blue
palette, per-mousemove React state.

---

## 3. fizzi-soda-brand

Next.js 15 (App Router) + Prismic slices, React 19, **react-three-fiber 9 + drei
10**, GSAP 3.13, zustand.

**Animation techniques**
- GSAP tweens **Three.js object properties directly** (`can.position`,
  `group.rotation`) on scrubbed ScrollTrigger timelines — 3D choreography authored
  like DOM choreography.
- Intro waits for a zustand `ready` flag that the 3D scene sets once refs exist, so
  the DOM headline and the cans land together.
- Body background color scrubbed between sections (`#FDE047 → #D9F99D`), and the
  instanced bubble material reads `document.body.style.backgroundColor` every frame
  so 3D and page share one color state.
- `TextSplitter` (manual char spans) + `back.out(3)` char pops with rotation.
- Carousel: 8 full spins of the can (`Math.PI * 2 * 8`) while a wavy SVG background
  re-tints; text swaps at the midpoint of the timeline.

**Scroll / transition architecture**
- **drei `<View>` + one fixed `<Canvas>`** (`View.Port`): many sections declare
  `<View>` rectangles in the DOM; a single full-viewport canvas renders each scene
  scissored into its DOM rect. One WebGL context for the whole site.
- Pinned "SkyDive" scene: can and 3D words travel along a 75° diagonal computed with
  `cos/sin(ANGLE)` helpers — keeps all motion on one designed axis.

**3D/WebGL** — GLTF can with label textures (`flipY=false` fix), drei `Float`,
`Environment` HDRs, `Clouds`, troika `Text`, `instancedMesh` of 300 bubbles.

**Performance** — `dpr={[1, 1.5]}`; desktop-only 3D in the hero (mobile gets a PNG);
`useGLTF.preload`. Weakness: new `THREE.Color` allocated every frame; new geometry
per render in `Bubbles`.

**Premium feel** — the product is physically present and lit; color is a
section-level event, not a style.

**Take** — single shared canvas via `View`/scissor; GSAP driving 3D uniforms and
transforms from ScrollTrigger; a `ready` handshake between 3D and DOM intros; mobile
static fallbacks.
**Leave** — floating products, bubbles/particles, candy palette, Alpino bubble type.

---

## 4. artcraft-website-next

Next.js 16, React 19.2, r3f 9.6 + drei + postprocessing, GSAP 3.15, **Lenis 1.3**,
Tailwind 4, zustand. The most engineered of the six. Ships a `DESIGN.md`
("premium is accumulated small details", "negative space must be structured").

**Animation techniques**
- **Master intro clock** (`lib/intro.ts`): one monotonic `introClock.t` advanced
  from `gsap.ticker` deltas; every intro consumer (wordmark formation, ruler
  cascade, navbar, copy, WebGL cards) reads beats (`wordAt`, `instrAt`, `copyAt`,
  `cardsAt`) off the same clock. **Any user input fast-forwards** (`ffScale ×4`) —
  "nothing jump-cuts, everything accelerates". Returning visitors (localStorage)
  run it compressed.
- Wordmark formation: logo alone at the word's center, letters slide out from
  behind it while the logo glides to its slot; letter widths pinned so variable-font
  weight morphs don't reflow.
- `RevealManager`: `[data-reveal]` elements are **visible in server HTML**; only JS +
  motion-OK visitors get them hidden then revealed (`autoAlpha, y: 28,
  blur(8px)` → `clearProps: "all"` so no lingering `filter` layer kills subpixel AA).
  Grid cells cascade by horizontal position instead of a group-wide stagger.
- Section "draw-up": top hairline `scaleX 0→1`, eyebrow settles, crosshair ticks pop.
- Scroll ruler: a custom vertical instrument replacing the scrollbar, 1:1 with the
  document, needle + readout + section headings that flip from vertical to
  horizontal.

**Scroll / transition architecture**
- `MotionProvider`: Lenis (`lerp 0.12`) driven by `gsap.ticker`
  (`lenis.raf(time*1000)`, `lagSmoothing(0)`), `lenis.on("scroll",
  ScrollTrigger.update)`. Reduced motion → no Lenis at all.
- `RouteScrollReset`: Lenis keeps its own target, so after a client navigation it
  snaps Lenis to 0 — except first render, back/forward (popstate) and hash links.
- Pre-paint inline script sets theme + `data-intro` so letters are CSS-hidden before
  first paint (no flash between paint and hydration); reloads on bfcache restore
  because some browsers thaw a dead WebGL context.

**3D/WebGL**
- Hero "galaxy": cards on spiral arms, **1 world unit = 1 CSS px**, one draw call
  per card, custom shader doing poisson blur by journey position, plane curvature,
  chromatic dispersion near edges, rounded-rect SDF frame, click-ripple displacement.
- Wireframe "blocking" scene from `EdgesGeometry` line segments.

**Performance** — `webglAvailable()` probe before mounting any canvas (r3f init
failures are unhandled rejections error boundaries can't catch); `CanvasBoundary`;
`frameloop={onScreen ? "always" : "never"}` via IntersectionObserver +
`visibilitychange`; video decode budget (max 8 playing); `dpr [1, 1.5]`; scene
time accumulated manually because r3f's clock resets after `frameloop="never"`.
Capability gates: ruler only on `(pointer: fine) and (hover: hover) and
(min-width: 1024px)`.

**Premium feel** — dense, coordinated micro-detail with one voice (mono HUD labels,
hairlines, ticks); every element arrives; complete page for no-JS/reduced-motion.

**Take** — Lenis+ticker wiring, route scroll reset, intro clock with input
fast-forward, progressive-enhancement reveal manager, WebGL probe + boundary +
offscreen frameloop, pre-paint attribute script. This is the engineering backbone
for ntz.
**Leave** — blueprint/instrument HUD look (rails, crosshair ticks, scroll ruler),
blue accent, Archivo + Instrument Serif pairing, galaxy of cards.

---

## 5. bruno-arizio (Awwwards SOTD + Developer Award, 2019)

Vanilla ES2015 classes, Express + Pug + Prismic, Three.js r111, GSAP 2,
Locomotive Scroll, glslify.

**Animation techniques**
- **Text as textures**: project titles are pre-rendered as fill + stroke images and
  drawn on subdivided planes (`100×50` segments). Shader mixes stroke↔fill via a
  `transition` uniform — an outlined title "fills in" when it becomes current.
- Vertex **bend distortion**: `z -= distortion * max(pow(dx, |x|/50) + pow(dy,
  |y|/50), 2.2)` — planes bow in/out during moves; distortion yoyos (`repeat: 1,
  yoyo: true`) so motion has a physical wobble.
- Background image shader: cover-fit math in-shader (`ratio` from resolution vs
  image size), classic-noise UV displacement, curl-noise **crossfade** between two
  textures during transitions.
- Preloader counts textures with a playful nonsense counter (`1 — 23`, `4 — 53`…),
  text slides on `Power4`.
- Two-pass word split (`split()` twice) so words sit in masks and slide up 100%.

**Scroll / transition architecture**
- Custom PJAX router: intercept same-origin `<a>`, fetch HTML, `await page.hide()`,
  swap `.content`, then `await canvas.onChange()` which runs a **WebGL Transition
  object** that interpolates every title from its world position on the old page to
  its position on the new page (Home → Case → Index), with scale and stroke/fill
  state carried across. The canvas is **persistent across routes**; only DOM swaps.
- Home is a wheel/drag-driven infinite vertical slider (lerp 0.1) with snap-to-index
  debounce, not document scroll. Locomotive Scroll only inside case pages.

**3D/WebGL** — fullscreen covers, title planes, transition clones; additive blending
for titles; `renderer.initTexture` at preload to avoid upload hitches later.

**Performance** — device-specific covers (phone/tablet/desktop URLs); textures
uploaded during preload; `generateMipmaps = false` + `LinearFilter`; debounced
resize; one RAF loop for canvas + cursor.

**Premium feel** — **continuity**: the title you clicked is the same object on the
next page; nothing reloads, everything travels. Canvas cursor with magnet targets
and arrows.

**Take** — persistent visual layer across routes; shared-element continuity
(clicked thing becomes the next page's header); canvas-drawn text textures;
`initTexture` warm-up; distortion yoyo for physicality; next-project footer.
**Leave** — fullscreen photo covers, outline→fill titles, infinite vertical
slider, monochrome Apercu look.

---

## 6. musabhassan.com (SvelteKit 5)

Svelte 5 runes, Three.js 0.185, anime.js 4, `slickscrolljs`, `detect-gpu`.

**Animation techniques**
- `letterSlideIn`: every letter wrapped in a clip mask; **letters start at
  `translateX(150%)` and their word mask at `80%`** — two nested horizontal moves
  give a sideways "typeset" feel instead of the usual vertical rise. Outro is the
  mirror. Original `innerHTML` restored on complete (no lingering spans).
- `maskSlideIn`: mask and content translate in **opposite** directions (±100%),
  custom bezier `(.58,.14,.06,.97)` — a crisp wipe.
- Signature drawn with `strokeDashoffset` via WAAPI (`element.animate`), different
  bezier per stroke.
- Work list slides in from 100% and **feeds its decaying velocity into the WebGL
  distortion uniform** (`speed = (1 - quintOut(p)) * 2500`) so the intro itself
  warps the images.

**Scroll / transition architecture** — single page; drag-to-scroll horizontal work
slider with lerp 0.1 and clamped ends; `slickScroll` momentum with fixed offsets.
Loader is a 1px progress line fed by image promises; page intro chained off
`loaderAnimationPromise`.

**3D/WebGL** — **DOM-synced planes**: each `<img>` gets a mesh sized/positioned
from `getBoundingClientRect` (1 unit = 1px), then the DOM img is hidden. Vertex
`deformationCurve` bends by drag velocity; fragment RGB-split by velocity + simplex
wave.

**Performance** — `getGPUTier()` gate: WebGL only for tier ≥ 2, non-mobile,
fps ≥ 30, else plain images. Low-poly planes (4×6).

**Premium feel** — restraint: dark gray, one sans, a dot cursor in
`mix-blend-mode: exclusion` that snaps toward the center of clickables
(`target = mid + (mid - mouse) * 0.15`).

**Take** — horizontal letter typesetting reveal; opposite-direction mask wipes;
velocity → shader uniform coupling; GPU-tier gating; cursor magnet math.
**Leave** — RGB-split warp slider, dark-gray/Questrial look, exclusion dot cursor.

---

## 7. Style reference — onseis.com (live)

WordPress + Bricks, but the motion stack is GSAP + ScrollTrigger + SplitText +
**Lenis** (`html.lenis`), a mouse-follower cursor with magnet/exclusion lists, a
marquee, and a "reeller" infinite horizontal reel.

- **Palette**: paper `#F0E9DD` (rgb 240,233,221), ink `#363636` / `#212121`, one deep
  teal `#0E5767` for small accents, black marquee bar.
- **Type**: Plus Jakarta Sans 500/800 **uppercase at only ~17px** for headings;
  **Lekton** (typewriter mono) uppercase 14–16px for nav, captions and *justified*
  body; **Pinyon Script** (copperplate) only for the "start a project" CTA.
- **Composition**: almost no large type; meaning comes from small text in wide
  fields of cream. Three-column hero with a justified mono block between two short
  headlines. Work reel of different-height images at staggered baselines, each with
  a `NAME ● YEAR` mono caption. Grid cards carry hairline-ruled metadata stacks
  (name/year → sector → services). Testimonial cards slightly rotated. Footer on a
  photographic texture; a row of illustrated stickers as a marquee.
- **What makes it premium**: restraint, paper warmth, the human hand (script,
  illustrations, tilted cards) against a strict mono system.

## 8. Style reference — td-alexfolio.framer.website (live)

Framer template.

- **Palette**: light gray hero, near-black sections `#121111` / `#403B3B`, a single
  hot accent `#F05038` used for section labels and highlighted words.
- **Type**: **Inter Display 500 at 280px, line-height 220px, tracking -11.2px
  (-4%)** for the name marquee; Inter Display 600 64px for role; **DM Mono** for
  `// Label` section markers; Instrument Sans secondary.
- **Signature**: the name runs as an endless marquee *through* a B&W portrait with
  `mix-blend-mode: exclusion`, so letters invert where they cross the photo.
  Bottom-left socials, bottom-right stacked role.
- **Sections**: intro statement at ~56px with accent-colored phrases; services with
  huge outlined slashed numerals (`Ø1`) pinned left while numbered lists scroll
  right; **stacking project cards** (each sticky card is covered by the next, the
  previous dims); testimonial with avatar switcher; closing "Out-Reach" marquee
  reusing the hero portrait.
- **What makes it premium**: scale contrast (280px vs 14px), one accent, black/white
  photography, every section labeled with the same `//` grammar.

---

## Cross-cutting conclusions for ntz

1. **Engineering backbone** comes from artcraft (Lenis on gsap.ticker, route scroll
   reset, intro clock with fast-forward, progressive-enhancement reveals, WebGL
   probe/boundary/offscreen pause) and bruno-arizio (persistent visual layer,
   shared-element continuity between list and case page).
2. **Text motion vocabulary**: SplitText line masks (SPYLT), horizontal letter
   typesetting (musab), opposite-direction mask wipes (musab), double-label
   button swap (Zentry), scrubbed word-fill for one thesis statement (SPYLT).
3. **WebGL earns its place only where the DOM can't do the job**: fizzi and bruno use
   it to make one *object* physically present and continuous; artcraft uses one
   shader to do blur/dispersion the DOM can't. Random particles (fizzi bubbles) are
   the one technique here that would be decoration.
4. **Style DNA to carry** (from the two live references): warm paper, small mono
   labels, justified mono text, a human handwritten accent (onseis) × poster-scale
   grotesk name, dark sections, one hot accent, section-label grammar, stacking
   cards (alexfolio). These must be re-expressed through ntz's own concept, not
   lifted.
5. **Constraint discovered in the content**: the old site has no project imagery
   and no real portrait (the OG image is a cartoon). Two flagship projects (bank
   branch system, ATM voice guidance) are internal and can never be screenshotted.
   The design cannot depend on photography.
