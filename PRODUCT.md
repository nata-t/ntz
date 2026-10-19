# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally (confirmed 2026-10-19):

- **Hiring managers and recruiters**, mostly international, screening a full-time engineering hire. They skim fast, look for proof of scale and ownership, and need to reach Natnael or his CV in one step.
- **Founders and agencies** looking to commission a project. They need to see what was built, for whom, and how to get in touch.

Neither audience reads Amharic or the Ethiopian calendar; the site must make sense to someone who has never worked with Ethiopian institutions.

## Product Purpose

ntz is the personal portfolio of Natnael Tadele, a software engineer in Addis Ababa. It exists to get him hired — into full-time roles internationally, and by clients for projects. Success is a visitor who understands what he builds within seconds, trusts the scale of his work, and contacts him (email, LinkedIn, Telegram) or downloads his CV.

Roles to position for (all three, confirmed): full-stack engineer (TypeScript and Go), frontend / creative developer, and backend / systems engineer.

## Positioning

His recent work replaces paper and counters with software that real institutions run on: customer visit management live in Commercial Bank of Ethiopia smart branches, ATM voice guidance across 39 banks, and the client platforms of Ethiopia's national shipping line and its maritime academy. The portfolio is built on that fact — each project is introduced as the paper process it replaced and shown as the system it became ("On File").

## Operating Context

- Visitors arrive from a CV, LinkedIn, an application, or a direct link, usually on desktop when screening and on phones when the link is shared.
- They compare him with other candidates or vendors; the projects and their scale are the proof.
- The site ships as a static Next.js build; the CV is a PDF in `public/`.

## Capabilities and Constraints

- Home page plus one case study per featured project (six), a 404, sitemap and robots.
- Two of the six projects are internal bank systems: never show screens; show architecture and facts only.
- Screenshots of the four public projects are of public pages only; logged-in dashboards were not captured and must not be implied.
- The passport photo must never appear unprocessed; only the halftone / dither treatments derived from it ship. The original stays in git-ignored `assets-src/`.
- No Ethiopian script, Ge'ez numerals or Ethiopian calendar/clock (declined: confusing for international recruiters). Location stays "Addis Ababa, Ethiopia", time shown as GMT+3.
- Availability, as written and confirmed: "Open to full-time roles, remote or relocation".
- **Open decision:** clients are a primary audience, but the availability line mentions full-time roles only. Whether to state freelance availability is undecided; do not add it without his say.

## Brand Commitments

- Name: Natnael Tadele. Site name / mark: "ntz".
- Voice: plain, specific, first person; numbers over adjectives; no hype.
- The concept "On File" (paper → scan → system) is approved and binding; see `docs/design-direction.md`.

## Evidence on Hand

- Projects, roles, dates and stack: `content/site.ts` (sourced from his previous portfolio and CV). Items marked `// REVIEW` were drafted for the site; the list is in `docs/review.md`.
- Facts with numbers: 6 CBE smart branches + head office; ATM voice guidance across 39 banks on thousands of machines; ~3 years of production work (Alpha ICT Tech 2023–25, Koket Investment 2025–26, Moti Engineering 2026–).
- Screenshots: `public/work/<slug>/` (captured from the live public sites).
- Processed portrait: `public/portrait/`.
- CV: `public/Natnael_Tadele_CV.pdf`.
- Absent, and not to be fabricated: testimonials, client logos, metrics beyond those above, awards, press.

## Product Principles

1. **Proof before polish.** Every claim on the page traces to a real project, number or artifact.
2. **Clear in seconds.** Role, location and what he builds must land before any effect finishes.
3. **One step to contact.** Email, LinkedIn and the CV are always one action away, for both audiences.
4. **Honest about what can't be shown.** Confidential systems are shown as architecture, and labelled as such.
5. **The craft is part of the pitch.** The site itself demonstrates the frontend and motion skill he's hired for — without slowing down the recruiter who just needs the facts.

## Accessibility & Inclusion

- Complete, static, readable pages under `prefers-reduced-motion`; nothing essential depends on animation or WebGL.
- Keyboard and screen-reader access to all content and links; decorative layers (canvas, cursor, scroll rail) are hidden from assistive tech.
- Target WCAG 2.2 AA contrast for text.
