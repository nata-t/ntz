"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import TLink from "@/components/transition/TLink";
import { gsap } from "@/lib/gsap";
import { lenisRef } from "@/lib/lenis";
import { clock } from "@/lib/time";
import { links, person } from "@/content/site";
import s from "./nav.module.css";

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
      <div ref={backRef} className={s.backing} data-hidden={tucked} aria-hidden="true" />
      <header ref={navRef} className={s.nav} data-hidden={tucked} data-intro-hide>
        <TLink href="/" className={s.brand} data-cursor="Home" label="Home">
          <span className={s.word}>ntz</span>
          <span className={`mono ${s.name}`}>{person.name}</span>
        </TLink>
        <nav aria-label="Primary" className={s.links}>
          {SECTIONS.map((l) => (
            <TLink key={l.href} href={l.href} className={`mono ${s.link}`} data-cursor="Go" label={l.label}>
              <span className={s.linkInner} data-text={l.label}>
                {l.label}
              </span>
            </TLink>
          ))}
        </nav>
        <p className={`mono ${s.time}`}>
          <span className={s.city}>Addis Ababa</span> <span suppressHydrationWarning>{time}</span>{" "}
          <span className={s.offset}>{person.utcOffset}</span>
        </p>
        <button
          type="button"
          className={`mono ${s.menuBtn}`}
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
    <div id="menu" ref={ref} className={`paper-surface ${s.menu}`} data-zone="paper" aria-hidden={!open} inert={!open}>
      <p className={`mono ${s.menuHead}`}>Form NTZ-00 · Index</p>
      <ul className={s.menuList}>
        {SECTIONS.map((l, i) => (
          <li key={l.href} className={s.menuRow}>
            <span className={`mono ${s.menuIdx}`}>0{i + 1}</span>
            <span className={s.menuMask}>
              <TLink href={l.href} className={s.menuLink} data-menu-item onClick={onClose}>
                {l.label}
              </TLink>
            </span>
          </li>
        ))}
      </ul>
      <div className={s.menuFoot}>
        <a className="hand" href={links.email.href}>
          {links.email.label}
        </a>
        <div className={`mono ${s.menuSocial}`}>
          {links.social.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label} ↗
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
