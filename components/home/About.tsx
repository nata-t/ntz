"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { reducedMotion } from "@/lib/env";
import { experience, links, person, skills } from "@/content/site";
import s from "./about.module.css";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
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
    <section ref={root} id="about" className={s.about} aria-labelledby="about-title" data-section="About">
      <div className={`paper-surface ${s.sheet}`} data-zone="paper">
        <header className={s.head} data-block>
          <p className={`mono ${s.eyebrow}`} data-rise>
            <span>About</span>
            <span>Personnel file · NTZ-01</span>
          </p>
          <span className={s.rule} data-rule />
          <h2 id="about-title" className={s.title} data-rise>
            From the interface to the server it talks to.
          </h2>
        </header>

        <div className={s.grid}>
          <aside className={s.side} data-block>
            <dl className={s.card}>
              {[
                ["Name", person.name],
                ["Role", person.title],
                ["Based in", person.location],
                ["Time zone", person.utcOffset],
                ["Status", person.availability],
              ].map(([k, v]) => (
                <div key={k} className={s.cardRow}>
                  <dt className="mono">
                    {k}
                    <span className={s.rowRule} data-rule />
                  </dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <a className={s.cv} href={links.cv.href} target="_blank" rel="noopener" data-cursor="PDF ↓" data-magnet>
              <span className="mono">CV</span>
              <span>Download PDF</span>
            </a>
          </aside>

          <div className={s.main}>
            <div className={s.bio} data-block>
              {person.bio.map((p) => (
                <p key={p.slice(0, 16)} data-rise>
                  {p}
                </p>
              ))}
            </div>

            <section className={s.block} data-block aria-labelledby="exp-title">
              <h3 id="exp-title" className={`mono ${s.blockTitle}`} data-rise>
                Experience
              </h3>
              <span className={s.rule} data-rule />
              <ol className={s.ledger}>
                {experience.map((r) => (
                  <li key={r.company} className={s.entry}>
                    <p className={`mono ${s.dates}`} data-rise>
                      {fmt(r.start)} — {r.end ? fmt(r.end) : "Now"}
                    </p>
                    <div data-rise>
                      <p className={s.company}>
                        {r.company}
                        {!r.end && <span className={`hand ${s.current}`}>current</span>}
                      </p>
                      <p className={`mono ${s.roleTitle}`}>{r.title}</p>
                    </div>
                    <p className={s.entryText} data-rise>
                      {r.summary}
                    </p>
                    <span className={s.rowRule} data-rule />
                  </li>
                ))}
              </ol>
            </section>

            <section className={s.block} data-block aria-labelledby="edu-title">
              <h3 id="edu-title" className={`mono ${s.blockTitle}`} data-rise>
                Education
              </h3>
              <span className={s.rule} data-rule />
              <div className={s.entry}>
                <p className={`mono ${s.dates}`} data-rise>
                  {person.education.years}
                </p>
                <div data-rise>
                  <p className={s.company}>{person.education.school}</p>
                  <p className={`mono ${s.roleTitle}`}>{person.education.degree}</p>
                </div>
                <p className={s.entryText} data-rise>
                  Graduated with a cumulative GPA of 3.85.
                </p>
              </div>
            </section>

            <section className={s.block} data-block aria-labelledby="stack-title">
              <h3 id="stack-title" className={`mono ${s.blockTitle}`} data-rise>
                Stack
              </h3>
              <span className={s.rule} data-rule />
              <dl className={s.skills}>
                {skills.map((g) => (
                  <div key={g.group} className={s.skill} data-rise>
                    <dt>{g.group}</dt>
                    <dd className="mono">{g.items.join(" · ")}</dd>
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
