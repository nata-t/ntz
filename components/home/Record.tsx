"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { reducedMotion } from "@/lib/env";
import { experience, links, person, skills } from "@/content/site";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const RULE = "block h-px bg-ink opacity-30";
const ROW_RULE = "absolute inset-x-0 bottom-0 h-px bg-rule";
const BLOCK = "grid gap-3.5";
const BLOCK_TITLE = "mono text-ink-2";
const ENTRY = "relative grid grid-cols-[minmax(130px,2fr)_minmax(0,4fr)_minmax(0,6fr)] items-start gap-gutter py-[18px] max-lg:grid-cols-[1fr] max-lg:gap-1.5";
const DATES = "mono pt-1.5 text-ink-2";
const COMPANY = "flex flex-wrap items-baseline gap-2.5 text-[clamp(20px,1.7vw,26px)] leading-[1.15] font-semibold tracking-[-0.02em]";
const ROLE_TITLE = "mono mt-1 text-ink-2";
const ENTRY_TEXT = "max-w-[48ch] text-[16px] text-ink-2";

const fmt = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS[(m ?? 1) - 1]} ${y}`;
};

// The record: experience, education and stack, typed onto a sheet laid on
// the black desk with a perforated top edge. Who Natnael is lives in the
// stage's About; this is the paper trail. Rows and rules print in as you
// reach them.
export default function Record() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      const q = gsap.utils.selector(root);
      gsap.set(q("[data-rule]"), { scaleX: 0, transformOrigin: "0% 50%" });
      gsap.set(q("[data-rise]"), { yPercent: 40, autoAlpha: 0 });
      q("[data-block]").forEach((block) => {
        ScrollTrigger.create({
          trigger: block,
          start: "top 86%",
          once: true,
          onEnter: () => {
            const tl = gsap.timeline();
            tl.to(block.querySelectorAll("[data-rule]"), { scaleX: 1, duration: 0.9, ease: "power2.out", stagger: 0.05 }, 0);
            tl.to(block.querySelectorAll("[data-rise]"), { yPercent: 0, autoAlpha: 1, duration: 1, ease: "expo.out", stagger: 0.06 }, 0.05);
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="record"
      className="bg-sys px-page pt-[clamp(24px,4vw,56px)] pb-[clamp(80px,10vw,140px)]"
      aria-labelledby="record-title"
      data-section="Record"
    >
      {/* A sheet on the desk: perforated top edge. */}
      <div
        className="paper-surface relative px-[clamp(20px,4vw,72px)] pt-[clamp(40px,5vw,80px)] pb-[clamp(48px,6vw,96px)] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] perforated-top"
        data-zone="paper"
      >
        <header className="mb-[clamp(48px,6vw,96px)] grid gap-[18px]" data-block>
          <p className="mono flex justify-between text-ink-2" data-rise>
            <span>Record</span>
            <span>Personnel file · NTZ-01</span>
          </p>
          <span className={RULE} data-rule />
          <div className="flex flex-wrap items-end justify-between gap-x-gutter gap-y-8">
            <h2
              id="record-title"
              className="max-w-[16ch] text-[clamp(40px,6.4vw,108px)] leading-[0.92] font-semibold tracking-[-0.05em] text-balance"
              data-rise
            >
              Experience, education and stack.
            </h2>
            <a
              className="mb-2 inline-flex items-center gap-3.5 border-[1.5px] border-stamp px-[18px] py-3 font-semibold text-stamp outline outline-stamp outline-offset-3 transform-[rotate(-2deg)] [transition:background_0.25s_ease,color_0.25s_ease] hover:bg-stamp hover:text-paper focus-visible:bg-stamp focus-visible:text-paper focus-visible:outline-2"
              href={links.cv.href}
              target="_blank"
              rel="noopener"
              data-cursor="PDF ↓"
              data-magnet
            >
              <span className="mono">CV</span>
              <span>Download PDF</span>
            </a>
          </div>
        </header>

        <div className="grid gap-[clamp(48px,6vw,88px)]">
          <section className={BLOCK} data-block aria-labelledby="exp-title">
            <h3 id="exp-title" className={BLOCK_TITLE} data-rise>
              Experience
            </h3>
            <span className={RULE} data-rule />
            <ol className="grid">
              {experience.map((r) => (
                <li key={r.company} className={ENTRY}>
                  <p className={DATES} data-rise>
                    {fmt(r.start)} — {r.end ? fmt(r.end) : "Now"}
                  </p>
                  <div data-rise>
                    <p className={COMPANY}>
                      {r.company}
                      {!r.end && <span className="hand text-[22px] font-normal transform-[rotate(-4deg)]">current</span>}
                    </p>
                    <p className={ROLE_TITLE}>{r.title}</p>
                  </div>
                  <p className={ENTRY_TEXT} data-rise>
                    {r.summary}
                  </p>
                  <span className={ROW_RULE} data-rule />
                </li>
              ))}
            </ol>
          </section>

          <section className={BLOCK} data-block aria-labelledby="edu-title">
            <h3 id="edu-title" className={BLOCK_TITLE} data-rise>
              Education
            </h3>
            <span className={RULE} data-rule />
            <div className={ENTRY}>
              <p className={DATES} data-rise>
                {person.education.years}
              </p>
              <div data-rise>
                <p className={COMPANY}>{person.education.school}</p>
                <p className={ROLE_TITLE}>{person.education.degree}</p>
              </div>
              <p className={ENTRY_TEXT} data-rise>
                Graduated with a cumulative GPA of 3.85.
              </p>
            </div>
          </section>

          <section className={BLOCK} data-block aria-labelledby="stack-title">
            <h3 id="stack-title" className={BLOCK_TITLE} data-rise>
              Stack
            </h3>
            <span className={RULE} data-rule />
            <dl className="grid">
              {skills.map((g) => (
                <div
                  key={g.group}
                  className="grid grid-cols-[minmax(130px,2fr)_minmax(0,10fr)] items-baseline gap-gutter border-b border-b-rule py-3.5 max-lg:grid-cols-[1fr] max-lg:gap-1"
                  data-rise
                >
                  <dt className="text-[17px] font-semibold">{g.group}</dt>
                  <dd className="mono leading-[1.8]">{g.items.join(" · ")}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </section>
  );
}
