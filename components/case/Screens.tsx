"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { reducedMotion } from "@/lib/env";
import type { Project } from "@/content/site";

const DOT = "size-2 rounded-[50%] border border-sys-faint";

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
  // Bill of lading: the evidence sits in boxed fields with corner labels.
  // Transcript: figures read as rows of a record.
  const boxed = p.artifact === "bill-of-lading";
  const label = boxed
    ? "mono absolute top-2.5 left-3.5 block text-sys-mute"
    : `mono mb-2.5 block text-sys-mute ${p.artifact === "transcript" ? "border-b border-b-sys-rule pb-2" : ""}`;
  const box = boxed ? "relative border border-sys-rule px-3.5 pt-8 pb-3.5" : "";
  const caption = handwritten ? "hand mt-2.5 origin-left text-[26px] transform-[rotate(-2deg)]" : "mono mt-3 text-sys-mute";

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
    <section
      ref={root}
      className="bg-sys px-page py-[clamp(64px,8vw,140px)] text-sys-ink"
      data-zone="system"
      data-variant={p.artifact}
      aria-labelledby={`ev-${p.slug}`}
      data-section="Evidence"
    >
      <header className="mb-[clamp(40px,5vw,80px)] grid grid-cols-12 gap-x-gutter gap-y-[18px] max-lg:grid-cols-[1fr]">
        <p className="mono col-span-full border-t border-t-sys-rule pt-3 text-sys-mute">Evidence</p>
        <h2
          id={`ev-${p.slug}`}
          className="col-[1/9] text-[clamp(40px,5.6vw,96px)] leading-[0.92] font-semibold tracking-[-0.05em] max-lg:col-span-full"
        >
          The public site
        </h2>
        <p className="mono col-[9/-1] self-end text-sys-mute max-lg:col-span-full">Captured from {host} · public pages only</p>
      </header>

      <div className="grid grid-cols-12 items-end gap-x-gutter gap-y-12 max-lg:grid-cols-[1fr]">
        {page && (
          <figure className={`col-[1/9] max-lg:col-span-full ${box}`} data-fig>
            <span className={label}>{l1}</span>
            <div className="flex h-[34px] items-center gap-1.5 border-x border-t border-sys-rule bg-sys-raised px-3" aria-hidden="true">
              <i className={DOT} />
              <i className={DOT} />
              <i className={DOT} />
              <span className="mono ml-3 text-sys-mute">{host}</span>
            </div>
            <div className="relative aspect-[16/10] overflow-clip border border-sys-rule bg-[#fff]" data-viewport>
              <Image
                data-page
                className="block h-auto w-full will-change-transform"
                src={page.src}
                width={page.width}
                height={page.height}
                alt={page.alt}
                sizes="(min-width: 1024px) 64vw, 100vw"
              />
            </div>
            <figcaption className={caption}>{page.caption}</figcaption>
          </figure>
        )}
        {mobile && (
          <figure className={`col-[9/-1] w-[min(100%,300px)] justify-self-center max-lg:col-span-full ${box}`} data-fig>
            <span className={label}>{l2}</span>
            <div className="rounded-[22px] border border-sys-rule bg-sys-raised p-2">
              <Image
                className="h-auto w-full rounded-[15px]"
                src={mobile.src}
                width={mobile.width}
                height={mobile.height}
                alt={mobile.alt}
                sizes="(min-width: 1024px) 22vw, 70vw"
              />
            </div>
            <figcaption className={caption}>{mobile.caption}</figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
