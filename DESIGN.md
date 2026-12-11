---
name: ntz
description: Natnael Tadele's portfolio — every project starts as paper and ends as a system.
colors:
  form-paper: "#f1ebdf"
  carbon-canary: "#efe2b4"
  carbon-pink: "#efd3cb"
  typewriter-ink: "#171614"
  ballpoint-blue: "#2b3fbf"
  scanner-black: "#0f0f0e"
  desk-black: "#1a1917"
  paper-ink: "#ece6d9"
  rubber-stamp-red: "#d93a26"
  stamp-red-light: "#f2644d"
  scan-light: "#f4fff8"
typography:
  marquee:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(92px, 16.5vw, 300px)"
    fontWeight: 600
    lineHeight: 0.86
    letterSpacing: "-0.045em"
  display:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(52px, 7.6vw, 148px)"
    fontWeight: 600
    lineHeight: 0.9
    letterSpacing: "-0.05em"
  headline:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(32px, 4.6vw, 76px)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.032em"
  title:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(34px, 4.2vw, 72px)"
    fontWeight: 600
    lineHeight: 0.92
    letterSpacing: "-0.045em"
  body:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "IBM Plex Mono, ui-monospace, Menlo, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0.04em"
  hand:
    fontFamily: "Nothing You Could Do, Bradley Hand, cursive"
    fontSize: "clamp(24px, 2.6vw, 42px)"
    fontWeight: 400
    lineHeight: 1
rounded:
  none: "0px"
  device: "22px"
spacing:
  gutter: "clamp(16px, 2.8vw, 40px)"
  gap: "clamp(12px, 1.7vw, 24px)"
  nav: "64px"
  section: "clamp(64px, 8vw, 140px)"
components:
  stamp:
    backgroundColor: "transparent"
    textColor: "{colors.rubber-stamp-red}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "6px 12px"
  stamp-on-black:
    backgroundColor: "transparent"
    textColor: "{colors.paper-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "6px 12px"
  file-tab:
    backgroundColor: "{colors.form-paper}"
    textColor: "{colors.typewriter-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "38px"
  folder:
    backgroundColor: "{colors.desk-black}"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.none}"
    padding: "clamp(20px, 2.4vw, 36px)"
  index-tag:
    backgroundColor: "{colors.scanner-black}"
    textColor: "{colors.paper-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "4px 8px"
  index-tag-current:
    backgroundColor: "{colors.scanner-black}"
    textColor: "{colors.stamp-red-light}"
    rounded: "{rounded.none}"
    padding: "4px 8px"
  contact-row:
    backgroundColor: "{colors.scanner-black}"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.none}"
    padding: "clamp(14px, 1.6vw, 22px) 0"
---

# Design System: ntz

## Overview

**Creative North Star: "On File"**

Every project on this site starts as the paper process it replaced and ends as the system that was built. The design is two worlds and the line between them. **Paper** is the analog before: warm form paper, printed rules, ballpoint handwriting, rubber stamps, carbon copies. **System** is the built after: scanner black, poster-scale grotesk, typed mono data. **The scan** — a thin bar of light — is the line between them; it opens every case study, moves the page transitions and is the scrollbar's head. The home page is one camera move through three stations — the name, the personnel file, the numbers — threaded on a ballpoint line; reaching the numbers, the scan comes down the window and the paper turns to the system's black.

The page is quiet at rest and decisive in motion. Density comes from small things — 12px mono labels, hairline rules, document numbers, stamps — against a few enormous words. Paper never appears as decoration on the system side; it appears as an object (a ticket, a receipt, a bill of lading) or as the record's text colour, which is the paper carried through the scan.

Rejected on purpose: Ethiopian script, Ge'ez numerals and the Ethiopian calendar (declined for an international audience); photography shown plain (the portrait only ships as halftone or dither); generic 3D (particles, floating objects); rounded, glossy UI.

**Key Characteristics:**
- Two worlds, one line: paper (before) and system (after), always split by the scan.
- Scale contrast: 300px names against 12px labels, little in between.
- Form grammar for micro-detail: fill-in rules, boxed fields, checkboxes, perforations, stamps, file tabs.
- Hard corners everywhere; the only curve is a phone frame.
- One accent (stamp red), one glow (scan light), one handwriting colour (ballpoint blue).

## Colors

A warm office palette on a near-black desk: paper sheets in three carbon colours, ink for print, blue for the hand, red for the stamp.

