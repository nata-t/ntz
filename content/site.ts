// ntz — site content.
//
// Source: natnael-portfolio-website (src/config/portfolio.config.ts, sections/*,
// components/contact-list.tsx) and its public/Natnael_Tadele_Technical_CV.pdf.
// Only what the site needs; filler cut. Anything marked CONFIRM was inferred or
// is missing from the sources and needs a yes/no from Natnael before launch.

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

export type Project = {
  slug: string;
  title: string;
  client: string;
  year: number | null;
  sector: string;
  role: string;
  /** One sentence for cards and meta descriptions. */
  summary: string;
  /** The analog process the work replaced. CONFIRM wording per project. */
  before: string;
  /** What was built, in plain terms. */
  built: string[];
  /** Hard numbers or facts that prove scale. Never invented. */
  facts: { value: string; label: string }[];
  stack: string[];
  url: string | null;
  /** Internal systems can't be shown; the case study uses its artifact only. */
  confidential: boolean;
  /** The paper object this project digitized — drives its visual identity. */
  artifact: Artifact;
};

export const person = {
  name: "Natnael Tadele",
  nameAmharic: "ናትናኤል ታደለ", // CONFIRM spelling
  handle: "ntz",
  title: "Software Engineer",
  location: "Addis Ababa, Ethiopia",
  timezone: "Africa/Addis_Ababa",
  // Hero line. Rewritten from the old hero/about to say what he actually does.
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
  availability: "Open to full-time roles and selected freelance work", // CONFIRM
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
    items: ["PostgreSQL", "SQL Server", "MySQL", "MongoDB", "Redis", "SQL Server Reporting Services"],
  },
  {
    group: "Infrastructure",
    items: ["Docker", "Linux", "Windows Server", "GitHub Actions", "Jenkins", "Turborepo"],
  },
];

export const links = {
  email: { label: "nathanaeltadelez@gmail.com", href: "mailto:nathanaeltadelez@gmail.com" },
  social: [
    { label: "GitHub", href: "https://github.com/nata-t" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/natnael-tadele7/" },
    { label: "Telegram", href: "https://t.me/NATHENAEAL7" },
  ] satisfies Link[],
  cv: { label: "CV (PDF)", href: "/Natnael_Tadele_Technical_CV.pdf" },
};

// Six featured projects, ordered for impact. Each gets a detail page.
// Cut (see docs/design-direction.md): Jewelry Shop dashboard (demo on a raw IP),
// Finot Hulentenawi Lemat (no live link), Remedial Tutorial bot and Boss Burger
// ERP (too little material for a full case study).
export const projects: Project[] = [
  {
    slug: "cbe-smart-branch",
    title: "Smart Branch",
    client: "Commercial Bank of Ethiopia",
    year: 2026,
    sector: "Banking",
    role: "Integration, API design, infrastructure",
    summary:
      "Customer visit management that runs the floor of CBE's smart branches — live in six branches and the head office.",
    before: "Branch visits were queued and recorded at the counter, branch by branch.",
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
  },
  {
    slug: "atm-voice-guidance",
    title: "Voice Guidance",
    client: "Ethiopian banks (39)",
    year: 2026,
    sector: "Banking · Accessibility",
    role: "Integration, API design, infrastructure",
    summary:
      "A voice layer that lets visually impaired customers use an ATM on their own, deployed on thousands of machines across 39 banks.",
    before: "An ATM screen a blind customer couldn't read without asking a stranger for help.",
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
  },
  {
    slug: "ethiopian-shipping-logistics",
    title: "Ethiopian Shipping & Logistics",
    client: "ESL",
    year: 2025, // CONFIRM (built during Koket Investment, Jun 2025 – Mar 2026)
    sector: "Logistics",
    role: "Full-stack development",
    summary:
      "One platform for clients, staff and admins of Ethiopia's national shipping line: service requests, shipment tracking and internal workflow.",
    before: "Service requests, tracking and internal hand-offs lived in separate, offline processes.", // CONFIRM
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
  },
  {
    slug: "babogaya-maritime-academy",
    title: "Babogaya Maritime & Logistics Academy",
    client: "BMLA",
    year: 2025, // CONFIRM
    sector: "Education",
    role: "Full-stack development",
    summary:
      "Student, instructor and admin dashboards for a maritime academy: course delivery, assessments, announcements and performance tracking.",
    before: "Coursework, grades and announcements managed by hand.", // CONFIRM
    built: [
      "Student dashboard: courses, assessments, results",
      "Instructor dashboard: delivery, grading, announcements",
      "Admin dashboard for academic management",
    ],
    facts: [{ value: "3", label: "roles: student, instructor, admin" }],
    stack: ["React", "TanStack", "shadcn/ui", "Tailwind CSS", "Zod", "Framer Motion"],
    url: "https://bmla.esl.et/",
    confidential: false,
    artifact: "transcript",
  },
  {
    slug: "koket-investment",
    title: "Koket Investment",
    client: "Koket Investment",
    year: 2025, // CONFIRM
    sector: "Corporate",
    role: "Senior full-stack developer",
    summary:
      "The corporate site for a group spanning design-and-build, digital solutions and trading, built as a Turborepo monorepo.",
    before: "A company described in a printed profile.",
    built: [
      "Corporate website presenting three business lines",
      "Monorepo setup with Turborepo shared across the team's projects",
    ],
    facts: [{ value: "3", label: "business lines presented" }],
    stack: ["React", "TanStack", "shadcn/ui", "Tailwind CSS", "Zod", "Framer Motion", "Turborepo"],
    url: "https://koketinvestment.com/",
    confidential: false,
    artifact: "company-profile",
  },
  {
    slug: "minte-and-geni",
    title: "Minte & Geni",
    client: "Personal — my sister's wedding",
    year: null, // CONFIRM
    sector: "Personal",
    role: "Design and full-stack development",
    summary:
      "A wedding site I built for my sister: downloadable thank-you cards, guest photo uploads, a wish board and a gallery, with a Telegram bot on the back end.",
    before: "A guestbook, a box of printed photos and thank-you cards written by hand.",
    built: [
      "Thank-you card generator and download (Konva)",
      "Guest photo sharing with Supabase storage",
      "Virtual sign / wish board and gallery",
      "Telegram bot integration for the couple",
    ],
    facts: [{ value: "4", label: "guest features" }],
    stack: ["React", "TypeScript", "Tailwind CSS", "shadcn/ui", "React Query", "GSAP", "Konva", "Express", "Supabase", "Telegram Bot API"],
    url: "https://minte-and-geni.vercel.app/",
    confidential: false,
    artifact: "thank-you-card",
  },
];
