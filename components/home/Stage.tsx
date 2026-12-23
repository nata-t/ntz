"use client";

import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import { gsap } from "@/lib/gsap";
import { reducedMotion } from "@/lib/env";
import { scrollToTarget } from "@/lib/lenis";
import { usePageEnter } from "@/components/transition/usePageEnter";
import PersonnelCard from "@/components/home/PersonnelCard";
import { person } from "@/content/site";
import s from "./stage.module.css";

// Home, About and Numbers are stations on one camera move (after John
// Bolster's site). Each station sits at a depth; scrolling dollies the
// camera through them, so every element grows out of the distance, rests,
// and flies past. A ballpoint line is drawn through the stations ahead of
// the camera. Reaching the numbers, the scan line comes down the window and
// turns the paper into the system's black.
//
// Markup carries the layout (all as fractions of the window, from its
// centre):
//   station  data-gap   distance from the previous station, in focal lengths
//            data-hold  how long the camera lingers, in window heights
//            data-a     where the line passes through (data-ma on phones)
//            data-dark  the scan turns the window black for this station
//   element  data-p     resting position (data-mp on phones)
//            data-z     depth relative to the station (+ is further)
//            data-f     where it drifts in from while still far off
//            data-r     its turn (rotateY) while far off, in degrees

type Station = {
  label: string;
  z: number;
  gap: number;
  hold: number;
  ease: number;
  ax: number;
  ay: number;
  dark: boolean;
  sHold: number;
  holdPx: number;
};

type Item = {
  el: HTMLElement;
  st: Station;
  x: number;
  y: number;
  zo: number;
  z: number;
  ff: number;
  fx: number;
  fy: number;
  r: number;
  vis: boolean;
  scan: boolean;
};

type Key = { s: number; zc: number; ease: number };
type Pt = { z: number; x: number; y: number };

const FACTS = [
  { value: "39", count: 39, label: "Banks on the ATM voice-guidance rollout", at: "0.02,0.13", m: "0.08,0", z: "0", f: "0,.15" },
  { value: "6+1", label: "CBE smart branches live, plus head office", at: "0.3,-0.17", m: "-0.1,0.28", z: "-.22", f: ".25,-.1" },
  { value: "3 yrs", label: "Shipping production software", at: "-0.28,-0.05", m: "-0.1,-0.27", z: ".55", f: "-.2,-.1" },
];

// Headings for the bio's second and third paragraphs.
const NOTES = ["How it started", "Since then"];

