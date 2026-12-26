import { locales, type Locale } from "@/i18n/config";
import type { Resolved } from "@/types/content";

function isLocalized(value: object): value is Record<Locale, unknown> {
  return locales.every((locale) => locale in value);
}

/** Walks a record and keeps one language of every { en, ne } value. */
export function localize<T>(value: T, locale: Locale): Resolved<T> {
  if (Array.isArray(value)) {
    return value.map((item) => localize(item, locale)) as Resolved<T>;
  }
  if (value === null || typeof value !== "object") return value as Resolved<T>;
  if (isLocalized(value)) return value[locale] as Resolved<T>;

  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, localize(item, locale)]),
  ) as Resolved<T>;
}
