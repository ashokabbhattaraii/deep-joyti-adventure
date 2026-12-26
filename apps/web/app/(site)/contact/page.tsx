import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Container, Heading, Section } from "@repo/ui";
import { MapEmbed } from "@/components/common/map-embed";
import { PageHero } from "@/components/common/page-hero";
import { activeSocials, SocialLinks } from "@/components/common/social-links";
import { InquirySection } from "@/components/forms/inquiry-section";
import { PrefilledInquiryForm } from "@/components/forms/prefilled-inquiry-form";
import { site } from "@/content/site";
import { getPhoto } from "@/lib/catalog";
import { emailUrl, phoneUrl, whatsappUrl } from "@/lib/contact";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

const linkStyles =
  "inline-flex min-h-11 items-center underline max-sm:break-all decoration-primary decoration-2 underline-offset-6 hover:text-primary-ink";

export async function generateMetadata() {
  return createPageMetadata("contact", routes.contact, await getPhoto("patan"));
}

export default async function ContactPage() {
  const [t, common, whatsapp, heroPhoto] = await Promise.all([
    getTranslations("Contact"),
    getTranslations("Common"),
    getTranslations("Whatsapp"),
    getPhoto("swayambhu"),
  ]);

  const details: { label: string; value: ReactNode }[] = [
    {
      label: t("phone"),
      value: (
        <a href={phoneUrl} className={linkStyles}>
          {site.phone}
        </a>
      ),
    },
    {
      label: common("whatsapp"),
      value: (
        <a
          href={whatsappUrl(whatsapp("general"))}
          target="_blank"
          rel="noopener noreferrer"
          className={linkStyles}
        >
          {site.phone}
        </a>
      ),
    },
    {
      label: common("email"),
      value: (
        <a href={emailUrl()} className={linkStyles}>
          {site.email}
        </a>
      ),
    },
    { label: t("address"), value: t("addressValue") },
  ];

  return (
    <>
      <PageHero
        title={t("title")}
        lead={t("lead")}
        photo={heroPhoto}
        crumbs={[{ label: t("title") }]}
      />
      <Section space="md">
        <Container className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-20">
          <div>
            <Heading>{t("detailsTitle")}</Heading>
            <p className="mt-4 text-ink-muted">{site.legalName}</p>
          </div>
          <div>
            <address className="not-italic">
              <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-[auto_1fr]">
                {details.map(({ label, value }) => (
                  <div key={label}>
                    <dt className="text-ink-muted">{label}</dt>
                    <dd className="font-display text-heading font-semibold">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </address>
            {activeSocials.length > 0 && (
              <div className="mt-8 flex items-center gap-4">
                <p className="text-ink-muted">{t("follow")}</p>
                <SocialLinks />
              </div>
            )}
          </div>
        </Container>
      </Section>
      <InquirySection title={t("formTitle")} lead={t("formLead")}>
        <PrefilledInquiryForm type="general" prefill={["subject"]} />
      </InquirySection>
      <MapEmbed />
    </>
  );
}
