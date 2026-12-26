import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Container, Section } from "@repo/ui";
import { PageHero } from "@/components/common/page-hero";
import { TripCta } from "@/components/common/trip-cta";
import type { Destination, Photo, Tour, TourCategory } from "@/types/content";
import { TourExplorer } from "./tour-explorer";

type TourListPageProps = {
  category: TourCategory;
  photo: Photo;
  ctaPhoto: Photo;
  tours: Tour[];
  destinations: Destination[];
  /** Extra content between the list and the closing call to action. */
  children?: ReactNode;
};

/** Shared by the four tour pages. Only the category and photos differ. */
export function TourListPage({
  category,
  photo,
  ctaPhoto,
  tours,
  destinations,
  children,
}: TourListPageProps) {
  const t = useTranslations("Tours");
  const common = useTranslations("Common");
  const title = t(`${category}Title`);

  return (
    <>
      <PageHero
        title={title}
        lead={t(`${category}Lead`)}
        photo={photo}
        crumbs={[{ label: title }]}
      />
      <Section space="md">
        <Container>
          <TourExplorer
            category={category}
            tours={tours}
            destinations={destinations.map(({ slug, name }) => ({
              slug,
              name,
            }))}
          />
          {tours.some(({ sample }) => sample) && (
            <p className="mt-8 text-sm text-ink-muted">
              {common("sampleNote")}
            </p>
          )}
        </Container>
      </Section>
      {children}
      <TripCta photo={ctaPhoto} />
    </>
  );
}