### Primary
- **Rubber-Stamp Red** (#d93a26): stamps on paper — RECEIVED, LIVE, COPIED, MY PART — the clause in the home lede that names the work, the current section in the scroll index, diagram parts Natnael owned.
- **Stamp Red, Light** (#f2644d): the same red where it sits on black at small sizes (labels, indices, the current index tag), where #d93a26 would not hold contrast.

### Secondary
- **Ballpoint Blue** (#2b3fbf): handwriting only — values written into the personnel card, the before-lines, hand captions, and the pen's line threaded through the home stage. Never a link, a heading or a UI colour.

### Tertiary
- **Scan Light** (#f4fff8): the scan bar and its glow, and nothing else.

### Neutral
- **Form Paper** (#f1ebdf): the paper world — the home stage, the record sheet, artifacts, before-sheets, diagrams. Always with the grain tile.
- **Carbon Canary** (#efe2b4) and **Carbon Pink** (#efd3cb): the second and third sheets of a carbon-copy form; each project is printed on one of the three.
- **Typewriter Ink** (#171614): printed text and rules on paper.
- **Scanner Black** (#0f0f0e): the system world's ground.
- **Desk Black** (#1a1917): raised system surfaces — folders, the next-file drawer, the queue board.
- **Paper Ink** (#ece6d9): text on black. It is the paper colour, carried through the scan.

### Named Rules
**The One Stamp Rule.** Red is the stamp. It marks status, ownership or the current position — never decoration, never a background fill larger than a tag.

**The Blue Hand Rule.** Ballpoint blue exists only as handwriting on paper. On black, handwriting is paper ink.

**The Scan Light Rule.** Only the scan glows. No other element gets a glow, gradient or light leak.

## Typography

**Display Font:** Schibsted Grotesk (with Helvetica Neue, Arial)
**Body Font:** Schibsted Grotesk
**Label/Mono Font:** IBM Plex Mono
**Hand Font:** Nothing You Could Do (with Bradley Hand, cursive)

**Character:** A newspaper grotesk set tight and huge for the system; a business-machine mono, small and uppercase, for every label and number; a ballpoint hand only for what someone wrote onto paper.

### Hierarchy
- **Marquee** (600, clamp(92px, 16.5vw, 300px), 0.86): the closing "Let's build it". Always moving.
- **Display** (600, clamp(52px, 7.6vw, 148px), 0.9): case-study titles, section headlines ("Eight things that used to be paper."). The name on the home stage runs one step larger, clamp(84px, 13.5vw, 300px) at 0.86, fitted to 90% of the window; on phones it breaks onto two lines.
- **Headline** (500, clamp(32px, 4.6vw, 76px), 1.02): the statement and other single-sentence theses.
- **Title** (600, clamp(34px, 4.2vw, 72px), 0.92): folder titles, next-file titles.
- **Body** (400, 17px, 1.5): summaries and bios; larger reading text (bio) at clamp(20px, 1.9vw, 30px) / 1.32, kept under ~38ch.
- **Label** (400–500, 12px, +0.04em, uppercase): every eyebrow, field name, caption, date and stack list. 10–11px inside tags and the scroll index.
- **Hand** (400, clamp(24px, 2.6vw, 42px)): filled form values.

### Named Rules
**The Typed Label Rule.** Any label, caption, number or metadata is IBM Plex Mono, uppercase, 12px or smaller. If it isn't a sentence or a name, it's typed.

**The Written-In Rule.** The hand font only fills in a field or annotates paper. It never sets a heading or a button.

## Layout

A 12-column grid with fluid gutters (gutter clamp(16px, 2.8vw, 40px), gap clamp(12px, 1.7vw, 24px)) under a 64px fixed nav (56px on phones). Sections breathe with clamp(64px, 8vw, 140px) of vertical padding; theses get more. Headlines sit left; a short lede or label sits right on the same grid.

The top of the home page is a stage, after John Bolster's site: Home, About and Numbers sit at depths along one camera move, and scrolling dollies through them (see Stage under Components). The work section is a drawer: folders stick at a staggered offset (50px steps) so their tabs pile up as you scroll.

Breakpoints: below 1024px the drawer becomes a plain list; below 760px the stage uses its phone positions (stacked, centred, no turn), the name breaks onto two lines and the About lede keeps its first paragraph; below 768px pins shorten, and the scroll rail and custom cursor give way to native behaviour; below 480px secondary labels drop.

**The One Document Rule.** Layers that the scan converts share the same grid and row heights. If the paper and the record don't line up, the scan reads as a wipe.

## Elevation & Depth

Flat by default. Depth comes from objects lying on the desk, not from interface chrome: paper artifacts cast a soft two-part shadow, the About sheet lifts off the black, and the scroll index tags carry a small drop. System surfaces never use shadows to separate; they use Desk Black against Scanner Black and hairline rules.

### Shadow Vocabulary
- **Paper on desk** (`drop-shadow(0 0.1em 0.05em rgba(0,0,0,.28)) drop-shadow(0 1.8em 2.4em rgba(0,0,0,.42))`, scaled with the artifact): every artifact — ticket, receipt, bill of lading, transcript, profile, card, assembly sheet, quick-start guide.
- **Sheet** (`box-shadow: 0 30px 60px -30px rgba(0,0,0,.8)`): the About sheet on the desk.
- **Tag** (`box-shadow: inset 0 0 0 1px rgba(236,230,217,.12), 0 6px 16px -8px rgba(0,0,0,.55)`): scroll index tags.
- **Scan glow** (`box-shadow: 0 0 10px 1px rgba(244,255,248,.75), 0 0 48px 8px rgba(196,255,222,.2)`): the scan bar only.

### Named Rules
**The Objects-Cast-Shadows Rule.** Only physical things — paper, sheets, tags — get shadows. Panels, sections and text never do.

## Shapes

Hard corners throughout (0px). Form comes from paper itself: perforated and scalloped edges (radial-gradient masks), torn-off notches on tickets, a zigzag receipt bottom, trapezoid file tabs (clip-path), rotated stamps with a double rule and roughened ink. The single curved shape is the phone frame around mobile screenshots (22px), because that is what a phone is.

## Components

### Stamp
Stamped and typed: status and calls to action look like a rubber stamp, not a button.
- **Shape:** square corners (0px), 2.5px border plus a 1px outline offset 3px, rotated −4° to −8°, edge roughened by an SVG turbulence filter.
- **Colour:** Rubber-Stamp Red on paper; Paper Ink or Stamp Red, Light on black.
- **States:** lands with scale 1.3 → 1 in 0.14–0.16s; buttons in stamp form (CV, "Visit the live site") fill with their ink colour on hover and focus.

### Navigation
- **Style:** fixed bar, three columns — the "ntz" mark and name, three typed links, Addis Ababa time — drawn with `mix-blend-mode: difference` so it reads over paper and black.
- **States:** links swap to a second copy of themselves sliding up on hover; the bar hides while reading down and returns on the way up.
- **Mobile:** a paper index card slides up with the three links at display size.

### File folder (work drawer)
- **Shape:** Desk Black body, a paper file tab (trapezoid, carbon colour of the project) at a staggered horizontal offset.
- **Content:** the artifact on the left, the record on the right — typed meta row, title, client, summary, facts, stack, status stamp, "Open file →".
- **States:** hover passes a scan bar over the artifact and lifts it slightly; the cursor frames the artifact with scanner brackets; a covered folder recedes under a shade.

### Artifact
The paper object a project replaced, drawn in code and sized in em so one font-size scales it. Printed on its carbon colour, tilted 1–3°, casting the paper-on-desk shadow. It is the element that flies from the drawer into its case study.

### Stage
The home page's first three stations — Home, About, Numbers — on one camera move. Each station sits at a depth (a gap in focal lengths) and holds the camera for a stretch of scroll; each element has its own depth, resting position, the offset it drifts in from and a turn while far off. Elements grow out of the distance, rest at scale 1 and fly past; far off, their letters step down one after another and level out as the camera arrives. Leaving Home, the two names part.
- **Thread:** a ballpoint line drawn on a canvas through each station's anchor, swinging wide to alternate sides between stations; thicker and darker near, thinner and fainter far off, ending in the pen's dot. On load it draws itself forward (1.7s). Above the scan it is paper ink.
- **Scan:** reaching Numbers, the scan bar comes down the window; above it the stage is Scanner Black, and the numbers live only there. The first number counts up on arrival.
- **Fallback:** with reduced motion the stations are three plain full-height sections, Numbers on black.

### Personnel card
The About figure: a sheet torn off a pad (perforated top, tilted −2°, paper-on-desk shadow) with a typed head, five form fields written in by hand, a RECEIVED stamp and a Code 128 barcode of its file number. While the camera holds on About, a scan line runs down it, and above the line it is the typed record on black (RECORD, values in mono, a LIVE stamp). Sized in container units so the whole card scales from its width.

### Form field
- **Style:** typed label left, value on a 1px rule right; on paper the value is handwriting in Ballpoint Blue, on the system side the same value is typed uppercase mono.

### Contact row
- **Style:** typed key, large value (clamp(18px, 2.6vw, 42px)), action at the end; rows separated by hairlines on Scanner Black.
- **States:** a 2px Stamp Red, Light underline draws under the value on hover/focus; copying the email stamps COPIED.

### Scan rail (scrollbar)
The scrollbar is a scanner reading the page: solid above the scan head, dotted below, a thumb sized to the viewport, the scan line glowing where it crosses. Ink parts blend with `difference` so they read on paper and black. While scrolling, a soft shadow strip wakes along the window edge and a tag shows section and percentage; on hover the sections appear as small tags beside their ticks, the current one in red.

## Do's and Don'ts

### Do:
- **Do** split every paper/system transition with the scan bar (2px Scan Light with its glow).
- **Do** set every label, date, number and caption in IBM Plex Mono, uppercase, at 12px or smaller.
- **Do** print project artifacts on Form Paper, Carbon Canary or Carbon Pink, and keep each project on its sheet everywhere it appears.
- **Do** keep corners square (0px); let paper edges — perforations, notches, zigzags, tabs — carry the shape.
- **Do** use Stamp Red, Light (#f2644d) instead of Rubber-Stamp Red (#d93a26) for small red text on black.

### Don't:
- **Don't** show the portrait unprocessed; use the halftone (paper) or dither (system) treatments only.
- **Don't** use Ethiopian script, Ge'ez numerals or the Ethiopian calendar or clock.
- **Don't** use ballpoint blue outside handwriting, or handwriting for headings and buttons.
- **Don't** add glows, gradients or light effects other than the scan.
- **Don't** add random particles, floating 3D objects or default gradients; WebGL only converts paper to pixels.
- **Don't** put a large blurred or boxed panel over the page; overlays are tags sized to their content.
