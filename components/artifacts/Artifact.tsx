import { pad2, type Project } from "@/content/site";

// The outer element ([data-flight]) carries the tilt and the shadow; the
// inner sheet carries the paper and any cut-out shape (notches, zigzag), so
// the shadow follows the silhouette via drop-shadow. Everything is in em:
// the parent's font-size (--art-size) scales the whole object.
const ARTIFACT = [
  "group/artifact relative inline-block align-top text-[length:var(--art-size,10px)] transform-[rotate(var(--tilt,0deg))]",
  "[filter:drop-shadow(0_0.1em_0.05em_rgba(0,0,0,0.28))_drop-shadow(0_1.8em_2.4em_rgba(0,0,0,0.42))]",
  "font-mono leading-[1.3] tracking-[0.05em] text-ink uppercase select-none",
].join(" ");

const PAPER = "relative bg-paper bg-size-[19.2em] group-data-[carbon=canary]/artifact:bg-canary group-data-[carbon=pink]/artifact:bg-pink";
const SHEET = `${PAPER} bg-(image:--grain)`;

const SMALL = "text-[0.95em] font-medium";
const SMALLER = "text-[0.78em]";
const DIM = "opacity-55";
const ROW = "flex justify-between gap-[1em]";
const DASHED = "[border-top:0.12em_dashed_rgba(23,22,20,0.45)]";

// The paper object each project replaced, drawn in code. Sized in em, so
// one font-size scales the whole artifact crisply — in a folder on the
// home page, in a case header, and mid-flight between the two.
// [data-flight] marks it as the element that rides the page transition.
export default function Artifact({ project, tilt, className = "" }: { project: Project; tilt?: number; className?: string }) {
  const style = { "--tilt": `${tilt ?? TILT[project.artifact]}deg` } as React.CSSProperties;
  const common = { "data-flight": "", "data-carbon": project.carbon, style, "aria-hidden": true } as const;
  switch (project.artifact) {
    case "queue-ticket":
      return (
        <div className={`${ARTIFACT} ${className}`} {...common}>
          <QueueTicket />
        </div>
      );
    case "atm-receipt":
      return (
        <div className={`${ARTIFACT} ${className}`} {...common}>
          <Receipt />
        </div>
      );
    case "bill-of-lading":
      return (
        <div className={`${ARTIFACT} ${className}`} {...common}>
          <BillOfLading />
        </div>
      );
    case "transcript":
      return (
        <div className={`${ARTIFACT} ${className}`} {...common}>
          <Transcript />
        </div>
      );
    case "company-profile":
      // Opened (case page): the folds flatten.
      return (
        <div className={`${ARTIFACT} in-data-open:[--fold:0deg] ${className}`} {...common}>
          <Trifold />
        </div>
      );
    case "thank-you-card":
      return (
        <div className={`${ARTIFACT} ${className}`} {...common}>
          <Card />
        </div>
      );
    case "assembly-sheet":
      return (
        <div className={`${ARTIFACT} ${className}`} {...common}>
          <AssemblySheet />
        </div>
      );
    case "quick-start":
      return (
        <div className={`${ARTIFACT} ${className}`} {...common}>
          <QuickStart />
        </div>
      );
  }
}

const TILT: Record<Project["artifact"], number> = {
  "queue-ticket": -3,
  "atm-receipt": 2.5,
  "bill-of-lading": -1.5,
  transcript: 1.8,
  "company-profile": -1,
  "thank-you-card": 3,
  "assembly-sheet": -2,
  "quick-start": 2.2,
};

function QueueTicket() {
  const perf = `-mx-[1.4em] my-[0.7em] self-stretch ${DASHED}`;
  return (
    <div className={`${SHEET} flex h-[28em] w-[13em] flex-col items-center gap-[0.35em] px-[1.4em] pt-[1.8em] pb-[1.4em] text-center ticket-notches`}>
      <p className={SMALL}>Commercial Bank of Ethiopia</p>
      <p className={SMALLER}>Smart branch · Queue</p>
      <span className={perf} />
      <p className={DIM}>Now serving</p>
      <p className="mt-[0.08em] font-display text-[8.4em] leading-[0.82] font-bold tracking-[-0.06em]">06</p>
      <p className="text-[1.5em] font-medium tracking-[0.02em]">+ HQ</p>
      <p className={DIM}>Branches live</p>
      <span className={perf} />
      <span className="mt-auto h-[2.6em] self-stretch barcode" />
      <p className={SMALLER}>2026 · Nº 0006</p>
    </div>
  );
}

