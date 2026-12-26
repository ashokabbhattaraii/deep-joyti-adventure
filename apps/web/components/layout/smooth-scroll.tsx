"use client";

import { useEffect } from "react";
import Lenis from "lenis";

const isDialog = (node: Element) => node instanceof HTMLDialogElement;

/**
 * Gives the mouse wheel a soft glide. Touch screens keep their native
 * scrolling.
 */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.11,
      anchors: true,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      prevent: isDialog,
      respectReducedMotion: false,
    });

    return () => lenis.destroy();
  }, []);

  return null;
}
