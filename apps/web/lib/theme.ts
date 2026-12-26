export type Theme = "light" | "dark";

/**
 * Puts the saved theme on <html>, or the device's when nothing is saved. Also
 * runs as an inline script, so it may not use anything outside itself.
 */
export function applyTheme() {
  let theme: string | null = null;
  try {
    theme = localStorage.getItem("theme");
  } catch {
    // Storage can be blocked. The device setting decides then.
  }
  if (theme !== "light" && theme !== "dark") {
    const dark = matchMedia("(prefers-color-scheme: dark)").matches;
    theme = dark ? "dark" : "light";
  }
  document.documentElement.dataset.theme = theme;
}

/** Runs before first paint, so nothing flashes in the wrong theme. */
export const themeScript = `(${applyTheme.toString()})()`;
