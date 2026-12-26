import { getTranslations } from "next-intl/server";
import { Container, Section, cn } from "@repo/ui";
import { DirectContact } from "@/components/common/direct-contact";
import { PageHero } from "@/components/common/page-hero";
import { InquirySection } from "@/components/forms/inquiry-section";
import { PrefilledInquiryForm } from "@/components/forms/prefilled-inquiry-form";
import { HotelCard } from "@/components/hotels/hotel-card";
import { getHotels, getPhoto } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return createPageMetadata(
    "hotels",
    routes.hotels,
    await getPhoto("stayLakeside"),
  );
}

export default async function HotelsPage() {
  const [t, hotels, heroPhoto] = await Promise.all([
    getTranslations("Hotels"),
    getHotels(),
    getPhoto("stayLakeside"),
  ]);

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
          {hotels.some(({ sample }) => sample) && (
            <p className="mb-12 max-w-2xl rounded-control bg-notice-soft px-4 py-3 text-notice">
              {t("sampleNote")}
            </p>
          )}
          <ul className="grid gap-x-16 gap-y-20 lg:grid-cols-2">
            {hotels.map((hotel, index) => (
              <li
                key={hotel.slug}
                className={cn(index % 2 === 1 && "lg:mt-24")}
              >
                <HotelCard hotel={hotel} />
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <InquirySection
        title={t("formTitle")}
        lead={t("formLead")}
        aside={<DirectContact subject={t("title")} />}
      >
        <PrefilledInquiryForm type="hotel" prefill={["destination"]} />
      </InquirySection>
    </>
  );
}
