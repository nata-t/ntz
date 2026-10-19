"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "@/lib/gsap";
import { lenisRef, scrollToTarget } from "@/lib/lenis";
import s from "./scrollbar.module.css";

// The scrollbar is a scanner reading the document. The rail above the scan
// head is solid (already scanned), below it a dotted guide (still to read).
// The thumb is the scan bed's window — its length is the viewport's share of
// the page — and the head is the scan line, glowing where it crosses.
//
// Three fixed layers, siblings in the root stacking context:
//   plate  a frosted strip that slides out behind the rail while you scroll,
//          and widens into an index panel when you hover or drag
//   rail   everything ink-coloured, blended with `difference` so it reads as
//          ink on paper and as paper on black (and on the plate)
//   head   the glowing scan line and the position tag, unblended
// The wrapper is `display: contents` so it carries state without creating a
// stacking context — one would cut the rail's blend off from the page.
//
// [data-section] elements become marks; hover names them, click jumps. Drag
// the thumb, or click the rail to jump. Fine pointers only: touch devices
// keep their native scrollbar.
export default function Scrollbar() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (hover: hover) and (min-width: 768px)");
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return enabled ? <Bar /> : null;
}

type Mark = { top: number; label: string; sub: boolean; y: number; showLabel: boolean };

const LABEL_GAP = 16; // px on the rail before two labels would collide

