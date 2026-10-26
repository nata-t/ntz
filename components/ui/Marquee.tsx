"use client";

import { useEffect, useRef } from "react";

const COPY = "block pr-[0.28em]";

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
      className={`group/marquee pointer-events-none overflow-clip whitespace-nowrap select-none ${className}`}
      style={{ "--speed": `${speed}s`, "--dir": reverse ? "reverse" : "normal" } as React.CSSProperties}
      aria-hidden="true"
    >
      <div className="flex w-max animate-marquee will-change-transform group-data-running/marquee:[animation-play-state:running] motion-reduce:animate-none">
        <span className={COPY}>{text}</span>
        <span className={COPY}>{text}</span>
        <span className={COPY}>{text}</span>
        <span className={COPY}>{text}</span>
      </div>
    </div>
  );
}
