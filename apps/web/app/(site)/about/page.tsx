import { getTranslations } from "next-intl/server";
import { Container, Heading, Section } from "@repo/ui";
import { CheckList } from "@/components/common/check-list";
import { PageHero } from "@/components/common/page-hero";
import { TripCta } from "@/components/common/trip-cta";
import { WindowPhoto } from "@/components/common/window-photo";
import { WhyUs } from "@/components/home/why-us";
import { ServiceLinks } from "@/components/common/service-links";
import { getPhoto } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return createPageMetadata("about", routes.about, await getPhoto("patan"));
}

export default async function AboutPage() {
  const [t, nav, heroPhoto, introPhoto, ctaPhoto] = await Promise.all([
    getTranslations("About"),
    getTranslations("Nav"),
    getPhoto("patan"),
    getPhoto("prayerWheel"),
    getPhoto("amaDablam"),
  ]);

  return (
    <>
      <PageHero
        title={t("title")}
        lead={t("lead")}
        photo={heroPhoto}
        crumbs={[{ label: nav("about") }]}
      />

      <Section>
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <WindowPhoto
            photo={introPhoto}
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="aspect-square"
          />
          <div className="max-w-xl">
            <Heading>{t("introTitle")}</Heading>
            <p className="mt-6 text-lead">{t("intro1")}</p>
            <p className="mt-4 text-ink-muted">{t("intro2")}</p>
          </div>
        </Container>
      </Section>

      <Section tone="strong">
        <Container className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="text-lead text-on-strong-muted">
              {t("visionTitle")}
            </h2>
            <p className="mt-3 font-display text-title leading-[1.25] font-medium">
              {t("vision")}
            </p>
          </div>
          <div className="lg:mt-32">
            <h2 className="text-lead text-on-strong-muted">
              {t("missionTitle")}
            </h2>
            <p className="mt-3 font-display text-heading leading-snug font-medium">
              {t("mission")}
            </p>
          </div>
        </Container>
      </Section>

      <Section>
        <Container className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <Heading>{t("philosophyTitle")}</Heading>
            <p className="mt-6 text-lead">{t("philosophy")}</p>
          </div>
          <div>
            <Heading>{t("servicesTitle")}</Heading>
            <ServiceLinks className="mt-6" />
          </div>
        </Container>
      </Section>

      <WhyUs />

      <Section tone="muted" space="md">
        <Container className="grid gap-10 lg:grid-cols-2 lg:gap-20">
          <Heading>{t("commitmentTitle")}</Heading>
          <CheckList
            className="space-y-4 text-lead"
            items={[
              t("commitment1"),
              t("commitment2"),
              t("commitment3"),
              t("commitment4"),
            ]}
          />
        </Container>
      </Section>

      <TripCta photo={ctaPhoto} title={t("ctaTitle")} lead={t("ctaLead")} />
    </>
  );
}
