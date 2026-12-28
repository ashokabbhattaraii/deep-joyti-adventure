import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Container, Section, SectionHeader } from "@repo/ui";
import { DirectContact } from "@/components/common/direct-contact";
import { JsonLd } from "@/components/common/json-ld";
import { PageHero } from "@/components/common/page-hero";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { InquirySection } from "@/components/forms/inquiry-section";
import { TourDetails } from "@/components/tours/tour-details";
import { TourGrid } from "@/components/tours/tour-grid";
import { TourSummary } from "@/components/tours/tour-summary";
import { getRelatedTours, getTour } from "@/lib/catalog";
import { categoryRoutes, routes } from "@/lib/routes";
import { breadcrumbJsonLd, createMetadata, tourJsonLd } from "@/lib/seo";

type TourPageProps = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: TourPageProps): Promise<Metadata> {
  const tour = await getTour((await params).slug);
  if (!tour) return {};

  return createMetadata({
    path: routes.tour(tour.slug),
    title: tour.title,
    description: tour.summary,
    photo: tour.photo,
  });
}

export default async function TourPage({ params }: TourPageProps) {
  const { slug } = await params;
  const tour = await getTour(slug);
  if (!tour) notFound();

  const [t, tours, related] = await Promise.all([
    getTranslations("Tour"),
    getTranslations("Tours"),
    getRelatedTours(slug),
  ]);

  return (
    <>
      <JsonLd data={tourJsonLd(tour)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: routes.home },
          {
            name: tours(`categories.${tour.category}`),
            path: categoryRoutes[tour.category],
          },
          { name: tour.title, path: routes.tour(tour.slug) },
        ])}
      />
      <PageHero
        title={tour.title}
        lead={tour.summary}
        photo={tour.photo}
        crumbs={[
          {
            label: tours(`categories.${tour.category}`),
            href: categoryRoutes[tour.category],
          },
          { label: tour.title },
        ]}
      />
      <Section space="md">
        <Container className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
          <TourDetails tour={tour} />
          <div className="max-lg:order-first">
            <TourSummary tour={tour} />
          </div>
        </Container>
      </Section>
      <InquirySection
        title={t("inquiryTitle")}
        lead={t("inquiryLead")}
        aside={<DirectContact subject={tour.title} />}
      >
        <InquiryForm type="tour" defaults={{ tour: tour.title }} />
      </InquirySection>
      <Section space="md">
        <Container>
          <SectionHeader title={t("relatedTitle")} className="mb-10" />
          <TourGrid tours={related} />
        </Container>
      </Section>
    </>
  );
}
