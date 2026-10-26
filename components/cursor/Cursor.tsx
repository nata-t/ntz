"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "@/lib/gsap";
import { lenisRef } from "@/lib/lenis";
import { scanState } from "@/lib/scan-state";

// Zone-aware cursor. The pointer tells you which world you're in:
//   paper   a ballpoint dot
//   system  a text caret
//   [data-cursor="Label"]        a small stamp-style label
//   [data-cursor-frame]          scanner brackets snap to the element's
//                                [data-flight] artifact (or the element)
// [data-magnet] elements lean toward the pointer (musab's magnet math).
// Fine pointers only; touch devices keep their native behaviour.
export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (hover: hover)");
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return enabled ? <CursorImpl /> : null;
}

type Mode = "paper" | "system" | "label" | "frame" | "hidden";

// The root carries the state: data-mode, data-tone, data-pressed, data-moving.
const PART = "absolute top-0 left-0 opacity-0 [transition:opacity_0.18s_ease,transform_0.3s_var(--ease-out)]";
const CORNER = "absolute size-4";

function CursorImpl() {
  const rootRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const frameLabelRef = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();
  const reevaluate = useRef<() => void>(() => {});

  useEffect(() => {
    const root = rootRef.current!;
    const frame = frameRef.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("has-cursor");

    const xTo = gsap.quickTo(root, "x", { duration: reduce ? 0 : 0.14, ease: "power3" });
    const yTo = gsap.quickTo(root, "y", { duration: reduce ? 0 : 0.14, ease: "power3" });

    let last = { x: -100, y: -100 };
    let mode: Mode = "hidden";
    let frameEl: HTMLElement | null = null;
    let zoneTone: "paper" | "system" = "system";
    let idleTimer = 0;

    const setMode = (next: Mode) => {
      if (next === mode) return;
      mode = next;
      root.dataset.mode = next;
    };

    const placeFrame = (el: HTMLElement) => {
      const target = el.querySelector<HTMLElement>("[data-flight]") ?? el;
      const r = target.getBoundingClientRect();
      const pad = 12;
      gsap.to(frame, {
        x: r.left - pad,
        y: r.top - pad,
        width: r.width + pad * 2,
        height: r.height + pad * 2,
        duration: reduce ? 0 : 0.35,
        ease: "expo.out",
        overwrite: true,
      });
    };

    const evaluate = (target: Element | null) => {
      if (!target) return;
      const zoneEl = target.closest<HTMLElement>("[data-zone]");
      let zone = (zoneEl?.dataset.zone as "paper" | "system" | "scan" | undefined) ?? "system";
      if (zone === "scan") {
        zone = scanState.lineY !== null && last.y > scanState.lineY ? "paper" : "system";
      }
      zoneTone = zone;
      root.dataset.tone = zone;

      const framed = target.closest<HTMLElement>("[data-cursor-frame]");
      if (framed) {
        if (frameEl !== framed) {
          frameEl = framed;
          frameLabelRef.current!.textContent = framed.dataset.cursorFrame || "Open";
          gsap.set(frame, { autoAlpha: 1 });
        }
        placeFrame(framed);
        setMode("frame");
        return;
      }
      if (frameEl) {
        frameEl = null;
        gsap.to(frame, { autoAlpha: 0, duration: 0.2 });
      }

      const labelled = target.closest<HTMLElement>("[data-cursor]");
      if (labelled) {
        labelRef.current!.textContent = labelled.dataset.cursor || "";
        setMode("label");
        return;
      }
      setMode(zoneTone);
    };

    reevaluate.current = () => evaluate(document.elementFromPoint(last.x, last.y));

    const onMove = (e: PointerEvent) => {
      last = { x: e.clientX, y: e.clientY };
      if (mode === "hidden") gsap.set(root, { x: last.x, y: last.y });
      xTo(last.x);
      yTo(last.y);
      evaluate(e.target as Element);
      root.dataset.moving = "";
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => delete root.dataset.moving, 600);
    };

    const onDown = () => (root.dataset.pressed = "");
    const onUp = () => delete root.dataset.pressed;
    const onLeave = () => {
      setMode("hidden");
      frameEl = null;
      gsap.set(frame, { autoAlpha: 0 });
    };

    // Content moves under a still pointer when the page scrolls.
    let scrollRaf = 0;
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        if (mode !== "hidden") reevaluate.current();
      });
    };

    // Magnets
    const magnets = new Map<HTMLElement, { x: gsap.QuickToFunc; y: gsap.QuickToFunc }>();
    const magnetOf = (el: HTMLElement) => {
      let m = magnets.get(el);
      if (!m) {
        m = {
          x: gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" }),
          y: gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" }),
        };
        magnets.set(el, m);
      }
      return m;
    };
    let magnetEl: HTMLElement | null = null;
    const onMagnet = (e: PointerEvent) => {
      if (reduce) return;
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-magnet]") ?? null;
      if (magnetEl && magnetEl !== el) {
        const m = magnetOf(magnetEl);
        m.x(0);
        m.y(0);
      }
      magnetEl = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const m = magnetOf(el);
      m.x((e.clientX - (r.left + r.width / 2)) * 0.25);
      m.y((e.clientY - (r.top + r.height / 2)) * 0.25);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointermove", onMagnet, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    const lenis = lenisRef.current;
    lenis?.on("scroll", onScroll);

    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointermove", onMagnet);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      lenis?.off("scroll", onScroll);
      window.clearTimeout(idleTimer);
      cancelAnimationFrame(scrollRaf);
    };
  }, []);

  // A route change swaps the DOM under the pointer.
  useEffect(() => {
    const id = window.setTimeout(() => reevaluate.current(), 50);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return (
    <>
      <div
        ref={rootRef}
        className="group/cursor pointer-events-none fixed top-0 left-0 z-120 will-change-transform data-[mode=label]:before:absolute data-[mode=label]:before:-mt-[3px] data-[mode=label]:before:-ml-[3px] data-[mode=label]:before:size-[6px] data-[mode=label]:before:bg-stamp-ink data-[mode=label]:before:content-['']"
        data-mode="hidden"
        data-tone="system"
        aria-hidden="true"
      >
        {/* Paper: a ballpoint tip. */}
        <span
          className={`${PART} -mt-1 -ml-1 size-2 rounded-[50%] bg-ballpoint transform-[scale(0.4)] group-data-[mode=paper]/cursor:opacity-100 group-data-[mode=paper]/cursor:transform-none group-data-[mode=paper]/cursor:group-data-pressed/cursor:transform-[scale(0.7)]`}
        />
        {/* System: a text caret that blinks once the pointer rests. */}
        <span
          className={`${PART} -mt-2.5 -ml-px h-5 w-0.5 bg-sys-ink mix-blend-difference group-data-[mode=system]/cursor:opacity-100 group-data-[mode=system]/cursor:group-not-data-moving/cursor:animate-blink`}
        />
        {/* Links: a small rubber-stamp label beside the pointer. */}
        <span
          ref={labelRef}
          className={`mono ${PART} mt-[14px] ml-[14px] origin-top-left border-[1.5px] bg-sys px-2 pt-[5px] pb-1 whitespace-nowrap text-sys-ink transform-[rotate(-3deg)_scale(0.9)] group-data-[tone=paper]/cursor:bg-paper group-data-[tone=paper]/cursor:text-stamp group-data-[mode=label]/cursor:opacity-100 group-data-[mode=label]/cursor:transform-[rotate(-3deg)] group-data-[mode=label]/cursor:group-data-pressed/cursor:transform-[rotate(-3deg)_scale(0.92)]`}
        />
      </div>
      {/* Project files: scanner brackets around the artifact. */}
      <div ref={frameRef} className="pointer-events-none invisible fixed top-0 left-0 z-119 size-0 text-scan opacity-0" aria-hidden="true">
        <i className={`${CORNER} top-0 left-0 border-t-2 border-l-2`} />
        <i className={`${CORNER} top-0 right-0 border-t-2 border-r-2`} />
        <i className={`${CORNER} bottom-0 left-0 border-b-2 border-l-2`} />
        <i className={`${CORNER} right-0 bottom-0 border-r-2 border-b-2`} />
        <span ref={frameLabelRef} className="mono absolute -top-6 left-0 whitespace-nowrap text-scan text-shadow-[0_0_12px_rgba(196,255,222,0.45)]" />
      </div>
    </>
  );
}
