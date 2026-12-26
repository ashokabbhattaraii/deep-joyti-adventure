import type { Locale } from "@/i18n/config";

const NEPALI_DIGITS = "०१२३४५६७८९";

/**
 * Some browsers, Chrome included, ship no Nepali number data and quietly fall
 * back to English. Swapping the digits here gives the same text everywhere,
 * on the server and in the browser.
 */
export function localizeDigits(text: string, locale: Locale) {
  if (locale !== "ne") return text;
  return text.replace(/\d/g, (digit) => NEPALI_DIGITS[Number(digit)] ?? digit);
}

/** Nepali groups digits in lakhs (१,६५,०००); English uses thousands. */
const groupingLocales: Record<Locale, string> = { en: "en-US", ne: "en-IN" };

export function formatNumber(value: number, locale: Locale) {
  return localizeDigits(
    new Intl.NumberFormat(groupingLocales[locale]).format(value),
    locale,
  );
}

/** The time in Nepal, on a 12-hour clock in English and 24-hour in Nepali. */
export function formatNepalTime(timestamp: number, locale: Locale) {
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hourCycle: locale === "ne" ? "h23" : "h12",
    timeZone: "Asia/Kathmandu",
  }).format(timestamp);
  return localizeDigits(time, locale);
}
