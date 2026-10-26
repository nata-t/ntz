"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { lenisRef, scrollToTarget } from "@/lib/lenis";
import { reducedMotion } from "@/lib/env";

// Page transitions — the "file" and "scan" verbs.
//
//   leave:  the system sheet rises from the bottom, its top edge is the
//           scan bar; the old page lifts away beneath it.
//   swap:   router.push while covered; scroll resets (Lenis keeps its own
//           target, so the router's reset alone would be eased back).
//   enter:  the sheet retracts downward and the bar scans the new page in.
//
// A project artifact can ride across the swap (bruno-arizio's continuity):
// the clicked artifact is cloned into a fixed layer, the case page claims
// the flight for its header, and the clone flies into place while the new
// page is scanned in.

type EnterFn = () => void;
type NavigateOpts = { flight?: { from: HTMLElement; slug: string }; label?: string };
type Flight = { clone: HTMLElement; slug: string; target: HTMLElement | null };
type Phase = "idle" | "leaving" | "swapping" | "entering";

type Ctx = {
  navigate: (href: string, opts?: NavigateOpts) => void;
  /** Pages register their enter animation. It runs at once on a direct
   * load, or when the sheet starts to retract after a transition. */
  registerEnter: (fn: EnterFn) => () => void;
  /** A case page asks whether an artifact is flying in for it. If so it
   * hides its own artifact and hands over the landing target. */
  claimFlight: (slug: string, target: HTMLElement) => boolean;
};

const TransitionContext = createContext<Ctx | null>(null);

export function useTransition(): Ctx {
  const ctx = useContext(TransitionContext);
  if (!ctx) throw new Error("useTransition outside TransitionProvider");
  return ctx;
}

function rotationOf(el: HTMLElement): number {
  const m = getComputedStyle(el).transform;
  if (!m || m === "none") return 0;
  const v = m.match(/matrix\(([^)]+)\)/)?.[1]?.split(",").map(Number);
  if (!v || v.length < 2) return 0;
  return (Math.atan2(v[1]!, v[0]!) * 180) / Math.PI;
}

