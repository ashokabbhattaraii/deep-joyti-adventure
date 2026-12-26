import { cookies } from "next/headers";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { defaultLocale, LOCALE_KEY, locales, type Locale } from "./config";

const messages = {
  en: () => import("../messages/en.json"),
  ne: () => import("../messages/ne.json"),
} satisfies Record<Locale, () => Promise<unknown>>;

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const requested = cookieStore.get(LOCALE_KEY)?.value;
  const locale = hasLocale(locales, requested) ? requested : defaultLocale;

  return {
    locale,
    timeZone: "Asia/Kathmandu",
    formats: {
      number: {
        /** Named outright because Chrome has no number data for Nepali. */
        native: { numberingSystem: locale === "ne" ? "deva" : "latn" },
      },
    },
    messages: (await messages[locale]()).default,
  };
});
