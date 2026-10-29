// ntz — site content.
//
// Source: natnael-portfolio-website (src/config/portfolio.config.ts, sections/*,
// components/contact-list.tsx) and its public/Natnael_Tadele_Technical_CV.pdf.
// Only what the site needs; filler cut.
//
// REVIEW marks copy that was written or inferred for the site rather than
// taken from a source. Natnael reviews these before launch (docs/review.md).

import { screens } from "./screens";

export type Link = { label: string; href: string };

export type Role = {
  company: string;
  title: string;
  start: string; // YYYY-MM
  end: string | null; // null = present
  summary: string;
};

export type Artifact =
  | "queue-ticket"
  | "atm-receipt"
  | "bill-of-lading"
  | "transcript"
  | "company-profile"
  | "thank-you-card";

/** The sheet of a carbon-copy form each project is printed on. */
export type Carbon = "white" | "canary" | "pink";

export type Screen = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  device: "desktop" | "mobile";
};

export type DiagramNode = {
  id: string;
  label: string;
  note?: string;
  /** Natnael's part of the system; drawn in stamp red. */
  mine?: boolean;
};

export type Diagram = {
  nodes: DiagramNode[];
  /** [from, to, label?] */
  edges: [string, string, string?][];
  caption: string;
};

export type Project = {
  slug: string;
  title: string;
  /** Short name for tabs and tight spaces. */
  short: string;
  client: string;
  year: number;
  sector: string;
  role: string;
  /** One sentence for cards and meta descriptions. */
  summary: string;
  /** The analog process the work replaced, as it would be written on paper. */
  before: string;
  /** What was built, in plain terms. */
  built: string[];
  /** Hard numbers or facts that prove scale. Never invented. */
  facts: { value: string; label: string }[];
  stack: string[];
  url: string | null;
  /** Internal systems can't be shown; the case study uses a diagram instead. */
  confidential: boolean;
  artifact: Artifact;
  carbon: Carbon;
  screens: Screen[];
  diagram: Diagram | null;
};

export const person = {
  name: "Natnael Tadele",
  first: "Natnael",
  last: "Tadele",
  handle: "ntz",
  title: "Software Engineer",
  location: "Addis Ababa, Ethiopia",
  timezone: "Africa/Addis_Ababa",
  utcOffset: "GMT+3",
  statement:
    "I build the software behind Ethiopian banks, shipping lines and classrooms — and the interfaces people use to reach it.",
  bio: [
    "Full-stack engineer working in TypeScript and Go. I like the whole path: designing the interface in Figma, building it, and wiring it to the APIs and servers it depends on.",
    "My recent work replaces counters and paper with systems: branch visit management for the Commercial Bank of Ethiopia, voice guidance on ATMs across 39 banks, and the client platforms for Ethiopian Shipping & Logistics.",
  ],
  education: {
    school: "Bahir Dar University",
    degree: "B.Sc. Computer Science",
    years: "2019–2024",
    note: "CGPA 3.85",
  },
  availability: "Open to full-time roles, remote or relocation", // confirmed 2026-10-19
  // Contact shows this day as a barcode and counts down to its midnight,
  // Addis Ababa time, beneath it. Numbers only.
  countdownTo: "2040-12-28",
};

export const experience: Role[] = [
  {
    company: "Moti Engineering",
    title: "Software Engineer",
    start: "2026-06",
    end: null,
    summary:
      "Customer visit management for CBE smart branches and ATM voice guidance across 39 banks — vendor integration, API design and infrastructure.",
  },
  {
    company: "Koket Investment",
    title: "Senior Full-stack Developer",
    start: "2025-06",
    end: "2026-03",
    summary:
      "Delivered the platforms for Ethiopian Shipping & Logistics, Babogaya Maritime & Logistics Academy and Koket Investment's own site.",
  },
  {
    company: "Alpha ICT Tech",
    title: "Full-stack Developer",
    start: "2023-11",
    end: "2025-06",
    summary:
      "Web, mobile, server and desktop projects, including the Boss Burger ERP: staff roles, orders, expenses and mobile-payment validation.",
  },
];

// Grouped the way a reader scans them. Cut from the old list: editors and
// apps (VS Code, Arc, Warp, Postman, Insomnia, Lightroom, DaVinci), package
// managers and bundlers (pnpm, Vite), HTML5, and languages the CV doesn't
// claim (Java, Python, C#).
export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["TypeScript", "JavaScript", "Go"] },
  {
    group: "Interface",
    items: ["React", "Next.js", "Vue", "Nuxt", "TanStack", "Tailwind CSS", "shadcn/ui", "GSAP", "Framer Motion", "Figma"],
  },
  {
    group: "Server",
    items: ["Gin", "NestJS", "Express", "Node.js", "tRPC", "Prisma", "Better Auth", "Supabase", "Firebase"],
  },
  {
    group: "Data",
    items: ["PostgreSQL", "SQL Server", "MySQL", "MongoDB", "Redis", "SSRS"],
  },
  {
    group: "Infrastructure",
    items: ["Docker", "Linux", "Windows Server", "GitHub Actions", "Jenkins", "Turborepo"],
  },
];

