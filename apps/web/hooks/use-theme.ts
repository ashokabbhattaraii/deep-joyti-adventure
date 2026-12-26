"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { applyTheme, type Theme } from "@/lib/theme";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

/** Reads and saves the colour theme. */
export function useTheme() {
  const theme = useSyncExternalStore<Theme>(
    subscribe,
    () =>
      document.documentElement.dataset.theme === "dark" ? "dark" : "light",
    () => "light",
  );

  // Switching language replaces <html>, which drops the attribute.
  useLayoutEffect(() => {
    if (!document.documentElement.dataset.theme) applyTheme();
  }, []);

  function setTheme(next: Theme) {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be blocked. The choice still holds for this visit.
    }
  }

  return [theme, setTheme] as const;
}
