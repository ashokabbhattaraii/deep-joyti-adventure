"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@repo/ui";
import { locales, type Locale } from "@/i18n/config";
import { setLocalePreference } from "@/lib/locale";

const labels: Record<Locale, { short: string; full: string }> = {
  en: { short: "EN", full: "English" },
  ne: { short: "ने", full: "नेपाली" },
};

/** Saves the chosen language in localStorage and refreshes without changing the URL. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations("Nav");
  const active = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function select(locale: Locale) {
    if (locale === active) return;
    setLocalePreference(locale);
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div
      role="group"
      aria-label={t("language")}
      className={cn("flex items-center text-sm font-semibold", className)}
    >
      {locales.map((locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          disabled={pending}
          aria-label={labels[locale].full}
          aria-pressed={locale === active}
          onClick={() => select(locale)}
          className="grid h-11 min-w-10 cursor-pointer place-items-center rounded-control px-1 opacity-65 hover:opacity-100 aria-pressed:underline aria-pressed:decoration-primary aria-pressed:decoration-2 aria-pressed:underline-offset-6 aria-pressed:opacity-100 disabled:opacity-50"
        >
          {labels[locale].short}
        </button>
      ))}
    </div>
  );
}