function centerOf(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

export default function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const phase = useRef<Phase>("idle");
  const target = useRef<{ path: string; hash: string } | null>(null);
  const enters = useRef<Set<EnterFn>>(new Set());
  const queued = useRef<EnterFn[]>([]);
  const flight = useRef<Flight | null>(null);

  const sheetRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const flightLayerRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");

  const registerEnter = useCallback((fn: EnterFn) => {
    enters.current.add(fn);
    if (phase.current === "idle") fn();
    else queued.current.push(fn);
    return () => {
      enters.current.delete(fn);
      queued.current = queued.current.filter((f) => f !== fn);
    };
  }, []);

  const claimFlight = useCallback((slug: string, el: HTMLElement) => {
    const f = flight.current;
    if (!f || f.slug !== slug) return false;
    f.target = el;
    el.style.visibility = "hidden";
    return true;
  }, []);

  const navigate = useCallback(
    (href: string, opts: NavigateOpts = {}) => {
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) {
        window.location.href = href;
        return;
      }
      if (url.pathname === window.location.pathname) {
        scrollToTarget(url.hash || 0);
        return;
      }
      if (phase.current !== "idle") return;

      if (reducedMotion()) {
        target.current = { path: url.pathname, hash: url.hash };
        phase.current = "swapping";
        router.push(url.pathname + url.hash, { scroll: false });
        return;
      }

      phase.current = "leaving";
      target.current = { path: url.pathname, hash: url.hash };
      setLabel(opts.label ?? "");
      lenisRef.current?.stop();

      if (opts.flight && flightLayerRef.current) {
        const from = opts.flight.from;
        const c = centerOf(from);
        const clone = from.cloneNode(true) as HTMLElement;
        clone.removeAttribute("id");
        clone.style.position = "fixed";
        clone.style.left = `${c.x}px`;
        clone.style.top = `${c.y}px`;
        clone.style.margin = "0";
        clone.style.fontSize = getComputedStyle(from).fontSize;
        clone.style.pointerEvents = "none";
        flightLayerRef.current.appendChild(clone);
        gsap.set(clone, { xPercent: -50, yPercent: -50, rotation: rotationOf(from) });
        from.style.visibility = "hidden";
        flight.current = { clone, slug: opts.flight.slug, target: null };
      }

      const main = document.getElementById("main");
      const vh = window.innerHeight;
      const tl = gsap.timeline({
        onComplete: () => {
          phase.current = "swapping";
          router.push(url.pathname + url.hash, { scroll: false });
        },
      });
      tl.set(sheetRef.current, { visibility: "visible", clipPath: "inset(100% 0% 0% 0%)" })
        .set(beamRef.current, { visibility: "visible", y: vh })
        .to(sheetRef.current, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power3.inOut" }, 0)
        .to(beamRef.current, { y: 0, duration: 0.7, ease: "power3.inOut" }, 0)
        .to(main, { y: -vh * 0.08, duration: 0.7, ease: "power3.inOut" }, 0)
        .set(beamRef.current, { autoAlpha: 0 });
    },
    [router],
  );

  // The new route has committed: reset scroll under the cover, then scan in.
  useEffect(() => {
    const t = target.current;
    if (!t || phase.current !== "swapping" || pathname !== t.path) return;

    let raf = 0;
    raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        const main = document.getElementById("main");
        gsap.set(main, { clearProps: "transform" });
        ScrollTrigger.refresh();
        scrollToTarget(t.hash || 0, { immediate: true });
        lenisRef.current?.start();

        const run = () => {
          const fns = queued.current;
          queued.current = [];
          fns.forEach((fn) => fn());
        };

        if (reducedMotion()) {
          phase.current = "idle";
          run();
          target.current = null;
          return;
        }

        phase.current = "entering";
        const vh = window.innerHeight;
        const tl = gsap.timeline({
          onComplete: () => {
            gsap.set([sheetRef.current, beamRef.current], { visibility: "hidden" });
            phase.current = "idle";
            target.current = null;
            setLabel("");
          },
        });
        tl.set(beamRef.current, { autoAlpha: 1, y: 0 })
          .to(sheetRef.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.95, ease: "power2.inOut" }, 0.05)
          .to(beamRef.current, { y: vh, duration: 0.95, ease: "power2.inOut" }, 0.05)
          .call(run, undefined, 0.2);

        const f = flight.current;
        if (f) {
          flight.current = null;
          const landing = f.target;
          if (landing) {
            const c = centerOf(landing);
            tl.to(
              f.clone,
              {
                left: c.x,
                top: c.y,
                rotation: rotationOf(landing),
                fontSize: getComputedStyle(landing).fontSize,
                duration: 1.05,
                ease: "expo.inOut",
                onComplete: () => {
                  landing.style.visibility = "";
                  f.clone.remove();
                },
              },
              0,
            );
          } else {
            tl.to(f.clone, { autoAlpha: 0, duration: 0.3, onComplete: () => f.clone.remove() }, 0);
          }
        }
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  const value = useMemo(() => ({ navigate, registerEnter, claimFlight }), [navigate, registerEnter, claimFlight]);

  return (
    <TransitionContext.Provider value={value}>
      {children}
      <div ref={sheetRef} className="pointer-events-none invisible fixed inset-0 z-90 flex items-end bg-sys p-page" aria-hidden="true">
        {label && <p className="mono text-sys-mute">{label}</p>}
      </div>
      <div
        ref={beamRef}
        className="pointer-events-none invisible fixed inset-x-0 top-0 z-92 -mt-px h-0.5 bg-scan shadow-scan will-change-transform"
        aria-hidden="true"
      />
      <div ref={flightLayerRef} className="pointer-events-none fixed inset-0 z-95" aria-hidden="true" />
    </TransitionContext.Provider>
  );
}
