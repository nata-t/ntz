"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { reducedMotion } from "@/lib/env";
import TLink from "@/components/transition/TLink";
import Artifact from "@/components/artifacts/Artifact";
import { pad2, projects, type Project } from "@/content/site";

// The work, as a drawer of files. Each folder sticks a little lower than
// the one before, so as you scroll they stack and their paper tabs pile up
// at staggered positions — alexfolio's stacking cards, re-cut as filing.
// Inside each folder: the paper the project replaced, and its record.
// However many folders there are, they fan out over the same 250px
// (--step) and their tabs over the same width.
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
    <section
      ref={root}
      id="work"
      className="relative bg-sys px-page pt-[clamp(64px,8vw,120px)] pb-[clamp(80px,10vw,160px)] text-sys-ink [--stick:calc(var(--spacing-nav)_+_var(--tab-h)_+_8px)] [--step:calc(250px_/_(var(--n)_-_1))] [--tab-h:38px]"
      data-zone="system"
      aria-labelledby="work-title"
      data-section="Work"
      style={{ "--n": projects.length } as React.CSSProperties}
    >
      <header className="mb-[clamp(72px,9vw,140px)] grid grid-cols-12 gap-x-gutter gap-y-7 max-lg:grid-cols-[1fr]">
        <p className="mono col-span-full flex justify-between border-t border-t-sys-rule pt-3 text-sys-mute">
          <span>Work</span>
          <span>{pad2(projects.length)} files</span>
        </p>
        <h2
          id="work-title"
          className="col-[1/10] text-[clamp(44px,7.4vw,124px)] leading-[0.9] font-semibold tracking-[-0.05em] text-balance max-lg:col-span-full"
        >
          Eight things that used to be paper.
        </h2>
        <p className="col-[10/-1] max-w-[30ch] self-end text-sys-mute max-lg:col-span-full">
          Each project starts as the paper it replaced. Open a file to see what it became.
        </p>
      </header>

      <ol className="flex flex-col gap-[clamp(48px,6vw,96px)] max-lg:gap-[calc(var(--tab-h)+40px)]">
        {projects.map((p, i) => (
          <li
            key={p.slug}
            className="sticky top-[calc(var(--stick)_+_var(--i)_*_var(--step))] h-[calc(100svh_-_var(--stick)_-_(var(--n)_-_1)_*_var(--step)_-_20px)] min-h-[460px] max-lg:relative max-lg:top-auto max-lg:h-auto max-lg:min-h-0"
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
      className="group/folder relative block h-full text-sys-ink focus-visible:outline-offset-6"
      data-cursor-frame="Open file ▸"
    >
      {/* The paper label on the folder's tab — staggered like a real drawer. */}
      <span
        className="paper-surface absolute bottom-full left-[calc(var(--tab)*77.5%/(var(--n)-1))] flex h-(--tab-h) w-[clamp(150px,15%,240px)] items-center justify-between gap-2.5 px-3.5 clip-folder-tab data-[carbon=canary]:bg-canary data-[carbon=pink]:bg-pink max-lg:left-[calc(var(--tab)*45%/(var(--n)-1))] max-xs:left-[calc(var(--tab)*30%/(var(--n)-1))] max-xs:w-[150px]"
        data-carbon={p.carbon}
        style={{ "--tab": index } as React.CSSProperties}
        aria-hidden="true"
      >
        <span className="mono">{n}</span>
        <span className="mono truncate">{p.short}</span>
      </span>

      <span className="relative grid h-full grid-cols-[minmax(0,5fr)_minmax(0,7fr)] overflow-hidden border-t border-t-[rgba(255,255,255,0.22)] bg-sys-raised max-lg:grid-cols-[1fr]">
        <span className="relative grid place-items-center overflow-hidden border-r border-r-sys-rule [--art-size:clamp(8px,min(1.15vw,1.9svh),15px)] max-lg:border-r-0 max-lg:border-b max-lg:border-b-sys-rule max-lg:px-4 max-lg:py-12 max-lg:[--art-size:clamp(8px,2.4vw,12px)]">
          <span className="block transition-[transform] duration-900 ease-out group-hover/folder:transform-[translateY(-1.5%)_rotate(-0.6deg)]" data-arrive>
            <Artifact project={p} />
          </span>
          {/* Hover: a scan bar passes over the paper. */}
          <span
            className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-scan opacity-0 shadow-scan group-hover/folder:animate-sweep group-focus-visible/folder:animate-sweep"
            aria-hidden="true"
          />
        </span>

        <span className="flex min-w-0 flex-col gap-[clamp(14px,1.6vw,22px)] p-[clamp(20px,2.4vw,36px)]">
          <span className="mono flex justify-between border-b border-b-sys-rule pb-2.5 text-sys-mute" aria-hidden="true">
            <span>File {n} / {pad2(projects.length)}</span>
            <span>{p.sector}</span>
            <span>{p.year}</span>
          </span>
          <span className="flex flex-col gap-2">
            <span className="text-[clamp(34px,4.2vw,72px)] leading-[0.92] font-semibold tracking-[-0.045em] text-balance">{p.title}</span>
            <span className="mono text-sys-mute">{p.client}</span>
          </span>
          <span className="max-w-[52ch] text-[clamp(15px,1.1vw,18px)] text-[rgba(255,255,255,0.82)]">{p.summary}</span>
          <span className="mt-auto flex gap-[clamp(24px,3vw,48px)] max-lg:mt-2">
            {p.facts.map((f) => (
              <span key={f.label} className="flex flex-col gap-1">
                <span className="text-[clamp(36px,3.6vw,60px)] leading-[0.9] font-semibold tracking-[-0.05em]">{f.value}</span>
                <span className="mono max-w-[22ch] text-sys-mute">{f.label}</span>
              </span>
            ))}
          </span>
          <span className="mono border-t border-t-sys-rule pt-2.5 text-sys-mute" aria-hidden="true">
            {p.stack.slice(0, 6).join(" · ")}
          </span>
          <span className="flex items-center justify-between" aria-hidden="true">
            <span
              className={`stamp text-[11px] ${p.confidential ? "" : "text-stamp-ink"}`}
              data-tone={p.confidential ? "paper" : undefined}
              style={{ "--rot": "-4deg" } as React.CSSProperties}
            >
              {p.confidential ? "Confidential" : "Live"}
            </span>
            <span className="mono inline-flex gap-2 transition-[gap] duration-400 ease-out group-hover/folder:gap-4 group-hover/folder:text-scan">
              Open file <span aria-hidden="true">→</span>
            </span>
          </span>
        </span>
        <span className="pointer-events-none absolute inset-0 bg-sys opacity-0" data-shade aria-hidden="true" />
      </span>
    </TLink>
  );
}
