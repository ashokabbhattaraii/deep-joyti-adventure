"use client";

import { useEffect } from "react";

/**
 * Browsers that cannot tie an animation to the scroll position themselves,
 * such as Safari before iOS 26 and Firefox, load a small script that does it.
 */
export function ScrollMotion() {
  useEffect(() => {
    const hasNativeScrollTimeline =
      typeof CSS !== "undefined" &&
      CSS.supports("animation-timeline: view()") &&
      CSS.supports("animation-range: contain 0% contain 100%");
    if (hasNativeScrollTimeline) return;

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