function Bar() {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const [marks, setMarks] = useState<Mark[]>([]);

  const geo = useRef({ railH: 1, thumbH: 28, max: 1, vh: 1, sections: [] as { top: number; label: string }[] });
  const idle = useRef(0);
  const currentIdx = useRef(-1);

  const scrollY = () => lenisRef.current?.scroll ?? window.scrollY;

  // Paint the current position into the bar. Transforms only.
  const update = useCallback((scroll: number) => {
    const g = geo.current;
    const travel = Math.max(1, g.railH - g.thumbH);
    const p = Math.min(1, Math.max(0, scroll / g.max));
    const y = p * travel;
    const head = y + g.thumbH / 2;
    if (thumbRef.current) thumbRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
    if (fillRef.current) fillRef.current.style.transform = `scaleY(${head / g.railH})`;
    if (headRef.current) headRef.current.style.transform = `translate3d(0, ${head}px, 0)`;

    let idx = 0;
    g.sections.forEach((sec, i) => {
      if (sec.top <= scroll + g.vh * 0.35) idx = i;
    });
    const label = g.sections[idx]?.label ?? "";
    if (idx !== currentIdx.current && railRef.current) {
      const els = railRef.current.querySelectorAll<HTMLElement>("[data-mark]");
      els[currentIdx.current]?.removeAttribute("data-current");
      els[idx]?.setAttribute("data-current", "");
      currentIdx.current = idx;
    }
    if (readoutRef.current) {
      readoutRef.current.textContent = `${label} · ${String(Math.round(p * 100)).padStart(3, "0")}%`;
    }
  }, []);

  // Measure the page: rail size, scroll range, and where each section starts.
  const measure = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const g = geo.current;
    g.railH = rail.clientHeight;
    g.vh = window.innerHeight;
    const docH = document.documentElement.scrollHeight;
    g.max = Math.max(1, docH - g.vh);
    g.thumbH = Math.min(g.railH, Math.max(32, (g.railH * g.vh) / docH));
    if (thumbRef.current) thumbRef.current.style.height = `${g.thumbH}px`;

    const current = window.scrollY;
    const found = Array.from(document.querySelectorAll<HTMLElement>("[data-section]")).map((el) => {
      // A stuck sticky element reports where it's stuck, not where it sits
      // in the document; read its resting position instead. Its section
      // "starts" when it reaches its sticky offset (a folder landing on the
      // stack), so that's where a jump should take you.
      const cs = getComputedStyle(el);
      const sticky = cs.position === "sticky";
      const offset = sticky ? parseFloat(cs.top) || 0 : 0;
      if (sticky) el.style.position = "static";
      const top = el.getBoundingClientRect().top + current - offset;
      if (sticky) el.style.position = "";
      return { top: Math.max(0, Math.min(g.max, top)), label: el.dataset.section ?? "", sub: el.hasAttribute("data-section-sub") };
    });
    found.sort((a, b) => a.top - b.top);
    g.sections = found.map(({ top, label }) => ({ top, label }));
    currentIdx.current = -1; // marks are about to re-render

    const travel = Math.max(1, g.railH - g.thumbH);
    let lastLabelY = -Infinity;
    setMarks(
      found.map((m) => {
        const y = (m.top / g.max) * travel + g.thumbH / 2;
        const showLabel = y - lastLabelY >= LABEL_GAP;
        if (showLabel) lastLabelY = y;
        return { ...m, y, showLabel };
      }),
    );
    update(scrollY());
  }, [update]);

  // Marks re-rendered: re-mark the current section on the new elements.
  useEffect(() => {
    currentIdx.current = -1;
    update(scrollY());
  }, [marks, update]);

  // Follow the scroll (Lenis when present, native otherwise). Scrolling
  // wakes the bar; it settles back a moment after you stop.
  useEffect(() => {
    document.documentElement.classList.add("has-scrollbar");
    const root = rootRef.current!;
    const onScroll = () => {
      update(scrollY());
      root.dataset.scrolling = "";
      window.clearTimeout(idle.current);
      idle.current = window.setTimeout(() => delete root.dataset.scrolling, 1100);
    };
    const lenis = lenisRef.current;
    lenis?.on("scroll", onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.documentElement.classList.remove("has-scrollbar");
      lenis?.off("scroll", onScroll);
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle.current);
    };
  }, [update]);

  // Re-measure whenever the page's shape can change.
  useEffect(() => {
    measure();
    const t = window.setTimeout(measure, 400);
    const ro = new ResizeObserver(() => measure());
    ro.observe(document.body);
    ScrollTrigger.addEventListener("refresh", measure);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => {
      window.clearTimeout(t);
      ro.disconnect();
      ScrollTrigger.removeEventListener("refresh", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure, pathname]);

  // Hover opens the index; drag the thumb; click the rail or a mark to jump.
  useEffect(() => {
    const rail = railRef.current!;
    const thumb = thumbRef.current!;
    const root = rootRef.current!;
    let dragging = false;
    let grab = 0;

    const toScroll = (clientY: number, offset: number) => {
      const g = geo.current;
      const r = rail.getBoundingClientRect();
      const p = (clientY - r.top - offset) / Math.max(1, g.railH - g.thumbH);
      return Math.min(1, Math.max(0, p)) * g.max;
    };

    const onEnter = () => (root.dataset.active = "");
    const onLeave = () => {
      if (!dragging) delete root.dataset.active;
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const g = geo.current;
      const mark = (e.target as Element).closest<HTMLElement>("[data-mark]");
      if (mark) {
        scrollToTarget(Number(mark.dataset.top));
        return;
      }
      const tr = thumb.getBoundingClientRect();
      if (e.clientY >= tr.top - 4 && e.clientY <= tr.bottom + 4) {
        dragging = true;
        grab = e.clientY - tr.top;
        root.dataset.dragging = "";
        rail.setPointerCapture(e.pointerId);
        return;
      }
      // Jump: centre the window on the click.
      scrollToTarget(toScroll(e.clientY, g.thumbH / 2));
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      scrollToTarget(toScroll(e.clientY, grab), { immediate: true });
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      delete root.dataset.dragging;
      rail.releasePointerCapture(e.pointerId);
      const r = rail.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) delete root.dataset.active;
    };

    rail.addEventListener("pointerenter", onEnter);
    rail.addEventListener("pointerleave", onLeave);
    rail.addEventListener("pointerdown", onDown);
    rail.addEventListener("pointermove", onMove);
    rail.addEventListener("pointerup", onUp);
    rail.addEventListener("pointercancel", onUp);
    return () => {
      rail.removeEventListener("pointerenter", onEnter);
      rail.removeEventListener("pointerleave", onLeave);
      rail.removeEventListener("pointerdown", onDown);
      rail.removeEventListener("pointermove", onMove);
      rail.removeEventListener("pointerup", onUp);
      rail.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div ref={rootRef} className={s.bar} aria-hidden="true">
      <div className={s.plate} />
      <div ref={railRef} className={s.rail}>
        <span className={s.track} />
        <span ref={fillRef} className={s.fill} />
        {marks.map((m, i) => (
          <span
            key={`${m.label}-${m.top}`}
            className={s.mark}
            data-mark
            data-top={m.top}
            data-sub={m.sub ? "" : undefined}
            style={{ transform: `translate3d(0, ${m.y}px, 0)`, "--i": i } as React.CSSProperties}
          >
            {m.showLabel && <span className={`mono ${s.markLabel}`}>{m.label}</span>}
          </span>
        ))}
        <span ref={thumbRef} className={s.thumb} />
      </div>
      <div ref={headRef} className={s.head}>
        <span className={s.beam} />
        <span ref={readoutRef} className={`mono ${s.readout}`} />
      </div>
    </div>
  );
}
