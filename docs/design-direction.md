# ntz — Design direction

Status: **proposal, awaiting approval.** Nothing is built yet.

---

## 1. Concept — *On File*

Natnael's work is digitization. The systems he has built replaced things that used
to live on paper or at a counter: the queue at a bank branch, a bill of lading, a
student's grade report, an ATM screen a blind customer couldn't read, a wedding
guestbook.

So the site is built from two worlds and the line between them:

| | **Paper** | **System** |
|---|---|---|
| What it is | The analog process before the work | What Natnael built |
| Look | Warm form paper, printed rules, blue ballpoint handwriting, rubber stamps | Near-black, poster-scale grotesk, typed mono data |
| Borrowed style DNA | onseis.com (paper, small mono, a human hand) | td-alexfolio (giant name, dark sections, one hot accent) |
| Role on the site | Opens every story | Where every story ends |

**The scan** is the line between them: a thin bar of light that turns paper into
system as it passes. It is the signature moment, the page transition, the hover
state of a project card, and the reason the two style references belong on one
site. They aren't two themes; they're *before* and *after*.

Every project is introduced as the **paper object it digitized**, designed in code
(no stock imagery, no screenshots required) and then scanned into the system it
became. This fixes the biggest content problem from research: two of the strongest
projects are internal bank systems that can never be shown, and the old site has no
project imagery at all. The artifacts *are* the imagery.

One sentence: **every project starts as paper and ends as a system, and you watch it
happen.**

---

## 2. Visual identity

### Type

| Role | Face | Use |
|---|---|---|
| Display / UI | **Schibsted Grotesk** (variable 400–900) | Name marquee, titles, statement, body. A newspaper grotesk: print heritage, holds at 300px with tight tracking. |
| Data | **IBM Plex Mono** 400/500 | Labels, form field names, captions, numbers, nav. Business-machine heritage, the "typed" voice. |
| Hand | **Nothing You Could Do** | Only for values *filled in* on paper (name, role, notes). Always ballpoint blue. Never on the system side. |
| Ethiopic | **Noto Serif Ethiopic**, subset to the ~40 glyphs used | Name in Amharic, bilingual form labels, Ge'ez numerals ፩–፮ as project indices. |

Scale (desktop → mobile via `clamp`):
- Marquee: 300px → 28vw, weight 600, tracking −4.5%, leading 0.82
- Case title: 128px → 48px, weight 600, tracking −3%
- Statement: 56px → 28px, weight 500, tracking −2%, leading 1.05
- Body: 17px / 1.5
- Mono label: 12px uppercase, tracking +4% (onseis-small, deliberately)
- Handwriting: 44px → 28px

The scale contrast is the point (alexfolio): 300px names against 12px labels, with
almost nothing in between.

### Color

```
Paper world                      System world
--paper        #F1EBDF           --sys          #0F0F0E
--paper-canary #EFE2B4  (copy 2) --sys-raised   #1A1917
--paper-pink   #EFD3CB  (copy 3) --sys-ink      #ECE6D9   ← the paper survives as the text color
--ink          #171614           --sys-mute     rgba(236,230,217,.55)
--rule         rgba(23,22,20,.18)--sys-rule     rgba(236,230,217,.14)
--ballpoint    #2B3FBF  (handwriting only)

Shared
--stamp        #D93A26   the single accent: stamps on paper, highlighted words on system
--stamp-ink    #F2644D   AA-safe variant for small red text on --sys
--scan         #F4FFF8   the scan bar, the only light/glow on the site
```

- Canary and pink are the second and third sheets of a carbon-copy form; each project
  is printed on one of the three, which gives the work index rhythm without
  inventing a rainbow.
- Stamp red is the only saturated color. Ballpoint blue appears only as handwriting.
- No gradients anywhere except the scan bar's falloff.

### Form grammar (the micro-detail voice)

The way artcraft has HUD ticks and onseis has ruled caption stacks, ntz has **forms**:
fill-in underlines, boxed fields with tiny mono labels in a corner, checkboxes,
perforation lines (dashed rule + half-circle punches at the edges), document numbers
(`NTZ-2019-001`), and stamps (`RECEIVED`, `LIVE`, `CONFIDENTIAL`, `COPIED`). Labels
are bilingual where it's natural (`NAME / ስም`). On the system side the same grammar
survives as hairlines and mono labels, so the two worlds read as one document.

### Ethiopian detail (optional, recommended)

- Ge'ez numerals for the six project indices (፩ ፪ ፫ ፬ ፭ ፮), always paired with
  `01–06` for readers who don't read them.
