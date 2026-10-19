"use client";

import { useLayoutEffect } from "react";

// Pages without an intro of their own release the pre-paint guard at once,
// so nothing (the nav included) waits on the safety timeout.
export default function IntroRelease() {
  useLayoutEffect(() => {
    document.documentElement.removeAttribute("data-intro");
  }, []);
  return null;
}
