"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Project } from "@/content/site";
import s from "./header.module.css";

const noSubscribe = () => () => {};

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
    <button type="button" className={`mono ${s.read}`} onClick={toggle} aria-pressed={speaking} data-cursor={speaking ? "Stop" : "Listen"}>
      <span className={s.readIcon} data-on={speaking ? "" : undefined} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      {speaking ? "Stop reading" : "Read this page aloud"}
    </button>
  );
}