const num = (v: string | undefined, d: number) => {
  const n = parseFloat(v ?? "");
  return Number.isNaN(n) ? d : n;
};
const pair = (v: string | undefined): [number, number] => {
  const [a, b] = (v || "0,0").split(",");
  return [num(a, 0), num(b, 0)];
};
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
// Smootherstep, clamped.
const E = (t: number) => {
  t = clamp(t, 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/** Words that hold together, letters that can move one by one (--i). */
function Letters({ text }: { text: string }) {
  let i = 0;
  return (
    <span aria-hidden="true">
      {text.split(" ").map((word, wi) => (
        <Fragment key={wi}>
          {wi > 0 && " "}
          <span className={s.w}>
            {[...word].map((ch) => (
              <span key={i} className={s.c} style={{ "--i": i++ } as CSSProperties}>
                {ch}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  );
}

export default function Stage() {
  const root = useRef<HTMLElement>(null);
  const enter = useRef<() => void>(() => {});
  const shown = useRef(false);

  usePageEnter(() => {
    document.documentElement.removeAttribute("data-intro");
    shown.current = true;
    enter.current();
  });

  useEffect(() => {
    const stage = root.current!;
    const view = stage.querySelector<HTMLElement>(`.${s.view}`)!;
    const anchors = Array.from(stage.querySelectorAll<HTMLElement>("[data-anchor]"));
    const stationEls = Array.from(stage.querySelectorAll<HTMLElement>("[data-station]"));

    // Without motion: plain sections. Only the jump targets need placing.
    if (reducedMotion()) {
      const place = () =>
        anchors.forEach((a, i) => {
          a.style.top = `${stationEls[i]?.offsetTop ?? 0}px`;
        });
      place();
      enter.current = () => {};
      window.addEventListener("resize", place);
      return () => window.removeEventListener("resize", place);
    }

    const canvas = stage.querySelector<HTMLCanvasElement>(`.${s.thread}`)!;
    const ctx = canvas.getContext("2d")!;
    const system = stage.querySelector<HTMLElement>(`.${s.system}`)!;
    const beam = stage.querySelector<HTMLElement>(`.${s.beam}`)!;
    const counter = stage.querySelector<HTMLElement>("[data-count]");
    const css = getComputedStyle(document.documentElement);
    const PEN = css.getPropertyValue("--color-ballpoint").trim() || "#2b3fbf";
    const PEN_ON_BLACK = css.getPropertyValue("--color-sys-ink").trim() || "#ffffff";
    const coarse = window.matchMedia("(pointer: coarse)").matches;

    let q = 0; // window width
    let x = 0; // window height
    let p = 0; // focal length
    let phone = false;
    let top = 0; // the track's start, in document px
    let length = 0; // the camera's scroll length
    let endZ = 0;
    let stations: Station[] = [];
    let items: Item[] = [];
    let keys: Key[] = [];
    let line: Pt[] = [];

    let K = 0; // smoothed scroll within the track
    let reach = 0; // how far ahead of the camera the line is drawn
    let entered = 0; // when the line starts drawing itself in
    let dark = -1;
    let zone = "paper";
    let counting = false;
    let countRun = 0;
    let dirty = true;
    let onScreen = true;
    let last = { cam: NaN, K: NaN, reach: NaN };

    function measure() {
      const keep = length ? clamp(K / length, 0, 1) : 0;
      q = view.clientWidth;
      x = view.clientHeight;
      phone = q < 760;
      p = phone ? 900 : clamp(q * 0.8, 900, 1400);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = q * dpr;
      canvas.height = x * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // One-line type never runs wider than the window.
      stage.querySelectorAll<HTMLElement>("[data-fit]").forEach((el) => {
        el.style.fontSize = "";
        const w = el.offsetWidth;
        const max = q * 0.9;
        if (w > max) el.style.fontSize = `${((parseFloat(getComputedStyle(el).fontSize) * max) / w).toFixed(1)}px`;
      });

      stations = [];
      items = [];
      let z = 0;
      stationEls.forEach((sec, i) => {
        const gap = num(sec.dataset.gap, 3);
        if (i) z += gap * p;
        const [ax, ay] = pair(phone && sec.dataset.ma ? sec.dataset.ma : sec.dataset.a);
        const st: Station = {
          label: sec.dataset.label ?? "",
          z,
          gap,
          hold: num(sec.dataset.hold, 0.6),
          ease: num(sec.dataset.ease, 1),
          ax,
          ay,
          dark: sec.hasAttribute("data-dark"),
          sHold: 0,
          holdPx: 0,
        };
        stations.push(st);
        sec.querySelectorAll<HTMLElement>("[data-el]").forEach((el) => {
          const [ex, ey] = pair(phone && el.dataset.mp ? el.dataset.mp : el.dataset.p);
          const [fx, fy] = pair(el.dataset.f);
          const zo = num(el.dataset.z, 0);
          el.style.visibility = "hidden";
          el.toggleAttribute("data-far", zo > 0.2);
          items.push({
            el,
            st,
            x: ex,
            y: ey,
            zo,
            z: z + zo * p,
            ff: Math.min(1.7, Math.max(1, gap * 0.82)) * p,
            fx: phone ? fx * 0.5 : fx,
            fy,
            r: phone ? 0 : num(el.dataset.r, 0),
            vis: false,
            scan: !!el.querySelector(`.${s.card}`),
          });
        });
      });

      // Camera keyframes: travel to each station, then drift through its hold.
      keys = [];
      let n = 0;
      const travel = phone ? 0.52 : 0.46;
      stations.forEach((st, i) => {
        const zc = st.z - p;
        if (i) n += st.gap * travel * x;
        keys.push({ s: n, zc: zc - (i === 0 ? 0 : 0.11) * p, ease: i ? st.ease * 0.45 : 0 });
        st.sHold = n;
        st.holdPx = st.hold * x * 0.55;
        n += st.holdPx;
        keys.push({ s: n, zc: zc + (i === 0 ? 0.18 : 0.11) * p, ease: 0 });
      });
      length = n;

      // The line: through each station's anchor, swinging wide to alternate
      // sides between far-apart stations; a Hermite spline sampled in depth.
      const pts: Pt[] = [{ z: stations[0]!.z, x: stations[0]!.ax * q, y: stations[0]!.ay * x }];
      let side = 1;
      for (let i = 1; i < stations.length; i++) {
        const a = stations[i - 1]!;
        const b = stations[i]!;
        if (b.gap >= 2.2) {
          side = -side;
          pts.push({ z: a.z + (b.z - a.z) * 0.5, x: side * (phone ? 0.85 : 1.05) * q, y: (side > 0 ? -0.42 : 0.46) * x });
        }
        pts.push({ z: b.z, x: b.ax * q, y: b.ay * x });
      }
      endZ = pts[pts.length - 1]!.z;
      const tx: number[] = [];
      const ty: number[] = [];
      pts.forEach((_, i) => {
        const a = pts[Math.max(0, i - 1)]!;
        const b = pts[Math.min(pts.length - 1, i + 1)]!;
        const dz = Math.max(1, b.z - a.z);
        const end = i === 0 || i === pts.length - 1;
        tx[i] = end ? 0 : (b.x - a.x) / dz;
        ty[i] = end ? 0 : (b.y - a.y) / dz;
      });
      line = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i]!;
        const b = pts[i + 1]!;
        const S = Math.max(1, b.z - a.z);
        const steps = Math.max(24, Math.round((S / p) * 40));
        for (let k = 0; k < steps; k++) {
          const t = k / steps;
          const t2 = t * t;
          const t3 = t2 * t;
          const h00 = 2 * t3 - 3 * t2 + 1;
          const h10 = t3 - 2 * t2 + t;
          const h01 = -2 * t3 + 3 * t2;
          const h11 = t3 - t2;
          line.push({
            z: a.z + S * t,
            x: h00 * a.x + h10 * S * tx[i]! + h01 * b.x + h11 * S * tx[i + 1]!,
            y: h00 * a.y + h10 * S * ty[i]! + h01 * b.y + h11 * S * ty[i + 1]!,
          });
        }
      }
      line.push({ z: endZ, x: pts[pts.length - 1]!.x, y: pts[pts.length - 1]!.y });

      // Jump targets sit mid-hold, where the station is at rest.
      anchors.forEach((a, i) => {
        const st = stations[i]!;
        a.style.top = `${i === 0 ? 0 : Math.round(st.sHold + st.holdPx * 0.5)}px`;
      });
      stage.style.height = `${Math.round(length + x)}px`;
      top = stage.getBoundingClientRect().top + window.scrollY;
      K = keep * length;
      dirty = true;
    }

    function cameraAt(scroll: number) {
      if (scroll <= keys[0]!.s) return keys[0]!.zc;
      for (let i = 1; i < keys.length; i++) {
        const a = keys[i - 1]!;
        const b = keys[i]!;
        if (scroll <= b.s) {
          let t = (scroll - a.s) / Math.max(1, b.s - a.s);
          t = t * (1 - b.ease) + E(t) * b.ease;
          return a.zc + (b.zc - a.zc) * t;
        }
      }
      return keys[keys.length - 1]!.zc;
    }

    // The scan: 0 is all paper, 1 all system; the line runs down the window.
    function paintScan(cam: number) {
      let d = 0;
      stations.forEach((st) => {
        if (!st.dark) return;
        const u = st.z - cam - p;
        d = Math.max(d, Math.min(1 - E((u - 0.45 * p) / (0.85 * p)), 1 - E((-u - 0.6 * p) / (0.65 * p))));
      });
      if (Math.abs(d - dark) > 0.001) {
        dark = d;
        system.style.clipPath = `inset(0 0 ${((1 - d) * 100).toFixed(3)}% 0)`;
        beam.style.transform = `translate3d(0,${(d * x).toFixed(1)}px,0)`;
        beam.style.opacity = d > 0.002 && d < 0.998 ? "1" : "0";
        const z = d > 0.5 ? "system" : "paper";
        if (z !== zone) {
          zone = z;
          stage.dataset.zone = z;
          // The nav's backing strip reads the zone's background.
          stage.style.backgroundColor = z === "system" ? "var(--color-sys)" : "";
        }
      }

      // The first number counts up as you arrive; it resets once you've gone
      // back far enough to arrive again.
      const st = stations.find((t) => t.dark);
      if (!st || !counter) return;
      const u = st.z - cam - p;
      const to = num(counter.dataset.count, 0);
      if (!counting && u < 0.5 * p && u > -0.8 * p) {
        counting = true;
        const run = ++countRun;
        const t0 = performance.now();
        const step = (now: number) => {
          if (run !== countRun) return;
          const t = clamp((now - t0) / 1100, 0, 1);
          counter.textContent = String(Math.round(to * (1 - Math.pow(1 - t, 3))));
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
      if (counting && u > 1.4 * p) {
        counting = false;
        countRun++;
        counter.textContent = "0";
      }
    }

    // The ballpoint line, in perspective: thicker and darker near, thinning
    // and fading into the distance, ending in a dot where the pen is.
    function strokeLine(cam: number, color: string) {
      const cx = q / 2;
      const cy = x / 2;
      const near = 0.1 * p;
      const head = Math.min(cam + reach, endZ);
      type Dot = { X: number; Y: number; dz: number };
      let prev: Dot | null = null;
      let tip: Dot | null = null;
      let run: { a: number; w: number } | null = null;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      for (let i = 0; i < line.length; i++) {
        let pt = line[i]!;
        if (pt.z < cam + near) {
          prev = null;
          continue;
        }
        if (pt.z > head) {
          if (!prev) break;
          const a = line[i - 1]!;
          const j = (head - a.z) / Math.max(1, pt.z - a.z);
          pt = { z: head, x: a.x + (pt.x - a.x) * j, y: a.y + (pt.y - a.y) * j };
        }
        const dz = pt.z - cam;
        const w = p / dz;
        const g = { X: cx + pt.x * w, Y: cy + pt.y * w, dz };
        if (prev && pt.z < head && Math.abs(g.X - prev.X) + Math.abs(g.Y - prev.Y) < 1.2) continue;
        if (prev) {
          const fade = (1 - 0.82 * E((dz - 1.2 * p) / Math.max(1, reach - 1.2 * p))) * E((dz - near) / (0.3 * p));
          const a = Math.round(fade * 40) / 40;
          const lw = Math.round(clamp(2.4 * w, 0.5, 7) * 4) / 4;
          if (a <= 0) {
            if (run) ctx.stroke();
            run = null;
            prev = g;
            continue;
          }
          if (!run || run.a !== a || run.w !== lw) {
            if (run) ctx.stroke();
            run = { a, w: lw };
            ctx.globalAlpha = a;
            ctx.lineWidth = lw;
            ctx.beginPath();
            ctx.moveTo(prev.X, prev.Y);
          }
          ctx.lineTo(g.X, g.Y);
        } else if (run) {
          ctx.stroke();
          run = null;
        }
        prev = g;
        tip = g;
        if (pt.z >= head) break;
      }
      if (run) ctx.stroke();
      ctx.globalAlpha = 1;
      if (!tip) return;
      const w = p / tip.dz;
      const r = clamp(5 * w, 2.5, 14);
      const done = head >= endZ - 1;
      ctx.beginPath();
      ctx.arc(tip.X, tip.Y, done ? clamp(11 * w, 6, 22) : r, 0, Math.PI * 2);
      ctx.fill();
      if (!done) {
        ctx.globalAlpha = 0.18;
        ctx.beginPath();
        ctx.arc(tip.X, tip.Y, r * 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    // Blue on paper, paper ink on black: the same line, split at the scan.
    function paintLine(cam: number) {
      ctx.clearRect(0, 0, q, x);
      ctx.lineCap = "butt";
      ctx.lineJoin = "round";
      ctx.miterLimit = 1;
      const cut = dark * x;
      if (cut > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, q, cut);
        ctx.clip();
        strokeLine(cam, PEN_ON_BLACK);
        ctx.restore();
      }
      if (cut < x) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, cut, q, x - cut);
        ctx.clip();
        strokeLine(cam, PEN);
        ctx.restore();
      }
    }

    function paintItems(cam: number) {
      const cx = q / 2;
      const cy = x / 2;
      for (const t of items) {
        const r = t.z - cam;
        const d = p * (1 + t.zo);
        const o = r - d; // > 0 still coming, < 0 passed
        if (r < 0.16 * p || o > 2.7 * p) {
          if (t.vis) {
            t.el.style.visibility = "hidden";
            t.vis = false;
          }
          continue;
        }
        const scale = d / r;
        const k = o > 0 ? E(o / (1.9 * p)) : 0;
        const X = cx + (t.x + t.fx * k) * q * scale;
        const Y = cy + (t.y + t.fy * k) * x * scale;
        const alpha = o > 0 ? 1 - E((o - 0.45 * t.ff) / (0.55 * t.ff)) : 1 - E((-o - 0.22 * p) / (0.42 * p));
        if (alpha < 0.01) {
          if (t.vis) {
            t.el.style.visibility = "hidden";
            t.vis = false;
          }
          continue;
        }
        if (!t.vis) {
          t.el.style.visibility = "visible";
          t.vis = true;
        }
        const st = t.el.style;
        st.opacity = alpha.toFixed(3);
        st.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) translate(-50%,-50%) perspective(1100px) rotateY(${(t.r * k).toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        st.setProperty("--k", k.toFixed(3));
        const g = Math.max(0, (-o - 0.03 * p) / (0.38 * p));
        const sp = g < 1 ? 3 * g * g - 2 * g * g * g + 0.35 * (g * g * g - g * g) : 1 + 0.35 * (g - 1);
        st.setProperty("--sp", sp.toFixed(3));
        if (t.scan) {
          const scan = clamp((-o + 0.1 * p) / (0.3 * p), 0, 1);
          st.setProperty("--scan", scan.toFixed(4));
          st.setProperty("--beam", scan > 0.002 && scan < 0.998 ? "1" : "0");
        }
        st.pointerEvents = alpha > 0.6 && scale < 1.6 ? "auto" : "none";
      }
    }

    let prevTime = performance.now();
    function frame() {
      const now = performance.now();
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      if (!onScreen || !keys.length) return;

      // Lenis already smooths wheels; touch and native scroll get a little
      // inertia of their own.
      const target = clamp(window.scrollY - top, 0, length);
      const diff = target - K;
      K = coarse ? K + diff * (1 - Math.exp(-dt * (Math.abs(diff) > 3 * x ? 9 : 5.5))) : target;
      if (Math.abs(target - K) < 0.3) K = target;

      reach = entered ? (phone ? 3 : 3.3) * p * E((now - entered - 250) / 1700) : 0;
      const cam = cameraAt(K);
      if (!dirty && cam === last.cam && K === last.K && reach === last.reach) return;
      last = { cam, K, reach };
      dirty = false;
      paintScan(cam);
      paintLine(cam);
      paintItems(cam);
    }

    measure();
    if (counter) counter.textContent = "0";
    frame();

    enter.current = () => {
      stage.dataset.entered = "";
      entered = performance.now();
    };
    // The page may have entered before this effect ran.
    if (shown.current) enter.current();

    gsap.ticker.add(frame);

    const io = new IntersectionObserver(([e]) => {
      onScreen = !!e?.isIntersecting;
      dirty = true;
    });
    io.observe(stage);

    let width = window.innerWidth;
    let timer = 0;
    const onResize = () => {
      // Phones fire resize as the toolbar slides; only a new width matters.
      if (coarse && window.innerWidth === width) return;
      width = window.innerWidth;
      window.clearTimeout(timer);
      timer = window.setTimeout(measure, 150);
    };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(measure);

    return () => {
      gsap.ticker.remove(frame);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.clearTimeout(timer);
      countRun++;
      enter.current = () => {};
    };
  }, []);

  return (
    <section ref={root} className={s.stage} data-zone="paper" aria-label="Introduction">
      <div className={s.view}>
        <div className={s.system} aria-hidden="true" />
        <canvas className={s.thread} aria-hidden="true" />
        <span className={s.beam} aria-hidden="true" />

        <div className={s.station} data-station data-label="Home" data-gap="0" data-hold=".45" data-a="0.455,0" data-ma="0.46,-0.04">
          <div className={s.el} data-el data-p="0,-0.06" data-mp="0,-0.08" data-z="0" data-f="0,0.05">
            <h1 className={`${s.name} ${s.split}`} data-fit data-intro-hide>
              <span className="sr-only">{person.name}</span>
              <Letters text={person.name} />
            </h1>
          </div>
          <div className={s.el} data-el data-p="-0.31,0.34" data-mp="-0.02,0.25" data-z="-.12" data-f="-.1,.1">
            <div className={s.caption}>
              <span className={`mono ${s.label}`}>
                {person.title} · {person.location.split(",")[0]}
              </span>
              <p className={s.lede}>
                I build the software behind <em>Ethiopian banks, shipping lines and classrooms</em> — and the interfaces people use to
                reach it.
              </p>
            </div>
          </div>
          <div className={s.el} data-el data-p="0.4,0.36" data-mp="0.3,0.42" data-z="-.2" data-f="0,0">
            <button type="button" className={s.cue} onClick={() => scrollToTarget("#about")} data-cursor="Scroll">
              <i aria-hidden="true" />
              <span className={`mono ${s.label}`}>
                Scroll<span className={s.cueX}> to explore</span>
              </span>
            </button>
          </div>
        </div>

        <div className={s.station} data-station data-label="About" data-gap="3.2" data-hold=".85" data-a="-0.06,-0.36" data-ma="0.38,-0.38">
          <div className={s.el} data-el data-p="-0.22,0.02" data-mp="0,-0.2" data-z=".35" data-f="-.35,.05" data-r="28">
            <PersonnelCard />
          </div>
          <div className={s.el} data-el data-p="0.15,0.01" data-mp="0,0.23" data-z="-.08" data-f=".3,0" data-r="-22">
            <div className={s.aboutText}>
              <span className={`mono ${s.label}`}>About</span>
              <h2 className={`${s.aboutBig} ${s.split}`}>
                <span className="sr-only">Senior full-stack TypeScript and Go developer.</span>
                <Letters text="Senior full-stack TypeScript and Go developer." />
              </h2>
              <p className={s.lede}>{person.bio[0]}</p>
              <div className={s.notes}>
                {NOTES.map((n, i) => (
                  <div key={n} className={s.note}>
                    <span className={`mono ${s.label}`}>{n}</span>
                    <p>{person.bio[i + 1]}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className={`${s.station} ${s.dark}`} data-station data-dark data-label="Numbers" data-gap="3" data-hold=".7" data-a="0,0.36" data-ma="-0.4,0.42">
          {FACTS.map((f) => (
            <div key={f.label} className={s.el} data-el data-p={f.at} data-mp={f.m} data-z={f.z} data-f={f.f}>
              <div className={s.num}>
                <span className={`mono ${s.label}`}>{f.label}</span>
                <p className={s.value} data-fit aria-label={f.value}>
                  {f.count ? <span data-count={f.count}>{f.value}</span> : f.value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <span className={s.anchor} data-anchor data-section="Home" aria-hidden="true" />
      <span className={s.anchor} id="about" data-anchor data-section="About" aria-hidden="true" />
      <span className={s.anchor} id="numbers" data-anchor data-section="Numbers" aria-hidden="true" />
    </section>
  );
}
