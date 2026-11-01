"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { pad2, type Project } from "@/content/site";

// Scroll lengths, in viewport heights.
const INTRO = 1.8; // the title frosts, the first screen focuses, the title steps aside
const DWELL = 0.6; // a screen at rest
const MOVE = 1; // one screen hands over to the next
const GROW = 1.2; // the last screen takes the whole stage
const HOLD = 0.6; // the invitation to read on
const CURTAIN = 1; // the next section rises over it (exactly one screen)

// A screen waiting in the track, or one that has left: tipped and scaled
// enough to cover its slot at 16:10.
const TIPPED = { rotation: 5, scale: 1.15 };

// Static by default: the title, then every screen stacked with its note.
// With motion the section becomes a stage (data-live): it holds the screen
// while you scroll. The title starts at display size behind an empty frame;
// the frame frosts what's behind it and the first screen comes into focus
// there, then the title steps aside to the left. Screens slide through the
// frame one at a time, the rest of the set running past on a filmstrip
// either side of it, each with its two lines underneath. The last one grows
// to fill the stage, and the next section rises over it.
//
// Every screen is 16:10, and so is the frame. Geometry lives in CSS
// variables so the layout follows the viewport without re-measuring:
// --fw/--fh the frame, --tw/--tg a thumbnail and the gap between them,
// --grow 0→1 from frame to full stage.
const GEOMETRY = [
  "[--fw:min(100vw_-_2*var(--spacing-page),max(320px,(100svh_-_300px)*1.6))]",
  "lg:[--fw:min(54vw,(100svh_-_280px)*1.6)] [--fh:calc(var(--fw)/1.6)]",
  "[--tw:calc(var(--fw)*0.3)] [--tg:16px] [--big:clamp(64px,14vw,240px)]",
].join(" ");

