import { useTranslations } from "next-intl";
import { Quote as QuoteIcon } from "lucide-react";
import { Container, Section, SectionHeader } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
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

function ReviewCard({ quote, name, country, trip }: Testimonial) {
  return (
    <figure className="flex h-full flex-col justify-between gap-6 rounded-panel border border-line bg-surface-raised p-6 shadow-xs transition-shadow hover:shadow-md sm:p-7">
      <div className="space-y-4">
        <span
          aria-hidden
          className="grid size-9 place-items-center rounded-full bg-accent-soft text-primary-ink"
        >
          <QuoteIcon className="size-4" />
        </span>
        <blockquote className="font-display text-lg leading-relaxed font-medium text-ink sm:text-[1.2rem]">
          <p>{quote}</p>
        </blockquote>
      </div>
      <figcaption className="flex items-center gap-3.5 border-t border-line pt-4">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-on-primary"
        >
          {initialsOf(name)}
        </span>
        <div className="min-w-0">
          <span className="block truncate font-semibold text-ink">{name}</span>
          <span className="block truncate text-xs text-ink-muted">
            {country} · {trip}
          </span>
        </div>
      </figcaption>
    </figure>
  );
}

/** Shows approved traveller feedback in a clean card layout. */
export function Testimonials({ items }: { items: Testimonial[] }) {
  const t = useTranslations("Home.testimonials");
  const message = useTranslations("Whatsapp")("review");

  return (
    <Section tone="muted">
      <Container>
        <SectionHeader
          title={t("title")}
          lead={
            items.length > 0
              ? `${items.length} verified guest ${items.length === 1 ? "review" : "reviews"}`
              : undefined
          }
          action={
            items.length > 0 ? (
              <LinkButton href={whatsappUrl(message)} variant="outline">
                <WhatsAppIcon />
                {t("emptyAction")}
              </LinkButton>
            ) : undefined
          }
        />

        {items.length > 0 ? (
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <li key={item.id} className="h-full">
                <ReviewCard {...item} />
              </li>
            ))}
          </ul>
        ) : (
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
            <LinkButton
              href={whatsappUrl(message)}
              variant="outline"
              className="shrink-0"
            >
              <WhatsAppIcon />
              {t("emptyAction")}
            </LinkButton>
          </div>
        )}
      </Container>
    </Section>
  );
}
