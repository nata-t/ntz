"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Project } from "@/content/site";

const noSubscribe = () => () => {};
const BAR = "block h-[5px] w-0.5 bg-current group-data-on/read:animate-read-bar";

// Voice Guidance is about hearing a screen instead of reading it, so its
// case study can be heard too — using the browser's own speech engine.
export default function ReadAloud({ project: p }: { project: Project }) {
  const supported = useSyncExternalStore(noSubscribe, () => "speechSynthesis" in window, () => false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  if (!supported) return null;

  const toggle = () => {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const text = [
      `${p.title}.`,
      p.summary,
      `Before: ${p.before}`,
      "What I built:",
      ...p.built.map((b) => `${b}.`),
    ].join(" ");
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(u);
    setSpeaking(true);
  };

  return (
    <button
      type="button"
      className="mono inline-flex items-center gap-2.5 border border-sys-rule px-3.5 py-2.5 text-sys-ink transition-[border-color] duration-250 ease-[ease] hover:border-sys-ink"
      onClick={toggle}
      aria-pressed={speaking}
      data-cursor={speaking ? "Stop" : "Listen"}
    >
      <span className="group/read inline-flex h-[14px] items-center gap-0.5" data-on={speaking ? "" : undefined} aria-hidden="true">
        <i className={BAR} />
        <i className={`${BAR} [--delay:0.1s]`} />
        <i className={`${BAR} [--delay:0.2s]`} />
        <i className={`${BAR} [--delay:0.3s]`} />
      </span>
      {speaking ? "Stop reading" : "Read this page aloud"}
    </button>
  );
}
