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
// Four fixed layers, siblings in the root stacking context:
//   plate  a soft shadow along the window edge while the bar is awake, so
//          the rail lifts off the page — no box, no blur
//   rail   ticks, track and thumb, blended with `difference` so they read
//          as ink on paper and as paper on black
//   index  the section names as small tags beside their ticks — each sized
//          to its own text, so nothing overflows; unblended so the current
//          one can be red; hoverable and clickable while open
//   head   the glowing scan line, the red current-section tick, and the
//          position tag
// The wrapper is `display: contents` so it carries state without creating a
// stacking context — one would cut the rail's blend off from the page.
//
// Fine pointers only: touch devices keep their native scrollbar.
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

const LABEL_GAP = 18; // px on the rail before two names would collide
const CLOSE_DELAY = 320; // ms of grace when the pointer leaves the panel
const JUMP_STRIP = 40; // px from the window edge where a click on the rail jumps

function Bar() {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef<HTMLSpanElement>(null);
  const tagLabelRef = useRef<HTMLSpanElement>(null);
  const tagPctRef = useRef<HTMLSpanElement>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const marksRef = useRef<Mark[]>([]);

  const geo = useRef({ railH: 1, thumbH: 32, max: 1, vh: 1, sections: [] as { top: number; label: string }[] });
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
    if (idx !== currentIdx.current) {
      const index = indexRef.current;
      index?.querySelector("[data-current]")?.removeAttribute("data-current");
      index?.querySelector(`[data-idx="${idx}"]`)?.setAttribute("data-current", "");
      const m = marksRef.current[idx];
      if (m && currentRef.current) currentRef.current.style.transform = `translate3d(0, ${m.y}px, 0)`;
      if (tagLabelRef.current) tagLabelRef.current.textContent = g.sections[idx]?.label ?? "";
      currentIdx.current = idx;
    }
    if (tagPctRef.current) tagPctRef.current.textContent = `${String(Math.round(p * 100)).padStart(3, "0")}%`;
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
  }, []);

  // Marks re-rendered: re-mark the current section on the new elements.
  useEffect(() => {
    marksRef.current = marks;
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
      idle.current = window.setTimeout(() => delete root.dataset.scrolling, 1200);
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

  // Hover opens the index and keeps it open while the pointer is anywhere on
  // the rail or the names (with a short grace period for the trip between
  // them). Drag the thumb; click a name or a tick to jump there; click the
  // rail strip to jump to that point of the page.
  useEffect(() => {
    const rail = railRef.current!;
    const index = indexRef.current!;
    const thumb = thumbRef.current!;
    const root = rootRef.current!;
    let dragging = false;
    let grab = 0;
    let closeTimer = 0;

    const open = () => {
      window.clearTimeout(closeTimer);
      root.dataset.active = "";
    };
    const scheduleClose = () => {
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => {
        if (!dragging) delete root.dataset.active;
      }, CLOSE_DELAY);
    };

    const toScroll = (clientY: number, offset: number) => {
      const g = geo.current;
      const r = rail.getBoundingClientRect();
      const p = (clientY - r.top - offset) / Math.max(1, g.railH - g.thumbH);
      return Math.min(1, Math.max(0, p)) * g.max;
    };

    const jumpTo = (target: EventTarget | null) => {
      const mark = (target as Element | null)?.closest<HTMLElement>("[data-top]");
      if (!mark) return false;
      scrollToTarget(Number(mark.dataset.top));
      return true;
    };

    const onRailDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      if (jumpTo(e.target)) return;
      const tr = thumb.getBoundingClientRect();
      if (e.clientY >= tr.top - 6 && e.clientY <= tr.bottom + 6) {
        dragging = true;
        grab = e.clientY - tr.top;
        root.dataset.dragging = "";
        rail.setPointerCapture(e.pointerId);
        return;
      }
      if (window.innerWidth - e.clientX <= JUMP_STRIP) {
        scrollToTarget(toScroll(e.clientY, geo.current.thumbH / 2));
      }
    };
    const onRailMove = (e: PointerEvent) => {
      if (!dragging) return;
      scrollToTarget(toScroll(e.clientY, grab), { immediate: true });
    };
    const onRailUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      delete root.dataset.dragging;
      rail.releasePointerCapture(e.pointerId);
      const r = rail.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) scheduleClose();
    };
    const onIndexDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      jumpTo(e.target);
    };

    rail.addEventListener("pointerenter", open);
    rail.addEventListener("pointerleave", scheduleClose);
    index.addEventListener("pointerenter", open);
    index.addEventListener("pointerleave", scheduleClose);
    rail.addEventListener("pointerdown", onRailDown);
    rail.addEventListener("pointermove", onRailMove);
    rail.addEventListener("pointerup", onRailUp);
    rail.addEventListener("pointercancel", onRailUp);
    index.addEventListener("pointerdown", onIndexDown);
    return () => {
      window.clearTimeout(closeTimer);
      rail.removeEventListener("pointerenter", open);
      rail.removeEventListener("pointerleave", scheduleClose);
      index.removeEventListener("pointerenter", open);
      index.removeEventListener("pointerleave", scheduleClose);
      rail.removeEventListener("pointerdown", onRailDown);
      rail.removeEventListener("pointermove", onRailMove);
      rail.removeEventListener("pointerup", onRailUp);
      rail.removeEventListener("pointercancel", onRailUp);
      index.removeEventListener("pointerdown", onIndexDown);
    };
  }, []);

  return (
    <div ref={rootRef} className={s.bar} aria-hidden="true">
      <div className={s.plate} />

      <div ref={railRef} className={s.rail}>
        <span className={s.track} />
        <span ref={fillRef} className={s.fill} />
        {marks.map((m) => (
          <span
            key={`${m.label}-${m.top}`}
            className={s.tick}
            data-top={m.top}
            data-sub={m.sub ? "" : undefined}
            style={{ transform: `translate3d(0, ${m.y}px, 0)` }}
          />
        ))}
        <span ref={thumbRef} className={s.thumb} />
      </div>

      <div ref={indexRef} className={s.index}>
        {marks.map((m, i) =>
          m.showLabel ? (
            <span
              key={`${m.label}-${m.top}`}
              className={`mono ${s.name}`}
              data-top={m.top}
              data-idx={i}
              data-sub={m.sub ? "" : undefined}
              style={{ top: m.y, "--i": i } as React.CSSProperties}
            >
              <span className={s.chip}>{m.label}</span>
            </span>
          ) : null,
        )}
      </div>

      <div className={s.overlay}>
        <span ref={currentRef} className={s.current} />
        <div ref={headRef} className={s.head}>
          <span className={s.beam} />
          <span className={`mono ${s.tag}`}>
            <span ref={tagLabelRef} className={s.tagLabel} />
            <span className={s.tagSep}>·</span>
            <span ref={tagPctRef} />
          </span>
        </div>
      </div>
    </div>
  );
}
