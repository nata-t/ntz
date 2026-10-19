"use client";

import TLink from "@/components/transition/TLink";
import Artifact from "@/components/artifacts/Artifact";
import { pad2, projects, type Project } from "@/content/site";
import s from "./next.module.css";

// The next file peeks up from the bottom of the drawer. Opening it carries
// its paper object into the next case (bruno-arizio's continuity).
export default function NextFile({ project: p, index }: { project: Project; index: number }) {
  const n = pad2(index + 1);
  return (
    <section className={s.next} data-zone="system" aria-label="Next project" data-section="Next file">
      <TLink
        href={`/work/${p.slug}`}
        flight={p.slug}
        label={`File ${n} — ${p.title}`}
        className={s.link}
        data-cursor-frame="Next file ▸"
      >
        <span className={s.tab} data-carbon={p.carbon}>
          <span className="mono">Next file</span>
          <span className="mono">
            {n} / {pad2(projects.length)}
          </span>
        </span>
        <span className={s.body}>
          <span className={s.text}>
            <span className={`mono ${s.kicker}`}>
              {p.sector} · {p.year}
            </span>
            <span className={s.title}>{p.title}</span>
            <span className={`mono ${s.open}`}>
              Open file <span aria-hidden="true">→</span>
            </span>
          </span>
          <span className={s.peek}>
            <Artifact project={p} />
          </span>
        </span>
      </TLink>
    </section>
  );
}
