"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { reducedMotion } from "@/lib/env";
import TLink from "@/components/transition/TLink";
import Artifact from "@/components/artifacts/Artifact";
import { pad2, projects, type Project } from "@/content/site";
import s from "./files.module.css";

// The work, as a drawer of files. Each folder sticks a little lower than
// the one before, so as you scroll they stack and their paper tabs pile up
// at staggered positions — alexfolio's stacking cards, re-cut as filing.
// Inside each folder: the paper the project replaced, and its record.
export default function Files() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const slots = gsap.utils.toArray<HTMLElement>("[data-slot]", root.current);
        // As the next folder slides over, the one beneath recedes.
        slots.forEach((slot, i) => {
          const next = slots[i + 1];
          const shade = slot.querySelector<HTMLElement>("[data-shade]");
          if (!next || !shade) return;
          gsap.fromTo(
            shade,
            { opacity: 0 },
            {
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: next,
                start: "top bottom",
                // Fully covered when the next folder reaches its sticky top.
                end: () => `top ${parseFloat(getComputedStyle(next).top)}px`,
                scrub: true,
              },
            },
          );
        });
      });

      // Every artifact prints onto its folder once, as it arrives.
      gsap.utils.toArray<HTMLElement>("[data-arrive]", root.current).forEach((el) => {
        gsap.set(el, { yPercent: 18, autoAlpha: 0 });
        ScrollTrigger.create({
          trigger: el,
          start: "top 88%",
          once: true,
          onEnter: () => gsap.to(el, { yPercent: 0, autoAlpha: 1, duration: 1.1, ease: "expo.out" }),
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="work" className={s.work} data-zone="system" aria-labelledby="work-title" data-section="Work">
      <header className={s.head}>
        <p className={`mono ${s.eyebrow}`}>
          <span>Work</span>
          <span>06 files</span>
        </p>
        <h2 id="work-title" className={s.title}>
          Six things that used to be paper.
        </h2>
        <p className={s.lede}>
          Each project starts as the paper it replaced. Open a file to see what it became.
        </p>
      </header>

      <ol className={s.drawer}>
        {projects.map((p, i) => (
          <li
            key={p.slug}
            className={s.slot}
            data-slot
            data-section={`${pad2(i + 1)} ${p.short}`}
            data-section-sub
            style={{ "--i": i } as React.CSSProperties}
          >
            <Folder project={p} index={i} />
          </li>
        ))}
      </ol>
    </section>
  );
}

function Folder({ project: p, index }: { project: Project; index: number }) {
  const n = pad2(index + 1);
  return (
    <TLink
      href={`/work/${p.slug}`}
      flight={p.slug}
      label={`File ${n} — ${p.title}`}
      className={s.folder}
      data-cursor-frame="Open file ▸"
    >
      <span className={s.tab} data-carbon={p.carbon} style={{ "--tab": index } as React.CSSProperties} aria-hidden="true">
        <span className="mono">{n}</span>
        <span className="mono">{p.short}</span>
      </span>

      <span className={s.body}>
        <span className={s.desk}>
          <span className={s.artifactHolder} data-arrive>
            <Artifact project={p} />
          </span>
          <span className={s.sweep} aria-hidden="true" />
        </span>

        <span className={s.meta}>
          <span className={`mono ${s.metaTop}`} aria-hidden="true">
            <span>File {n} / 06</span>
            <span>{p.sector}</span>
            <span>{p.year}</span>
          </span>
          <span className={s.titleRow}>
            <span className={s.folderTitle}>{p.title}</span>
            <span className={`mono ${s.client}`}>{p.client}</span>
          </span>
          <span className={s.summary}>{p.summary}</span>
          <span className={s.facts}>
            {p.facts.map((f) => (
              <span key={f.label} className={s.fact}>
                <span className={s.factValue}>{f.value}</span>
                <span className={`mono ${s.factLabel}`}>{f.label}</span>
              </span>
            ))}
          </span>
          <span className={`mono ${s.stack}`} aria-hidden="true">
            {p.stack.slice(0, 6).join(" · ")}
          </span>
          <span className={s.footRow} aria-hidden="true">
            <span className="stamp" data-tone={p.confidential ? "paper" : undefined} style={{ "--rot": "-4deg" } as React.CSSProperties}>
              {p.confidential ? "Confidential" : "Live"}
            </span>
            <span className={`mono ${s.open}`}>
              Open file <span aria-hidden="true">→</span>
            </span>
          </span>
        </span>
        <span className={s.shade} data-shade aria-hidden="true" />
      </span>
    </TLink>
  );
}
