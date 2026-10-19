"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { reducedMotion } from "@/lib/env";
import { scrollToTarget } from "@/lib/lenis";
import { clock } from "@/lib/time";
import Marquee from "@/components/ui/Marquee";
import { links, person } from "@/content/site";
import s from "./contact.module.css";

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
    <section ref={root} id="contact" className={s.contact} data-zone="system" aria-labelledby="contact-title" data-section="Contact">
      <div className={s.marquee}>
        <Marquee text="Let's build it —" speed={22} />
      </div>

      <div className={s.inner}>
        <div className={s.lead}>
          <p className={`mono ${s.eyebrow}`}>Contact · your turn</p>
          <h2 id="contact-title" className={s.title}>
            Have a system that still runs on paper?
          </h2>
          <p className={s.note}>{person.availability}.</p>
        </div>

        <ul className={s.rows} data-rows>
          <li className={s.row}>
            <span className={s.rowMask}>
              <span className={s.rowInner} data-row>
                <span className={`mono ${s.key}`}>Email</span>
                <button type="button" className={s.value} onClick={copy} data-cursor={copied ? "Copied" : "Copy"}>
                  {links.email.label}
                </button>
                <span className={s.actions}>
                  <span ref={stampRef} className={`stamp ${s.copied}`} data-shown={copied ? "" : undefined} aria-live="polite">
                    {copied ? "Copied" : ""}
                  </span>
                  <a className={`mono ${s.action}`} href={links.email.href} data-cursor="Write">
                    Write ↗
                  </a>
                </span>
              </span>
            </span>
          </li>
          {links.social.map((l) => (
            <li key={l.href} className={s.row}>
              <span className={s.rowMask}>
                <span className={s.rowInner} data-row>
                  <span className={`mono ${s.key}`}>{l.label}</span>
                  <a className={s.value} href={l.href} target="_blank" rel="noopener noreferrer" data-cursor="Open ↗">
                    {l.handle}
                  </a>
                  <span className={s.actions}>
                    <span className={`mono ${s.action}`} aria-hidden="true">
                      ↗
                    </span>
                  </span>
                </span>
              </span>
            </li>
          ))}
          <li className={s.row}>
            <span className={s.rowMask}>
              <span className={s.rowInner} data-row>
                <span className={`mono ${s.key}`}>CV</span>
                <a className={s.value} href={links.cv.href} target="_blank" rel="noopener" data-cursor="PDF ↓">
                  Download PDF
                </a>
                <span className={s.actions}>
                  <span className={`mono ${s.action}`} aria-hidden="true">
                    ↓
                  </span>
                </span>
              </span>
            </span>
          </li>
        </ul>
      </div>

      <footer className={`mono ${s.footer}`}>
        <span>© 2026 {person.name}</span>
        <span>
          Addis Ababa <span suppressHydrationWarning>{time}</span> {person.utcOffset}
        </span>
        <span className={s.built}>Next.js · GSAP · three.js</span>
        <button type="button" className={s.top} onClick={() => scrollToTarget(0)} data-cursor="Top">
          Back to top ↑
        </button>
      </footer>
    </section>
  );
}
