import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Container, Section, SectionHeader } from "@repo/ui";
import { CheckList } from "@/components/common/check-list";
import { FactList } from "@/components/common/fact-list";
import { JsonLd } from "@/components/common/json-ld";
import { LinkButton } from "@/components/common/link-button";
import { PageHero } from "@/components/common/page-hero";
import { Photo } from "@/components/common/photo";
import { WhatsAppLink } from "@/components/common/whatsapp-link";
import { AltitudeSteps } from "@/components/destinations/altitude-steps";
import { TourGrid } from "@/components/tours/tour-grid";
import {
  getDestination,
  getDestinations,
  getTours,
} from "@/lib/catalog";
import { routes } from "@/lib/routes";
import {
  breadcrumbJsonLd,
  createMetadata,
  destinationJsonLd,
} from "@/lib/seo";

type DestinationPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: DestinationPageProps): Promise<Metadata> {
  const destination = await getDestination((await params).slug);
  if (!destination) return {};

  return createMetadata({
    path: routes.destination(destination.slug),
    title: destination.name,
    description: destination.summary,
    photo: destination.photo,
  });
}

export default async function DestinationPage({
  params,
}: DestinationPageProps) {
  const { slug } = await params;
  const destination = await getDestination(slug);
  if (!destination) notFound();

  const [t, common, nav, tours, all] = await Promise.all([
    getTranslations("Destinations"),
    getTranslations("Common"),
    getTranslations("Nav"),
    getTours({ destination: destination.slug }),
    getDestinations(),
  ]);

  return (
    <>
      <JsonLd data={destinationJsonLd(destination)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: routes.home },
          { name: "Destinations", path: routes.destinations },
          {
            name: destination.name,
            path: routes.destination(destination.slug),
          },
        ])}
      />
      <PageHero
        title={destination.name}
        lead={destination.summary}
        photo={destination.photo}
        crumbs={[
          { label: t("title"), href: routes.destinations },
          { label: destination.name },
        ]}
      />
      <Section space="md">
        <Container className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <div>
            <p className="text-lead">{destination.description}</p>
            <h2 className="mt-10 font-display text-heading font-semibold">
              {t("highlights")}
            </h2>
            <CheckList items={destination.highlights} className="mt-4" />
          </div>
          <div>
            <FactList
              className="border-y border-line"
              facts={[
                {
                  label: t("altitude"),
                  value: `${common("metres", { value: destination.altitude })}, ${destination.altitudePoint}`,
                },
                { label: t("bestSeason"), value: destination.bestSeason },
                { label: t("gettingThere"), value: destination.gettingThere },
              ]}
            />
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton
                href={`${routes.plan}?destination=${encodeURIComponent(destination.name)}#inquiry`}
              >
                {nav("planTrip")}
              </LinkButton>
              <WhatsAppLink subject={destination.name} />
            </div>
          </div>
        </Container>
        <Container>
          <ul className="mt-14 grid gap-3 sm:grid-cols-2">
            {destination.gallery.slice(1).map((photo) => (
              <li
                key={photo.src.src}
                className="relative aspect-[3/2] scroll-unfold overflow-clip rounded-media sm:only:col-span-2 sm:only:aspect-[21/9]"
              >
                <Photo
                  photo={photo}
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="scroll-drift"
                />
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <Section tone="muted" space="md">
        <Container>
          <SectionHeader
            title={t("toursTitle", { name: destination.name })}
            className="mb-10"
          />
          {tours.length > 0 ? (
            <TourGrid tours={tours} />
          ) : (
            <div>
              <p className="text-lead text-ink-muted">{t("toursEmpty")}</p>
              <LinkButton href={routes.plan} className="mt-6">
                {nav("planTrip")}
              </LinkButton>
            </div>
          )}
        </Container>
      </Section>
      <Section space="md">
        <Container>
          <SectionHeader title={t("othersTitle")} className="mb-10" />
          <AltitudeSteps
            destinations={all.filter((item) => item.slug !== destination.slug)}
          />
        </Container>
      </Section>
    </>
  );
}
