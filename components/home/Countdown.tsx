"use client";

import { useEffect, useState } from "react";
import { code128 } from "@/lib/barcode";
import { stampDate, timeUntil } from "@/lib/time";
import { person } from "@/content/site";

// The barcode is the day itself and never changes: a scanner reads
// "28 dec 2040". Only the time left, typed beneath it, ticks.
const DAY = stampDate(new Date(`${person.countdownTo}T00:00:00+03:00`)).toLowerCase();

function layout(widths: number[]) {
  // Bars sit at even indexes of the widths; spaces between them.
  const bars: { x: number; w: number }[] = [];
  let modules = 0;
  for (const [i, w] of widths.entries()) {
    if (i % 2 === 0) bars.push({ x: modules, w });
    modules += w;
  }
  return { bars, modules };
}

const { bars, modules } = layout(code128(DAY));

export default function Countdown() {
  const [left, setLeft] = useState("--:--:--:--:--:--");

  useEffect(() => {
    const tick = () => setLeft(timeUntil(person.countdownTo).map((n) => String(n).padStart(2, "0")).join(":"));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  // --x is one module: 2px, 1.5px on phones. The label's side padding is
  // the 10-module quiet zone scanners need.
  return (
    <div className="mt-[clamp(8px,1.6vw,24px)] grid justify-items-start gap-2 [--x:2px] max-phone:[--x:1.5px]">
      <div className="bg-paper px-[calc(10*var(--x))] py-[calc(4*var(--x))]">
        <svg
          className="block h-12 max-phone:h-10"
          style={{ width: `calc(${modules} * var(--x))` }}
          viewBox={`0 0 ${modules} 1`}
          preserveAspectRatio="none"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {bars.map((b) => (
            <rect key={b.x} x={b.x} width={b.w} height={1} className="fill-ink" />
          ))}
        </svg>
      </div>
      <p className="mono text-sys-mute">{left}</p>
    </div>
  );
}