function Receipt() {
  const bars = [6, 14, 24, 10, 32, 18, 8, 28, 16, 36, 22, 12, 26, 6, 20, 30, 14, 8, 24, 16, 10, 28, 12, 6, 16, 4];
  const dash = `my-[0.3em] ${DASHED}`;
  return (
    <div className={`${SHEET} flex h-[27em] w-[14em] flex-col gap-[0.55em] px-[1.3em] pt-[1.6em] pb-[2.6em] text-[1em] receipt-edge`}>
      <p className="text-center">ATM · Voice guidance</p>
      <p className={`text-center ${DIM}`}>Customer copy</p>
      <span className={dash} />
      <p className={ROW}>
        <span>Mode</span>
        <span>Audio</span>
      </p>
      <p className={ROW}>
        <span>Guidance</span>
        <span>On</span>
      </p>
      <p className={ROW}>
        <span>Banks</span>
        <span>39</span>
      </p>
      <p className={ROW}>
        <span>ATMs</span>
        <span>1,000s</span>
      </p>
      <svg className="my-[0.4em] h-[4em] w-full fill-ink" viewBox="0 0 104 40" preserveAspectRatio="none">
        {bars.map((h, i) => (
          <rect key={i} x={i * 4} y={20 - h / 2} width="2" height={h} />
        ))}
      </svg>
      <span className={dash} />
      <p className="hand mt-[0.15em] mb-auto text-[2em] leading-none transform-[rotate(-4deg)]">read it aloud</p>
      <p className={`text-center ${DIM}`}>Thank you</p>
    </div>
  );
}

function BillOfLading() {
  const cells: [string, string][] = [
    ["Shipper / client", "service requests"],
    ["Consignee / staff", "workflow"],
    ["Notify / admin", "oversight"],
    ["Carrier", "ESL"],
    ["Port of loading", "esl.et"],
    ["Tracking", "online"],
  ];
  const cell = "flex flex-col justify-between px-[0.5em] py-[0.45em] text-[0.72em]";
  const value = "hand text-[1.95em] leading-none";
  return (
    <div className={`${SHEET} flex h-[27em] w-[21em] flex-col gap-[0.9em] p-[1.3em]`}>
      <div className="border-b-[0.14em] border-b-ink pb-[0.6em]">
        <p className="mb-[0.25em] font-display text-[1.9em] leading-none font-bold tracking-[-0.03em]">Bill of lading</p>
        <p className={SMALLER}>Ethiopian Shipping &amp; Logistics</p>
      </div>
      <div className="grid flex-1 auto-rows-[1fr] grid-cols-[1fr_1fr] border-[0.1em] border-ink">
        {cells.map(([k, v]) => (
          <div key={k} className={`${cell} border-r-[0.1em] border-b-[0.1em] border-r-ink border-b-ink even:border-r-0`}>
            <span>{k}</span>
            <span className={value}>{v}</span>
          </div>
        ))}
        <div className={`${cell} col-span-full`}>
          <span>Description of goods</span>
          <span className={value}>3 dashboards, 1 platform</span>
        </div>
      </div>
      <span className="stamp absolute right-[1.8em] bottom-[2.6em] text-[1.1em] [--rot:8deg]">Live</span>
    </div>
  );
}

function Transcript() {
  const rows: [string, string][] = [
    ["Student", "✓"],
    ["Instructor", "✓"],
    ["Admin", "✓"],
    ["Assessments", "online"],
    ["Announcements", "online"],
  ];
  return (
    <div className={`${SHEET} flex h-[25em] w-[18em] flex-col gap-[0.35em] px-[1.5em] py-[1.6em]`}>
      <p className="mb-[0.6em] border-b-[0.16em] border-b-ink pb-[0.7em] text-[1.05em] font-medium">BMLA · Academic record</p>
      <p className={`${ROW} ${DIM}`}>
        <span>Role</span>
        <span>Access</span>
      </p>
      {rows.map(([k, v]) => (
        <p key={k} className={`${ROW} items-end border-b-[0.1em] border-b-[rgba(23,22,20,0.2)] pt-[0.55em] pb-[0.35em]`}>
          <span>{k}</span>
          <span className="hand text-[1.8em] leading-[0.9]">{v}</span>
        </p>
      ))}
      <span className="mt-auto grid size-[5.2em] place-items-center self-end rounded-[50%] border-[0.18em] border-stamp text-center text-[0.8em] leading-[1.2] text-stamp outline-[0.08em] outline-stamp outline-offset-[0.25em] transform-[rotate(-14deg)] filter-[url(#ink-rough)]">
        BMLA
        <br />
        2025
      </span>
    </div>
  );
}

function Trifold() {
  const panel = `${PAPER} flex h-[25em] w-[8.2em] flex-col justify-between px-[0.9em] py-[1.2em] transition-[transform] duration-1200 ease-out`;
  return (
    <div className="flex perspective-[60em]">
      <div
        className={`${panel} origin-right bg-[image:linear-gradient(90deg,rgba(0,0,0,0.08),transparent_70%),var(--grain)] transform-[rotateY(var(--fold,18deg))]`}
      >
        <span className="font-display text-[4.2em] leading-[0.9] font-extrabold tracking-[-0.06em] normal-case">K</span>
        <span className={SMALLER}>Koket Investment</span>
      </div>
      <div className={`${panel} origin-right bg-(image:--grain) transform-[rotateY(calc(var(--fold,18deg)*-0.45))]`}>
        <span className={SMALLER}>Company profile</span>
        <span className="text-[0.9em] leading-[1.6] font-medium">
          Design &amp; build
          <br />
          Digital solutions
          <br />
          Trading
        </span>
      </div>
      <div
        className={`${panel} origin-left bg-[image:linear-gradient(270deg,rgba(0,0,0,0.1),transparent_70%),var(--grain)] transform-[rotateY(var(--fold,18deg))]`}
      >
        <span className={SMALLER}>koketinvestment.com</span>
        <span className={SMALLER}>2025</span>
      </div>
    </div>
  );
}

