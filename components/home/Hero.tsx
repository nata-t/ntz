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

const PortraitGL = dynamic(() => import("@/components/gl/PortraitGL"), { ssr: false });
const noSubscribe = () => () => {};

// Every layer uses the same grid with fixed row heights, so the paper form
// and the system record line up exactly and the scan reads as a conversion
// of one document rather than a wipe between two.
const PIN = [
  "relative h-svh min-h-[600px] overflow-clip bg-paper [--line:-1px]",
  "[--head-h:76px] [--foot-h:84px] [--name-h:clamp(84px,9.4vw,148px)] [--row-h:clamp(46px,4.6vw,64px)]",
  "[--fields-h:calc(var(--name-h)_+_4_*_var(--row-h))]",
  "stacked:[--head-h:64px] stacked:[--foot-h:64px] stacked:[--name-h:clamp(64px,12vw,96px)] stacked:[--row-h:clamp(38px,6vw,52px)]",
].join(" ");
const SHEET = [
  "absolute inset-0 grid grid-cols-12 grid-rows-[var(--head-h)_minmax(0,1fr)_var(--foot-h)] gap-x-gutter px-page pt-[calc(var(--spacing-nav)+4px)] pb-page",
  "stacked:grid-cols-6 stacked:grid-rows-[var(--head-h)_minmax(0,1fr)_var(--fields-h)_var(--foot-h)] stacked:gap-y-3",
].join(" ");

// Document head
const HEAD = "relative col-span-full row-1 grid grid-cols-[1fr_auto_1fr] items-start gap-gutter pt-3 stacked:grid-cols-[1fr_1fr]";
const FORM_TITLE = "text-[15px] leading-[1.3] font-bold tracking-[-0.01em] uppercase";
const HEAD_MID = "mono max-w-[34ch] text-center opacity-62 stacked:hidden";
const HEAD_RULE = "absolute inset-x-0 bottom-2.5 h-px bg-current opacity-22";

// Fields
const FIELD_LIST = "col-[1/8] row-2 flex flex-col self-center stacked:col-span-full stacked:row-3 stacked:self-end";
const FIELD = "relative grid grid-cols-[clamp(104px,20%,180px)_minmax(0,1fr)] items-end stacked:grid-cols-[84px_minmax(0,1fr)]";
const LABEL = "mono pb-3 opacity-62";
const ENTRY = "relative flex h-full min-w-0 items-end gap-[0.4em]";
const SYS_ENTRY = `mono ${ENTRY} pb-3 text-[clamp(13px,1.15vw,17px)] tracking-[0.04em]`;
const FIELD_RULE = "absolute inset-x-0 bottom-0 h-px bg-current opacity-20";
const VALUE = "hand text-[clamp(24px,2.6vw,42px)] leading-none whitespace-nowrap stacked:text-[clamp(20px,5.4vw,32px)]";

// The photo cell sits in the same place in every layer.
const PHOTO_CELL =
  "relative col-[8/13] row-2 aspect-[787/1100] h-full max-w-full self-stretch justify-self-end stacked:col-span-full stacked:justify-self-center";
const PHOTO_IMG = "absolute inset-0 size-full object-cover object-bottom group-data-gl/photo:invisible";

