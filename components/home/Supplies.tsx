// The desk's office supplies, drawn from above. Each viewBox is in
// millimetres, so `mm` sets an object's real length and one CSS variable
// (--mm, on the desk) sets the scale of everything at once.
//
// Materials stay inside the site's palette: ink, paper, stamp red and
// ballpoint blue, plus the greys of bare metal and the raw wood of a
// sharpened pencil, which only ever appear on these objects.

const METAL = "#a9a59e";
const METAL_LIGHT = "#dcd8d0";
const METAL_DARK = "#7c7871";
const LACQUER = "#1d1c1a";
const WOOD = "#e2d3b6";
const INK = "#171614";
const RED = "#d93a26";
const BLUE = "#2b3fbf";

export type Supply =
  | "pen"
  | "pencil"
  | "sharpener"
  | "shavings"
  | "paperclip"
  | "binder-clip"
  | "staples"
  | "staple"
  | "eraser"
  | "pushpin"
  | "rubber-stamp";

/** Real size in mm (width of the drawing as laid out, before rotation). */
export const SIZE: Record<Supply, number> = {
  pen: 150,
  pencil: 176,
  sharpener: 26,
  shavings: 42,
  paperclip: 12,
  "binder-clip": 32,
  staples: 64,
  staple: 13,
  eraser: 44,
  pushpin: 11,
  "rubber-stamp": 70,
};

