import { useTranslations } from "next-intl";
import { FactList } from "@/components/common/fact-list";
import { LinkButton } from "@/components/common/link-button";
import { Price } from "@/components/common/price";
import { SampleBadge } from "@/components/common/sample-badge";
import { WhatsAppLink } from "@/components/common/whatsapp-link";
import type { Tour } from "@/types/content";

/** Price, key facts and booking buttons. Stays in view while reading. */
export function TourSummary({ tour }: { tour: Tour }) {
  const t = useTranslations("Tour");
  const common = useTranslations("Common");

  return (
    <aside className="rounded-panel border border-line bg-surface-raised p-6 lg:sticky lg:top-28 lg:self-start">
      <div className="flex items-start justify-between gap-3">
        <Price
          amount={tour.priceNpr}
          unit="perPerson"
          className="text-xl leading-snug"
        />
        <SampleBadge show={tour.sample} />
      </div>
      <FactList
        className="mt-4 border-y border-line text-[0.9375rem]"
        facts={[
          {
            label: t("duration"),
            value: common("days", { count: tour.days }),
          },
          { label: t("place"), value: tour.place },
          {
            label: t("difficulty"),
            value: tour.difficulty && common(`difficulty.${tour.difficulty}`),
          },
          { label: t("groupSize"), value: t("groupRange", tour.groupSize) },
          { label: t("season"), value: tour.season },
        ]}
      />
      <div className="mt-6 grid gap-3">
        <LinkButton href="#inquiry" size="lg">
          {common("bookNow")}
        </LinkButton>
        <WhatsAppLink subject={tour.title} size="lg" />
      </div>
      {tour.sample && (
        <p className="mt-4 text-sm text-ink-muted">{common("sampleNote")}</p>
      )}
    </aside>
  );
}