- Dates in both calendars, computed live: `ጥቅምት 9, 2019 · 19 OCT 2026`.
- Local time in the nav in East Africa Time *and* Ethiopian clock
  (`10:32 EAT · 4:32 ቀን`).

These are typographic details, not a theme. No flags, no tricolor, no patterns.

### Motion language — *print, scan, stamp, file*

| Verb | Used for | Feel |
|---|---|---|
| **Print** | Things arriving | Headlines typeset sideways in nested word/letter masks (musab technique); body lines rise inside line masks (SplitText); mono labels type character by character behind a block caret (`steps()` ease, ≤ 0.6s); form rules draw left→right. |
| **Scan** | Paper becoming system | A 2px light bar travels; above it is system, below it paper. Scroll-scrubbed in the hero; timed (1.1s, `power2.inOut`) in transitions. |
| **Stamp** | Confirmation | Scale 1.3→1 in 0.14s with a slight rotation, ink edge roughened by an SVG turbulence filter. Rare: the hero stamp, project status, "copied". |
| **File** | Things leaving | Content slides up and compresses into a strip, like a sheet going into a drawer. |

Rules:
- Durations: micro 0.2–0.35s · UI 0.6–0.9s · scene 1.1–1.6s. Default ease `expo.out`
  for arrivals, `power2.inOut` for scans, `steps(n)` only for typing.
- Scrub only where scroll *means* something (the scan, the thesis word-fill, the
  stacking files). Everything else plays once.
- Nothing bounces, floats or idles. When the page is still, it is still.

---

## 3. The signature moment — *The Scan*

**Load (≈2.4s, fast-forwards on any input):** an intake form prints onto paper. Rules
draw, mono labels type in (`FORM NTZ-01 · ENGINEER ON FILE`), then ballpoint
handwriting fills the fields one by one:

```
NAME / ስም ............ Natnael Tadele   ናትናኤል ታደለ
OCCUPATION / ሙያ ...... Software Engineer
BASED IN / አድራሻ ..... Addis Ababa, Ethiopia
WORKS IN ............. TypeScript, Go
STATUS ............... [✓] Available for work
                                    ┌───────────┐
                                    │  PHOTO    │
                                    └───────────┘
                     [ RECEIVED · ጥቅምት 9 2019 · 19 OCT 2026 ]  ← stamp lands last
```

**Scroll (hero pinned for ~120vh):** a bar of scanner light enters at the top of the
viewport and travels down with your scroll. Everything above the bar has become the
system: the background is black, the hand-filled values are now typed data, and the
name field has become a 300px marquee — `Natnael Tadele — ናትናኤል ታደለ —` — running
through the photo box with `mix-blend-mode: difference`. Below the bar it is still
paper. At the bar itself the paper visibly *converts*: ink and fibers break into a
dot-matrix dither, then into clean pixels, with a soft light falloff.

**Release:** the bar exits the bottom, the pin releases, and the thesis plays on the
system side.