export default function SupplyArt({ kind, tone }: { kind: Supply; tone?: "red" | "ink" }) {
  const style = { width: `calc(var(--mm) * ${SIZE[kind]})` };
  const svg = { style, "aria-hidden": true, focusable: false, className: "block h-auto" } as const;
  switch (kind) {
    case "pen":
      // A clear hexagonal barrel with its blue refill, cap posted on the end.
      return (
        <svg viewBox="0 0 150 12" {...svg}>
          <path d="M14 2.4 L5.2 5.3 L5.2 6.7 L14 9.6 Z" fill={METAL_LIGHT} stroke={METAL_DARK} strokeWidth="0.35" />
          <circle cx="4.6" cy="6" r="0.8" fill={INK} />
          <rect x="14" y="1.6" width="114" height="8.8" fill="#fbfbf9" fillOpacity="0.7" stroke={INK} strokeOpacity="0.28" strokeWidth="0.4" />
          <path d="M14 4.5 H128 M14 7.5 H128" stroke={INK} strokeOpacity="0.1" strokeWidth="0.4" />
          <rect x="15" y="5.35" width="110" height="1.3" fill={BLUE} />
          <rect x="15" y="5.35" width="38" height="1.3" fill={BLUE} fillOpacity="0.35" />
          <rect x="122" y="0.6" width="24" height="10.8" rx="1.2" fill={BLUE} />
          <path d="M123 2 H145" stroke="#fff" strokeOpacity="0.28" strokeWidth="0.6" />
          <rect x="125" y="4.7" width="25" height="2.6" rx="1.3" fill={BLUE} stroke="#0f1a66" strokeOpacity="0.45" strokeWidth="0.4" />
        </svg>
      );
    case "pencil":
      // Black lacquer, sharpened, with a red eraser in a ridged ferrule.
      return (
        <svg viewBox="0 0 176 8" {...svg}>
          <path d="M21 0.5 L4.2 3.4 L4.2 4.6 L21 7.5 Z" fill={WOOD} />
          <path d="M4.4 3.4 L0.4 4 L4.4 4.6 Z" fill={INK} />
          <path d="M21 0.5 q-2.2 1.17 0 2.33 q-2.2 1.17 0 2.33 q-2.2 1.17 0 2.34 H150 V0.5 Z" fill={LACQUER} />
          <path d="M22 2.3 H150" stroke="#fff" strokeOpacity="0.16" strokeWidth="0.5" />
          <path d="M22 5.6 H150" stroke="#000" strokeOpacity="0.35" strokeWidth="0.5" />
          <text x="48" y="4.9" fontFamily="var(--font-mono)" fontSize="2.6" letterSpacing="0.3" fill={METAL_LIGHT} fillOpacity="0.7">
            HB · 2
          </text>
          <rect x="150" y="0.3" width="12" height="7.4" fill={METAL} />
          <path d="M152 0.3 V7.7 M154.5 0.3 V7.7 M157.5 0.3 V7.7 M160 0.3 V7.7" stroke={METAL_DARK} strokeWidth="0.45" />
          <path d="M162 0.6 H172.5 a3.3 3.3 0 0 1 0 6.8 H162 Z" fill={RED} />
        </svg>
      );
    case "sharpener":
      // A machined aluminium block: blade, screw and knurled grip.
      return (
        <svg viewBox="0 0 26 18" {...svg}>
          <rect x="0.3" y="0.3" width="25.4" height="17.4" fill={METAL} stroke={METAL_DARK} strokeWidth="0.4" />
          <rect x="0.3" y="0.3" width="25.4" height="2.2" fill={METAL_LIGHT} />
          <path d="M1.5 11 V16.6 M2.6 11 V16.6 M3.7 11 V16.6 M22.3 11 V16.6 M23.4 11 V16.6 M24.5 11 V16.6" stroke={METAL_DARK} strokeWidth="0.35" />
          <rect x="4" y="3.6" width="18.5" height="5.2" fill={METAL_DARK} />
          <path d="M4 8.8 H22.5" stroke="#fff" strokeOpacity="0.6" strokeWidth="0.35" />
          <circle cx="7" cy="6.2" r="1.5" fill={METAL_LIGHT} stroke={INK} strokeOpacity="0.4" strokeWidth="0.3" />
          <path d="M6 6.2 H8" stroke={INK} strokeOpacity="0.55" strokeWidth="0.4" />
          <path d="M9 12.6 a4 4 0 0 1 8 0" fill="none" stroke={METAL_DARK} strokeWidth="0.5" />
        </svg>
      );
    case "shavings":
      return (
        <svg viewBox="0 0 42 30" {...svg}>
          <Shaving cx={10} cy={15} r={8.5} from={190} to={430} />
          <Shaving cx={31} cy={9} r={6.5} from={-30} to={190} />
          <Shaving cx={29} cy={24} r={4.6} from={110} to={320} />
          <g fill={INK} fillOpacity="0.5">
            <circle cx="21" cy="27" r="0.5" />
            <circle cx="23.5" cy="25.4" r="0.35" />
            <circle cx="6" cy="27.8" r="0.4" />
            <circle cx="38.5" cy="17.5" r="0.4" />
          </g>
        </svg>
      );
    case "paperclip":
      return (
        <svg viewBox="0 0 40 110" {...svg}>
          <path d={CLIP} fill="none" stroke={METAL_DARK} strokeWidth="3.2" strokeLinecap="round" />
          <path d={CLIP} fill="none" stroke={METAL_LIGHT} strokeWidth="1" strokeLinecap="round" transform="translate(-0.8 -0.8)" />
        </svg>
      );
    case "binder-clip":
      // Body from above with both wire handles folded back the same way.
      return (
        <svg viewBox="0 0 32 46" {...svg}>
          <path d="M8.5 22 L10.4 2.6 Q10.7 1 12.3 1 H19.7 Q21.3 1 21.6 2.6 L23.5 22" fill="none" stroke={METAL_DARK} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M8.5 22 L10.4 2.6 Q10.7 1 12.3 1 H19.7 Q21.3 1 21.6 2.6 L23.5 22" fill="none" stroke={METAL_LIGHT} strokeWidth="0.5" transform="translate(-0.4 -0.3)" />
          <path d="M1 20 H31 L29.6 45 H2.4 Z" fill={LACQUER} />
          <path d="M1.6 21.6 H30.4" stroke="#fff" strokeOpacity="0.32" strokeWidth="0.8" />
          <path d="M2.2 26 H29.8" stroke="#fff" strokeOpacity="0.08" strokeWidth="2.4" />
        </svg>
      );
    case "staples":
      // A stick of staples, glued side up, snapped at one end.
      return (
        <svg viewBox="0 0 64 5" {...svg}>
          <path d="M0.5 0.5 H63.5 L62.8 2.4 L63.5 4.5 H0.5 Z" fill={METAL_LIGHT} stroke={METAL_DARK} strokeWidth="0.3" />
          <path d={STAPLE_LINES} stroke={METAL_DARK} strokeOpacity="0.55" strokeWidth="0.2" />
          <path d="M0.5 1.6 H63 M0.5 3.4 H63" stroke="#fff" strokeOpacity="0.7" strokeWidth="0.25" />
        </svg>
      );
    case "staple":
      return (
        <svg viewBox="0 0 13 4" {...svg}>
          <path d="M1 3.6 V1 H12 V3.4" fill="none" stroke={METAL_DARK} strokeWidth="0.7" strokeLinejoin="round" />
          <path d="M1.4 1.2 H11.6" stroke="#fff" strokeOpacity="0.6" strokeWidth="0.25" />
        </svg>
      );
    case "eraser":
      return (
        <svg viewBox="0 0 44 20" {...svg}>
          <rect x="0.5" y="0.5" width="43" height="19" rx="2" fill="#fbfaf7" stroke={INK} strokeOpacity="0.22" strokeWidth="0.4" />
          <path d="M1.5 15 q4 2 7 0.6 t6 0.8" fill="none" stroke={INK} strokeOpacity="0.12" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="11" y="0.2" width="27" height="19.6" fill={BLUE} />
          <path d="M11 6.8 H38 M11 13.2 H38" stroke="#fff" strokeOpacity="0.9" strokeWidth="0.6" />
          <text x="24.5" y="11.1" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="3" letterSpacing="0.4" fill="#fff">
            B-2
          </text>
        </svg>
      );
    case "pushpin":
      return (
        <svg viewBox="0 0 11 11" {...svg}>
          <circle cx="5.5" cy="5.5" r="5" fill={tone === "ink" ? LACQUER : RED} />
          <circle cx="5.5" cy="5.5" r="3" fill="#000" fillOpacity="0.14" />
          <ellipse cx="3.8" cy="3.6" rx="1.4" ry="0.9" fill="#fff" fillOpacity="0.45" transform="rotate(-35 3.8 3.6)" />
        </svg>
      );
    case "rubber-stamp":
      // Lying on its side: knob, neck, wooden block, rubber with red ink.
      return (
        <svg viewBox="0 0 70 32" {...svg}>
          <circle cx="9.5" cy="16" r="9" fill={LACQUER} />
          <ellipse cx="7" cy="12.5" rx="3" ry="2" fill="#fff" fillOpacity="0.14" />
          <path d="M17 12 H31 V20 H17 Z" fill={LACQUER} />
          <rect x="31" y="1" width="27" height="30" fill={WOOD} />
          <path d="M34 1 V31 M44 1 V31 M51 1 V31" stroke="#a88f68" strokeOpacity="0.28" strokeWidth="0.5" />
          <rect x="31" y="1" width="27" height="2.2" fill="#fff" fillOpacity="0.35" />
          <rect x="58" y="2" width="5" height="28" fill="#3a3531" />
          <rect x="63" y="2.6" width="2" height="26.8" fill={RED} />
        </svg>
      );
  }
}

