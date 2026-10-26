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

// About, as a personnel file: a paper sheet laid onto the black desk with a
// perforated top edge. The ledger rows and rules print in as you reach them.
export default function About() {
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
      id="about"
      className="bg-sys px-page pt-[clamp(24px,4vw,56px)] pb-[clamp(80px,10vw,140px)]"
      aria-labelledby="about-title"
      data-section="About"
    >
      {/* A sheet on the desk: perforated top edge, punched holes at the margin. */}
      <div
        className="paper-surface relative px-[clamp(20px,4vw,72px)] pt-[clamp(40px,5vw,80px)] pb-[clamp(48px,6vw,96px)] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] perforated-top"
        data-zone="paper"
      >
        <header className="mb-[clamp(48px,6vw,96px)] grid gap-[18px]" data-block>
          <p className="mono flex justify-between text-ink-2" data-rise>
            <span>About</span>
            <span>Personnel file · NTZ-01</span>
          </p>
          <span className={RULE} data-rule />
          <h2
            id="about-title"
            className="max-w-[14ch] text-[clamp(40px,6.4vw,108px)] leading-[0.92] font-semibold tracking-[-0.05em] text-balance"
            data-rise
          >
            From the interface to the server it talks to.
          </h2>
        </header>

        <div className="grid grid-cols-[minmax(0,4fr)_minmax(0,8fr)] items-start gap-[clamp(32px,5vw,96px)] max-lg:grid-cols-[1fr]">
          {/* Side card */}
          <aside className="sticky top-[calc(var(--spacing-nav)+24px)] grid gap-6 max-lg:relative max-lg:top-auto" data-block>
            <dl className="grid border border-ink px-4 py-1">
              {[
                ["Name", person.name],
                ["Role", person.title],
                ["Based in", person.location],
                ["Time zone", person.utcOffset],
                ["Status", person.availability],
              ].map(([k, v]) => (
                <div key={k} className="group/row relative grid grid-cols-[96px_1fr] items-baseline gap-3 py-3">
                  <dt className="mono text-ink-2">
                    {k}
                    <span className={`${ROW_RULE} group-last/row:hidden`} data-rule />
                  </dt>
                  <dd className="text-[15px] leading-[1.35]">{v}</dd>
                </div>
              ))}
            </dl>
            <a
              className="inline-flex items-center gap-3.5 justify-self-start border-[1.5px] border-stamp px-[18px] py-3 font-semibold text-stamp outline outline-stamp outline-offset-3 transform-[rotate(-2deg)] [transition:background_0.25s_ease,color_0.25s_ease] hover:bg-stamp hover:text-paper focus-visible:bg-stamp focus-visible:text-paper focus-visible:outline-2"
              href={links.cv.href}
              target="_blank"
              rel="noopener"
              data-cursor="PDF ↓"
              data-magnet
            >
              <span className="mono">CV</span>
              <span>Download PDF</span>
            </a>
          </aside>

          {/* Main column */}
          <div className="grid gap-[clamp(48px,6vw,88px)]">
            <div className="grid max-w-[36ch] gap-[1em] text-[clamp(20px,1.9vw,30px)] leading-[1.32] tracking-[-0.012em]" data-block>
              {person.bio.map((p) => (
                <p key={p.slice(0, 16)} data-rise>
                  {p}
                </p>
              ))}
            </div>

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
      </div>
    </section>
  );
}
