"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "@/lib/gsap";
import { lenisRef, scrollToTarget } from "@/lib/lenis";
import s from "./scrollbar.module.css";

// The scrollbar is a scanner reading the document. The rail above the scan
// head is solid (already scanned), below it a faint guide (still to read).
// The thumb is the scan bed's window — its length is the viewport's share
// of the page — and the head is the scan line, glowing where it crosses.
// [data-section] elements become marks on the rail; hovering the bar names
// them, and clicking one jumps there. Drag the thumb, or click the rail to
// jump. Fine pointers only: touch devices keep their native scrollbar.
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

const LABEL_GAP = 15; // px on the rail before two labels would collide

function Bar() {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const [marks, setMarks] = useState<Mark[]>([]);

  const geo = useRef({ railH: 1, thumbH: 28, max: 1, vh: 1, scroll: 0, sections: [] as { top: number; label: string }[] });
  const idle = useRef(0);

  const scrollY = () => lenisRef.current?.scroll ?? window.scrollY;

  // Paint the current position into the bar. Transforms only.
  const update = useCallback((scroll: number) => {
    const g = geo.current;
    g.scroll = scroll;
    const travel = Math.max(1, g.railH - g.thumbH);
    const p = Math.min(1, Math.max(0, scroll / g.max));
    const y = p * travel;
    const head = y + g.thumbH / 2;
    if (thumbRef.current) thumbRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
    if (fillRef.current) fillRef.current.style.transform = `scaleY(${head / g.railH})`;
    if (headRef.current) headRef.current.style.transform = `translate3d(0, ${head}px, 0)`;
    if (readoutRef.current) readoutRef.current.style.transform = `translate3d(0, ${head}px, 0)`;

    let label = g.sections[0]?.label ?? "";
    for (const sec of g.sections) if (sec.top <= scroll + g.vh * 0.35) label = sec.label;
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
    g.thumbH = Math.min(g.railH, Math.max(28, (g.railH * g.vh) / docH));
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

  // Follow the scroll (Lenis when present, native otherwise).
  useEffect(() => {
    document.documentElement.classList.add("has-scrollbar");
    const root = rootRef.current!;
    const onScroll = () => {
      update(scrollY());
      root.dataset.scrolling = "";
      window.clearTimeout(idle.current);
      idle.current = window.setTimeout(() => delete root.dataset.scrolling, 900);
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

  // Drag the thumb; click the rail to jump.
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

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const g = geo.current;
      // A section mark: jump to where that section starts.
      const mark = (e.target as Element).closest<HTMLElement>("[data-mark]");
      if (mark) {
        scrollToTarget(Number(mark.dataset.top));
        return;
      }
      const tr = thumb.getBoundingClientRect();
      if (e.target === thumb || (e.clientY >= tr.top && e.clientY <= tr.bottom)) {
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
    };

    rail.addEventListener("pointerdown", onDown);
    rail.addEventListener("pointermove", onMove);
    rail.addEventListener("pointerup", onUp);
    rail.addEventListener("pointercancel", onUp);
    return () => {
      rail.removeEventListener("pointerdown", onDown);
      rail.removeEventListener("pointermove", onMove);
      rail.removeEventListener("pointerup", onUp);
      rail.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div ref={rootRef} className={s.bar} aria-hidden="true">
      <div ref={railRef} className={s.rail}>
        <span className={s.track} />
        <span ref={fillRef} className={s.fill} />
        {marks.map((m) => (
          <span
            key={`${m.label}-${m.top}`}
            className={s.mark}
            data-mark
            data-top={m.top}
            data-sub={m.sub ? "" : undefined}
            style={{ transform: `translate3d(0, ${m.y}px, 0)` }}
          >
            {m.showLabel && <span className={`mono ${s.markLabel}`}>{m.label}</span>}
          </span>
        ))}
        <span ref={thumbRef} className={s.thumb} />
        {/* In the blended layer so it reads on paper and on black alike. */}
        <span ref={readoutRef} className={`mono ${s.readout}`} />
      </div>
      <div ref={headRef} className={s.head}>
        <span className={s.beam} />
      </div>
    </div>
  );
}
