import { useTranslations } from "next-intl";
import { Container, Heading, Section } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { whatsappUrl } from "@/lib/contact";
import type { Testimonial } from "@/types/content";

function Quote({ quote, name, country, trip }: Testimonial) {
  return (
    <figure className="flex h-full flex-col justify-between gap-6">
      <blockquote className="font-display text-heading font-medium">
        <p>{quote}</p>
      </blockquote>
      <figcaption>
        <span className="block font-semibold">{name}</span>
        <span className="block text-sm text-ink-muted">
          {country}, {trip}
        </span>
      </figcaption>
    </figure>
  );
}

/** Shows approved reviews. With none yet, it invites the first one. */
export function Testimonials({ items }: { items: Testimonial[] }) {
  const t = useTranslations("Home.testimonials");
  const message = useTranslations("Whatsapp")("review");

  return (
    <Section tone="muted">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <Heading>{t("title")}</Heading>
        {items.length > 0 ? (
          <ul className="grid gap-12 sm:grid-cols-2">
            {items.map((item) => (
              <li key={item.id}>
                <Quote {...item} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="max-w-2xl">
            <h3 className="font-display text-heading font-semibold">
              {t("emptyTitle")}
            </h3>
            <p className="mt-3 text-lead text-ink-muted">{t("emptyBody")}</p>
            <LinkButton
              href={whatsappUrl(message)}
              variant="outline"
              className="mt-6"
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
