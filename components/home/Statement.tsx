"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { reducedMotion } from "@/lib/env";
import s from "./statement.module.css";

const FACTS = [
  { value: "39", label: "banks on the ATM voice-guidance rollout" },
  { value: "6+1", label: "CBE smart branches live, plus head office" },
  { value: "3 yrs", label: "shipping production software" },
];

// The thesis, right after the scan. The words fill in as you read them
// (SPYLT's scrubbed word fill); the clause that names the work lands in
// stamp red. Facts below print once.
export default function Statement() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      const q = gsap.utils.selector(root);
      const split = SplitText.create(q("[data-fill]"), { type: "words" });
      // Unread words start in a gray that still clears 3:1 on black, then
      // fill to their own color (ink, or stamp red for the named clause).
      gsap.from(split.words, {
        color: "#6f6b64",
        ease: "none",
        stagger: 0.12,
        scrollTrigger: { trigger: q("[data-fill]")[0], start: "top 78%", end: "bottom 42%", scrub: true },
      });

      const facts = q("[data-fact]");
      gsap.set(facts, { yPercent: 105 });
      ScrollTrigger.create({
        trigger: q("[data-facts]")[0],
        start: "top 85%",
        once: true,
        onEnter: () => gsap.to(facts, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.08 }),
      });
      return () => split.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className={s.statement} data-zone="system" aria-labelledby="statement-title" data-section="Statement">
      <p className={`mono ${s.eyebrow}`}>
        <span>Record 001</span>
        <span>What I do</span>
      </p>
      <h2 id="statement-title" className={s.text} data-fill>
        I build the software behind <em>Ethiopian banks, shipping lines and classrooms</em> — and the interfaces
        people use to reach it.
      </h2>
      <dl className={s.facts} data-facts>
        {FACTS.map((f) => (
          <div key={f.label} className={s.fact}>
            <dt className={`mono ${s.label}`}>{f.label}</dt>
            <dd className={s.valueMask}>
              <span className={s.value} data-fact>
                {f.value}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
