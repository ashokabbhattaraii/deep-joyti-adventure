import { useTranslations } from "next-intl";
import { Container, Section, SectionHeader } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { Photo } from "@/components/common/photo";
import { Price } from "@/components/common/price";
import { SampleBadge } from "@/components/common/sample-badge";
import { routes } from "@/lib/routes";
import type { Hotel } from "@/types/content";

export function Hotels({ hotels }: { hotels: Hotel[] }) {
  const t = useTranslations("Home.hotels");

  return (
    <Section className="border-t border-line">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeader title={t("title")} lead={t("lead")} />
          <LinkButton href={`${routes.hotels}#inquiry`} className="mt-8">
            {t("action")}
          </LinkButton>
        </div>
        <ul className="divide-y divide-line border-y border-line">
          {hotels.map((hotel) => (
            <li
              key={hotel.slug}
              className="grid gap-5 py-6 sm:grid-cols-[15rem_1fr] sm:gap-8"
            >
              <div className="group lamp-light relative aspect-[3/2] scroll-unfold overflow-clip rounded-media">
                <Photo
                  photo={hotel.photo}
                  sizes="(min-width: 640px) 240px, 100vw"
                  className="photo-zoom"
                />
              </div>
              <div className="self-center">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-heading font-semibold">
                    {hotel.name}
                  </h3>
                  <SampleBadge show={hotel.sample} />
                </div>
                <p className="text-sm text-ink-muted">{hotel.location}</p>
                <p className="mt-2">{hotel.description}</p>
                <Price
                  amount={hotel.pricePerNightNpr}
                  unit="perNight"
                  className="mt-3"
                />
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
