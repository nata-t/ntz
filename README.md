# ntz

Portfolio of Natnael Tadele, software engineer in Addis Ababa.

**Concept — On File.** Every project starts as the paper it replaced and ends as
the system that was built. The site has two worlds — warm form paper and a black
system — and a scan line between them. See [docs/design-direction.md](docs/design-direction.md).

## Run

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build && pnpm start
```

Set `NEXT_PUBLIC_SITE_URL` to the production origin before deploying (used for
metadata, sitemap and robots).

## Edit content

Everything on the site comes from [content/site.ts](content/site.ts). Lines marked
`// REVIEW` were drafted for the site and are listed in [docs/review.md](docs/review.md).

## Asset scripts

| Command | What it does |
|---|---|
| `pnpm portrait` | Keys out the passport photo in `assets-src/` (git-ignored) and writes the shader source plus halftone/dither fallbacks to `public/portrait/` |
| `pnpm screens` | Captures the four public project sites with headless Chrome into `assets-src/screens/` |
| `python3 scripts/optimize-screens.py` | Converts those captures to WebP in `public/work/` and regenerates `content/screens.ts` |

The OG image is rendered from `scripts/og/og.html` with headless Chrome.

## Structure

```
app/                 routes: home, /work/[slug] (static), 404, sitemap, robots
components/
  home/              Hero (scan), Statement, Files (drawer), About, Contact
  case/              CaseHeader, BeforeAfter, Facts, Screens, Diagram, Details, NextFile
  artifacts/         the six paper objects, drawn in code (em-sized)
  gl/                PortraitGL + the scan shader (the only WebGL on the site)
  transition/        page transitions, artifact flight, TLink, usePageEnter
  cursor/ nav/ motion/ ui/
lib/                 gsap registration, Lenis ref, capability checks, time
content/             site.ts (content), screens.ts (generated)
docs/                research, design direction, direction board, review list
```

## Motion and fallbacks

- Lenis runs on GSAP's ticker; ScrollTrigger updates on the same frame.
- WebGL mounts only at ≥ 768px, with motion allowed and a WebGL context
  available; it renders on demand. Otherwise the DOM halftone/dither images do
  the same job.
- `prefers-reduced-motion`: no Lenis, no pins, no scrubbing, no WebGL; every
  page renders complete and static.
