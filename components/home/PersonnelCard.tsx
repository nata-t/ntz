import { code128 } from "@/lib/barcode";
import { person } from "@/content/site";
import s from "./stage.module.css";

// The About figure: a personnel file torn off a pad and filled in by hand.
// The stage runs a scan line down it (--scan) as you read, and above the
// line it is already the typed record. Both layers share one grid.

const FIELDS: { key: string; written: string; typed: string }[] = [
  { key: "Name", written: person.name, typed: person.name },
  { key: "Role", written: person.title, typed: person.title },
  { key: "Based in", written: "Addis Ababa", typed: "Addis Ababa, ET" },
  { key: "Works in", written: "TypeScript, Go", typed: "TypeScript · Go" },
  { key: "Status", written: "Open to work", typed: "Open to work" },
];

const FILE_NO = "NTZ-01";

function barcode() {
  const bars: { x: number; w: number }[] = [];
  let modules = 0;
  for (const [i, w] of code128(FILE_NO).entries()) {
    if (i % 2 === 0) bars.push({ x: modules, w });
    modules += w;
  }
  return { bars, modules };
}
const { bars, modules } = barcode();

function Barcode() {
  return (
    <svg
      className={s.barcode}
      viewBox={`0 0 ${modules} 1`}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {bars.map((b) => (
        <rect key={b.x} x={b.x} y={0} width={b.w} height={1} fill="currentColor" />
      ))}
    </svg>
  );
}

function Sheet({ layer }: { layer: "paper" | "system" }) {
  const paper = layer === "paper";
  return (
    <div className={s.sheet} data-layer={layer} aria-hidden={paper ? undefined : true}>
      <p className={s.cardHead}>
        <span className={s.cardTitle}>{paper ? "Personnel file" : "Record"}</span>
        <span className={s.cardNo}>{paper ? `No. ${FILE_NO}` : `${FILE_NO} · synced`}</span>
      </p>
      <dl className={s.fields}>
        {FIELDS.map((f) => (
          <div key={f.key} className={s.field}>
            <dt className={s.fieldKey}>{f.key}</dt>
            <dd className={paper ? `hand ${s.written}` : s.typed}>{paper ? f.written : f.typed}</dd>
          </div>
        ))}
      </dl>
      <div className={s.cardFoot}>
        <span className={`stamp ${s.cardStamp}`} data-tone={paper ? undefined : "paper"}>
          {paper ? "Received" : "Live"}
        </span>
        <Barcode />
      </div>
    </div>
  );
}

export default function PersonnelCard() {
  return (
    <figure className={s.card} style={{ margin: 0 }}>
      <div className={`${s.sheetStack} perforated-top`}>
        <Sheet layer="paper" />
        <Sheet layer="system" />
      </div>
      <span className={s.cardBeam} aria-hidden="true" />
    </figure>
  );
}
