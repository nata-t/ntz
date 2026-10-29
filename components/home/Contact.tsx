"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { reducedMotion } from "@/lib/env";
import { scrollToTarget } from "@/lib/lenis";
import { clock } from "@/lib/time";
import Marquee from "@/components/ui/Marquee";
import Countdown from "@/components/home/Countdown";
import { links, person } from "@/content/site";

const ROW = "border-b border-b-sys-rule";
const ROW_MASK = "block overflow-clip";
// Phones: key and action share the top line so the value gets the full
// width — the email address must never break.
const ROW_INNER = [
  "grid grid-cols-[110px_minmax(0,1fr)_auto] items-center gap-gutter py-[clamp(14px,1.6vw,22px)]",
  "max-phone:grid-cols-[1fr_auto] max-phone:gap-y-0.5 max-phone:[grid-template-areas:'key_action'_'value_value']",
].join(" ");
const KEY = "mono text-sys-mute max-phone:[grid-area:key]";
const VALUE = [
  "justify-self-start text-left text-[clamp(18px,2.6vw,42px)] leading-[1.1] font-medium tracking-[-0.03em] wrap-anywhere",
  "bg-[linear-gradient(var(--color-stamp-ink),var(--color-stamp-ink))] bg-size-[0%_2px] bg-position-[0_100%] bg-no-repeat",
  "transition-[background-size] duration-500 ease-out hover:bg-size-[100%_2px] focus-visible:bg-size-[100%_2px]",
  "max-phone:[grid-area:value] max-phone:text-[min(5.2vw,26px)] max-phone:whitespace-nowrap max-phone:wrap-normal",
].join(" ");
const ACTIONS = "inline-flex items-center gap-4 max-phone:[grid-area:action]";
const ACTION = "mono py-2 text-sys-mute";

// Your turn: the closing marquee and a blank record whose fields are the
// ways to reach Natnael. Selecting the email copies it and stamps COPIED.
export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const stampRef = useRef<HTMLSpanElement>(null);
  const [copied, setCopied] = useState(false);
  const [time, setTime] = useState("--:--");

  useEffect(() => {
    const tick = () => setTime(clock());
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      const q = gsap.utils.selector(root);
      gsap.set(q("[data-row]"), { yPercent: 100 });
      ScrollTrigger.create({
        trigger: q("[data-rows]")[0],
        start: "top 85%",
        once: true,
        onEnter: () => gsap.to(q("[data-row]"), { yPercent: 0, duration: 1, ease: "expo.out", stagger: 0.07 }),
      });
    },
    { scope: root },
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email.label);
      setCopied(true);
      const el = stampRef.current;
      if (el && !reducedMotion()) {
        gsap.fromTo(
          el,
          { autoAlpha: 0, scale: 1.35, rotation: -12 },
          { autoAlpha: 1, scale: 1, rotation: -6, duration: 0.16, ease: "power4.out" },
        );
      }
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = links.email.href;
    }
  };

  return (
    <section
      ref={root}
      id="contact"
      className="relative overflow-clip bg-sys pt-[clamp(56px,8vw,120px)] text-sys-ink"
      data-zone="system"
      aria-labelledby="contact-title"
      data-section="Contact"
    >
      <div className="border-b border-b-sys-rule pb-[0.06em] text-[clamp(88px,17vw,300px)] leading-[0.86] font-semibold tracking-[-0.05em] text-sys-ink">
        <Marquee text="Let's build it —" speed={22} />
      </div>

      <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-[clamp(32px,5vw,96px)] px-page py-[clamp(56px,7vw,112px)] max-lg:grid-cols-[1fr]">
        <div className="grid gap-5 [align-content:start]">
          <h2
            id="contact-title"
            className="max-w-[14ch] text-[clamp(32px,3.6vw,60px)] leading-[0.98] font-semibold tracking-[-0.04em] text-balance"
          >
            Have a system that still runs on paper?
          </h2>
          <p className="max-w-[34ch] text-sys-mute">{person.availability}.</p>
          <Countdown />
        </div>

        <ul className="border-t border-t-sys-rule" data-rows>
          <li className={ROW}>
            <span className={ROW_MASK}>
              <span className={ROW_INNER} data-row>
                <span className={KEY}>Email</span>
                <button type="button" className={VALUE} onClick={copy} data-cursor={copied ? "Copied" : "Copy"}>
                  {links.email.label}
                </button>
                <span className={ACTIONS}>
                  <span
                    ref={stampRef}
                    className="stamp invisible text-stamp-ink data-shown:visible"
                    data-shown={copied ? "" : undefined}
                    aria-live="polite"
                  >
                    {copied ? "Copied" : ""}
                  </span>
                  <a className={`${ACTION} hover:text-sys-ink`} href={links.email.href} data-cursor="Write">
                    Write ↗
                  </a>
                </span>
              </span>
            </span>
          </li>
          {links.social.map((l) => (
            <li key={l.href} className={ROW}>
              <span className={ROW_MASK}>
                <span className={ROW_INNER} data-row>
                  <span className={KEY}>{l.label}</span>
                  <a className={VALUE} href={l.href} target="_blank" rel="noopener noreferrer" data-cursor="Open ↗">
                    {l.handle}
                  </a>
                  <span className={ACTIONS}>
                    <span className={ACTION} aria-hidden="true">
                      ↗
                    </span>
                  </span>
                </span>
              </span>
            </li>
          ))}
          <li className={ROW}>
            <span className={ROW_MASK}>
              <span className={ROW_INNER} data-row>
                <span className={KEY}>CV</span>
                <a className={VALUE} href={links.cv.href} target="_blank" rel="noopener" data-cursor="PDF ↓">
                  Download PDF
                </a>
                <span className={ACTIONS}>
                  <span className={ACTION} aria-hidden="true">
                    ↓
                  </span>
                </span>
              </span>
            </span>
          </li>
        </ul>
      </div>

      <footer className="mono flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-t-sys-rule px-page pt-5 pb-[calc(24px+env(safe-area-inset-bottom,0px))] text-sys-mute">
        <span>© 2026 {person.name}</span>
        <span>
          Addis Ababa <span suppressHydrationWarning>{time}</span> {person.utcOffset}
        </span>
        <span className="max-phone:hidden">Next.js · GSAP · three.js</span>
        <button type="button" className="py-2 text-sys-ink" onClick={() => scrollToTarget(0)} data-cursor="Top">
          Back to top ↑
        </button>
      </footer>
    </section>
  );
}
