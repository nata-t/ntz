"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import TLink from "@/components/transition/TLink";
import { gsap } from "@/lib/gsap";
import { lenisRef } from "@/lib/lenis";
import { clock } from "@/lib/time";
import { links, person } from "@/content/site";

// A strip of the surface underneath, behind the returning bar (the effect
// below sets its colour and horizontal extent). Not blended: it's the page,
// not chrome.
const BACKING = [
  "pointer-events-none fixed inset-x-0 top-0 z-78 h-nav opacity-0 transform-[translateY(-100%)]",
  "[transition:transform_0.6s_var(--ease-out),opacity_0s_linear_0.6s]",
  "data-on:not-data-hidden:transform-none data-on:not-data-hidden:opacity-100",
  "data-on:not-data-hidden:[transition:transform_0.6s_var(--ease-out),opacity_0s]",
  "data-[on=paper]:bg-(image:--grain) data-[on=paper]:bg-size-[192px] data-[on=paper]:shadow-[0_1px_0_var(--color-rule)]",
  "data-[on=system]:shadow-[0_1px_0_var(--color-sys-rule)]",
].join(" ");

const SECTIONS = [
  { href: "/#work", label: "Work" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export default function Nav() {
  const pathname = usePathname();
  const [time, setTime] = useState("--:--");
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  // A route change closes the menu (adjusted during render, not in an effect).
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const tick = () => setTime(clock());
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Hide while reading down, return on the way back up.
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 6) return;
      setHidden(y > lastY && y > 120);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // When the bar comes back mid-page it would sit on body text. Slide a strip
  // of whatever surface is under it in behind — paper under paper, black
  // under black, inset to the sheet it covers — so the links read cleanly
  // without a panel the page doesn't have. The hero's scan stays bare.
  useEffect(() => {
    const back = backRef.current;
    const nav = navRef.current;
    if (!back || !nav) return;
    let raf = 0;
    const paint = () => {
      raf = 0;
      const y = nav.offsetHeight / 2;
      const hit = document.elementsFromPoint(window.innerWidth / 2, y).find((el) => !nav.contains(el) && el !== back);
      const zone = hit?.closest<HTMLElement>("[data-zone]");
      if (window.scrollY < 8 || !zone || zone.dataset.zone === "scan") {
        back.removeAttribute("data-on");
        return;
      }
      const cs = getComputedStyle(zone);
      const r = zone.getBoundingClientRect();
      back.style.backgroundColor = cs.backgroundColor;
      back.style.left = `${Math.max(0, r.left)}px`;
      back.style.right = `${Math.max(0, window.innerWidth - r.right)}px`;
      back.dataset.on = zone.dataset.zone;
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [pathname]);

  const tucked = hidden && !open ? "" : undefined;

  return (
    <>
      <div ref={backRef} className={BACKING} data-hidden={tucked} aria-hidden="true" />
      <header
        ref={navRef}
        className="fixed inset-x-0 top-0 z-80 grid h-nav grid-cols-[1fr_auto_1fr] items-center gap-gutter px-page text-sys-ink mix-blend-difference transition-[transform] duration-600 ease-out data-hidden:transform-[translateY(-100%)] max-md:grid-cols-[1fr_auto]"
        data-hidden={tucked}
        data-intro-hide
      >
        <TLink href="/" className="inline-flex items-baseline gap-3 justify-self-start" data-cursor="Home" label="Home">
          <span className="text-[22px] leading-none font-extrabold tracking-[-0.05em]">ntz</span>
          <span className="mono opacity-70 max-md:hidden">{person.name}</span>
        </TLink>
        <nav aria-label="Primary" className="flex gap-[clamp(20px,3vw,44px)] max-md:hidden">
          {SECTIONS.map((l) => (
            // Double-label swap on hover (Zentry's button, re-cut as a typed line).
            <TLink key={l.href} href={l.href} className="mono group/link inline-block overflow-clip" data-cursor="Go" label={l.label}>
              <span
                className="relative inline-block transition-[transform] duration-450 ease-out after:absolute after:top-full after:left-0 after:content-[attr(data-text)] group-hover/link:transform-[translateY(-100%)] group-focus-visible/link:transform-[translateY(-100%)]"
                data-text={l.label}
              >
                {l.label}
              </span>
            </TLink>
          ))}
        </nav>
        <p className="mono justify-self-end whitespace-nowrap max-md:hidden">
          <span>Addis Ababa</span> <span suppressHydrationWarning>{time}</span>{" "}
          <span className="opacity-60">{person.utcOffset}</span>
        </p>
        <button
          type="button"
          className="mono hidden justify-self-end py-2.5 pl-4 max-md:block"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </header>
      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}

// Mobile menu: a paper index card slides over the page.
function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (first.current) {
      first.current = false;
      gsap.set(el, { autoAlpha: 0 });
      return;
    }
    if (open) {
      lenisRef.current?.stop();
      gsap.set(el, { autoAlpha: 1 });
      gsap.fromTo(
        el,
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: reduce ? 0 : 0.6, ease: "power3.inOut" },
      );
      gsap.fromTo(
        el.querySelectorAll("[data-menu-item]"),
        { yPercent: 110 },
        { yPercent: 0, duration: reduce ? 0 : 0.8, ease: "expo.out", stagger: 0.06, delay: reduce ? 0 : 0.25 },
      );
      el.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    } else {
      lenisRef.current?.start();
      gsap.to(el, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: reduce ? 0 : 0.5,
        ease: "power3.inOut",
        onComplete: () => gsap.set(el, { autoAlpha: 0 }),
      });
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      id="menu"
      ref={ref}
      className="paper-surface invisible fixed inset-0 z-79 flex flex-col gap-8 px-page pt-[calc(var(--spacing-nav)+24px)] pb-page"
      data-zone="paper"
      aria-hidden={!open}
      inert={!open}
    >
      <p className="mono border-b border-b-rule pb-2.5 text-ink-2">Form NTZ-00 · Index</p>
      <ul className="flex flex-col">
        {SECTIONS.map((l, i) => (
          <li key={l.href} className="grid grid-cols-[36px_1fr] items-baseline border-b border-b-rule py-1.5">
            <span className="mono text-ink-2">0{i + 1}</span>
            <span className="overflow-clip">
              <TLink
                href={l.href}
                className="block text-[clamp(48px,14vw,72px)] leading-[1.05] font-semibold tracking-[-0.045em] text-ink"
                data-menu-item
                onClick={onClose}
              >
                {l.label}
              </TLink>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-col gap-4">
        <a className="hand text-[26px]" href={links.email.href}>
          {links.email.label}
        </a>
        <div className="mono flex flex-wrap gap-5 text-ink">
          {links.social.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="py-2">
              {l.label} ↗
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
