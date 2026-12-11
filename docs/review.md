# Copy to review

Everything below was written or inferred for the site rather than taken from a
source. Each is marked `// REVIEW` in `content/site.ts`; change it there.

| Where | Current copy | Why it needs a look |
|---|---|---|
| Smart Branch · `before` | Every visit queued and logged at the counter, one branch at a time. | Inferred from "digitizing branch operations" |
| ESL · `year` | 2025 | Built during the Koket Investment role (Jun 2025 – Mar 2026); exact year unknown |
| ESL · `before` | Service requests, tracking and hand-offs spread across offices, forms and phone calls. | Inferred |
| BMLA · `year` | 2025 | Same as ESL |
| BMLA · `before` | Courses, grades and announcements kept on paper and noticeboards. | Inferred |
| Koket · `year` | 2025 | Same as ESL |
| Koket · `before` | A company introduced through a printed profile, folded in three. | Written for the artifact |
| Minte & Geni · `year` | 2026 | The live site shows the wedding on 1 Feb 2026 |
| klin · `before` | Every new product started by copying the last one's setup and fixing it by hand. | Inferred; the paper it stands for is the assembly sheet |
| ntz duo · `before` | A CV on paper, read once from top to bottom. | Written for the quick-start artifact |
| klin, ntz duo · paper form | "Setup checklist", "CV, on paper" (`FORM` in `components/case/BeforeAfter.tsx`) | Written for the before sheet |
| klin, ntz duo · `diagram` | Node names, edge labels and which parts are drawn as yours | Drawn from the READMEs of klin and ntz-duo |
| klin, ntz duo · screens | Captures from ntz-duo (klin) and from the live duo.natnael.cc | The duo shots show the studio portrait on the Home Screen; check you want it on this site |
| Both bank diagrams | Node names and edge labels | Simplified from "vendor software integration, API design, infrastructure setup"; check nothing reads as confidential |
| Screenshot alt text | `scripts/optimize-screens.py` → `COPY` | Six desktop views per public site; they show the public pages only, logged-in dashboards were not captured |
| Every project · `stage` | The display line that opens the screens (e.g. "For a national shipping line, / one front door") | Written for the screens section |
| Every project · screen notes | The two lines under each screen | Written from what the captures show; check each reads true |
| Smart Branch, Voice Guidance · `screens` | `placeholder(...)` stand-ins | Replace with photos from the banks' posts and of the machines; the `alt` says what each one should show |
| ESL, BMLA, Koket, Minte & Geni · `diagram` | Node names and edge labels | Drawn from the `built` list and stack; the back ends behind ESL and BMLA are kept generic |
| Home · About | "From the interface to the server it talks to." and the bio, moved from the old About into the stage | Unchanged wording; check it still reads right beside the personnel card |
| Home · personnel card | "Open to work" (Status), "Addis Ababa, ET" (`FIELDS` in `components/home/PersonnelCard.tsx`) | Shortened from `person.availability` to fit a form field |
| Record · headline | "Experience, education and stack." (`components/home/Record.tsx`) | Written for the section that keeps the old About's ledger |
