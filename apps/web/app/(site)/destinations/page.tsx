import { getTranslations } from "next-intl/server";
import { Container, Section } from "@repo/ui";
import { PageHero } from "@/components/common/page-hero";
import { TripCta } from "@/components/common/trip-cta";
import { AltitudeSteps } from "@/components/destinations/altitude-steps";
import { DestinationTable } from "@/components/destinations/destination-table";
import { getDestinations, getPhoto } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return createPageMetadata(
    "destinations",
    routes.destinations,
    await getPhoto("amaDablam"),
  );
}

export default async function DestinationsPage() {
  const [t, destinations, heroPhoto, ctaPhoto] = await Promise.all([
    getTranslations("Destinations"),
    getDestinations(),
    getPhoto("amaDablam"),
    getPhoto("kagbeni"),
  ]);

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
          <AltitudeSteps destinations={destinations} />
        </Container>
      </Section>
      <Section tone="muted" space="md">
        <Container>
          <DestinationTable destinations={destinations} />
        </Container>
      </Section>
      <TripCta photo={ctaPhoto} />
    </>
  );
}
