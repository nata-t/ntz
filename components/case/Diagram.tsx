"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { reducedMotion } from "@/lib/env";
import type { Diagram as DiagramData, Project } from "@/content/site";

type Placed = { id: string; col: number; row: number };

// Lay nodes out in layers by longest path from a root; a node's first child
// stays on its row, later children take the next free row in their layer.
function layout(d: DiagramData): { placed: Placed[]; cols: number; rows: number } {
  const layer: Record<string, number> = Object.fromEntries(d.nodes.map((n) => [n.id, 0]));
  for (let i = 0; i < d.nodes.length; i++) {
    for (const [a, b] of d.edges) layer[b] = Math.max(layer[b]!, layer[a]! + 1);
  }
  const children = (id: string) => d.edges.filter(([a]) => a === id).map(([, b]) => b);
  const hasParent = new Set(d.edges.map(([, b]) => b));
  const row: Record<string, number> = {};
  const used: Record<number, Set<number>> = {};
  const take = (l: number, r: number) => {
    used[l] ??= new Set();
    while (used[l]!.has(r)) r++;
    used[l]!.add(r);
    return r;
  };
  const visit = (id: string, r: number) => {
    if (row[id] !== undefined) return;
    row[id] = take(layer[id]!, r);
    children(id).forEach((c, i) => visit(c, i === 0 ? row[id]! : row[id]! + i));
  };
  d.nodes.filter((n) => !hasParent.has(n.id)).forEach((n, i) => visit(n.id, i));
  d.nodes.forEach((n) => visit(n.id, 0));
  const placed = d.nodes.map((n) => ({ id: n.id, col: layer[n.id]!, row: row[n.id]! }));
  return {
    placed,
    cols: Math.max(...placed.map((p) => p.col)) + 1,
    rows: Math.max(...placed.map((p) => p.row)) + 1,
  };
}

type Path = { d: string; lx: number; ly: number; lines: string[]; anchor: "start" | "middle" };

// Edge labels are 10px IBM Plex Mono (0.6em advance + 0.04em tracking).
const CH = 6.4;
const LINE = 11;

// Break a label into lines no wider than `room` px, at spaces.
function wrap(label: string | undefined, room = Infinity): string[] {
  if (!label) return [];
  const lines: string[] = [];
  let line = "";
  for (const word of label.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && next.length * CH > room) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  lines.push(line);
  return lines;
}

