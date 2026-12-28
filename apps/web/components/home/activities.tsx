import Link from "next/link";
import { useTranslations } from "next-intl";
import { Clock, MapPin } from "lucide-react";
import { Container, Section, SectionHeader, cn } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { Photo } from "@/components/common/photo";
import { routes } from "@/lib/routes";
import type { Activity } from "@/types/content";

/**
 * Dynamic showcase of all published activities (rafting, safari, paragliding,
 * cultural days, and any new activity added from the admin console).
 */
export function Activities({ activities }: { activities: Activity[] }) {
  const t = useTranslations("Home.activities");

  if (activities.length === 0) return null;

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

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {activities.map((activity, index) => {
            const featured = index === 0 && activities.length >= 4;
            return (
              <li
                key={activity.slug}
                className={cn(
                  "flex",
                  featured && "sm:col-span-2 lg:row-span-2",
                )}
              >
                <Link
                  href={`${routes.activities}#${activity.slug}`}
                  className={cn(
                    "group lamp-light relative flex flex-1 overflow-clip rounded-panel text-white",
                    featured ? "min-h-80 sm:min-h-[26rem]" : "min-h-64",
                  )}
                >
                  <Photo
                    photo={activity.photo}
                    decorative
                    sizes={
                      featured
                        ? "(min-width: 1024px) 50vw, 100vw"
                        : "(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    }
                    className="photo-zoom scroll-drift"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-transparent"
                  />

                  {/* Top metadata pills */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    {activity.difficulty && (
                      <span className="rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-medium capitalize backdrop-blur-sm">
                        {activity.difficulty}
                      </span>
                    )}
                    {activity.priceNpr !== null && !activity.sample && (
                      <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-on-primary tabular-nums">
                        NPR {activity.priceNpr.toLocaleString("en-US")}
                      </span>
                    )}
                  </div>

                  {/* Bottom title + location + duration */}
                  <div className="absolute inset-x-0 bottom-0 p-5 transition-transform duration-300 ease-out-soft group-hover:-translate-y-1">
                    <h3
                      className={cn(
                        "link-line inline-block pb-0.5 font-display font-semibold",
                        featured ? "text-title" : "text-heading",
                      )}
                    >
                      {activity.name}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/85">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5 shrink-0" aria-hidden />
                        {activity.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5 shrink-0" aria-hidden />
                        {activity.duration}
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </Section>
  );
}