export const links = {
  email: { label: "nathanaeltadelez@gmail.com", href: "mailto:nathanaeltadelez@gmail.com" },
  social: [
    { label: "LinkedIn", handle: "in/natnael-tadele7", href: "https://www.linkedin.com/in/natnael-tadele7/" },
    { label: "GitHub", handle: "nata-t", href: "https://github.com/nata-t" },
    { label: "Telegram", handle: "@NATHENAEAL7", href: "https://t.me/NATHENAEAL7" },
  ],
  cv: { label: "Download CV", href: "/Natnael_Tadele_CV.pdf" },
};

// Six featured projects, ordered for impact. Each gets a detail page.
// Cut on purpose: Jewelry Shop dashboard, Finot Hulentenawi Lemat, the
// Remedial Tutorial bot and Boss Burger ERP.
export const projects: Project[] = [
  {
    slug: "cbe-smart-branch",
    title: "Smart Branch",
    short: "Smart Branch",
    client: "Commercial Bank of Ethiopia",
    year: 2026,
    sector: "Banking",
    role: "Integration, API design, infrastructure",
    summary:
      "Customer visit management that runs the floor of CBE's smart branches — live in six branches and the head office.",
    before: "Every visit queued and logged at the counter, one branch at a time.", // REVIEW
    built: [
      "Integrated the vendor's visit-management software with the bank's systems",
      "Designed the custom APIs between them in Go and Gin",
      "Set up the Windows Server and SQL Server infrastructure, with SSRS reporting",
    ],
    facts: [
      { value: "6", label: "smart branches live" },
      { value: "+1", label: "head office" },
    ],
    stack: ["Go", "Gin", "SQL Server", "SSRS", "SSMS", "Windows Server"],
    url: null,
    confidential: true,
    artifact: "queue-ticket",
    carbon: "white",
    screens: [],
    diagram: {
      nodes: [
        { id: "branch", label: "Branch floor", note: "6 smart branches + head office" },
        { id: "vendor", label: "Visit management", note: "Vendor software" },
        { id: "api", label: "Integration API", note: "Go · Gin", mine: true },
        { id: "bank", label: "Bank systems", note: "Core services" },
        { id: "db", label: "SQL Server", note: "Windows Server", mine: true },
        { id: "reports", label: "Reporting", note: "SSRS", mine: true },
      ],
      edges: [
        ["branch", "vendor", "visits"],
        ["vendor", "api", "events"],
        ["api", "bank", "lookups"],
        ["api", "db", "writes"],
        ["db", "reports", "queries"],
      ],
      caption: "Simplified architecture. The system is internal to the bank, so it's shown as a diagram instead of screens.",
    },
  },
  {
    slug: "atm-voice-guidance",
    title: "Voice Guidance",
    short: "Voice Guidance",
    client: "39 Ethiopian banks",
    year: 2026,
    sector: "Banking · Accessibility",
    role: "Integration, API design, infrastructure",
    summary:
      "A voice layer that lets visually impaired customers use an ATM on their own, deployed on thousands of machines across 39 banks.",
    before: "An ATM screen a blind customer couldn't read without asking a stranger.",
    built: [
      "Integrated the vendor's voice-guidance software with the ATM network",
      "Designed the APIs that drive it in Go and Gin",
      "Set up the infrastructure that brought it live at national scale",
    ],
    facts: [
      { value: "39", label: "banks" },
      { value: "1,000s", label: "of ATMs" },
    ],
    stack: ["Go", "Gin", "API design"],
    url: null,
    confidential: true,
    artifact: "atm-receipt",
    carbon: "canary",
    screens: [],
    diagram: {
      nodes: [
        { id: "customer", label: "Customer", note: "Visually impaired" },
        { id: "atm", label: "ATM", note: "Thousands, 39 banks" },
        { id: "voice", label: "Voice guidance", note: "Vendor software" },
        { id: "api", label: "Guidance API", note: "Go · Gin", mine: true },
        { id: "infra", label: "Infrastructure", note: "Deployment & hosting", mine: true },
      ],
      edges: [
        ["customer", "atm", "audio"],
        ["atm", "voice", "screen state"],
        ["voice", "api", "requests"],
        ["api", "infra", "runs on"],
      ],
      caption: "Simplified architecture. The system runs inside bank networks, so it's shown as a diagram instead of screens.",
    },
  },
  {
    slug: "ethiopian-shipping-logistics",
    title: "Ethiopian Shipping & Logistics",
    short: "ESL",
    client: "Ethiopian Shipping & Logistics",
    year: 2025, // REVIEW
    sector: "Logistics",
    role: "Full-stack development",
    summary:
      "One platform for the clients, staff and admins of Ethiopia's national shipping line: service requests, shipment tracking and internal workflow.",
    before: "Service requests, tracking and hand-offs spread across offices, forms and phone calls.", // REVIEW
    built: [
      "Client dashboard for online service requests and shipment tracking",
      "Staff dashboard for workflow management",
      "Admin dashboard over both",
    ],
    facts: [{ value: "3", label: "dashboards: client, staff, admin" }],
    stack: ["React", "TanStack", "shadcn/ui", "Tailwind CSS", "Zod", "Framer Motion"],
    url: "https://esl.et",
    confidential: false,
    artifact: "bill-of-lading",
    carbon: "pink",
    screens: screens["ethiopian-shipping-logistics"] ?? [],
    diagram: null,
  },
  {
    slug: "babogaya-maritime-academy",
    title: "Babogaya Maritime & Logistics Academy",
    short: "BMLA",
    client: "Babogaya Maritime & Logistics Academy",
    year: 2025, // REVIEW
    sector: "Education",
    role: "Full-stack development",
    summary:
      "Student, instructor and admin dashboards for a maritime academy: course delivery, assessments, announcements and performance tracking.",
    before: "Courses, grades and announcements kept on paper and noticeboards.", // REVIEW
    built: [
      "Student dashboard: courses, assessments and results",
      "Instructor dashboard: delivery, grading and announcements",
      "Admin dashboard for academic management",
    ],
    facts: [{ value: "3", label: "roles: student, instructor, admin" }],
    stack: ["React", "TanStack", "shadcn/ui", "Tailwind CSS", "Zod", "Framer Motion"],
    url: "https://bmla.esl.et/",
    confidential: false,
    artifact: "transcript",
    carbon: "white",
    screens: screens["babogaya-maritime-academy"] ?? [],
    diagram: null,
  },
  {
    slug: "koket-investment",
    title: "Koket Investment",
    short: "Koket",
    client: "Koket Investment",
    year: 2025, // REVIEW
    sector: "Corporate",
    role: "Senior full-stack developer",
    summary:
      "The corporate site for a group spanning design-and-build, digital solutions and trading, built in a Turborepo monorepo.",
    before: "A company introduced through a printed profile, folded in three.", // REVIEW
    built: [
      "Corporate website presenting the group's three business lines",
      "Turborepo monorepo shared across the team's projects",
    ],
    facts: [{ value: "3", label: "business lines" }],
    stack: ["React", "TanStack", "shadcn/ui", "Tailwind CSS", "Zod", "Framer Motion", "Turborepo"],
    url: "https://koketinvestment.com/",
    confidential: false,
    artifact: "company-profile",
    carbon: "canary",
    screens: screens["koket-investment"] ?? [],
    diagram: null,
  },
  {
    slug: "minte-and-geni",
    title: "Minte & Geni",
    short: "Minte & Geni",
    client: "My sister's wedding",
    year: 2026, // REVIEW: the site shows the wedding on 1 Feb 2026
    sector: "Personal",
    role: "Design and full-stack development",
    summary:
      "A wedding site I built for my sister: downloadable thank-you cards, guest photo uploads, a wish board and a gallery, with a Telegram bot on the back end.",
    before: "A guestbook, a box of printed photos and thank-you cards written by hand.",
    built: [
      "Thank-you card generator and download, drawn with Konva",
      "Guest photo sharing on Supabase storage",
      "A virtual wish board and gallery",
      "Telegram bot integration on the back end",
    ],
    facts: [{ value: "4", label: "things guests can do" }],
    stack: ["React", "TypeScript", "Tailwind CSS", "shadcn/ui", "React Query", "GSAP", "Konva", "Express", "Supabase", "Telegram Bot API"],
    url: "https://minte-and-geni.vercel.app/",
    confidential: false,
    artifact: "thank-you-card",
    carbon: "pink",
    screens: screens["minte-and-geni"] ?? [],
    diagram: null,
  },
];

export function projectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function projectIndex(slug: string): number {
  return projects.findIndex((p) => p.slug === slug);
}

export function nextProject(slug: string): Project {
  const i = projectIndex(slug);
  return projects[(i + 1) % projects.length]!;
}

export const pad2 = (n: number) => String(n).padStart(2, "0");
