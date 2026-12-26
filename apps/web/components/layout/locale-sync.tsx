"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { readStoredLocale, writeLocaleCookie } from "@/lib/locale";

/** Keeps <html lang> and the server cookie in sync with localStorage. */
export function LocaleSync() {
  const active = useLocale();
  const router = useRouter();

  useEffect(() => {
    const stored = readStoredLocale();
    if (stored && stored !== active) {
      writeLocaleCookie(stored);
      document.documentElement.lang = stored;
      router.refresh();
      return;
    }
    document.documentElement.lang = active;
  }, [active, router]);

  return null;
}
