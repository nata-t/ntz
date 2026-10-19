"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { reducedMotion } from "@/lib/env";
import { scanState } from "@/lib/scan-state";
import { pad2, type Project } from "@/content/site";
import s from "./before-after.module.css";

const FORM: Record<Project["artifact"], string> = {
  "queue-ticket": "Branch queue log",
  "atm-receipt": "ATM, unassisted",
  "bill-of-lading": "Service request, paper",
  transcript: "Grade report, paper",
  "company-profile": "Printed company profile",
  "thank-you-card": "Guestbook",
};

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
    <section ref={root} className={s.section} data-artifact={p.artifact} aria-labelledby={`built-${p.slug}`} data-section="Before / after">
      <div ref={stage} className={s.stage} data-zone="scan">
        <div className={`paper-surface ${s.paper}`} data-carbon={p.carbon} data-zone="paper">
          <div className={s.paperHead}>
            <p className="mono">Before</p>
            <p className="mono">Form: {FORM[p.artifact]}</p>
          </div>
          <p className={`hand ${s.before}`}>{p.before}</p>
          <p className={`mono ${s.paperFoot}`}>Filed by hand · {p.client}</p>
        </div>

        <div className={s.system} data-zone="system">
          <div className={s.sysHead}>
            <p className="mono">After · what I built</p>
            <p className="mono">Shipped {p.year}</p>
          </div>
          <h2 id={`built-${p.slug}`} className="visually-hidden">
            What I built
          </h2>
          <ol className={s.built} data-variant={p.artifact === "transcript" ? "transcript" : undefined}>
            {p.built.map((b, i) => (
              <li key={b} className={s.item}>
                <span className={`mono ${s.idx}`}>{pad2(i + 1)}</span>
                <span className={s.itemText}>{b}</span>
                {p.artifact === "transcript" && <span className={`mono ${s.grade}`}>✓ Done</span>}
              </li>
            ))}
          </ol>
        </div>

        <div className={s.dots} aria-hidden="true" />
        <div className={s.beam} aria-hidden="true">
          <span className="mono">Scan</span>
        </div>
      </div>
    </section>
  );
}
