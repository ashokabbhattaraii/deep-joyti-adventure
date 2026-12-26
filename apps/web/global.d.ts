import type { Locale } from "./i18n/config";
import type en from "./messages/en.json";
import type ne from "./messages/ne.json";

/** Fails type-checking when one language file is missing a key of the other. */
type SameKeys<A, B extends A> = B;
type Checked = SameKeys<typeof en, typeof ne> & SameKeys<typeof ne, typeof en>;

declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: Checked extends never ? never : typeof en;
  }
}
