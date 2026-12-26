import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Container, Section, SectionHeader, cn } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { Photo } from "@/components/common/photo";
import Link from "next/link";
import { routes } from "@/lib/routes";
import type { Tour } from "@/types/content";

/** Photo heights step down, so the three cities do not read as equal cards. */
const heights = ["h-96", "h-80 md:mt-16", "h-64 md:mt-32"] as const;

export function Sightseeing({ tours }: { tours: Tour[] }) {
  const t = useTranslations("Home.sightseeing");
  const common = useTranslations("Common");

  return (
    <Section>
      <Container>
        <SectionHeader
          title={t("title")}
          lead={t("lead")}
          action={
            <LinkButton href={routes.sightseeing} variant="outline">
              {t("action")}
            </LinkButton>
          }
        />
        <ul className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-3">
          {tours.slice(0, heights.length).map((tour, index) => (
            <li
              key={tour.slug}
              style={{ "--order": index } as CSSProperties}
              className="group scroll-rise"
            >
              <div
                className={cn(
                  "lamp-light relative overflow-clip rounded-media",
                  heights[index],
                )}
              >
                <Photo
                  photo={tour.photo}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="photo-zoom scroll-drift"
                />
              </div>
              <h3 className="mt-5 font-display text-heading font-semibold">
                <Link
                  href={routes.tour(tour.slug)}
                  className="link-line pb-0.5"
                >
                  {tour.title}
                </Link>
              </h3>
              <p className="text-sm text-ink-muted">
                {common("days", { count: tour.days })}
              </p>
              <ol className="relative mt-4 pl-px before:absolute before:inset-y-3 before:left-0 before:w-0.5 before:scroll-draw-y before:bg-line-strong before:transition-colors before:duration-500 group-hover:before:bg-primary">
                {tour.highlights.map((stop) => (
                  <li
                    key={stop}
                    className="relative py-1.5 pl-6 before:absolute before:top-4 before:-left-1.5 before:size-3 before:rounded-full before:border-2 before:border-surface before:bg-primary"
                  >
                    {stop}
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
