"use client";

import { useEffect, useRef } from "react";
import s from "./marquee.module.css";

// An endless line of display type. The track holds two copies and slides
// -50%; it only runs while on screen, and holds still for reduced motion.
export default function Marquee({
  text,
  className = "",
  speed = 28,
  reverse = false,
}: {
  text: string;
  className?: string;
  /** Seconds per loop. */
  speed?: number;
  reverse?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) el.dataset.running = "";
      else delete el.dataset.running;
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${s.marquee} ${className}`}
      style={{ "--speed": `${speed}s`, "--dir": reverse ? "reverse" : "normal" } as React.CSSProperties}
      aria-hidden="true"
    >
      <div className={s.track}>
        <span>{text}</span>
        <span>{text}</span>
        <span>{text}</span>
        <span>{text}</span>
      </div>
    </div>
  );
}
