# ntz

Portfolio of Natnael Tadele, software engineer in Addis Ababa.

**Concept — On File.** Every project starts as the paper it replaced and ends as
the system that was built. The site has two worlds — warm form paper and a black
system — and a scan line between them. See [docs/design-direction.md](docs/design-direction.md).

## Run

```bash
bun install
bun dev           # http://localhost:3000
bun run build && bun start
```

Set `NEXT_PUBLIC_SITE_URL` to the production origin before deploying (used for
metadata, sitemap and robots).

## Edit content

Everything on the site comes from [content/site.ts](content/site.ts). Lines marked
`// REVIEW` were drafted for the site and are listed in [docs/review.md](docs/review.md).

Each case study shows its screens on a scroll stage, then the system diagram.
A project's `screens` are listed in the order shown, each with a two-line `note`;
the last one grows to fill the screen. Every screen is 16:10, like the frame. Public projects take their captures from
`content/screens.ts` through `shots()`. To swap a placeholder for a photo, crop it
to 16:10, drop it in `public/work/<slug>/` and point that entry at it with
`device: "photo"`.

## Asset scripts

| Command | What it does |
|---|---|
| `bun portrait` | Keys out the passport photo in `assets-src/` (git-ignored) and writes the shader source plus halftone/dither fallbacks to `public/portrait/` |
| `bun screens` | Captures six desktop views (1440×900) of each public project site with headless Chrome into `assets-src/screens/`; the views are listed in the script |
| `python3 scripts/optimize-screens.py` | Converts those captures to WebP in `public/work/` and regenerates `content/screens.ts` |

The OG image is rendered from `scripts/og/og.html` with headless Chrome.

## Structure

```
app/                 routes: home, /work/[slug] (static), 404, sitemap, robots
components/
  home/              Stage (Home, About, Numbers on one camera move), Files (drawer), Record, Contact
  case/              CaseHeader, BeforeAfter, Facts, Screens, Diagram, Details, NextFile
  artifacts/         the paper objects, one per project, drawn in code (em-sized)
  transition/        page transitions, artifact flight, TLink, usePageEnter
  cursor/ nav/ motion/ ui/
lib/                 gsap registration, Lenis ref, capability checks, time
content/             site.ts (content), screens.ts (generated)
docs/                research, design direction, direction board, review list
```

## Styling

Tailwind CSS v4, set up in [app/globals.css](app/globals.css):

- Design tokens live in `@theme`: colors (`bg-paper`, `text-sys-mute`, `border-sys-rule`…),
  page padding and gutter (`px-page`, `gap-gutter`), nav height (`h-nav`), easings and fonts.
- No preflight: the site keeps its own small reset in `@layer base`.
- `.mono`, `.hand`, `.stamp` and `.paper-surface` are component classes, so utilities override them.
- Paint recipes too long for a class attribute (the scan clip, the dot screen, perforations,
  the artifacts' notches, zigzag and barcode) are named `@utility` classes.
- `hover:` is plain `:hover`; `max-xs` and `max-phone` are the site's own breakpoints.

The scan rail ([components/scrollbar/scrollbar.module.css](components/scrollbar/scrollbar.module.css))
stays plain CSS: it is a small state machine whose later rules deliberately win.

## Motion and fallbacks

- Lenis runs on GSAP's ticker; ScrollTrigger updates on the same frame.
- The top of the home page is a stage (`components/home/Stage.tsx`): a sticky
  view whose elements are placed every frame from their depth and the camera's,
  with a ballpoint line drawn on a canvas through the stations. Layout lives in
  the markup as `data-*` attributes (documented at the top of the file).
- `prefers-reduced-motion`: no Lenis, no stage camera, no pins, no scrubbing; every
  page renders complete and static.
