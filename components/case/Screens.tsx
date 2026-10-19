"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { reducedMotion } from "@/lib/env";
import type { Project } from "@/content/site";
import s from "./screens.module.css";

const LABELS: Partial<Record<Project["artifact"], [string, string]>> = {
  "bill-of-lading": ["Box 1 · Desktop", "Box 2 · Mobile"],
  transcript: ["Exhibit A · Desktop", "Exhibit B · Mobile"],
  "company-profile": ["Panel 1 · Desktop", "Panel 2 · Mobile"],
  "thank-you-card": ["the site, on a laptop", "and on a phone"],
};

// Evidence for the public projects: the live site in a browser frame that
// scrolls through the whole home page as you scroll past it, beside the
// phone view. Captures are of the public pages only (see the captions).
export default function Screens({ project: p }: { project: Project }) {
  const root = useRef<HTMLElement>(null);
  const page = p.screens.find((x) => x.src.endsWith("page.webp"));
  const mobile = p.screens.find((x) => x.device === "mobile");
  const host = p.url ? new URL(p.url).host : "";
  const [l1, l2] = LABELS[p.artifact] ?? ["Desktop", "Mobile"];
  const handwritten = p.artifact === "thank-you-card";

  useGSAP(
    () => {
      if (reducedMotion()) return;
      const q = gsap.utils.selector(root);
      const vp = q("[data-viewport]")[0] as HTMLElement | undefined;
      const img = q("[data-page]")[0] as HTMLElement | undefined;
      if (vp && img) {
        gsap.to(img, {
          yPercent: () => -(1 - vp.clientHeight / Math.max(img.clientHeight, 1)) * 100,
          ease: "none",
          scrollTrigger: { trigger: vp, start: "top 70%", end: "bottom 15%", scrub: true, invalidateOnRefresh: true },
        });
      }
      const figs = q("[data-fig]");
      gsap.set(figs, { y: 60, autoAlpha: 0 });
      ScrollTrigger.batch(figs, {
        start: "top 85%",
        once: true,
        onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, duration: 1.1, ease: "expo.out", stagger: 0.1 }),
      });
    },
    { scope: root },
  );

  if (!page && !mobile) return null;

  return (
    <section ref={root} className={s.screens} data-zone="system" data-variant={p.artifact} aria-labelledby={`ev-${p.slug}`} data-section="Evidence">
      <header className={s.head}>
        <p className={`mono ${s.eyebrow}`}>Evidence</p>
        <h2 id={`ev-${p.slug}`} className={s.title}>
          The public site
        </h2>
        <p className={`mono ${s.note}`}>Captured from {host} · public pages only</p>
      </header>

      <div className={s.grid}>
        {page && (
          <figure className={s.browser} data-fig>
            <span className={`mono ${s.label}`}>{l1}</span>
            <div className={s.chrome} aria-hidden="true">
              <i />
              <i />
              <i />
              <span className="mono">{host}</span>
            </div>
            <div className={s.viewport} data-viewport>
              <Image
                data-page
                className={s.page}
                src={page.src}
                width={page.width}
                height={page.height}
                alt={page.alt}
                sizes="(min-width: 1024px) 64vw, 100vw"
              />
            </div>
            <figcaption className={handwritten ? `hand ${s.handCap}` : `mono ${s.cap}`}>{page.caption}</figcaption>
          </figure>
        )}
        {mobile && (
          <figure className={s.phone} data-fig>
            <span className={`mono ${s.label}`}>{l2}</span>
            <div className={s.phoneFrame}>
              <Image src={mobile.src} width={mobile.width} height={mobile.height} alt={mobile.alt} sizes="(min-width: 1024px) 22vw, 70vw" />
            </div>
            <figcaption className={handwritten ? `hand ${s.handCap}` : `mono ${s.cap}`}>{mobile.caption}</figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
