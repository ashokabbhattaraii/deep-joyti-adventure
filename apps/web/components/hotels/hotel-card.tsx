import { useLocale, useTranslations } from "next-intl";
import { Heading } from "@repo/ui";
import { FactList } from "@/components/common/fact-list";
import { LinkButton } from "@/components/common/link-button";
import { Photo } from "@/components/common/photo";
import { Price } from "@/components/common/price";
import { SampleBadge } from "@/components/common/sample-badge";
import { WhatsAppLink } from "@/components/common/whatsapp-link";
import { localizeDigits } from "@/lib/format";
import { routes } from "@/lib/routes";
import type { Hotel } from "@/types/content";

export function HotelCard({ hotel }: { hotel: Hotel }) {
  const t = useTranslations("Hotels");
  const locale = useLocale();
  const query = new URLSearchParams({ destination: hotel.location });

  return (
    <article>
      <div className="group lamp-light relative aspect-[3/2] scroll-unfold overflow-clip rounded-media">
        <Photo
          photo={hotel.photo}
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="photo-zoom scroll-drift"
        />
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Heading>{hotel.name}</Heading>
        <SampleBadge show={hotel.sample} />
      </div>
      <p className="text-ink-muted">
        {hotel.location}, {hotel.type}
      </p>
      <p className="mt-3 text-lead">{hotel.description}</p>
      <FactList
        className="mt-4 border-y border-line text-[0.9375rem]"
        facts={[
          { label: t("rooms"), value: hotel.rooms.join(", ") },
          { label: t("amenities"), value: hotel.amenities.join(", ") },
          { label: t("checkIn"), value: localizeDigits(hotel.checkIn, locale) },
          {
            label: t("checkOut"),
            value: localizeDigits(hotel.checkOut, locale),
          },
        ]}
      />
      <Price
        amount={hotel.pricePerNightNpr}
        unit="perNight"
        className="mt-5 text-lg"
      />
      <div className="mt-4 flex flex-wrap gap-3">
        <LinkButton href={`${routes.hotels}?${query}#inquiry`}>
          {t("inquire")}
        </LinkButton>
        <WhatsAppLink subject={`${hotel.name}, ${hotel.location}`} />
      </div>
    </article>
  );
}
