import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { BadgeCheck, Pin, Quote as QuoteIcon, Star } from "lucide-react";
import { Container, Section, SectionHeader } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { ReviewFormButton } from "@/components/home/review-form-dialog";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { whatsappUrl } from "@/lib/contact";
import type { Testimonial } from "@/types/content";

function initialsOf(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function StarRow({ rating = 5 }: { rating?: number }) {
  const safe = Math.max(1, Math.min(5, Math.round(rating)));
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`Rated ${safe} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          aria-hidden
          className={
            i <= safe
              ? "size-4 fill-amber-400 text-amber-400"
              : "size-4 text-line-strong"
          }
        />
      ))}
    </div>
  );
}

function ReviewCard({
  quote,
  name,
  country,
  trip,
  rating = 5,
  pinned = false,
}: Testimonial) {
  return (
    <figure className="group flex h-full flex-col justify-between gap-6 rounded-panel border border-line bg-surface-raised p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md sm:p-7">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <StarRow rating={rating} />
            {pinned && (
              <span
                className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-primary-ink"
                title="Pinned review"
              >
                <Pin className="size-2.5" aria-hidden />
                Featured
              </span>
            )}
          </div>
          <span
            aria-hidden
            className="grid size-8 place-items-center rounded-full bg-accent-soft text-primary-ink"
          >
            <QuoteIcon className="size-3.5" />
          </span>
        </div>

        <blockquote className="font-display text-lg leading-relaxed font-medium text-ink sm:text-[1.15rem]">
          <p>“{quote}”</p>
        </blockquote>
      </div>

      <figcaption className="flex items-center gap-3.5 border-t border-line pt-4">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold tracking-wide text-on-primary shadow-xs"
        >
          {initialsOf(name)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate font-semibold text-ink">{name}</span>
            <BadgeCheck
              className="size-4 shrink-0 text-primary-ink"
              aria-label="Verified guest"
            />
          </div>
          <span className="block truncate text-xs text-ink-muted">
            {[country, trip].filter(Boolean).join(" · ")}
          </span>
        </div>
      </figcaption>
    </figure>
  );
}

/**
 * Displays approved traveller feedback starting with admin-pinned items.
 * Switches smoothly into a continuous auto-scrolling carousel once 4+ exist.
 */
export function Testimonials({ items }: { items: Testimonial[] }) {
  const t = useTranslations("Home.testimonials");
  const message = useTranslations("Whatsapp")("review");

  const visible = items
    .filter((item) => !item.status || item.status === "approved")
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  const avgRating =
    visible.length > 0
      ? (
          visible.reduce((sum, item) => sum + (item.rating ?? 5), 0) /
          visible.length
        ).toFixed(1)
      : null;

  const useCarousel = visible.length >= 4;
  const marqueeDuration = `${Math.max(28, visible.length * 7)}s`;

  return (
    <Section tone="muted" className="overflow-x-clip">
      <Container>
        <SectionHeader
          title={t("title")}
          lead={
            visible.length > 0
              ? `Rated ${avgRating} / 5 from ${visible.length} verified guest ${
                  visible.length === 1 ? "review" : "reviews"
                }`
              : undefined
          }
          action={
            visible.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <ReviewFormButton label="Write a review" />
                <LinkButton href={whatsappUrl(message)} variant="outline">
                  <WhatsAppIcon />
                  {t("emptyAction")}
                </LinkButton>
              </div>
            ) : undefined
          }
        />

        {visible.length === 0 ? (
          <div className="mt-10 flex flex-col items-start justify-between gap-6 rounded-panel border border-dashed border-line-strong bg-surface-raised p-7 sm:flex-row sm:items-center sm:p-10">
            <div className="flex max-w-2xl items-start gap-4">
              <span
                aria-hidden
                className="grid size-12 shrink-0 place-items-center rounded-full bg-accent-soft text-primary-ink"
              >
                <QuoteIcon className="size-5" />
              </span>
              <div>
                <h3 className="font-display text-heading font-semibold text-ink">
                  {t("emptyTitle")}
                </h3>
                <p className="mt-2 text-ink-muted">{t("emptyBody")}</p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <ReviewFormButton label="Write a review" />
              <LinkButton href={whatsappUrl(message)} variant="outline">
                <WhatsAppIcon />
                {t("emptyAction")}
              </LinkButton>
            </div>
          </div>
        ) : !useCarousel ? (
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => (
              <li key={item.id} className="h-full">
                <ReviewCard {...item} />
              </li>
            ))}
          </ul>
        ) : null}
      </Container>

      {useCarousel && (
        <div
          className="reviews-marquee mt-10 py-1"
          style={
            { "--reviews-duration": marqueeDuration } as CSSProperties
          }
          aria-label="Traveller reviews carousel"
        >
          <ul className="reviews-marquee-track px-5">
            {visible.map((item) => (
              <li
                key={`a-${item.id}`}
                className="w-[82vw] max-w-[23rem] shrink-0 sm:w-[22rem] lg:w-[24rem]"
              >
                <ReviewCard {...item} />
              </li>
            ))}
            {visible.map((item) => (
              <li
                key={`b-${item.id}`}
                aria-hidden
                className="w-[82vw] max-w-[23rem] shrink-0 sm:w-[22rem] lg:w-[24rem]"
              >
                <ReviewCard {...item} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}