// What can be shown of an internal bank system: its shape. Drawn on paper
// like a schematic; Natnael's parts are stamped in red. Connectors are
// measured from the laid-out boxes and draw themselves in on arrival.
export default function Diagram({ project: p }: { project: Project }) {
  const d = p.diagram!;
  const root = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const { placed, cols, rows } = useMemo(() => layout(d), [d]);
  const [paths, setPaths] = useState<Path[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const measure = () => {
      const b = el.getBoundingClientRect();
      const vertical = window.matchMedia("(max-width: 767px)").matches;
      const box = (id: string) => el.querySelector<HTMLElement>(`[data-node="${id}"]`)!.getBoundingClientRect();
      const next: Path[] = d.edges.map(([a, c, label]) => {
        const r1 = box(a);
        const r2 = box(c);
        if (vertical) {
          const x1 = r1.left + r1.width / 2 - b.left;
          const y1 = r1.bottom - b.top;
          const x2 = r2.left + r2.width / 2 - b.left;
          const y2 = r2.top - b.top;
          const my = (y1 + y2) / 2;
          return { d: `M${x1},${y1} V${my} H${x2} V${y2 - 6}`, lx: x2 + 10, ly: my + 3, lines: wrap(label), anchor: "start" };
        }
        const x1 = r1.right - b.left;
        const y1 = r1.top + r1.height / 2 - b.top;
        const x2 = r2.left - b.left;
        const y2 = r2.top + r2.height / 2 - b.top;
        const mx = (x1 + x2) / 2;
        // A straight run is labelled at its middle, above the wire. A bent
        // one is labelled beside its drop, in the empty gutter between rows,
        // so edges that share a start never stack their labels.
        if (Math.abs(y2 - y1) < 2) {
          return { d: `M${x1},${y1} H${x2 - 6}`, lx: mx, ly: y1 - 8, lines: wrap(label, x2 - x1 - 12), anchor: "middle" };
        }
        const [upper, lower] = r1.top < r2.top ? [r1, r2] : [r2, r1];
        const ly = (upper.bottom + lower.top) / 2 - b.top + 3;
        return { d: `M${x1},${y1} H${mx} V${y2} H${x2 - 6}`, lx: mx + 8, ly, lines: wrap(label), anchor: "start" };
      });
      setSize({ w: b.width, h: b.height });
      setPaths(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [d]);

  useGSAP(
    () => {
      if (reducedMotion() || !paths.length) return;
      const q = gsap.utils.selector(root);
      const lines = Array.from(root.current?.querySelectorAll<SVGPathElement>("[data-path]") ?? []);
      lines.forEach((l) => {
        const len = l.getTotalLength();
        gsap.set(l, { strokeDasharray: len, strokeDashoffset: len });
      });
      gsap.set(q("[data-node]"), { autoAlpha: 0, y: 16 });
      gsap.set(q("[data-edge-label]"), { autoAlpha: 0 });
      ScrollTrigger.create({
        trigger: board.current,
        start: "top 75%",
        once: true,
        onEnter: () => {
          const tl = gsap.timeline();
          tl.to(q("[data-node]"), { autoAlpha: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.12 }, 0)
            .to(lines, {
              strokeDashoffset: 0,
              duration: 0.9,
              ease: "power2.inOut",
              stagger: 0.12,
              // Drawn; a later resize re-measures paths, so drop the dash pattern.
              onComplete: () => gsap.set(lines, { clearProps: "strokeDasharray,strokeDashoffset" }),
            }, 0.3)
            .to(q("[data-edge-label]"), { autoAlpha: 1, duration: 0.4, stagger: 0.12 }, 0.8);
        },
      });
    },
    { scope: root, dependencies: [paths.length], revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      className="group/diagram paper-surface px-page py-[clamp(64px,8vw,140px)] [--knock:var(--color-paper)] data-[carbon=canary]:bg-canary data-[carbon=canary]:[--knock:var(--color-canary)] data-[carbon=pink]:bg-pink data-[carbon=pink]:[--knock:var(--color-pink)]"
      data-carbon={p.carbon}
      data-zone="paper"
      aria-labelledby={`arch-${p.slug}`}
      data-section="Architecture"
    >
      <header className="mb-[clamp(48px,6vw,96px)] grid grid-cols-[1fr_auto] items-end gap-[18px] border-b border-b-rule pb-4">
        <p className="mono col-span-full text-ink-2">Evidence · architecture</p>
        <h2 id={`arch-${p.slug}`} className="text-[clamp(36px,5vw,84px)] leading-[0.92] font-semibold tracking-[-0.05em]">
          The shape of the system
        </h2>
        <p className="mono inline-flex items-center gap-2.5 text-ink-2">
          <span className="h-3 w-[18px] border-2 border-stamp" /> My part
        </p>
      </header>

      {/* Column gaps leave room for an edge label. */}
      <div
        ref={board}
        className="relative grid grid-cols-[repeat(var(--cols),minmax(0,1fr))] grid-rows-[repeat(var(--rows),auto)] gap-x-[clamp(56px,6vw,104px)] gap-y-[clamp(40px,5vw,80px)] text-ink max-md:grid-cols-[repeat(var(--rows),minmax(0,1fr))] max-md:grid-rows-[repeat(var(--cols),auto)] max-md:gap-y-14"
        style={{ "--cols": cols, "--rows": rows } as React.CSSProperties}
      >
        <svg className="pointer-events-none absolute inset-0 overflow-visible" width={size.w} height={size.h} aria-hidden="true">
          <defs>
            <marker id={`arrow-${p.slug}`} viewBox="0 0 10 10" refX="4" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
            </marker>
          </defs>
          {paths.map((path, i) => (
            <g key={i}>
              <path data-path d={path.d} fill="none" stroke="currentColor" strokeWidth="1.25" markerEnd={`url(#arrow-${p.slug})`} />
              {path.lines.length > 0 && (
                // Multi-line labels grow upward, so the last line keeps its
                // place against the wire.
                // Knocked out of the wires and the graph paper behind it.
                <text
                  data-edge-label
                  y={path.ly - (path.lines.length - 1) * LINE}
                  className="fill-ink-2 stroke-(--knock) stroke-[5px] font-mono text-[10px] tracking-[0.04em] uppercase [paint-order:stroke] [stroke-linejoin:round]"
                  textAnchor={path.anchor}
                >
                  {path.lines.map((l, j) => (
                    <tspan key={j} x={path.lx} dy={j ? LINE : 0}>
                      {l}
                    </tspan>
                  ))}
                </text>
              )}
            </g>
          ))}
        </svg>
        {placed.map((pl) => {
          const n = d.nodes.find((x) => x.id === pl.id)!;
          return (
            <div
              key={n.id}
              data-node={n.id}
              className={`relative col-(--col) row-(--row) flex min-h-24 flex-col gap-2.5 bg-paper px-3.5 pt-3 pb-4 group-data-[carbon=canary]/diagram:bg-canary group-data-[carbon=pink]/diagram:bg-pink max-md:col-(--row) max-md:row-(--col) ${n.mine ? "border-2 border-stamp outline outline-stamp outline-offset-3" : "border border-ink"}`}
              data-mine={n.mine ? "" : undefined}
              style={{ "--col": pl.col + 1, "--row": pl.row + 1 } as React.CSSProperties}
            >
              {n.note && <span className="mono text-ink-2">{n.note}</span>}
              <span className="text-[clamp(17px,1.5vw,24px)] leading-[1.1] font-semibold tracking-[-0.02em]">{n.label}</span>
              {n.mine && (
                <span className="stamp absolute -top-3.5 -right-2.5 bg-(--knock) px-2 py-[3px] text-[11px]" style={{ "--rot": "6deg" } as React.CSSProperties}>
                  My part
                </span>
              )}
            </div>
          );
        })}
      </div>

      <p className="mono mt-[clamp(40px,5vw,72px)] max-w-[70ch] text-ink-2">{d.caption}</p>
    </section>
  );
}
