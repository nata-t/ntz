"""Convert captured screenshots into shippable WebP + a typed manifest.

Reads  assets-src/screens/<slug>/<view>.png   (1440x900 at 2x)
Writes public/work/<slug>/<view>.webp          (2400x1500)
       content/screens.ts  (generated, do not edit)

Run after scripts/capture-screens.mjs:  python3 scripts/optimize-screens.py
"""

import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets-src" / "screens"
OUT = ROOT / "public" / "work"

# What each view actually shows. Captions stay honest: these are the
# public sites; logged-in dashboards aren't captured.
COPY = {
    "ethiopian-shipping-logistics": {
        "host": "esl.et",
        "views": {
            "home": "The ESL home page, with shipment tracking in the hero",
            "self-services": "ESL's self-services: quotation, booking, container deposit and container release",
            "about": "The history of ESL on the About page, told in four periods from 1956",
            "news": "ESL news, led by a public notice to importers",
            "contact": "The ESL contact page with a map and an enquiry form",
            "vessels": "The ESL fleet page: each vessel with its type, build year and tonnage",
        },
    },
    "babogaya-maritime-academy": {
        "host": "bmla.esl.et",
        "views": {
            "home": "The BMLA home page announcing unlimited deck and engine officer courses",
            "about": "About the academy, beside its accreditations and figures",
            "programs": "The program structure: STCW courses from Chief Mate to Basic Safety Training",
            "admission": "Admission, course by course, with code, start date, price and pass mark",
            "student-life": "Student life: workshop photos and the digital library",
            "explore": "Four ways into the academy: life at sea, the curriculum, applying online and the campus",
        },
    },
    "koket-investment": {
        "host": "koketinvestment.com",
        "views": {
            "home": "The Koket Investment home page with an aerial render of a head office design",
            "specializations": "The group's specialization areas, one picture each",
            "about": "What Koket is all about, with counts of projects and clients",
            "software": "The software line, showing the ESL website on a laptop",
            "contact": "The contact page with a map and an enquiry form by service",
            "projects": "Client projects, each with its gallery of renders",
        },
    },
    # Taken from ntz-duo's captures (public/projects/klin/), decoded to PNG.
    "klin": {
        "host": "klin.natnael.cc",
        "views": {
            "home": "The klin home page: 'Starter kits, snapped together.' over the create command",
            "wizard": "The real create-klin wizard, running in a terminal on the page",
            "schema": "One Zod schema beside the form and the API it validates",
            "kit": "The kit: sign-in, API and web app options, 41 parts in all",
            "grow": "After day one: klin generate writing a feature as a skeleton",
            "docs": "The docs, opening on the introduction",
        },
    },
    # The live phone, shot headlessly at moments of the scroll story (WebGL
    # on, so capture-screens.mjs doesn't cover it).
    "ntz-duo": {
        "host": "duo.natnael.cc",
        "views": {
            "hello": "'Hello, hello.' over the shut phone, its Lock Screen on the outer display",
            "design": "The phone turned to show its back, beside 'One engineer. Two screens of work.'",
            "unfold": "The cover swinging open beside 'Unfold it.'",
            "home": "The inner display's Home Screen: portrait widget, weather, map and an app for each project",
            "klin": "The klin project opened as an app on the phone",
            "standby": "The phone folded into a tent in StandBy, a clock and calendar, above the footer",
        },
    },
    "minte-and-geni": {
        "host": "minte-and-geni.vercel.app",
        "views": {
            "home": "The wedding site's home page: the couple, the date and the thank-you card",
            "dates": "Save the dates: the invitation beside a calendar with the day circled",
            "sign-board": "The digital sign board, where guests leave wishes on a photo",
            "locations": "Locations: the groom's house, the bride's house and the church, with times",
            "thank-you": "The thank-you card download, with sample cards",
            "pictures": "Guest pictures fanned out, with buttons to share by upload or Telegram",
        },
    },
}

WIDTH, HEIGHT = 2400, 1500


def main() -> None:
    entries: list[str] = []
    for slug, copy in COPY.items():
        src = SRC / slug
        if not src.exists():
            continue
        out = OUT / slug
        out.mkdir(parents=True, exist_ok=True)
        items = []
        for view, alt in copy["views"].items():
            img = Image.open(src / f"{view}.png").convert("RGB").resize((WIDTH, HEIGHT), Image.LANCZOS)
            img.save(out / f"{view}.webp", "WEBP", quality=80, method=6)
            items.append(
                f'    {{ src: "/work/{slug}/{view}.webp", width: {WIDTH}, height: {HEIGHT}, device: "desktop", '
                f"alt: {json.dumps(alt)}, caption: {json.dumps(copy['host'] + ' — ' + view.replace('-', ' '))} }}"
            )
        entries.append(f'  "{slug}": [\n' + ",\n".join(items) + ",\n  ]")

    manifest = (
        "// Generated by scripts/optimize-screens.py — do not edit.\n"
        'import type { Screen } from "./site";\n\n'
        "export const screens: Record<string, Screen[]> = {\n" + ",\n".join(entries) + ",\n};\n"
    )
    (ROOT / "content" / "screens.ts").write_text(manifest)
    print(manifest)


if __name__ == "__main__":
    main()
