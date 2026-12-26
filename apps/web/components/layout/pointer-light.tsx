"use client";

import { useEffect } from "react";

/** Tells `lamp-light` photos where the mouse is, so the glow can follow it. */
export function PointerLight() {
  useEffect(() => {
    function onMove({ target, clientX, clientY, pointerType }: PointerEvent) {
      if (pointerType !== "mouse" || !(target instanceof Element)) return;
      const photo = target.closest<HTMLElement>(".lamp-light");
      if (!photo) return;

      const { left, top } = photo.getBoundingClientRect();
      photo.style.setProperty("--lamp-x", `${clientX - left}px`);
      photo.style.setProperty("--lamp-y", `${clientY - top}px`);
    }

    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);

  return null;
}
