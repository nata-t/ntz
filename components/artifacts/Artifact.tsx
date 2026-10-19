import type { Project } from "@/content/site";
import s from "./artifacts.module.css";

// The paper object each project replaced, drawn in code. Sized in em, so
// one font-size scales the whole artifact crisply — in a folder on the
// home page, in a case header, and mid-flight between the two.
// [data-flight] marks it as the element that rides the page transition.
export default function Artifact({ project, tilt }: { project: Project; tilt?: number }) {
  const style = { "--tilt": `${tilt ?? TILT[project.artifact]}deg` } as React.CSSProperties;
  const common = { "data-flight": "", "data-carbon": project.carbon, style, "aria-hidden": true } as const;
  switch (project.artifact) {
    case "queue-ticket":
      return (
        <div className={`${s.artifact} ${s.ticketWrap}`} {...common}>
          <QueueTicket />
        </div>
      );
    case "atm-receipt":
      return (
        <div className={`${s.artifact} ${s.receiptWrap}`} {...common}>
          <Receipt />
        </div>
      );
    case "bill-of-lading":
      return (
        <div className={`${s.artifact} ${s.bolWrap}`} {...common}>
          <BillOfLading />
        </div>
      );
    case "transcript":
      return (
        <div className={`${s.artifact} ${s.transcriptWrap}`} {...common}>
          <Transcript />
        </div>
      );
    case "company-profile":
      return (
        <div className={`${s.artifact} ${s.trifoldWrap}`} {...common}>
          <Trifold />
        </div>
      );
    case "thank-you-card":
      return (
        <div className={`${s.artifact} ${s.cardWrap}`} {...common}>
          <Card />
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
};

function QueueTicket() {
  return (
    <div className={`${s.sheet} ${s.ticket}`}>
      <p className={s.small}>Commercial Bank of Ethiopia</p>
      <p className={s.smaller}>Smart branch · Queue</p>
      <span className={s.perf} />
      <p className={s.dim}>Now serving</p>
      <p className={s.ticketNum}>06</p>
      <p className={s.ticketSub}>+ HQ</p>
      <p className={s.dim}>Branches live</p>
      <span className={s.perf} />
      <span className={s.barcode} />
      <p className={s.smaller}>2026 · Nº 0006</p>
    </div>
  );
}

function Receipt() {
  const bars = [6, 14, 24, 10, 32, 18, 8, 28, 16, 36, 22, 12, 26, 6, 20, 30, 14, 8, 24, 16, 10, 28, 12, 6, 16, 4];
  return (
    <div className={`${s.sheet} ${s.receipt}`}>
      <p className={s.center}>ATM · Voice guidance</p>
      <p className={`${s.center} ${s.dim}`}>Customer copy</p>
      <span className={s.dash} />
      <p className={s.row}>
        <span>Mode</span>
        <span>Audio</span>
      </p>
      <p className={s.row}>
        <span>Guidance</span>
        <span>On</span>
      </p>
      <p className={s.row}>
        <span>Banks</span>
        <span>39</span>
      </p>
      <p className={s.row}>
        <span>ATMs</span>
        <span>1,000s</span>
      </p>
      <svg className={s.wave} viewBox="0 0 104 40" preserveAspectRatio="none">
        {bars.map((h, i) => (
          <rect key={i} x={i * 4} y={20 - h / 2} width="2" height={h} />
        ))}
      </svg>
      <span className={s.dash} />
      <p className={`hand ${s.receiptHand}`}>read it aloud</p>
      <p className={`${s.center} ${s.dim}`}>Thank you</p>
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
  return (
    <div className={`${s.sheet} ${s.bol}`}>
      <div className={s.bolHead}>
        <p className={s.bolTitle}>Bill of lading</p>
        <p className={s.smaller}>Ethiopian Shipping &amp; Logistics</p>
      </div>
      <div className={s.cells}>
        {cells.map(([k, v]) => (
          <div key={k} className={s.cell}>
            <span>{k}</span>
            <span className="hand">{v}</span>
          </div>
        ))}
        <div className={`${s.cell} ${s.cellWide}`}>
          <span>Description of goods</span>
          <span className="hand">3 dashboards, 1 platform</span>
        </div>
      </div>
      <span className={`stamp ${s.bolStamp}`}>Live</span>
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
    <div className={`${s.sheet} ${s.transcript}`}>
      <p className={s.transHead}>BMLA · Academic record</p>
      <p className={`${s.row} ${s.dim}`}>
        <span>Role</span>
        <span>Access</span>
      </p>
      {rows.map(([k, v]) => (
        <p key={k} className={`${s.row} ${s.tr}`}>
          <span>{k}</span>
          <span className="hand">{v}</span>
        </p>
      ))}
      <span className={s.seal}>
        BMLA
        <br />
        2025
      </span>
    </div>
  );
}

function Trifold() {
  return (
    <div className={s.trifold}>
      <div className={`${s.sheet} ${s.panel}`}>
        <span className={s.k}>K</span>
        <span className={s.smaller}>Koket Investment</span>
      </div>
      <div className={`${s.sheet} ${s.panel}`}>
        <span className={s.smaller}>Company profile</span>
        <span className={s.lines}>
          Design &amp; build
          <br />
          Digital solutions
          <br />
          Trading
        </span>
      </div>
      <div className={`${s.sheet} ${s.panel}`}>
        <span className={s.smaller}>koketinvestment.com</span>
        <span className={s.smaller}>2025</span>
      </div>
    </div>
  );
}

function Card() {
  return (
    <div className={`${s.sheet} ${s.card}`}>
      <span className={s.cardFrame} />
      <p className={s.smaller}>With love from</p>
      <p className={`hand ${s.cardThanks}`}>Thank you</p>
      <p className={`hand ${s.cardNames}`}>Minte &amp; Geni</p>
      <p className={s.smaller}>01 · 02 · 2026</p>
    </div>
  );
}
