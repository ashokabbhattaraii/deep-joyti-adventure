import type { ReactNode } from "react";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/common/json-ld";
import { FloatingWhatsApp } from "@/components/layout/floating-whatsapp";
import { SiteHeader } from "@/components/layout/header";
import { LocaleSync } from "@/components/layout/locale-sync";
import { PointerLight } from "@/components/layout/pointer-light";
import { ScrollMotion } from "@/components/layout/scroll-motion";
import { SiteFooter } from "@/components/layout/site-footer";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { pickClientMessages } from "@/lib/client-messages";
import { businessJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Meta");
  return {
    title: { default: t("siteTitle"), template: t.raw("titleTemplate") },
    description: t("home.description"),
  };
}

/** Public-facing site shell (i18n, header, footer, WhatsApp widget, motion). */
export default async function SiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [t, messages] = await Promise.all([
    getTranslations("Common"),
    getMessages(),
  ]);

  return (
    <NextIntlClientProvider messages={pickClientMessages(messages)}>
      <LocaleSync />
      <a
        href="#main"
        className="fixed top-2 left-2 z-50 -translate-y-20 rounded-control bg-primary px-4 py-3 font-semibold text-on-primary focus:translate-y-0"
      >
        {t("skipToContent")}
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <FloatingWhatsApp />
      <SmoothScroll />
      <ScrollMotion />
      <PointerLight />
      <JsonLd data={businessJsonLd()} />
    </NextIntlClientProvider>
  );
}
