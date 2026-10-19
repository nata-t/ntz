"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { reducedMotion, webglAvailable } from "@/lib/env";
import { scanState } from "@/lib/scan-state";
import { stampDate } from "@/lib/time";
import { usePageEnter } from "@/components/transition/usePageEnter";
import Marquee from "@/components/ui/Marquee";
import type { PortraitState } from "@/components/gl/PortraitGL";
import { person } from "@/content/site";
import s from "./hero.module.css";

const PortraitGL = dynamic(() => import("@/components/gl/PortraitGL"), { ssr: false });
const noSubscribe = () => () => {};

const FIELDS = [
  { label: "Occupation", paper: person.title, system: "SOFTWARE ENGINEER" },
  { label: "Based in", paper: person.location, system: `ADDIS ABABA, ET · ${person.utcOffset}` },
  { label: "Works in", paper: "TypeScript, Go", system: "TYPESCRIPT · GO" },
];

// The hero is the signature moment. An intake form prints onto paper;
// scrolling drives a scan line down the pinned viewport, and everything
// above the line has become the system. The portrait is the one image:
// a halftone print below the line, a 1-bit dither above it, converted
// cell by cell by the shader at the line (DOM images when WebGL is off).
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const halftone = useRef<HTMLImageElement>(null);
  const dither = useRef<HTMLImageElement>(null);
  const paperTop = useRef<HTMLDivElement>(null);
  const marquee = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLDivElement>(null);
  const intro = useRef<gsap.core.Timeline | null>(null);
  const state = useRef<PortraitState>({
    line: -1,
    print: 1,
    photo: { x: 0, y: 0, w: 1, h: 1 },
    invalidate: () => {},
  });
  const [gl, setGl] = useState(false);
  const [glReady, setGlReady] = useState(false);
  // Today, stamped; the build date until hydration so the HTML matches.
  const date = useSyncExternalStore(noSubscribe, stampDate, () => "19 OCT 2026");

  // WebGL is an enhancement: desktop-sized, motion allowed, context
  // available. Mounted when the main thread is idle so it never competes
  // with first paint.
  useEffect(() => {
    if (reducedMotion() || !window.matchMedia("(min-width: 768px)").matches || !webglAvailable()) return;
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cic = window.cancelIdleCallback ?? window.clearTimeout;
    const id = ric(() => setGl(true), { timeout: 1500 });
    return () => cic(id);
  }, []);

  // Write the current line/print state into every layer that depends on it.
  const apply = useCallback(() => {
    const st = state.current;
    const pinEl = pin.current;
    if (!pinEl) return;
    const ph = st.photo;
    const local = st.line - ph.y;
    pinEl.style.setProperty("--line", `${st.line}px`);
    if (halftone.current) {
      halftone.current.style.clipPath = `inset(${Math.max(local, 0)}px 0 ${(1 - st.print) * ph.h}px 0)`;
    }
    if (dither.current) {
      dither.current.style.clipPath = `inset(0 0 ${Math.max(ph.h - local, 0)}px 0)`;
    }
    if (paperTop.current) paperTop.current.style.clipPath = `inset(${local}px -60vw -60vh -60vw)`;
    const mq = marquee.current;
    if (mq) {
      const top = mq.offsetTop;
      mq.style.clipPath = `inset(0 0 ${Math.max(mq.offsetHeight - (st.line - top), 0)}px 0)`;
    }
    st.invalidate();
  }, []);

  const onGlReady = useCallback(() => {
    setGlReady(true);
    apply();
  }, [apply]);

  useGSAP(
    () => {
      const reduce = reducedMotion();
      const pinEl = pin.current!;
      const st = state.current;
      const q = gsap.utils.selector(root);

      const measure = () => {
        const p = pinEl.getBoundingClientRect();
        const r = photo.current!.getBoundingClientRect();
        st.photo = { x: r.left - p.left, y: r.top - p.top, w: r.width, h: r.height };
        const mq = marquee.current;
        if (mq) {
          const y = st.photo.y + st.photo.h * 0.3 - mq.offsetHeight / 2;
          mq.style.top = `${Math.round(y)}px`;
        }
        apply();
      };
      measure();
      const ro = new ResizeObserver(measure);
      ro.observe(pinEl);

      // ── Scroll: the scan ──────────────────────────────────────
      const setLine = (t: number) => {
        const h = pinEl.offsetHeight;
        st.line = t <= 0 ? -1 : t >= 1 ? h + 1 : t * h;
        apply();
        gsap.set([beam.current, dots.current], { autoAlpha: t > 0 && t < 1 ? 1 : 0 });
        const top = pinEl.getBoundingClientRect().top;
        scanState.lineY = t <= 0 ? -Infinity : t >= 1 ? Infinity : top + st.line;
      };

      if (!reduce) {
        const mobile = window.matchMedia("(max-width: 767px)").matches;
        ScrollTrigger.create({
          trigger: root.current,
          pin: pinEl,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * (mobile ? 1.0 : 1.4))}`,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => setLine(gsap.utils.clamp(0, 1, (self.progress - 0.06) / 0.86)),
          onRefresh: (self) => {
            measure();
            setLine(gsap.utils.clamp(0, 1, (self.progress - 0.06) / 0.86));
          },
        });
      } else {
        setLine(0);
      }

      // ── Intro: the form prints ────────────────────────────────
      const fresh = document.documentElement.hasAttribute("data-intro");
      if (reduce) {
        document.documentElement.removeAttribute("data-intro");
        return () => ro.disconnect();
      }

      // aria "none": these are <p>s, where aria-label is prohibited; the split
      // is reverted once the intro finishes, restoring plain text.
      const labels = SplitText.create(q("[data-type]"), { type: "chars", aria: "none" });
      const rules = q("[data-rule]");
      const writes = q("[data-write]");
      const check = q("[data-check]");
      const stamp = q("[data-stamp]");
      const nav = fresh ? document.querySelector<HTMLElement>("header[data-intro-hide]") : null;
      const print = { p: 0 };

      gsap.set(labels.chars, { autoAlpha: 0 });
      gsap.set(rules, { scaleX: 0, transformOrigin: "0% 50%" });
      gsap.set(writes, { clipPath: "inset(-40% 101% -40% -6%)" });
      gsap.set(check, { scale: 0 });
      gsap.set(stamp, { autoAlpha: 0 });
      if (nav) gsap.set(nav, { autoAlpha: 0 });
      st.print = 0;
      apply();
      document.documentElement.removeAttribute("data-intro");

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: "power2.out" },
        onComplete: () => {
          try {
            sessionStorage.setItem("ntz:intro", "1");
            localStorage.setItem("ntz:seen", "1");
          } catch {}
          detach();
          labels.revert();
        },
      });
      tl.to(rules, { scaleX: 1, duration: 0.7, stagger: 0.035 }, 0)
        .to(labels.chars, { autoAlpha: 1, duration: 0.01, stagger: 0.009, ease: "none" }, 0.1)
        .to(
          print,
          {
            p: 1,
            duration: 1.7,
            ease: "power1.inOut",
            onUpdate: () => {
              st.print = print.p;
              apply();
            },
          },
          0.25,
        );
      let at = 0.45;
      writes.forEach((el) => {
        const len = el.textContent?.length ?? 8;
        const dur = Math.min(0.85, 0.18 + len * 0.032);
        tl.to(el, { clipPath: "inset(-40% -6% -40% -6%)", duration: dur, ease: "power1.inOut" }, at);
        at += dur * 0.82;
      });
      tl.to(check, { scale: 1, duration: 0.3, ease: "back.out(3)" }, at - 0.4)
        .fromTo(
          stamp,
          { autoAlpha: 0, scale: 1.35, rotation: -13 },
          { autoAlpha: 1, scale: 1, rotation: -7, duration: 0.16, ease: "power4.out" },
          Math.max(at, 2.0),
        );
      if (nav) tl.to(nav, { autoAlpha: 1, duration: 0.6 }, Math.max(at, 2.0) - 0.2);

      // Any input fast-forwards; nothing jump-cuts.
      const ff = () => tl.timeScale(Math.max(tl.timeScale(), 5));
      const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
      const detach = () => events.forEach((e) => window.removeEventListener(e, ff));
      events.forEach((e) => window.addEventListener(e, ff, { passive: true }));

      let speed = fresh ? 1 : 3;
      try {
        if (sessionStorage.getItem("ntz:intro")) speed = 3;
        else if (localStorage.getItem("ntz:seen")) speed = Math.max(speed, 1.6);
      } catch {}
      tl.timeScale(speed);
      intro.current = tl;

      return () => {
        detach();
        ro.disconnect();
        labels.revert();
        scanState.lineY = null;
      };
    },
    { scope: root },
  );

  usePageEnter(() => {
    const tl = intro.current;
    if (!tl) return;
    (document.fonts?.ready ?? Promise.resolve()).then(() => tl.play());
  });

  return (
    <section ref={root} className={s.hero} id="top" aria-label="Introduction" data-section="Form">
      <div ref={pin} className={s.pin} data-zone="scan">
        {/* Paper: the intake form */}
        <div className={`paper-surface ${s.sheet} ${s.paper}`}>
          <header className={s.head}>
            <div>
              <p className={s.formTitle} data-type data-intro-hide>
                Form NTZ-01
              </p>
              <p className="mono" data-type data-intro-hide>
                Engineer on file
              </p>
            </div>
            <p className={`mono ${s.headMid}`} data-type data-intro-hide>
              Complete in ink. Block capitals not required.
            </p>
            <div className={s.headRight}>
              <p className="mono" data-type data-intro-hide>
                Nº NTZ-2026-001
              </p>
              <p className="mono" data-type data-intro-hide>
                Page 1 / 1
              </p>
            </div>
            <span className={s.headRule} data-rule data-intro-hide />
          </header>

          <dl className={s.fields}>
            <div className={`${s.field} ${s.nameRow}`}>
              <dt className="mono" data-type data-intro-hide>
                Name
              </dt>
              <dd>
                <h1 className={`hand ${s.name}`}>
                  <span data-write data-intro-hide>
                    {person.name}
                  </span>
                  <span className="visually-hidden">, {person.title}</span>
                </h1>
                <span className={s.fieldRule} data-rule data-intro-hide />
              </dd>
            </div>
            {FIELDS.map((f) => (
              <div className={s.field} key={f.label}>
                <dt className="mono" data-type data-intro-hide>
                  {f.label}
                </dt>
                <dd>
                  <span className={`hand ${s.value}`} data-write data-intro-hide>
                    {f.paper}
                  </span>
                  <span className={s.fieldRule} data-rule data-intro-hide />
                </dd>
              </div>
            ))}
            <div className={s.field}>
              <dt className="mono" data-type data-intro-hide>
                Status
              </dt>
              <dd>
                <span className={s.box} aria-hidden="true">
                  <span data-check data-intro-hide>
                    ✓
                  </span>
                </span>
                <span className={`hand ${s.value}`} data-write data-intro-hide>
                  Available for work
                </span>
                <span className={s.fieldRule} data-rule data-intro-hide />
              </dd>
            </div>
          </dl>

          <div className={`${s.photoCell} ${s.photoFrame}`} aria-hidden="true">
            <span className="mono" data-type data-intro-hide>
              Photo
            </span>
            <span className="mono" data-type data-intro-hide>
              Attach here · 3 × 4
            </span>
          </div>

          <footer className={s.foot}>
            <p className={`hand ${s.note}`} data-write data-intro-hide>
              scroll to scan ↓
            </p>
            <div className={s.sign}>
              <span className="mono" data-type data-intro-hide>
                Signature
              </span>
              <span className={`hand ${s.signature}`} data-write data-intro-hide>
                N. Tadele
              </span>
              <span className={s.signRule} data-rule data-intro-hide />
            </div>
          </footer>
        </div>

        {/* System: the same record after the scan */}
        <div className={`${s.sheet} ${s.system}`} aria-hidden="true">
          <header className={s.head}>
            <div>
              <p className={s.formTitle}>Record 001 · Synced</p>
              <p className="mono">Software engineer, on file</p>
            </div>
            <p className={`mono ${s.headMid}`}>Source: Form NTZ-01 → scan → record</p>
            <div className={s.headRight}>
              <p className="mono">Status 200</p>
              <p className="mono" suppressHydrationWarning>
                Updated {date}
              </p>
            </div>
            <span className={s.headRule} />
          </header>
          <dl className={s.fields}>
            <div className={`${s.field} ${s.nameRow}`}>
              <dt className="mono">name</dt>
              <dd className="mono">
                &quot;{person.name}&quot;
                <span className={s.fieldRule} />
              </dd>
            </div>
            {FIELDS.map((f) => (
              <div className={s.field} key={f.label}>
                <dt className="mono">{f.label.toLowerCase().replace(" ", "_")}</dt>
                <dd className="mono">
                  {f.system}
                  <span className={s.fieldRule} />
                </dd>
              </div>
            ))}
            <div className={s.field}>
              <dt className="mono">status</dt>
              <dd className="mono">
                <span className={s.sysOk}>■</span> available = true
                <span className={s.fieldRule} />
              </dd>
            </div>
          </dl>
          <div className={`${s.photoCell} ${s.photoSys}`}>
            <span className="mono">IMG_001</span>
            <span className="mono">1-bit · ordered dither</span>
          </div>
          <footer className={s.foot}>
            <p className="mono">39 banks · 1,000s of ATMs · 6 branches + HQ</p>
            <p className={`mono ${s.sysOk}`}>● Available for work</p>
          </footer>
        </div>

        {/* The portrait, shared by both worlds */}
        <div className={s.gl} aria-hidden="true">
          {gl && <PortraitGL state={state} onReady={onGlReady} />}
        </div>
        <div className={s.overlayGrid} aria-hidden="true">
          <div ref={photo} className={`${s.photoCell} ${s.photo}`} data-gl={glReady ? "" : undefined} data-intro-hide>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={halftone} className={s.halftone} src="/portrait/halftone.png" alt="" width={787} height={1100} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={dither} className={s.dither} src="/portrait/dither.png" alt="" width={786} height={1098} />
          </div>
          <div ref={paperTop} className={`${s.photoCell} ${s.paperTop}`}>
            <Paperclip />
            <p className={`stamp ${s.stamp}`} data-stamp data-intro-hide>
              Received
              <br />
              <span suppressHydrationWarning>{date}</span>
            </p>
          </div>
        </div>

        <div ref={marquee} className={s.marquee} aria-hidden="true">
          <Marquee text={`${person.name} — ${person.title} —`} speed={36} />
        </div>

        <div ref={dots} className={s.dots} data-off={glReady ? "" : undefined} aria-hidden="true" />
        <div ref={beam} className={s.beam} aria-hidden="true">
          <span className="mono">Scan</span>
        </div>
      </div>
    </section>
  );
}

function Paperclip() {
  return (
    <svg className={s.clip} viewBox="0 0 40 110" aria-hidden="true">
      <path
        d="M14 30 V86 a9 9 0 0 0 18 0 V18 a13 13 0 0 0 -26 0 V80"
        fill="none"
        stroke="#8f8b84"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M14 30 V86 a9 9 0 0 0 18 0 V18 a13 13 0 0 0 -26 0 V80"
        fill="none"
        stroke="#d9d5cd"
        strokeWidth="1"
        strokeLinecap="round"
        transform="translate(-0.8 -0.8)"
      />
    </svg>
  );
}
