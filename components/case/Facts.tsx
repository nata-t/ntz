"use client";

import { useMemo, useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { reducedMotion } from "@/lib/env";
import type { Project } from "@/content/site";

// Scale, at display size. Two projects get their own instrument:
//   Smart Branch    a queue display: the counter rolls up to 06 as you scroll
//   Voice Guidance  the voice itself: a waveform drawn by the scroll
export default function Facts({ project: p }: { project: Project }) {
  const root = useRef<HTMLElement>(null);
  const variant = p.artifact === "queue-ticket" ? "queue" : p.artifact === "atm-receipt" ? "wave" : "plain";

  // A deterministic waveform: speech-like bursts and pauses.
  const bars = useMemo(() => {
    const out: number[] = [];
    let seed = 7;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 120; i++) {
      const word = Math.sin(i * 0.21) * 0.5 + 0.5;
      const pause = i % 23 > 19 ? 0.08 : 1;
      out.push(Math.max(0.06, (0.25 + rnd() * 0.75) * word * pause));
    }
    // Fixed precision: server and client Math.sin can differ in the last digits.
    return out.map((h) => h.toFixed(3));
  }, []);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      const q = gsap.utils.selector(root);

      const values = q("[data-value]");
      gsap.set(values, { yPercent: 105 });
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 75%",
        once: true,
        onEnter: () => gsap.to(values, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.08 }),
      });

      if (variant === "queue") {
        // Two digit reels roll from 00 to 06.
        const reels = q("[data-reel]");
        const target = [0, 6];
        reels.forEach((reel, i) => {
          // Drop the static resting offset so it isn't parsed into y and
          // stacked under yPercent.
          gsap.set(reel, { y: 0, yPercent: 0 });
          gsap.fromTo(
            reel,
            { yPercent: 0 },
            {
              yPercent: -(target[i]! * 10),
              ease: "none",
              scrollTrigger: { trigger: root.current, start: "top 70%", end: "center 45%", scrub: true },
            },
          );
        });
      }

      if (variant === "wave") {
        gsap.fromTo(
          q("[data-bar]"),
          { scaleY: 0.04 },
          {
            scaleY: 1,
            ease: "none",
            stagger: { each: 0.02, from: "start" },
            scrollTrigger: { trigger: root.current, start: "top 80%", end: "bottom 60%", scrub: true },
          },
        );
      }
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative grid gap-[clamp(48px,6vw,96px)] bg-sys px-page py-[clamp(80px,10vw,160px)] text-sys-ink"
      data-zone="system"
      data-variant={variant}
      aria-label="Scale"
      data-section="Scale"
    >
      {/* Queue display board */}
      {variant === "queue" && (
        <div
          className="grid justify-items-center gap-[18px] border border-sys-rule bg-sys-raised px-page py-[clamp(32px,4vw,56px)] text-center"
          role="img"
          aria-label="Now serving: 6 smart branches, plus the head office"
        >
          <p className="mono text-sys-mute">Now serving</p>
          <div className="flex items-start text-[clamp(120px,24vw,420px)] leading-none font-bold tracking-[-0.06em] tabular-nums" aria-hidden="true">
            {[0, 1].map((r) => (
              <span key={r} className="block h-[0.86em] overflow-clip">
                {/* Rest on the final count; the scroll animation starts from 00. */}
                <span className="flex flex-col leading-[0.86]" data-reel style={{ transform: `translateY(-${[0, 6][r]! * 10}%)` }}>
                  {Array.from({ length: 10 }, (_, d) => (
                    <span key={d} className="block h-[0.86em]">
                      {d}
                    </span>
                  ))}
                </span>
              </span>
            ))}
            <span className="mt-[0.25em] ml-[0.3em] text-[0.22em] tracking-[-0.02em] text-stamp-ink">+HQ</span>
          </div>
          <p className="mono text-sys-mute">Smart branches live · Commercial Bank of Ethiopia</p>
        </div>
      )}

      {/* Waveform */}
      {variant === "wave" && (
        <div className="flex h-[clamp(120px,18vw,260px)] items-center gap-[clamp(2px,0.35vw,5px)]" aria-hidden="true">
          {bars.map((h, i) => (
            <span
              key={i}
              className="h-[calc(var(--h)*100%)] flex-1 origin-center bg-sys-ink nth-[7n]:bg-stamp-ink"
              data-bar
              style={{ "--h": h } as React.CSSProperties}
            />
          ))}
        </div>
      )}

      {/* The queue variant shows its numbers on the board instead. */}
      <dl className={`grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-gutter ${variant === "queue" ? "hidden" : ""}`}>
        {p.facts.map((f) => (
          <div key={f.label} className="flex flex-col-reverse gap-3.5 border-t border-t-sys-rule pt-3.5">
            <dt className="mono text-sys-mute">{f.label}</dt>
            <dd className="-mb-[0.12em] overflow-clip pb-[0.12em]">
              <span className="block text-[clamp(88px,14vw,240px)] leading-[0.84] font-semibold tracking-[-0.06em] tabular-nums" data-value>
                {f.value}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
