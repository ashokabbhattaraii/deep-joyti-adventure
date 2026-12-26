import { useTranslations } from "next-intl";
import { cn } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { Photo } from "@/components/common/photo";
import { Price } from "@/components/common/price";
import { SampleBadge } from "@/components/common/sample-badge";
import Link from "next/link";
import { routes } from "@/lib/routes";
import type { Tour } from "@/types/content";

type TourCardProps = {
  tour: Tour;
  /** `feature` is a wide card with the photo beside the text. */
  layout?: "stacked" | "feature";
  className?: string;
};

export function TourCard({
  tour,
  layout = "stacked",
  className,
}: TourCardProps) {
  const t = useTranslations("Common");
  const href = routes.tour(tour.slug);
  const feature = layout === "feature";

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-clip rounded-panel border border-line bg-surface-raised transition-[border-color,box-shadow,translate] duration-300 ease-out-soft hover:-translate-y-1 hover:border-primary hover:shadow-xl hover:shadow-black/10",
        feature && "lg:grid lg:grid-cols-[1.35fr_1fr]",
        className,
      )}
    >
      <div
        className={cn(
          "lamp-light relative aspect-[3/2] overflow-clip",
          feature && "lg:aspect-auto lg:min-h-[27rem]",
        )}
      >
        <Photo
          photo={tour.photo}
          sizes={
            feature
              ? "(min-width: 1024px) 55vw, 100vw"
              : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
          }
          className="photo-zoom scroll-drift"
        />
      </div>
      <div
        className={cn(
          "flex flex-1 flex-col p-5 sm:p-6",
          feature && "lg:justify-center lg:p-10",
        )}
      >
        <div className="flex items-center justify-between gap-3 text-sm text-ink-muted">
          <p>
            {tour.place}, {t("days", { count: tour.days })}
          </p>
          <SampleBadge show={tour.sample} />
        </div>
        <h3
          className={cn(
            "mt-2 font-display text-heading font-semibold",
            feature && "lg:text-title lg:font-medium",
          )}
        >
          <Link href={href} className="link-line pb-0.5">
            {tour.title}
          </Link>
        </h3>
        <p className={cn("mt-2 text-ink-muted", feature && "lg:text-lead")}>
          {tour.summary}
        </p>
        <div className="mt-auto pt-5">
          <Price amount={tour.priceNpr} unit="perPerson" />
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <LinkButton href={`${href}#inquiry`}>{t("bookNow")}</LinkButton>
            <LinkButton href={href} variant="quiet" size="inline">
              {t("viewDetails")}
            </LinkButton>
          </div>
        </div>
      </div>
    </article>
  );
}
