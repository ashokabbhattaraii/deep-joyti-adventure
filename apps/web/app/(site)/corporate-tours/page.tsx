import { getTranslations } from "next-intl/server";
import { Container, Heading, Section } from "@repo/ui";
import { CheckList } from "@/components/common/check-list";
import { DirectContact } from "@/components/common/direct-contact";
import { PageHero } from "@/components/common/page-hero";
import { Photo } from "@/components/common/photo";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { InquirySection } from "@/components/forms/inquiry-section";
import { getPhoto } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return createPageMetadata(
    "corporate",
    routes.corporate,
    await getPhoto("phewa"),
  );
}

export default async function CorporatePage() {
  const [t, heroPhoto, sidePhoto] = await Promise.all([
    getTranslations("Corporate"),
    getPhoto("phewa"),
    getPhoto("poonHill"),
  ]);

  const types = [
    { title: t("types.retreatTitle"), body: t("types.retreatBody") },
    { title: t("types.studyTitle"), body: t("types.studyBody") },
    { title: t("types.eventTitle"), body: t("types.eventBody") },
    { title: t("types.familyTitle"), body: t("types.familyBody") },
  ];

  return (
    <>
      <PageHero
        title={t("title")}
        lead={t("lead")}
        photo={heroPhoto}
        crumbs={[{ label: t("title") }]}
      />
      <Section>
        <Container>
          <dl className="grid gap-x-16 gap-y-12 sm:grid-cols-2">
            {types.map(({ title, body }) => (
              <div key={title}>
                <dt className="font-display text-title font-medium">{title}</dt>
                <dd className="mt-3 max-w-md text-lead text-ink-muted">
                  {body}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </Section>
      <Section tone="strong" space="none">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-80 overflow-clip">
            <Photo
              photo={sidePhoto}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="scroll-drift"
            />
          </div>
          <div className="px-5 py-16 sm:px-8 lg:p-20">
            <Heading>{t("includedTitle")}</Heading>
            <CheckList
              className="mt-8 text-lead [&_svg]:text-primary"
              items={[
                t("included1"),
                t("included2"),
                t("included3"),
                t("included4"),
                t("included5"),
              ]}
            />
          </div>
        </div>
      </Section>
      <InquirySection
        title={t("formTitle")}
        lead={t("formLead")}
        aside={<DirectContact subject={t("title")} />}
      >
        <InquiryForm type="corporate" />
      </InquirySection>
    </>
  );
}
