import { getTranslations } from "next-intl/server";
import { Container, Heading, Section } from "@repo/ui";
import { CheckList } from "@/components/common/check-list";
import { DirectContact } from "@/components/common/direct-contact";
import { LinkButton } from "@/components/common/link-button";
import { PageHero } from "@/components/common/page-hero";
import { InquirySection } from "@/components/forms/inquiry-section";
import { PrefilledInquiryForm } from "@/components/forms/prefilled-inquiry-form";
import { VehicleRow } from "@/components/vehicles/vehicle-row";
import { getPhoto, getVehicles } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return createPageMetadata(
    "vehicles",
    routes.vehicles,
    await getPhoto("road"),
  );
}

export default async function VehiclesPage() {
  const [t, vehicles, heroPhoto] = await Promise.all([
    getTranslations("Vehicles"),
    getVehicles(),
    getPhoto("road"),
  ]);

  return (
    <>
      <PageHero
        title={t("title")}
        lead={t("lead")}
        photo={heroPhoto}
        crumbs={[{ label: t("title") }]}
      />
      <Section space="none">
        <Container className="divide-y divide-line py-6">
          {vehicles.map((vehicle) => (
            <VehicleRow key={vehicle.slug} vehicle={vehicle} />
          ))}
        </Container>
      </Section>
      <Section space="md" className="border-t border-line">
        <Container className="grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
          <div>
            <Heading>{t("conditionsTitle")}</Heading>
            <CheckList
              className="mt-6"
              items={[
                t("condition1"),
                t("condition2"),
                t("condition3"),
                t("condition4"),
              ]}
            />
          </div>
          <div className="rounded-panel bg-surface-strong p-8 text-on-strong lg:self-center">
            <h2 className="font-display text-heading font-semibold">
              {t("transferTitle")}
            </h2>
            <p className="mt-2 text-on-strong-muted">{t("transferBody")}</p>
            <LinkButton href={routes.transfers} className="mt-6">
              {t("transferAction")}
            </LinkButton>
          </div>
        </Container>
      </Section>
      <InquirySection
        title={t("formTitle")}
        lead={t("formLead")}
        aside={<DirectContact subject={t("title")} />}
      >
        <PrefilledInquiryForm
          type="vehicle"
          prefill={["vehicle", "passengers"]}
        />
      </InquirySection>
    </>
  );
}
