"use client";

import { IconButton } from "@repo/ui";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";

/** Self-contained theme toggle for admin (zero dependency on next-intl). */
export function AdminThemeToggle() {
  const [theme, setTheme] = useTheme();
  const dark = theme === "dark";

  return (
    <IconButton
      label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="size-10 border border-line bg-surface text-ink-muted hover:border-line-strong hover:bg-surface-muted hover:text-ink"
    >
      <Moon aria-hidden className="size-4 dark:hidden" />
      <Sun aria-hidden className="size-4 not-dark:hidden" />
    </IconButton>
  );
}
