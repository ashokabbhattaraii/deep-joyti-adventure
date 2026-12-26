"use client";

import { useEffect } from "react";

/**
 * Browsers that cannot tie an animation to the scroll position themselves,
 * such as Safari before iOS 26 and Firefox, load a small script that does it.
 */
export function ScrollMotion() {
  useEffect(() => {
    if (CSS.supports("animation-timeline: view()")) return;

    let active = true;
    let stop: (() => void) | undefined;
    void import("@repo/ui/scroll-driver").then(({ startScrollDriver }) => {
      if (active) stop = startScrollDriver();
    });

    return () => {
      active = false;
      stop?.();
    };
  }, []);

  return null;
}
