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
import s from "./header.module.css";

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
    <header ref={root} className={s.header} data-zone="system" data-artifact={p.artifact} data-section={`File ${n}`}>
      <div className={s.top}>
        <p className={`mono ${s.file}`} data-rise>
          File {n} / {pad2(projects.length)}
        </p>
        <TLink href="/#work" className={`mono ${s.back}`} data-cursor="Back" label="All files" data-rise>
          ← All files
        </TLink>
        <span className={s.topRule} data-rule />
      </div>

      <div className={s.desk}>
        <div ref={artifactBox} className={s.artifact} data-trifold={p.artifact === "company-profile" ? "" : undefined}>
          <Artifact project={p} />
        </div>
      </div>

      <div className={s.record}>
        <p className={`mono ${s.kicker}`} data-rise>
          {p.sector} · {p.year}
        </p>
        <h1 className={s.title} data-title>
          {p.title}
        </h1>
        <p className={s.summary} data-rise>
          {p.summary}
        </p>
        <dl className={s.caption}>
          {rows.map(([k, v]) => (
            <div key={k} className={s.captionRow}>
              <dt className="mono">
                <span data-rise>{k}</span>
                <span className={s.rowRule} data-rule />
              </dt>
              <dd data-rise>{v}</dd>
            </div>
          ))}
        </dl>
        <div className={s.status} data-rise>
          {p.url ? (
            <a href={p.url} target="_blank" rel="noopener noreferrer" className={s.live} data-cursor="Visit ↗" data-magnet>
              <span className="stamp" data-tone="paper" style={{ "--rot": "-4deg" } as React.CSSProperties}>
                Live ↗
              </span>
              <span className="mono">{new URL(p.url).host}</span>
            </a>
          ) : (
            <span className={s.live}>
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
