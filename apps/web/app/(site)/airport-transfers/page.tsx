import { getTranslations } from "next-intl/server";
import { Container, Section } from "@repo/ui";
import { DirectContact } from "@/components/common/direct-contact";
import { PageHero } from "@/components/common/page-hero";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { InquirySection } from "@/components/forms/inquiry-section";
import { getPhoto } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return createPageMetadata(
    "transfers",
    routes.transfers,
    await getPhoto("airport"),
  );
}

export default async function TransfersPage() {
  const [t, heroPhoto] = await Promise.all([
    getTranslations("Transfers"),
    getPhoto("airport"),
  ]);

  const points = [
    { title: t("point1Title"), body: t("point1Body") },
    { title: t("point2Title"), body: t("point2Body") },
    { title: t("point3Title"), body: t("point3Body") },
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
        <Container>
          <dl className="grid gap-10 md:grid-cols-3">
            {points.map(({ title, body }) => (
              <div
                key={title}
                className="relative pt-5 before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:scroll-draw-x before:bg-primary"
              >
                <dt className="font-display text-heading font-semibold">
                  {title}
                </dt>
                <dd className="mt-2 text-ink-muted">{body}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </Section>
      <InquirySection
        title={t("formTitle")}
        lead={t("formLead")}
        aside={<DirectContact subject={t("title")} />}
      >
        <InquiryForm type="transfer" />
      </InquirySection>
    </>
  );
}
