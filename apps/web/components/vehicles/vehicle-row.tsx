import { useTranslations } from "next-intl";
import { Badge, Heading } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { Photo } from "@/components/common/photo";
import { Price } from "@/components/common/price";
import { SampleBadge } from "@/components/common/sample-badge";
import { WhatsAppLink } from "@/components/common/whatsapp-link";
import { routes } from "@/lib/routes";
import type { Vehicle } from "@/types/content";

export function VehicleRow({ vehicle }: { vehicle: Vehicle }) {
  const t = useTranslations("Vehicles");
  const common = useTranslations("Common");
  const available = vehicle.availability === "onRequest";

  const facts = [
    [t("passengers"), common("people", { count: vehicle.passengers })],
    [t("luggage"), common("bags", { count: vehicle.luggage })],
    [t("driver"), t("driverIncluded")],
    [t("bestFor"), vehicle.bestFor],
  ];

  return (
    <article
      id={vehicle.slug}
      className="grid scroll-mt-28 gap-6 py-10 lg:grid-cols-[1fr_1.5fr] lg:gap-12"
    >
      <div className="group lamp-light relative aspect-[3/2] scroll-unfold overflow-clip rounded-media bg-surface-muted lg:self-start">
        <Photo
          photo={vehicle.photo}
          sizes="(min-width: 1024px) 38vw, 100vw"
          className="photo-zoom"
        />
      </div>
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <Heading className="mr-auto">{vehicle.name}</Heading>
          <SampleBadge show={vehicle.sample} />
          <Badge tone={available ? "accent" : "neutral"}>
            {available
              ? t("availabilityOnRequest")
              : t("availabilityUnavailable")}
          </Badge>
        </div>
        <p className="mt-3 text-lead text-ink-muted">{vehicle.description}</p>
        <dl className="mt-6 grid grid-cols-2 gap-x-8 gap-y-4 border-y border-line py-5 xl:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-ink-muted">{label}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-ink-muted">
          <span className="font-semibold text-ink">{t("features")}: </span>
          {vehicle.features.join(", ")}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Price
            amount={vehicle.pricePerDayNpr}
            unit="perDay"
            className="mr-auto pr-4 text-lg"
          />
          <WhatsAppLink subject={vehicle.name} />
          <LinkButton
            href={`${routes.vehicles}?vehicle=${vehicle.slug}#inquiry`}
          >
            {t("inquire")}
          </LinkButton>
        </div>
      </div>
    </article>
  );
}
