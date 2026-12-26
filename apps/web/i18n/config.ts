export const locales = ["en", "ne"] as const;
export const defaultLocale = "en";
export const LOCALE_KEY = "locale";

export type Locale = (typeof locales)[number];
