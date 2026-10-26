"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { reducedMotion } from "@/lib/env";
import { typeset } from "@/lib/typeset";
import TLink from "@/components/transition/TLink";
import { useTransition } from "@/components/transition/TransitionProvider";
import { usePageEnter } from "@/components/transition/usePageEnter";
import Artifact from "@/components/artifacts/Artifact";
import ReadAloud from "./ReadAloud";
import { pad2, projects, type Project } from "@/content/site";

// The case opens on the paper object. Arriving from the home page, that
// object is the same one you clicked: it flies here across the transition
// and lands on this desk. The record beside it typesets in.
export default function CaseHeader({ project: p, index }: { project: Project; index: number }) {
  const root = useRef<HTMLElement>(null);
  const artifactBox = useRef<HTMLDivElement>(null);
  const flying = useRef(false);
  const enter = useRef<gsap.core.Timeline | null>(null);
  const { claimFlight } = useTransition();

  // Before paint: if the artifact is flying in, hide ours and give the
  // transition its landing spot.
  useLayoutEffect(() => {
    const el = artifactBox.current?.querySelector<HTMLElement>("[data-flight]");
    if (el) flying.current = claimFlight(p.slug, el);
  }, [claimFlight, p.slug]);

  useGSAP(
    () => {
      document.documentElement.removeAttribute("data-intro");
      if (reducedMotion()) {
        root.current?.querySelector("[data-trifold]")?.setAttribute("data-open", "");
        return;
      }
      const q = gsap.utils.selector(root);
      const title = q("[data-title]")[0]!;
      const { split, tl: titleTl } = typeset(title);
      titleTl.pause();
      gsap.set(q("[data-rule]"), { scaleX: 0, transformOrigin: "0% 50%" });
      gsap.set(q("[data-rise]"), { yPercent: 60, autoAlpha: 0 });
      if (!flying.current) gsap.set(artifactBox.current, { yPercent: 12, autoAlpha: 0 });

      const tl = gsap.timeline({ paused: true });
      tl.add(titleTl.play(), 0.15)
        .to(q("[data-rule]"), { scaleX: 1, duration: 0.9, ease: "power2.out", stagger: 0.06 }, 0.2)
        .to(q("[data-rise]"), { yPercent: 0, autoAlpha: 1, duration: 1, ease: "expo.out", stagger: 0.05 }, 0.3);
      if (!flying.current) tl.to(artifactBox.current, { yPercent: 0, autoAlpha: 1, duration: 1.3, ease: "expo.out" }, 0);
      // The company profile unfolds once it's on the desk.
      tl.call(() => root.current?.querySelector("[data-trifold]")?.setAttribute("data-open", ""), undefined, 1.1);
      enter.current = tl;
      return () => split.revert();
    },
    { scope: root },
  );

  usePageEnter(() => {
    const tl = enter.current;
    if (!tl) return;
    (document.fonts?.ready ?? Promise.resolve()).then(() => tl.play());
  });

  const n = pad2(index + 1);
  const rows: [string, string][] = [
    ["Client", p.client],
    ["Year", String(p.year)],
    ["Sector", p.sector],
    ["My role", p.role],
  ];

  return (
    <header
      ref={root}
      className="relative grid min-h-svh grid-cols-12 grid-rows-[auto_1fr] gap-x-gutter bg-sys px-page pt-[calc(var(--spacing-nav)+16px)] pb-[clamp(40px,5vw,72px)] text-sys-ink max-lg:min-h-0 max-lg:grid-cols-[1fr]"
      data-zone="system"
      data-artifact={p.artifact}
      data-section={`File ${n}`}
    >
      <div className="relative col-span-full flex items-baseline justify-between pb-3 text-sys-mute">
        <p className="mono" data-rise>
          File {n} / {pad2(projects.length)}
        </p>
        <TLink href="/#work" className="mono py-1.5 text-sys-ink" data-cursor="Back" label="All files" data-rise>
          ← All files
        </TLink>
        <span className="absolute inset-x-0 bottom-0 h-px bg-sys-rule" data-rule />
      </div>

      <div className="col-[1/6] grid place-items-center py-[clamp(32px,4vw,64px)] [--art-size:clamp(10px,min(1.45vw,2.5svh),19px)] max-lg:col-span-full max-lg:pt-12 max-lg:pb-6 max-lg:[--art-size:clamp(9px,2.6vw,14px)]">
        <div ref={artifactBox} className="block" data-trifold={p.artifact === "company-profile" ? "" : undefined}>
          <Artifact project={p} />
        </div>
      </div>

      <div className="col-[6/-1] flex min-w-0 flex-col justify-end gap-[clamp(18px,2vw,28px)] pt-[clamp(32px,4vw,64px)] max-lg:col-span-full">
        <p className="mono text-sys-mute" data-rise>
          {p.sector} · {p.year}
        </p>
        <h1 className="text-[clamp(52px,7.6vw,148px)] leading-[0.9] font-semibold tracking-[-0.05em] text-balance wrap-anywhere" data-title>
          {p.title}
        </h1>
        <p className="max-w-[38ch] text-[clamp(18px,1.5vw,24px)] leading-[1.35] text-[rgba(255,255,255,0.86)]" data-rise>
          {p.summary}
        </p>
        <dl className="grid grid-cols-2 gap-x-gutter max-lg:grid-cols-[1fr]">
          {rows.map(([k, v]) => (
            <div key={k} className="relative grid grid-cols-[96px_minmax(0,1fr)] items-baseline gap-3 py-3">
              <dt className="mono text-sys-mute">
                <span className="inline-block" data-rise>
                  {k}
                </span>
                <span className="absolute inset-x-0 top-0 h-px bg-sys-rule" data-rule />
              </dt>
              <dd className="text-[15px] leading-[1.35]" data-rise>
                {v}
              </dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4" data-rise>
          {p.url ? (
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group/live inline-flex items-center gap-4 text-sys-mute"
              data-cursor="Visit ↗"
              data-magnet
            >
              <span className="stamp group-hover/live:text-stamp-ink" data-tone="paper" style={{ "--rot": "-4deg" } as React.CSSProperties}>
                Live ↗
              </span>
              <span className="mono">{new URL(p.url).host}</span>
            </a>
          ) : (
            <span className="inline-flex items-center gap-4 text-sys-mute">
              <span className="stamp" data-tone="paper" style={{ "--rot": "-4deg" } as React.CSSProperties}>
                Confidential
              </span>
              <span className="mono">Internal system · shown as architecture</span>
            </span>
          )}
          {p.artifact === "atm-receipt" && <ReadAloud project={p} />}
        </div>
      </div>
    </header>
  );
}
