import { useTranslations } from "next-intl";
import { Container, Section, SectionHeader, cn } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { Photo } from "@/components/common/photo";
import Link from "next/link";
import { routes } from "@/lib/routes";
import type { Activity } from "@/types/content";

/** Tile sizes for the mosaic, largest first. */
const tiles = ["sm:col-span-2 lg:row-span-2", "lg:row-span-2", "", ""] as const;

export function Activities({ activities }: { activities: Activity[] }) {
  const t = useTranslations("Home.activities");

  return (
    <Section>
      <Container>
        <SectionHeader
          title={t("title")}
          lead={t("lead")}
          action={
            <LinkButton href={routes.activities} variant="outline">
              {t("action")}
            </LinkButton>
          }
        />
        <ul className="mt-12 grid auto-rows-[17rem] gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {activities.slice(0, tiles.length).map((activity, index) => (
            <li key={activity.slug} className={cn("flex", tiles[index])}>
              <Link
                href={`${routes.activities}#${activity.slug}`}
                className="group lamp-light relative flex-1 overflow-clip rounded-media text-white"
              >
                <Photo
                  photo={activity.photo}
                  decorative
                  sizes={
                    index === 0
                      ? "(min-width: 1024px) 50vw, 100vw"
                      : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  }
                  className="photo-zoom scroll-drift"
                />
                <span
                  aria-hidden
                  className="absolute inset-0 bg-linear-to-t from-black/80 via-black/15 to-transparent"
                />
                <span className="absolute inset-x-0 bottom-0 p-5 transition-transform duration-500 ease-out-soft group-hover:-translate-y-1.5">
                  <span className="link-line pb-0.5 font-display text-heading font-semibold">
                    {activity.name}
                  </span>
                  <span className="mt-1 block text-sm">
                    {activity.location}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
