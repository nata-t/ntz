"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scanState } from "@/lib/scan-state";
import { pad2, type Project } from "@/content/site";

const FORM: Record<Project["artifact"], string> = {
  "queue-ticket": "Branch queue log",
  "atm-receipt": "ATM, unassisted",
  "bill-of-lading": "Service request, paper",
  transcript: "Grade report, paper",
  "company-profile": "Printed company profile",
  "thank-you-card": "Guestbook",
  "assembly-sheet": "Setup checklist", // REVIEW
  "quick-start": "CV, on paper", // REVIEW
};

// Static by default: the paper sheet, the line, the system list, stacked.
// With motion on large screens the stage pins (data-live) and the two
// layers overlap, split by the scan line (--line).
const PANE = [
  "flex flex-col gap-[clamp(24px,3vw,48px)] px-page py-[clamp(40px,5vw,80px)]",
  "group-data-live/stage:absolute group-data-live/stage:inset-0 group-data-live/stage:min-h-0 group-data-live/stage:pt-[calc(var(--spacing-nav)+24px)]",
].join(" ");

// The project's own scan: what the process was on paper, scanned into what
// was built. Pinned and scrubbed on large screens; stacked everywhere else
// and for reduced motion, with the line drawn between them.
export default function BeforeAfter({ project: p }: { project: Project }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = stage.current!;
        el.dataset.live = "";
        const set = (t: number) => {
          const h = el.offsetHeight;
          const line = t <= 0 ? -1 : t >= 1 ? h + 1 : t * h;
          el.style.setProperty("--line", `${line}px`);
          const top = el.getBoundingClientRect().top;
          scanState.lineY = t <= 0 ? -Infinity : t >= 1 ? Infinity : top + line;
        };
        set(0);
        const st = ScrollTrigger.create({
          trigger: el,
          pin: true,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 1.2)}`,
          scrub: true,
          onUpdate: (self) => set(gsap.utils.clamp(0, 1, (self.progress - 0.08) / 0.8)),
          onLeave: () => (scanState.lineY = null),
          onLeaveBack: () => (scanState.lineY = null),
        });
        return () => {
          st.kill();
          delete el.dataset.live;
          scanState.lineY = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="bg-sys" data-artifact={p.artifact} aria-labelledby={`built-${p.slug}`} data-section="Before / after">
      <div ref={stage} className="group/stage relative grid [--line:-1px] data-live:h-svh data-live:overflow-clip" data-zone="scan">
        <div
          className={`paper-surface ${PANE} relative min-h-[70svh] data-[carbon=canary]:bg-canary data-[carbon=pink]:bg-pink max-md:min-h-0`}
          data-carbon={p.carbon}
          data-zone="paper"
        >
          <div className="flex justify-between gap-4 border-b border-b-rule pb-3 text-ink-2">
            <p className="mono">Before</p>
            <p className="mono">Form: {FORM[p.artifact]}</p>
          </div>
          <p className="hand my-auto max-w-[18ch] origin-left text-[clamp(36px,5.2vw,88px)] leading-[1.08] transform-[rotate(-1.5deg)]">
            {p.before}
          </p>
          <p className="mono text-ink-2">Filed by hand · {p.client}</p>
        </div>

        {/* Stacked, the line sits still between the two. */}
        <div
          className={`${PANE} min-h-[70svh] bg-sys text-sys-ink group-not-data-live/stage:border-t-2 group-not-data-live/stage:border-t-scan group-not-data-live/stage:shadow-[0_-10px_40px_-10px_rgba(196,255,222,0.25)] group-data-live/stage:clip-above-line max-md:min-h-0`}
          data-zone="system"
        >
          <div className="flex justify-between gap-4 border-b border-b-sys-rule pb-3 text-sys-mute">
            <p className="mono">After · what I built</p>
            <p className="mono">Shipped {p.year}</p>
          </div>
          <h2 id={`built-${p.slug}`} className="sr-only">
            What I built
          </h2>
          <ol className="my-auto grid" data-variant={p.artifact === "transcript" ? "transcript" : undefined}>
            {p.built.map((b, i) => (
              <li
                key={b}
                className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-baseline gap-gutter border-b border-b-sys-rule py-[clamp(16px,1.8vw,26px)] first:border-t first:border-t-sys-rule max-md:grid-cols-[36px_minmax(0,1fr)]"
              >
                <span className="mono text-stamp-ink">{pad2(i + 1)}</span>
                <span className="max-w-[28ch] text-[clamp(24px,2.8vw,48px)] leading-[1.08] font-medium tracking-[-0.03em]">{b}</span>
                {p.artifact === "transcript" && <span className="mono text-sys-mute max-md:col-2">✓ Done</span>}
              </li>
            ))}
          </ol>
        </div>

        <div
          className="pointer-events-none absolute inset-x-0 top-(--line) z-2 hidden h-[88px] opacity-50 mix-blend-multiply dot-screen group-data-live/stage:block"
          aria-hidden="true"
        />
        <div className="absolute inset-x-0 top-(--line) z-3 -mt-px hidden h-0.5 bg-scan shadow-scan group-data-live/stage:block" aria-hidden="true">
          <span className="mono absolute right-[calc(var(--spacing-page)+48px)] bottom-2 text-[10px] text-scan">Scan</span>
        </div>
      </div>
    </section>
  );
}
