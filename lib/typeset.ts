import { gsap, SplitText } from "@/lib/gsap";

// The "print" verb for headlines: each word sits in a clipping mask that
// slides in from the right while its letters slide in faster inside it, so
// the line typesets sideways instead of rising (musabhassan's two-layer
// reveal, rebuilt on SplitText masks).
export function typeset(el: Element, { delay = 0, duration = 1.1 } = {}) {
  const split = SplitText.create(el, { type: "words,chars", mask: "words" });
  const tl = gsap.timeline({ delay });
  tl.from(split.masks, { xPercent: 80, duration, ease: "expo.out", stagger: 0.04 }, 0).from(
    split.chars,
    { xPercent: 150, duration, ease: "expo.out", stagger: 0.012 },
    0,
  );
  return { split, tl };
}