export default function Screens({
  project: p,
  next,
}: {
  project: Project;
  next: string;
}) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const shots = p.screens;
  const n = shots.length;

  useGSAP(
    () => {
      const build = (desktop: boolean) => {
        const el = root.current!;
        const st = stage.current!;
        const q = gsap.utils.selector(el);
        const one = (sel: string) => q(sel)[0] as HTMLElement;
        const title = one("[data-title]");
        const kicker = one("[data-kicker]");
        const frame = one("[data-frame]");
        const glass = one("[data-glass]");
        const track = one("[data-track]");
        const panel = one("[data-panel]");
        const reel = one("[data-reel]");
        const invite = one("[data-invite]");
        const inners = q("[data-inner]");
        const thumbs = q("[data-thumbs]");
        const strips = q("[data-strip]");
        const lines = (i: number) => q(`[data-note="${i}"] [data-line]`);

        const T =
          INTRO + n * DWELL + (n - 1) * MOVE + GROW + HOLD + CURTAIN;
        el.dataset.live = "";
        // The stage holds for T screens of scroll; one more for the stage itself.
        el.style.setProperty("--steps", String(T + 1));

        // Set the title as large as one line across the stage allows.
        const fit = () => {
          st.style.removeProperty("--big");
          const size = parseFloat(getComputedStyle(title).fontSize);
          const across = st.clientWidth - 2 * title.offsetLeft;
          st.style.setProperty(
            "--big",
            `${Math.min((size * across) / title.offsetWidth, st.clientHeight * 0.3)}px`,
          );
        };
        fit();
        ScrollTrigger.addEventListener("refreshInit", fit);

        // Where the title comes to rest: above the left filmstrip on large
        // screens, just above the frame (and below the nav) on small ones.
        // It never runs under the frame.
        const room = () =>
          desktop
            ? thumbs[0]!.offsetWidth - 16 - title.offsetLeft
            : st.clientWidth - 2 * title.offsetLeft;
        const kickerScale = () => Math.min(0.8, room() / kicker.offsetWidth);
        const dockScale = () => {
          const docked = desktop
            ? gsap.utils.clamp(30, 44, window.innerWidth * 0.026)
            : 28;
          return Math.min(
            docked / parseFloat(getComputedStyle(title).fontSize),
            room() / title.offsetWidth,
          );
        };
        const dockTop = () => {
          if (desktop) {
            const bottom =
              st.clientHeight / 2 - thumbs[0]!.offsetHeight / 2 - 28;
            return (
              bottom -
              title.offsetHeight * dockScale() -
              8 -
              kicker.offsetHeight * kickerScale()
            );
          }
          const nav = parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue(
              "--spacing-nav",
            ),
          );
          // --fw on small screens, in px.
          const fw = Math.min(
            st.clientWidth - 2 * title.offsetLeft,
            Math.max(320, (st.clientHeight - 300) * 1.6),
          );
          const frameTop = st.clientHeight / 2 - fw / 1.6 / 2;
          return Math.max(
            nav + 16,
            frameTop -
              28 -
              title.offsetHeight * dockScale() -
              8 -
              kicker.offsetHeight * kickerScale(),
          );
        };

        // The resting state; the timeline starts from exactly this.
        gsap.set(inners[0]!, {
          autoAlpha: 0,
          scale: 1.15,
          filter: "blur(24px)",
        });
        gsap.set(inners.slice(1), { ...TIPPED });
        gsap.set(glass, { autoAlpha: 0 });
        gsap.set([...thumbs, panel], { autoAlpha: 0 });
        gsap.set(invite, { autoAlpha: 0, y: 24 });
        gsap.set([...lines(0), reel], { y: 0, yPercent: 0 });
        gsap.set(track, { x: 0, xPercent: 0 });
        gsap.set(strips, { x: 0, xPercent: 0 });
        for (let i = 1; i < n; i++) gsap.set(lines(i), { y: 0, yPercent: 110 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        // Every tween states where it starts. A plain .to() records its start
        // the first time it plays; after a refresh mid-scroll that can be a
        // later state, and a note scrolled away would stay on screen. Percent
        // offsets also pin x/y to 0: a transform GSAP finds already on an
        // element (after a page transition) is read back as px and would
        // stack under the percent, leaving notes half in their masks.
        const step = (
          target: gsap.TweenTarget,
          from: gsap.TweenVars,
          to: gsap.TweenVars,
          at: number,
        ) => tl.fromTo(target, from, { ...to, immediateRender: false }, at);

        // The frame frosts the title behind it, the first screen comes into
        // focus over the frosting, and the title steps aside.
        step(glass, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45 }, 0);
        step(
          inners[0]!,
          { autoAlpha: 0, scale: 1.15, filter: "blur(24px)" },
          {
            autoAlpha: 1,
            scale: 1,
            filter: "blur(0px)",
            duration: 0.85,
            ease: "power2.out",
          },
          0.25,
        );
        // Hidden behind the screen now; stop paying for the blur.
        step(glass, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.05 }, 1.1);
        step(
          title,
          { y: 0, scale: 1 },
          {
            y: () =>
              dockTop() +
              kicker.offsetHeight * kickerScale() +
              8 -
              title.offsetTop,
            scale: dockScale,
            duration: 0.9,
            ease: "power2.inOut",
          },
          0.8,
        );
        step(
          kicker,
          { y: 0, scale: 1 },
          {
            y: () => dockTop() - kicker.offsetTop,
            scale: kickerScale,
            duration: 0.9,
            ease: "power2.inOut",
          },
          0.8,
        );
        step(
          [...thumbs, panel],
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.4 },
          1.3,
        );

        // Screen to screen: the track slides one frame, the outgoing screen
        // tips away as the incoming one settles, the filmstrips advance one
        // thumbnail and the note and counter turn over.
        let t = INTRO + DWELL;
        for (let k = 0; k < n - 1; k++) {
          const e = "power2.inOut";
          step(
            track,
            { x: 0, xPercent: -100 * k },
            { x: 0, xPercent: -100 * (k + 1), duration: MOVE, ease: e },
            t,
          );
          step(
            inners[k]!,
            { rotation: 0, scale: 1 },
            { rotation: -TIPPED.rotation, scale: TIPPED.scale, duration: MOVE, ease: e },
            t,
          );
          step(
            inners[k + 1]!,
            { ...TIPPED },
            { rotation: 0, scale: 1, duration: MOVE, ease: e },
            t,
          );
          step(
            strips,
            { x: 0, xPercent: (-100 * k) / n },
            { x: 0, xPercent: (-100 * (k + 1)) / n, duration: MOVE, ease: e },
            t,
          );
          step(
            lines(k),
            { y: 0, yPercent: 0 },
            {
              y: 0,
              yPercent: -110,
              duration: 0.4,
              ease: "power2.in",
              stagger: 0.05,
            },
            t + 0.1,
          );
          step(
            lines(k + 1),
            { y: 0, yPercent: 110 },
            {
              y: 0,
              yPercent: 0,
              duration: 0.45,
              ease: "power2.out",
              stagger: 0.05,
            },
            t + 0.5,
          );
          step(
            reel,
            { y: 0, yPercent: (-100 * k) / n },
            { y: 0, yPercent: (-100 * (k + 1)) / n, duration: 0.5, ease: e },
            t + 0.25,
          );
          t += MOVE + DWELL;
        }

        // The last screen grows to fill the stage and points on.
        step(
          frame,
          { "--grow": 0 },
          { "--grow": 1, duration: GROW, ease: "power2.inOut" },
          t,
        );
        step(
          [one("[data-dash]"), title, kicker, ...thumbs, panel],
          { autoAlpha: 1 },
          { autoAlpha: 0, duration: 0.4 },
          t,
        );
        step(
          invite,
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out" },
          t + GROW - 0.2,
        );
        t += GROW + HOLD;

        // The next section rises over it; the stage sinks back and dims.
        step(
          one("[data-shade]"),
          { opacity: 0 },
          { opacity: 0.8, duration: CURTAIN },
          t,
        );
        step(invite, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.3 }, t);
        step(
          frame,
          { y: 0 },
          { y: () => -0.12 * st.clientHeight, duration: CURTAIN },
          t,
        );

        // The page below just grew by the stage's length.
        const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
        return () => {
          cancelAnimationFrame(raf);
          ScrollTrigger.removeEventListener("refreshInit", fit);
          delete el.dataset.live;
          el.style.removeProperty("--steps");
          st.style.removeProperty("--big");
        };
      };

      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => build(true),
      );
      mm.add(
        "(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)",
        () => build(false),
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  if (!n) return null;

  return (
    <section
      ref={root}
      className="relative bg-sys px-page py-[clamp(64px,8vw,140px)] text-sys-ink data-live:mb-[-100svh] data-live:h-[calc(var(--steps)*100svh)] data-live:p-0 data-live:[&+*]:relative data-live:[&+*]:z-1"
      data-zone="system"
      aria-labelledby={`screens-${p.slug}`}
      data-section="Screens"
    >
      <div
        ref={stage}
        className={`live:sticky live:top-0 live:h-svh live:overflow-clip ${GEOMETRY}`}
      >
        <h2
          id={`screens-${p.slug}`}
          className="mb-[clamp(40px,5vw,80px)] grid gap-3 live:contents"
        >
          <span
            data-kicker
            className="mono block text-sys-mute live:absolute live:bottom-[calc(50%_+_0.45*var(--big)_+_14px)] live:left-page live:z-1 live:origin-top-left live:font-display live:text-[clamp(18px,1.9vw,32px)] live:leading-[1.05] live:font-semibold live:tracking-[-0.01em] live:text-balance live:[font-variant-numeric:normal] lg:live:max-w-[calc(((100%_-_var(--fw))/2_-_var(--tg)_-_var(--spacing-page)_-_16px)/0.8)]"
          >
            {p.stage.kicker}
          </span>
          <span
            data-title
            className="block text-[clamp(40px,5.6vw,96px)] leading-[0.92] font-semibold tracking-[-0.05em] live:absolute live:top-[calc(50%_-_0.45em)] live:left-page live:z-1 live:origin-top-left live:text-(length:--big) live:leading-[0.9] live:whitespace-nowrap live:[text-shadow:0_0_48px_rgba(244,255,248,0.28)]"
          >
            {p.stage.title}
          </span>
          <span className="mono block text-sys-mute live:hidden">
            {p.stage.source}
          </span>
        </h2>

        {/* Filmstrips either side of the frame: one row of thumbnails seen
            through two windows, so the screen on show is the one behind
            the frame. Each strip is n pitches wide; it moves 1/n per screen. */}
        <div className="hidden lg:live:block" aria-hidden="true">
          {(["left", "right"] as const).map((side) => (
            <div
              key={side}
              data-thumbs
              className={`absolute top-1/2 z-1 h-[calc(var(--tw)/1.6)] w-[calc((100%_-_var(--fw))/2_-_var(--tg))] -translate-y-1/2 overflow-clip ${side === "left" ? "left-0" : "right-0"}`}
            >
              <div
                data-strip
                className={`absolute top-0 flex h-full ${side === "left" ? "left-[calc(100%_+_var(--tg))]" : "left-[calc(-1*(var(--tw)_+_var(--tg)))]"}`}
              >
                {shots.map((s, i) => (
                  <div
                    key={i}
                    className="relative mr-(--tg) h-full w-(--tw) shrink-0 overflow-clip bg-sys-raised opacity-50"
                  >
                    <Image
                      className="size-full object-cover"
                      src={s.src}
                      width={s.width}
                      height={s.height}
                      alt=""
                      sizes="240px"
                      unoptimized={s.src.endsWith(".svg")}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div
          data-frame
          className="relative live:absolute live:top-1/2 live:left-1/2 live:z-2 live:h-[calc(var(--fh)_+_(100%_-_var(--fh))*var(--grow))] live:w-[calc(var(--fw)_+_(100%_-_var(--fw))*var(--grow))] live:-translate-1/2 live:[--grow:0]"
        >
          <div
            data-dash
            className="pointer-events-none absolute -inset-2 hidden border border-dashed border-sys-faint live:block"
            aria-hidden="true"
          >
            <i className="absolute top-4 right-4 size-1.5 rounded-[50%] bg-scan shadow-scan" />
          </div>
          <div
            data-window
            className="live:absolute live:inset-0 live:overflow-clip"
          >
            {/* Frosted glass: blurs the title where it passes behind the
                frame, until the first screen covers it. */}
            <div
              data-glass
              className="absolute inset-0 hidden bg-sys-ink/4 backdrop-blur-xl live:block"
              aria-hidden="true"
            />
            <div
              data-track
              className="grid gap-[clamp(56px,7vw,112px)] live:flex live:h-full live:gap-0 live:will-change-transform"
            >
              {shots.map((s, i) => (
                <figure
                  key={s.src}
                  className="grid gap-4 live:relative live:h-full live:w-full live:shrink-0 live:overflow-clip"
                >
                  <div
                    data-inner
                    className="relative border border-sys-rule live:absolute live:inset-0 live:border-0"
                  >
                    <Image
                      className="block h-auto w-full live:absolute live:inset-0 live:size-full live:max-w-none live:object-cover"
                      src={s.src}
                      width={s.width}
                      height={s.height}
                      alt={s.alt}
                      // The last screen ends the size of the stage.
                      sizes={
                        i === n - 1 ? "100vw" : "(min-width: 1024px) 54vw, 100vw"
                      }
                      loading="eager"
                      unoptimized={s.src.endsWith(".svg")}
                    />
                  </div>
                  <figcaption className="grid gap-1 live:sr-only">
                    <span className="mono text-sys-mute">
                      {pad2(i + 1)} / {pad2(n)}
                    </span>
                    <span className="max-w-[46ch] text-[clamp(16px,1.2vw,19px)] leading-[1.35]">
                      {s.note.join(" ")}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>

        {/* Under the frame, where oryzo says "scroll to continue": the
            counter, where the pictures come from and the screen's note. At
            the foot of the stage on large screens, under the frame on small. */}
        <div
          data-panel
          className="absolute bottom-[clamp(16px,3.5svh,36px)] left-1/2 z-3 hidden max-lg:bottom-auto max-lg:top-[calc(50%_+_var(--fh)/2_+_28px)] w-[min(100%_-_2*var(--spacing-page),46ch)] -translate-x-1/2 justify-items-center gap-2 text-center live:grid"
          aria-hidden="true"
        >
          <p className="mono flex gap-2 text-sys-mute">
            <span className="inline-block h-[1.45em] overflow-clip">
              <span data-reel className="block">
                {shots.map((_, i) => (
                  <span key={i} className="block">
                    {pad2(i + 1)}
                  </span>
                ))}
              </span>
            </span>
            <span>/ {pad2(n)}</span>
            <span>· {p.stage.source}</span>
          </p>
          <div className="grid text-[clamp(15px,1.15vw,18px)] leading-[1.35]">
            {shots.map((s, i) => (
              <p key={i} data-note={i} className="col-start-1 row-start-1">
                {s.note.map((line, j) => (
                  <span key={j} className="block overflow-clip">
                    <span data-line className="block">
                      {line}
                    </span>
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>

        <div
          data-invite
          className="absolute inset-x-0 bottom-0 z-4 hidden flex-col items-center gap-3 bg-linear-to-t from-sys via-sys/60 to-transparent px-page pt-[22svh] pb-[clamp(24px,5svh,48px)] text-center live:flex"
          aria-hidden="true"
        >
          <span className="mono text-sys-mute">Next</span>
          <span className="text-[clamp(28px,3.4vw,56px)] leading-none font-semibold tracking-[-0.04em]">
            {next}
          </span>
          <span className="mt-1 grid size-10 place-items-center rounded-[50%] border border-dashed border-sys-faint">
            ↓
          </span>
        </div>

        <div
          data-shade
          className="pointer-events-none absolute inset-0 z-5 hidden bg-sys opacity-0 live:block"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