function Card() {
  return (
    <div className={`${SHEET} flex h-[23em] w-[18em] flex-col items-center justify-center gap-[0.6em] px-[1.6em] py-[2.4em] text-center`}>
      <span className="pointer-events-none absolute inset-[1.1em] border-[0.1em] border-[rgba(23,22,20,0.45)] after:absolute after:inset-[0.35em] after:border-[0.05em] after:border-[rgba(23,22,20,0.3)] after:content-['']" />
      <p className={SMALLER}>With love from</p>
      <p className="hand mt-[0.2em] mb-[0.1em] text-[4.4em] leading-[0.9] transform-[rotate(-4deg)]">Thank you</p>
      <p className="hand text-[2.2em] leading-none">Minte &amp; Geni</p>
      <p className={SMALLER}>01 · 02 · 2026</p>
    </div>
  );
}

function AssemblySheet() {
  const parts: [string, string][] = [
    ["A", "API"],
    ["B", "Web app"],
    ["C", "Auth"],
    ["D", "Database"],
    ["E", "Schema"],
    ["F", "CLI"],
  ];
  const step = "grid size-[1.7em] shrink-0 place-items-center rounded-[50%] border-[0.12em] border-ink text-[0.9em] font-medium";
  return (
    <div className={`${SHEET} flex h-[26em] w-[19em] flex-col gap-[0.7em] px-[1.4em] py-[1.5em]`}>
      <div className="flex items-end justify-between border-b-[0.16em] border-b-ink pb-[0.5em]">
        <p className="font-display text-[3em] leading-[0.8] font-bold tracking-[-0.05em] normal-case">klin</p>
        <p className={`${SMALLER} text-right`}>
          Assembly
          <br />
          instructions
        </p>
      </div>
      <p className={`${ROW} ${SMALLER} ${DIM}`}>
        <span>Starter kit · 1.0.0</span>
        <span>41 parts</span>
      </p>
      <div className="grid grid-cols-[1fr_1fr] gap-[0.4em]">
        {parts.map(([k, v]) => (
          <p key={k} className="flex items-center gap-[0.5em] border-[0.1em] border-ink px-[0.45em] py-[0.35em] text-[0.8em]">
            <span className="grid size-[1.5em] place-items-center bg-ink text-paper">{k}</span>
            <span className="flex-1">{v}</span>
            <span className={DIM}>×1</span>
          </p>
        ))}
      </div>
      <span className={`my-[0.2em] ${DASHED}`} />
      <p className="flex items-center gap-[0.6em] text-[0.85em]">
        <span className={step}>1</span>
        <span className="normal-case">npm create klin</span>
      </p>
      <p className="flex items-center gap-[0.6em] text-[0.85em]">
        <span className={step}>2</span>
        <span>Pick a preset</span>
      </p>
      <p className="flex items-center gap-[0.6em] text-[0.85em]">
        <span className={step}>3</span>
        <span>Snap on parts</span>
      </p>
      <p className="hand mt-auto self-end text-[2em] leading-none transform-[rotate(-5deg)]">no glue needed</p>
    </div>
  );
}

function QuickStart() {
  const steps = ["Scroll to unfold", "Swipe up to open", "Open any app", "Fold for StandBy"];
  return (
    <div className={`${SHEET} flex h-[25em] w-[16em] flex-col gap-[0.6em] px-[1.4em] py-[1.5em]`}>
      <p className={`${ROW} ${SMALLER}`}>
        <span>ntz duo</span>
        <span className={DIM}>Nº 02</span>
      </p>
      <p className="font-display text-[2.4em] leading-[0.88] font-bold tracking-[-0.04em]">
        Quick
        <br />
        start
      </p>
      {/* The phone, open: two halves on one hinge. */}
      <svg className="my-[0.3em] h-[5.4em] w-auto self-center fill-none stroke-ink" viewBox="0 0 72 52" strokeWidth="1.6">
        <rect x="2" y="2" width="68" height="48" rx="6" />
        <rect x="6" y="6" width="60" height="40" rx="3" strokeWidth="0.8" />
        <line x1="36" y1="2" x2="36" y2="50" strokeDasharray="2 2" strokeWidth="0.8" />
      </svg>
      <ol className="flex flex-col">
        {steps.map((s, i) => (
          <li key={s} className={`${ROW} border-b-[0.1em] border-b-[rgba(23,22,20,0.2)] py-[0.3em] text-[0.8em]`}>
            <span>{s}</span>
            <span className={DIM}>{pad2(i + 1)}</span>
          </li>
        ))}
      </ol>
      <p className="hand mt-auto text-[2.2em] leading-none transform-[rotate(-4deg)]">Hello, hello.</p>
      <p className={`${SMALLER} ${DIM}`}>duo.natnael.cc</p>
    </div>
  );
}
