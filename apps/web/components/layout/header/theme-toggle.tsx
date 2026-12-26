"use client";

import { useTranslations } from "next-intl";
import { IconButton } from "@repo/ui";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";

export function ThemeToggle() {
  const t = useTranslations("Nav");
  const [theme, setTheme] = useTheme();
  const dark = theme === "dark";

  return (
    <IconButton
      label={dark ? t("switchToLight") : t("switchToDark")}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {/* CSS picks the icon, so the right one shows before hydration. */}
      <Moon aria-hidden className="dark:hidden" />
      <Sun aria-hidden className="not-dark:hidden" />
    </IconButton>
  );
}