const FOOT = "col-span-full row-3 flex items-end justify-between gap-gutter stacked:row-4";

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
    <section ref={root} className="relative" id="top" aria-label="Introduction" data-section="Form">
      <div ref={pin} className={PIN} data-zone="scan">
        {/* Paper: the intake form */}
        <div className={`paper-surface ${SHEET} z-1`}>
          <header className={HEAD}>
            <div>
              <p className={FORM_TITLE} data-type data-intro-hide>
                Form NTZ-01
              </p>
              <p className="mono" data-type data-intro-hide>
                Engineer on file
              </p>
            </div>
            <p className={HEAD_MID} data-type data-intro-hide>
              Complete in ink. Block capitals not required.
            </p>
            <div className="text-right">
              <p className="mono" data-type data-intro-hide>
                Nº NTZ-2026-001
              </p>
              <p className="mono max-xs:hidden" data-type data-intro-hide>
                Page 1 / 1
              </p>
            </div>
            <span className={HEAD_RULE} data-rule data-intro-hide />
          </header>

          <dl className={FIELD_LIST}>
            <div className={`${FIELD} h-(--name-h)`}>
              <dt className={LABEL} data-type data-intro-hide>
                Name
              </dt>
              <dd className={`${ENTRY} pb-2`}>
                <h1 className="hand -mb-[0.04em] text-[clamp(48px,6.4vw,108px)] leading-[0.95] whitespace-nowrap stacked:text-[min(8.4vw,76px)]">
                  <span data-write data-intro-hide>
                    {person.name}
                  </span>
                  <span className="sr-only">, {person.title}</span>
                </h1>
                <span className={FIELD_RULE} data-rule data-intro-hide />
              </dd>
            </div>
            {FIELDS.map((f) => (
              <div className={`${FIELD} h-(--row-h)`} key={f.label}>
                <dt className={LABEL} data-type data-intro-hide>
                  {f.label}
                </dt>
                <dd className={`${ENTRY} pb-2`}>
                  <span className={VALUE} data-write data-intro-hide>
                    {f.paper}
                  </span>
                  <span className={FIELD_RULE} data-rule data-intro-hide />
                </dd>
              </div>
            ))}
            <div className={`${FIELD} h-(--row-h)`}>
              <dt className={LABEL} data-type data-intro-hide>
                Status
              </dt>
              <dd className={`${ENTRY} pb-2`}>
                <span
                  className="mb-[0.08em] inline-grid size-[0.9em] flex-none place-items-center border-[1.5px] border-ink font-hand text-[clamp(24px,2.6vw,42px)] leading-none text-ballpoint stacked:text-[clamp(20px,5.4vw,32px)]"
                  aria-hidden="true"
                >
                  <span className="block origin-[30%_70%]" data-check data-intro-hide>
                    ✓
                  </span>
                </span>
                <span className={VALUE} data-write data-intro-hide>
                  Available for work
                </span>
                <span className={FIELD_RULE} data-rule data-intro-hide />
              </dd>
            </div>
          </dl>

          <div className={`${PHOTO_CELL} border border-dashed border-[rgba(23,22,20,0.45)]`} aria-hidden="true">
            <span className="mono absolute top-2 left-2.5 text-[10px]" data-type data-intro-hide>
              Photo
            </span>
            <span className="mono absolute bottom-2 left-2.5 text-[10px] opacity-60" data-type data-intro-hide>
              Attach here · 3 × 4
            </span>
          </div>

          <footer className={FOOT}>
            <p className="hand origin-bottom-left text-[clamp(22px,2vw,30px)] transform-[rotate(-2deg)] motion-reduce:hidden" data-write data-intro-hide>
              scroll to scan ↓
            </p>
            <div className="relative grid min-w-[min(340px,40vw)] grid-cols-[auto_auto] items-end gap-4 pb-1.5 stacked:min-w-0">
              <span className="mono pb-1 opacity-62 max-xs:hidden" data-type data-intro-hide>
                Signature
              </span>
              <span className="hand justify-self-end text-[clamp(26px,2.4vw,36px)] leading-none transform-[rotate(-3deg)]" data-write data-intro-hide>
                N. Tadele
              </span>
              <span className="absolute inset-x-0 bottom-0 h-px bg-ink opacity-40" data-rule data-intro-hide />
            </div>
          </footer>
        </div>

        {/* System: the same record after the scan */}
        <div className={`${SHEET} z-2 bg-sys text-sys-ink clip-above-line motion-reduce:hidden`} aria-hidden="true">
          <header className={HEAD}>
            <div>
              <p className={FORM_TITLE}>Record 001 · Synced</p>
              <p className="mono">Software engineer, on file</p>
            </div>
            <p className={HEAD_MID}>Source: Form NTZ-01 → scan → record</p>
            <div className="text-right">
              <p className="mono">Status 200</p>
              <p className="mono max-xs:hidden" suppressHydrationWarning>
                Updated {date}
              </p>
            </div>
            <span className={HEAD_RULE} />
          </header>
          <dl className={FIELD_LIST}>
            <div className={`${FIELD} h-(--name-h)`}>
              <dt className={`${LABEL} lowercase`}>name</dt>
              <dd className={SYS_ENTRY}>
                &quot;{person.name}&quot;
                <span className={FIELD_RULE} />
              </dd>
            </div>
            {FIELDS.map((f) => (
              <div className={`${FIELD} h-(--row-h)`} key={f.label}>
                <dt className={`${LABEL} lowercase`}>{f.label.toLowerCase().replace(" ", "_")}</dt>
                <dd className={SYS_ENTRY}>
                  {f.system}
                  <span className={FIELD_RULE} />
                </dd>
              </div>
            ))}
            <div className={`${FIELD} h-(--row-h)`}>
              <dt className={`${LABEL} lowercase`}>status</dt>
              <dd className={SYS_ENTRY}>
                <span className="text-stamp-ink">■</span> available = true
                <span className={FIELD_RULE} />
              </dd>
            </div>
          </dl>
          <div className={`${PHOTO_CELL} border border-sys-rule`}>
            <span className="mono absolute top-2 left-2.5 text-[10px]">IMG_001</span>
            <span className="mono absolute bottom-2 left-2.5 text-[10px] opacity-60">1-bit · ordered dither</span>
          </div>
          <footer className={FOOT}>
            <p className="mono opacity-62">39 banks · 1,000s of ATMs · 6 branches + HQ</p>
            <p className="mono text-stamp-ink">● Available for work</p>
          </footer>
        </div>

        {/* The portrait, shared by both worlds */}
        <div className="pointer-events-none absolute inset-0 z-3" aria-hidden="true">
          {gl && <PortraitGL state={state} onReady={onGlReady} />}
        </div>
        <div className={`${SHEET} pointer-events-none z-4`} aria-hidden="true">
          <div ref={photo} className={`${PHOTO_CELL} group/photo`} data-gl={glReady ? "" : undefined} data-intro-hide>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={halftone} className={PHOTO_IMG} src="/portrait/halftone.png" alt="" width={787} height={1100} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={dither} className={`${PHOTO_IMG} [image-rendering:pixelated]`} src="/portrait/dither.png" alt="" width={786} height={1098} />
          </div>
          <div ref={paperTop} className={`${PHOTO_CELL} z-1`}>
            <Paperclip />
            <p
              className="stamp absolute bottom-[9%] left-0 -translate-x-[38%] text-[clamp(11px,0.95vw,14px)] mix-blend-multiply [--rot:-7deg] stacked:bottom-[4%] stacked:-translate-x-[20%]"
              data-stamp
              data-intro-hide
            >
              Received
              <br />
              <span suppressHydrationWarning>{date}</span>
            </p>
          </div>
        </div>

        {/* The name, typed huge, through the portrait */}
        <div
          ref={marquee}
          className="absolute inset-x-0 top-[30%] z-5 text-[clamp(92px,16.5vw,300px)] leading-[0.86] font-semibold tracking-[-0.045em] text-sys-ink mix-blend-difference [clip-path:inset(0_0_100%_0)] stacked:text-[28vw] motion-reduce:hidden"
          aria-hidden="true"
        >
          <Marquee text={`${person.name} — ${person.title} —`} speed={36} />
        </div>

        {/* The line itself */}
        <div
          ref={dots}
          className="pointer-events-none invisible absolute inset-x-0 top-(--line) z-6 h-[88px] opacity-0 mix-blend-multiply dot-screen data-off:hidden motion-reduce:hidden"
          data-off={glReady ? "" : undefined}
          aria-hidden="true"
        />
        <div
          ref={beam}
          className="pointer-events-none invisible absolute inset-x-0 top-(--line) z-6 -mt-px h-0.5 bg-scan opacity-0 shadow-scan motion-reduce:hidden"
          aria-hidden="true"
        >
          {/* Clear of the scan rail at the window's edge. */}
          <span className="mono absolute right-[calc(var(--spacing-page)+48px)] bottom-2 text-[10px] text-scan text-shadow-[0_0_12px_rgba(196,255,222,0.6)]">
            Scan
          </span>
        </div>
      </div>
    </section>
  );
}

function Paperclip() {
  return (
    <svg
      className="absolute -top-[38px] right-[22%] w-[26px] transform-[rotate(6deg)] [filter:drop-shadow(1px_2px_1px_rgba(23,22,20,0.25))]"
      viewBox="0 0 40 110"
      aria-hidden="true"
    >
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
