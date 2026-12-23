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
  | "thank-you-card"
  | "assembly-sheet"
  | "quick-start";

/** The sheet of a carbon-copy form each project is printed on. */
export type Carbon = "white" | "canary" | "pink";

export type Screen = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  /** "photo": a picture of the work in place (or a placeholder for one). */
  device: "desktop" | "mobile" | "photo";
};

/** A screen as the case study shows it, with the two lines set under it. */
export type Shot = Screen & { note: [string, string] };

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
  /** Internal systems can't be shown; their screens are photos of the work in place. */
  confidential: boolean;
  artifact: Artifact;
  carbon: Carbon;
  /** The screens section opens on `kicker` and `title` at display size;
   * `source` says where the pictures come from. */
  stage: { kicker: string; title: string; source: string };
  /** In the order shown. The last one grows to fill the screen. */
  screens: Shot[];
  diagram: Diagram;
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
  // Lead, then two notes: how it started, and since then.
  bio: [
    "I'm a senior full-stack developer based in Addis Ababa, Ethiopia, and I mainly work with TypeScript and Go. I graduated from Bahir Dar University with a degree in Computer Science in July 2024. I have nearly three years of professional industry experience and over eight years of development overall — I started programming in high school.",
    "My interest in technology began with watching product reviews on YouTube. I was first introduced to programming when a high school teacher gave us an HTML assignment. Over the years, especially during university, my love for tech and development grew.",
    "Since then, I've had the opportunity to work on multiple projects as a senior full-stack developer, team lead and technical lead. What I enjoy most is the process of solving problems, being creative, figuring out how things work, and finding better ways to build them.",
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

// Eight featured projects, ordered for impact. Each gets a detail page.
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
    stage: { kicker: "On the branch floor,", title: "it runs the queue", source: "Placeholder photos" }, // REVIEW
    // REVIEW: placeholders until the photos from the bank's posts are in.
    screens: [
      placeholder("cbe-smart-branch", 1, "A smart branch from the street", [
        "Six branches and the head office,",
        "running on one system.",
      ]),
      placeholder("cbe-smart-branch", 2, "Ticket kiosk on a smart-branch floor", [
        "Every visit starts at the kiosk;",
        "the floor knows who's next.",
      ]),
      placeholder("cbe-smart-branch", 3, "A customer holding a queue ticket", [
        "One ticket per visit,",
        "logged from the moment it prints.",
      ]),
      placeholder("cbe-smart-branch", 4, "Queue display calling a ticket to a counter", [
        "The display calls each ticket",
        "to the counter that's free.",
      ]),
      placeholder("cbe-smart-branch", 5, "A teller serving a customer at a counter", [
        "Each counter sees the visit",
        "before the customer sits down.",
      ]),
      placeholder("cbe-smart-branch", 6, "Visit report from the head office", [
        "Head office sees every branch",
        "in the same SSRS reports.",
      ]),
    ],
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
      caption: "Simplified architecture. The system is internal to the bank, so the software itself isn't shown.",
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
    stage: { kicker: "On thousands of ATMs,", title: "it speaks", source: "Placeholder photos" }, // REVIEW
    // REVIEW: placeholders until the photos of the machines are in.
    screens: [
      placeholder("atm-voice-guidance", 1, "A row of ATMs from different banks", [
        "Live on thousands of machines",
        "across 39 banks.",
      ]),
      placeholder("atm-voice-guidance", 2, "Headphone jack on an ATM fascia", [
        "Plug in headphones",
        "and the machine starts talking.",
      ]),
      placeholder("atm-voice-guidance", 3, "A customer using an ATM with headphones", [
        "Every step read aloud,",
        "so no one has to ask a stranger.",
      ]),
      placeholder("atm-voice-guidance", 4, "Close-up of the ATM keypad's raised marks", [
        "The keypad guides the fingers;",
        "the voice guides the rest.",
      ]),
      placeholder("atm-voice-guidance", 5, "A customer taking cash from the ATM", [
        "From card in to cash out,",
        "unassisted.",
      ]),
      placeholder("atm-voice-guidance", 6, "The voice guidance launch event", [
        "Launched with the banks",
        "for visually impaired customers.",
      ]),
    ],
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
      caption: "Simplified architecture. The system runs inside bank networks, so the software itself isn't shown.",
    },
  },
  {
    slug: "klin",
    title: "klin",
    short: "klin",
    client: "Open source",
    year: 2026,
    sector: "Developer tools",
    role: "Design, CLI and website",
    summary:
      "An open-source starter for full-stack TypeScript: one command hands you a monorepo with an API, a web app, auth, a database and one set of Zod schemas shared by both — and the klin CLI stays in the project to keep adding to it.",
    before: "Every new product started by copying the last one's setup and fixing it by hand.", // REVIEW
    built: [
      "create-klin: a full-screen terminal wizard that scaffolds the monorepo and strips what you didn't pick",
      "The kit: NestJS or plain Express/Fastify, Better Auth, Prisma, Vite + TanStack Router or Next.js, shadcn/ui, Turborepo",
      "klin generate, add, remove, doctor and upgrade, so the CLI keeps working after day one",
      "The website, with the real wizard running in the browser, and the docs",
    ],
    facts: [
      { value: "41", label: "parts to pick from" },
      { value: "4", label: "presets" },
    ],
    stack: ["TypeScript", "Node.js", "NestJS", "Express", "Fastify", "Better Auth", "Prisma", "Next.js", "Vite", "TanStack", "shadcn/ui", "Zod", "Turborepo", "Astro"],
    url: "https://klin.natnael.cc/",
    confidential: false,
    artifact: "assembly-sheet",
    carbon: "white",
    stage: { kicker: "For every new product,", title: "one command", source: "klin.natnael.cc" }, // REVIEW
    // REVIEW: notes
    screens: shots("klin", {
      home: ["Starter kits, snapped together:", "one command, the whole stack."],
      wizard: ["The real create-klin wizard,", "running right on the page."],
      schema: ["Write the shape once:", "one Zod schema for the form and the API."],
      kit: ["Sign-in, API and web app,", "41 parts; pick what you need."],
      grow: ["After day one the CLI stays,", "writing features as skeletons."],
      docs: ["The docs, from the wizard", "to klin upgrade."],
    }),
    // REVIEW
    diagram: {
      nodes: [
        { id: "wizard", label: "create-klin", note: "Terminal wizard", mine: true },
        { id: "cli", label: "klin CLI", note: "generate · add · doctor", mine: true },
        { id: "repo", label: "Monorepo", note: "Turborepo" },
        { id: "schema", label: "Validators", note: "One Zod schema" },
        { id: "api", label: "API", note: "NestJS · Express · Fastify" },
        { id: "web", label: "Web app", note: "Vite · Next.js" },
        { id: "db", label: "Database", note: "Prisma" },
      ],
      edges: [
        ["wizard", "repo", "scaffolds"],
        ["cli", "repo", "keeps adding"],
        ["repo", "schema", "packages"],
        ["schema", "api", "validates"],
        ["schema", "web", "types"],
        ["api", "db"],
      ],
      caption: "Simplified architecture of a klin project. In red, the two tools: the wizard that writes it and the CLI that stays in it.",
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
    stage: { kicker: "For a national shipping line,", title: "one front door", source: "esl.et · public pages" }, // REVIEW
    // REVIEW: notes
    screens: shots("ethiopian-shipping-logistics", {
      home: ["Tracking up front on the home page:", "one number, the shipment's route."],
      "self-services": ["Quotes, bookings, deposits and releases,", "each one a request away."],
      about: ["Seventy years of the line,", "told in four periods."],
      news: ["Notices and news for importers", "and everyone who ships with ESL."],
      contact: ["Where to find ESL,", "and a form to reach it."],
      vessels: ["The fleet, ship by ship:", "type, build year and tonnage."],
    }),
    // REVIEW
    diagram: {
      nodes: [
        { id: "client", label: "Client dashboard", note: "Requests · tracking", mine: true },
        { id: "staff", label: "Staff dashboard", note: "Workflow", mine: true },
        { id: "admin", label: "Admin dashboard", note: "Over both", mine: true },
        { id: "api", label: "ESL services", note: "Back end" },
      ],
      edges: [
        ["client", "api", "service requests"],
        ["staff", "api", "workflow"],
        ["admin", "api", "management"],
      ],
      caption: "Simplified architecture. The dashboards sit behind a login; the screens above are the public site.",
    },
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
    stage: { kicker: "For a maritime academy,", title: "a campus online", source: "bmla.esl.et · public pages" }, // REVIEW
    // REVIEW: notes
    screens: shots("babogaya-maritime-academy", {
      home: ["The home page opens on", "the academy's latest news."],
      about: ["Founded in 2009 on a crater lake,", "6,000+ seafarers trained since."],
      programs: ["Every programme in one structure,", "from Chief Mate to Basic Safety Training."],
      admission: ["Admission course by course:", "start date, price and pass mark."],
      "student-life": ["Workshops and the digital library:", "what studying there looks like."],
      explore: ["Life at sea, the curriculum, applying", "and the campus, one click each."],
    }),
    // REVIEW
    diagram: {
      nodes: [
        { id: "student", label: "Student dashboard", note: "Courses · results", mine: true },
        { id: "instructor", label: "Instructor dashboard", note: "Grading · announcements", mine: true },
        { id: "admin", label: "Admin dashboard", note: "Academic management", mine: true },
        { id: "api", label: "Academy back end", note: "Courses · records" },
      ],
      edges: [
        ["student", "api", "assessments"],
        ["instructor", "api", "grades"],
        ["admin", "api", "management"],
      ],
      caption: "Simplified architecture. The dashboards sit behind a login; the screens above are the public site.",
    },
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
    stage: { kicker: "Folded in three,", title: "now unfolded", source: "koketinvestment.com" }, // REVIEW
    // REVIEW: notes
    screens: shots("koket-investment", {
      home: ["The construction line up front,", "an aerial render in the hero."],
      specializations: ["Three business lines,", "one picture each."],
      about: ["What the group does,", "with the numbers behind it."],
      software: ["The software line's showcase:", "the ESL site, built by the same team."],
      contact: ["A contact form that asks", "which line you need."],
      projects: ["Client projects in detail,", "renders and all."],
    }),
    // REVIEW
    diagram: {
      nodes: [
        { id: "repo", label: "Turborepo monorepo", note: "Shared across projects", mine: true },
        { id: "site", label: "Corporate site", note: "React · TanStack", mine: true },
        { id: "other", label: "Team projects", note: "Same packages" },
        { id: "build", label: "Design & build", note: "Business line" },
        { id: "digital", label: "Digital solutions", note: "Business line" },
        { id: "trading", label: "Trading", note: "Business line" },
      ],
      edges: [
        ["repo", "site", "app"],
        ["repo", "other", "packages"],
        ["site", "build", "presents"],
        ["site", "digital"],
        ["site", "trading"],
      ],
      caption: "Simplified architecture: one site for the group's three lines, in a monorepo the team shares.",
    },
  },
  {
    slug: "ntz-duo",
    title: "ntz duo",
    short: "ntz duo",
    client: "My other portfolio",
    year: 2026,
    sector: "Creative · WebGL",
    role: "Design and front-end development",
    summary:
      "A second portfolio, told through a foldable phone in WebGL: scroll and it turns, unfolds and fills the window — and the iOS-style system on its inner display is live.",
    before: "A CV on paper, read once from top to bottom.", // REVIEW
    built: [
      "A foldable phone drawn with three.js, posed on a scroll clock that turns it, opens it and folds it into StandBy",
      "A live iOS-style system on the inner display: Home Screen, apps side by side, Control Center and Search",
      "Every project, the CV and contact as apps, each with a deep link",
      "A CSS 3D phone that stands in without WebGL",
    ],
    facts: [
      { value: "16", label: "apps on the Home Screen" },
      { value: "5", label: "chapters in the scroll story" },
    ],
    stack: ["Next.js", "React", "TypeScript", "three.js", "WebGL", "GSAP", "Lenis", "Tailwind CSS"],
    url: "https://duo.natnael.cc/",
    confidential: false,
    artifact: "quick-start",
    carbon: "white",
    stage: { kicker: "One engineer,", title: "two screens", source: "duo.natnael.cc" }, // REVIEW
    // REVIEW: notes
    screens: shots("ntz-duo", {
      hello: ["Hello, hello: the phone shut,", "its Lock Screen on the outer display."],
      design: ["It turns as you scroll,", "to show the edge and the back."],
      unfold: ["Unfold it: the cover swings out", "and the inner display wakes."],
      home: ["Swipe up and it's live:", "every project is an app."],
      klin: ["A project, opened as an app,", "its facts in a row."],
      standby: ["Scroll past and it folds into a tent:", "StandBy, above the footer."],
    }),
    // REVIEW
    diagram: {
      nodes: [
        { id: "visitor", label: "Visitor", note: "Scroll · touch" },
        { id: "story", label: "Scroll story", note: "GSAP · Lenis", mine: true },
        { id: "phone", label: "WebGL phone", note: "three.js", mine: true },
        { id: "fallback", label: "CSS 3D phone", note: "Without WebGL", mine: true },
        { id: "os", label: "Inner display", note: "Live DOM", mine: true },
        { id: "apps", label: "Apps", note: "Projects · CV · contact", mine: true },
      ],
      edges: [
        ["visitor", "story", "scrolls"],
        ["story", "phone", "poses"],
        ["story", "fallback"],
        ["phone", "os", "shows"],
        ["os", "apps", "opens"],
      ],
      caption: "Simplified architecture: one scroll clock poses the phone; the display on it is real DOM, crisp and interactive.",
    },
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
    stage: { kicker: "For my sister's wedding,", title: "a site for guests", source: "minte-and-geni.vercel.app" }, // REVIEW
    // REVIEW: notes
    screens: shots("minte-and-geni", {
      home: ["The couple and the date:", "the first thing a guest sees."],
      dates: ["The invitation,", "with the day circled on the calendar."],
      "sign-board": ["A sign board for wishes:", "write, draw or just sign."],
      locations: ["Where to be and when,", "from the groom's house to the church."],
      "thank-you": ["A thank-you card for every guest,", "drawn and ready to download."],
      pictures: ["Guests share their pictures", "by upload or through the Telegram bot."],
    }),
    // REVIEW
    diagram: {
      nodes: [
        { id: "guest", label: "Guests", note: "Phone or laptop" },
        { id: "web", label: "Wedding site", note: "React · GSAP", mine: true },
        { id: "cards", label: "Card generator", note: "Konva", mine: true },
        { id: "api", label: "Server", note: "Express", mine: true },
        { id: "storage", label: "Photo storage", note: "Supabase" },
        { id: "bot", label: "Telegram bot", note: "Bot API", mine: true },
      ],
      edges: [
        ["guest", "web", "visits"],
        ["web", "cards", "thank-you cards"],
        ["web", "api", "photos · wishes"],
        ["api", "storage", "uploads"],
        ["api", "bot"],
      ],
      caption: "Simplified architecture of the wedding site and the services behind it.",
    },
  },
];

// Captures from content/screens.ts, in the order of `notes`, each with its note.
function shots(slug: string, notes: Record<string, [string, string]>): Shot[] {
  const list = screens[slug] ?? [];
  return Object.entries(notes).flatMap(([file, note]) => {
    const s = list.find((x) => x.src.endsWith(`/${file}.webp`));
    return s ? [{ ...s, note }] : [];
  });
}

// Stands in for a photo that hasn't been sourced yet; `alt` says what goes there.
function placeholder(slug: string, i: number, alt: string, note: [string, string]): Shot {
  return { src: `/work/${slug}/placeholder-${i}.svg`, width: 1600, height: 1000, device: "photo", alt, caption: "Placeholder", note };
}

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
