"use client";

import Link from "next/link";
import { forwardRef, useRef } from "react";
import { useTransition } from "./TransitionProvider";

type Props = Omit<React.ComponentProps<typeof Link>, "href"> & {
  href: string;
  /** Slug of the project whose [data-flight] artifact rides the transition. */
  flight?: string;
  /** Printed on the transition sheet while the page swaps. */
  label?: string;
};

// A Next <Link> (keeps prefetching) whose click plays the site transition.
// Modified clicks and new-tab targets fall through to the browser.
const TLink = forwardRef<HTMLAnchorElement, Props>(function TLink(
  { href, flight, label, onClick, children, ...rest },
  forwarded,
) {
  const { navigate } = useTransition();
  const local = useRef<HTMLAnchorElement | null>(null);

  return (
    <Link
      href={href}
      ref={(el) => {
        local.current = el;
        if (typeof forwarded === "function") forwarded(el);
        else if (forwarded) forwarded.current = el;
      }}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (rest.target === "_blank") return;
        e.preventDefault();
        const from = flight ? local.current?.querySelector<HTMLElement>("[data-flight]") : null;
        navigate(href, { flight: from && flight ? { from, slug: flight } : undefined, label });
      }}
      {...rest}
    >
      {children}
    </Link>
  );
});

export default TLink;
