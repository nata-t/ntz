"use client";

import { useMemo, useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { reducedMotion } from "@/lib/env";
import type { Project } from "@/content/site";
import s from "./facts.module.css";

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
    <section ref={root} className={s.facts} data-zone="system" data-variant={variant} aria-label="Scale" data-section="Scale">
      {variant === "queue" && (
        <div className={s.board} role="img" aria-label="Now serving: 6 smart branches, plus the head office">
          <p className={`mono ${s.boardLabel}`}>Now serving</p>
          <div className={s.counter} aria-hidden="true">
            {[0, 1].map((r) => (
              <span key={r} className={s.digit}>
                {/* Rest on the final count; the scroll animation starts from 00. */}
                <span className={s.reel} data-reel style={{ transform: `translateY(-${[0, 6][r]! * 10}%)` }}>
                  {Array.from({ length: 10 }, (_, d) => (
                    <span key={d}>{d}</span>
                  ))}
                </span>
              </span>
            ))}
            <span className={s.plus}>+HQ</span>
          </div>
          <p className={`mono ${s.boardLabel}`}>Smart branches live · Commercial Bank of Ethiopia</p>
        </div>
      )}

      {variant === "wave" && (
        <div className={s.wave} aria-hidden="true">
          {bars.map((h, i) => (
            <span key={i} className={s.bar} data-bar style={{ "--h": h } as React.CSSProperties} />
          ))}
        </div>
      )}

      <dl className={s.list}>
        {p.facts.map((f) => (
          <div key={f.label} className={s.fact}>
            <dt className={`mono ${s.label}`}>{f.label}</dt>
            <dd className={s.mask}>
              <span className={s.value} data-value>
                {f.value}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
