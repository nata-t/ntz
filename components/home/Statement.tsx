"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { reducedMotion } from "@/lib/env";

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
    <section
      ref={root}
      className="relative grid grid-cols-12 gap-x-gutter gap-y-[clamp(56px,8vw,120px)] bg-sys px-page pt-[clamp(96px,14vw,200px)] pb-[clamp(80px,10vw,140px)] text-sys-ink"
      data-zone="system"
      aria-labelledby="statement-title"
      data-section="Statement"
    >
      <p className="mono col-span-full flex justify-between border-t border-t-sys-rule pt-3 text-sys-mute">
        <span>Record 001</span>
        <span>What I do</span>
      </p>
      <h2
        id="statement-title"
        className="col-[1/12] text-[clamp(32px,4.6vw,76px)] leading-[1.02] font-medium tracking-[-0.032em] text-balance max-md:col-span-full"
        data-fill
      >
        I build the software behind <em className="text-stamp-ink not-italic">Ethiopian banks, shipping lines and classrooms</em> — and the
        interfaces people use to reach it.
      </h2>
      <dl className="col-span-full grid grid-cols-3 gap-gutter max-md:grid-cols-[1fr] max-md:gap-7" data-facts>
        {FACTS.map((f) => (
          <div key={f.label} className="flex flex-col-reverse gap-3.5 border-t border-t-sys-rule pt-3.5">
            <dt className="mono max-w-[26ch] text-sys-mute">{f.label}</dt>
            <dd className="-mb-[0.14em] overflow-clip pb-[0.14em]">
              <span className="block text-[clamp(64px,9vw,152px)] leading-[0.86] font-semibold tracking-[-0.055em] tabular-nums" data-fact>
                {f.value}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