**Why WebGL here, and only here:** the conversion band — paper texture and
handwriting turning into dither and then pixels — is a per-pixel operation on an
image. The DOM can split the page into two layers with `clip-path`, but it can't make
the paper *become* dots. One canvas, one full-screen plane, one shader with a `uScan`
uniform scrubbed by ScrollTrigger (fizzi's pattern of GSAP driving uniforms). The
form is drawn into a Canvas2D texture (bruno-arizio's text-to-texture approach) and
the DOM form remains underneath for accessibility and fallback.

The same shader is reused in exactly one other place: the header of each case study,
where that project's artifact is scanned into its system header.

**Fallbacks**
- `prefers-reduced-motion`: no pin, no scan. The form and its system version are shown
  stacked, separated by a static scan line.
- No WebGL, GPU probe fails, or viewport < 768px: the scan runs as a pure DOM
  `clip-path` split with the light bar but no dither band. Still the full idea, at
  zero GPU cost.

---

## 4. Site plan

### Home — five sections, each with one job

| # | Section | Purpose | What's in it | Motion |
|---|---|---|---|---|
| 0 | **Loader** (not a separate screen) | Hide font/texture loading without a spinner | The form header prints its document number while the handwriting font and the hero texture load; the form itself *is* the first frame | Print. Returning visitors ×3 speed (localStorage), artcraft's intro clock |
| 1 | **Intake form** (paper) | Who, what, where in three seconds | The form above, photo box, `Scroll to scan ↓` note in handwriting | Print → stamp |
| 2 | **The Scan → statement** (system) | The turn; state the thesis | Marquee name; statement *"I build the software behind Ethiopian banks, shipping lines and classrooms — and the interfaces people use to reach it."* with key phrases filling in stamp red as you scroll; three mono facts: `39 BANKS · 6 BRANCHES + HQ · 3 NATIONAL PLATFORMS` | Scan (scrub) → word-fill (scrub) |
| 3 | **On file** (work) | Proof, and the route into every case study | Six project "files" as stacking sticky sheets (alexfolio's stacking cards). Each sheet: the paper artifact on its carbon color, tilted 1–2° like a sheet on a desk (onseis' tilted cards), next to the system card: Ge'ez + arabic index, title, client, year, sector, facts, stack, status stamp. A giant ፩–፮ numeral pinned at left updates as sheets stack. | Hover: a mini scan sweeps the artifact. Click: shared-element transition into the case study |
| 4 | **Desk** (about) | Credibility for a recruiter or client | Two-paragraph bio; experience as a ruled ledger (Moti Engineering · Koket Investment · Alpha ICT Tech, with dates); education; skills as an onseis-style typed index in five groups (Languages, Interface, Server, Data, Infrastructure); CV download | Print (one-shot reveals) |
| 5 | **Your turn** (contact + footer) | Conversion | Closing marquee `Let's build it —`; a blank intake form where every field is a link: email (click to copy → `COPIED` stamp), Telegram, LinkedIn, GitHub, CV. Footer: Addis time in both clocks, today's date in both calendars, © line | Print, stamp on copy |

Cut on purpose: services (he's an engineer, not an agency), testimonials (none
exist), skills-icon grids (the old site's 50 logos are filler), blog, a separate
"numbers" section (facts live inside the statement and each file).

### Case study — `/work/[slug]`, six pages

**Shared grammar, different composition.** Every case study has the same parts so
readers learn the system, but each is laid out around its own artifact:

1. **Header** — the artifact arrives (shared element from the home card, or prints in
   on direct load), then the scan converts it into the system header: giant title,
   meta row (client · year · sector · role) in onseis' ruled caption stack.
2. **Before** — one handwritten line on paper: the analog process.
3. **Built** — numbered list, each item printing in.
4. **Facts** — the scale numbers at display size (`39 banks`).
5. **Evidence** — public projects: real screenshots captured from the live sites,
   desktop and mobile, in plain frames. Confidential projects: a system diagram drawn
   in the form grammar (vendor software ↔ Go/Gin API ↔ bank systems ↔ SQL Server/SSRS)
   — *what can be shown*, labelled as such.
6. **Stack** — typed index.
7. **Visit** — `LIVE ↗` stamp linking out (public projects only).
8. **Next file** — the next project's artifact peeks from the bottom edge; scrolling
   past the end pulls it up into the next case's header (bruno-arizio's continuity:
   the thing you follow becomes the next page).

| Project | Artifact (paper) | Carbon | Composition |
|---|---|---|---|
| ፩ Smart Branch — CBE | Numbered queue ticket on a perforated roll | white | Narrow centered column, perforations between sections; facts read `NOW SERVING 06 + HQ` |
| ፪ Voice Guidance — 39 banks | ATM receipt slip with a printed waveform | canary | Horizontal: the waveform runs the length of the page and plays (draws) with scroll. A *Read this page aloud* control using the browser's built-in speech synthesis — the one interactive that is the project's own point. |
| ፫ Ethiopian Shipping & Logistics | Bill of lading | pink | Box grid: shipper / consignee / port fields become the page's content blocks |
| ፬ Babogaya Maritime Academy | Grade transcript | white | Tabular: built items and screenshots arranged as transcript rows |
| ፭ Koket Investment | Folded company profile | canary | The tri-fold opens with scroll (CSS 3D) into the three business lines |
| ፮ Minte & Geni | Wedding thank-you card | pink | The softest page: envelope opens, handwriting is allowed to lead |

### Global pieces

**Page transitions**
- Home → case: shared-element FLIP of the artifact into the case header, then the scan.
- Case → next case: the peeking artifact rises into the header (continuous object).
- Everything else (nav, back to home): *file* — the page compresses up into a 2px line
  that becomes the scan bar and sweeps down over the new page. Route swaps at the
  midpoint.
- Browser back/forward: a short cross-fade; never fight scroll restoration.
- Architecture: persistent layout owns the overlay, Lenis and the cursor; a
  `TransitionLink` plays the exit, then `router.push`; Lenis snaps to top on new
  routes except back/forward and hash links (artcraft's `RouteScrollReset`).

**Cursor** (fine pointers only)
- On paper: a 6px ballpoint-blue dot.
- On system: a 2×16px caret in paper color that blinks when idle.
- On links/buttons: becomes a small rectangular stamp-label (`OPEN`, `VISIT ↗`, `COPY`)
  rotated −2°; buttons get musab's magnet math (`target = mid + (mid − mouse)·0.15`).
- On a project file: four corner brackets snap to the artifact's bounds with
  `SCAN ▸` — the cursor frames the sheet like a scanner bed.
- Touch and coarse pointers: no custom cursor. Reduced motion: no trailing lerp.

**Navigation** — top bar: `ntz` wordmark + `© Natnael Tadele` left · `Work`, `Desk`,
`Contact` center · Addis time right. Hides on scroll down, returns on scroll up.
Mobile: a full-height paper sheet slides up with the three links printed at display
size; the scan closes it.

**Responsive**
- ≥ 1024px: everything above.
- 768–1023: same structure, shorter pins, two-column files.
- < 768: single column; scan is DOM-only; files stack as a list (artifact above meta,
  no sticky stacking); marquee at 28vw; case-study compositions collapse to one
  column but keep their artifact; tap targets ≥ 44px.

**Accessibility**
- All text is real, SSR'd HTML; the canvas is `aria-hidden`.
- Handwritten values are real text in the handwriting face, not images.
- Ge'ez numerals carry `aria-label`s with arabic equivalents.
- Focus-visible states in stamp red; `--stamp-ink` for any small red text on black.
- Reduced motion gets a complete, static page (artcraft's progressive-enhancement
  reveal manager: content is visible in server HTML; only motion-OK visitors get it
  hidden then revealed).

**Performance targets**
- Lighthouse: Performance ≥ 90 desktop / ≥ 80 mobile, Accessibility ≥ 95, Best
  Practices 100, SEO 100.
- Initial JS < 200 KB gz without three.js; three + r3f lazy-loaded after first paint,
  desktop + WebGL only.
- One WebGL canvas, `dpr [1, 1.5]`, `frameloop="demand"` (renders only while the scan
  moves), paused offscreen/hidden tab; WebGL probe + error boundary before mounting.
- Fonts via `next/font`, Ethiopic self-hosted as a ~40-glyph subset.
- Animate only `transform`, `opacity`, `clip-path`; one GSAP ticker drives Lenis and
  everything scroll-linked.

---

## 5. Distinct from every inspiration

| Inspiration | What it's known for | ntz |
|---|---|---|
| GSAP-Awwwards (SPYLT) | Condensed all-caps poster type, tilted color plates, circle video portal | Mixed-case grotesk and small mono; no plates; no video |
| award-winning (Zentry) | Skewed polygon video frames, 3D-rotated words, bento tilt | Flat paper and black; sideways typesetting; no tilt-on-hover |
| fizzi-soda | Floating 3D product, bubbles, candy section colors | No 3D objects; WebGL only converts paper to pixels |
| artcraft | Blueprint HUD, rails, crosshair ticks, scroll ruler, card galaxy | Form grammar (fields, stamps, perforations) instead of instrument grammar |
| bruno-arizio | Fullscreen photo covers, outline→fill WebGL titles, infinite slider | Code-drawn artifacts, DOM titles, document scroll |
| musabhassan | Dark gray, RGB-split drag slider, exclusion dot cursor | Two-world palette, stacking files, zone-aware cursor |

**Against the two style references** — the DNA is carried, the specifics are not:
- From onseis: warm paper, tiny uppercase mono, ruled caption stacks, a human hand,
  tilted sheets. *Not taken:* Pinyon copperplate script, the image reel, the
  illustrated sticker marquee, the teal, the three-column justified hero.
- From alexfolio: a poster-scale name marquee with a blend mode, dark sections, one
  hot accent, a labeling grammar, stacking project cards. *Not taken:* Inter Display,
  the portrait-led hero, the outlined slashed numerals, `//` labels, orange `#F05038`,
  the services list.

---

## 6. Decisions I need from you

1. **Approve the concept** (*On File*: paper → scan → system), or redirect.
2. **Ethiopian details** (Ge'ez indices, both calendars, Ethiopian clock): keep or drop?
   And confirm the Amharic spelling **ናትናኤል ታደለ**.
3. **Portrait**: the form has a photo box. Send a photo and it becomes the black-and-
   white image the name marquee runs through; without one the box shows a stamped
   `ON FILE` and the design still works.
4. **Screenshots**: OK to capture the live sites (esl.et, bmla.esl.et,
   koketinvestment.com, minte-and-geni.vercel.app) for the case-study evidence?
5. **Copy to confirm** (marked `CONFIRM` in `content/site.ts`): project years for ESL,
   BMLA, Koket and Minte & Geni; each project's "before" line; your availability line.
6. **Cuts**: Jewelry Shop, Finot Hulentenawi Lemat, the Remedial Tutorial bot and Boss
   Burger ERP are left out. Any you want back (each would need a full case study)?