const CLIP = "M14 30 V86 a9 9 0 0 0 18 0 V18 a13 13 0 0 0 -26 0 V80";

const STAPLE_LINES = Array.from({ length: 50 }, (_, i) => `M${(1.2 + i * 1.25).toFixed(2)} 0.6 V4.4`).join(" ");

// A pencil shaving seen from above: a thin fan of wood around the point
// it was cut from, its outer edge a ruffled band of black lacquer.
// Angles in degrees.
function Shaving({ cx, cy, r, from, to }: { cx: number; cy: number; r: number; from: number; to: number }) {
  const steps = 16;
  const at = (rad: number, deg: number) => {
    const t = (deg * Math.PI) / 180;
    return `${(cx + rad * Math.cos(t)).toFixed(2)} ${(cy + rad * Math.sin(t)).toFixed(2)}`;
  };
  const angle = (i: number) => from + ((to - from) * i) / steps;
  let rim = `M${at(r, from)}`;
  for (let i = 1; i <= steps; i++) rim += ` Q${at(r * 1.1, angle(i - 0.5))} ${at(r * (i % 2 ? 0.93 : 1), angle(i))}`;
  const inner = r * 0.16;
  const fan = `M${at(inner, from)} L${rim.slice(1)} L${at(inner, to)} Z`;
  const grain = Array.from({ length: 5 }, (_, k) => {
    const a = angle(((k + 0.6) * steps) / 5.4);
    return `M${at(inner * 1.6, a)} L${at(r * 0.82, a)}`;
  }).join(" ");
  return (
    <g>
      <path d={fan} fill={WOOD} />
      <path d={grain} stroke="#a88f68" strokeOpacity="0.35" strokeWidth="0.3" />
      <path d={rim} fill="none" stroke={LACQUER} strokeWidth={r * 0.1} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}
