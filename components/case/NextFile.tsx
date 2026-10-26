"use client";

import TLink from "@/components/transition/TLink";
import Artifact from "@/components/artifacts/Artifact";
import { pad2, projects, type Project } from "@/content/site";

// The next file peeks up from the bottom of the drawer. Opening it carries
// its paper object into the next case (bruno-arizio's continuity).
export default function NextFile({ project: p, index }: { project: Project; index: number }) {
  const n = pad2(index + 1);
  return (
    <section className="bg-sys px-page pt-[clamp(64px,8vw,120px)]" data-zone="system" aria-label="Next project" data-section="Next file">
      <TLink
        href={`/work/${p.slug}`}
        flight={p.slug}
        label={`File ${n} — ${p.title}`}
        className="group/next relative block pt-[38px] text-sys-ink"
        data-cursor-frame="Next file ▸"
      >
        <span
          className="paper-surface absolute top-0 left-0 flex h-[38px] w-[clamp(200px,22%,300px)] items-center justify-between px-4 clip-folder-tab data-[carbon=canary]:bg-canary data-[carbon=pink]:bg-pink"
          data-carbon={p.carbon}
        >
          <span className="mono">Next file</span>
          <span className="mono">
            {n} / {pad2(projects.length)}
          </span>
        </span>
        <span className="relative grid min-h-[clamp(360px,48svh,560px)] grid-cols-[minmax(0,7fr)_minmax(0,5fr)] overflow-clip border-t border-t-[rgba(255,255,255,0.22)] bg-sys-raised max-md:grid-cols-[1fr]">
          <span className="flex flex-col gap-[18px] p-[clamp(24px,3vw,48px)]">
            <span className="mono text-sys-mute">
              {p.sector} · {p.year}
            </span>
            <span className="text-[clamp(48px,7vw,132px)] leading-[0.9] font-semibold tracking-[-0.05em] text-balance">{p.title}</span>
            <span className="mono mt-auto inline-flex gap-2 transition-[gap] duration-400 ease-out group-hover/next:gap-[18px] group-hover/next:text-scan">
              Open file <span aria-hidden="true">→</span>
            </span>
          </span>
          {/* The artifact sits low, half out of the drawer, and rises on hover. */}
          <span className="relative grid items-start justify-items-center pt-[24%] [--art-size:clamp(10px,1.2vw,16px)] max-md:h-[220px] max-md:pt-0 max-md:[--art-size:10px]">
            <Artifact
              project={p}
              className="transition-[transform] duration-1000 ease-out group-hover/next:transform-[translateY(-14%)_rotate(var(--tilt,0deg))]"
            />
          </span>
        </span>
      </TLink>
    </section>
  );
}
