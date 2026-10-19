"use client";

import { useLayoutEffect, useRef } from "react";
import { useTransition } from "./TransitionProvider";

/** Run a page's enter animation at the right moment: immediately on a
 * direct load, or as the transition sheet starts to retract. */
export function usePageEnter(fn: () => void) {
  const { registerEnter } = useTransition();
  const ref = useRef(fn);
  useLayoutEffect(() => {
    ref.current = fn;
  });
  useLayoutEffect(() => registerEnter(() => ref.current()), [registerEnter]);
}
