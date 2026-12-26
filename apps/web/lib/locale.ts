import { LOCALE_KEY, locales, type Locale } from "@/i18n/config";

export function isLocale(value: string | null | undefined): value is Locale {
  return value !== null && value !== undefined && (locales as readonly string[]).includes(value);
}

/** Reads the saved language preference from localStorage. */
export function readStoredLocale(): Locale | null {
  try {
    const stored = localStorage.getItem(LOCALE_KEY);
    return isLocale(stored) ? stored : null;
  } catch {
    return null;
  }
}

/** Mirrors the locale cookie so Server Components render the same language. */
export function writeLocaleCookie(locale: Locale) {
  document.cookie = `${LOCALE_KEY}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
}

/** Saves the language preference in localStorage and syncs cookie + <html lang>. */
export function setLocalePreference(locale: Locale) {
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    // Storage can be blocked. Cookie still preserves the choice.
  }
  writeLocaleCookie(locale);
  document.documentElement.lang = locale;
}
