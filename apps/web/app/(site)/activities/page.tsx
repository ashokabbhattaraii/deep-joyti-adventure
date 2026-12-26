import { getTranslations } from "next-intl/server";
import { Container, Section } from "@repo/ui";
import { ActivityRow } from "@/components/activities/activity-row";
import { PageHero } from "@/components/common/page-hero";
import { TripCta } from "@/components/common/trip-cta";
import { getActivities, getPhoto } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return createPageMetadata(
    "activities",
    routes.activities,
    await getPhoto("paragliding"),
  );
}

export default async function ActivitiesPage() {
  const [t, activities, heroPhoto, ctaPhoto] = await Promise.all([
    getTranslations("Activities"),
    getActivities(),
    getPhoto("paragliding"),
    getPhoto("everestTrail"),
  ]);

  return (
    <>
      <PageHero
        title={t("title")}
        lead={t("lead")}
        photo={heroPhoto}
        crumbs={[{ label: t("title") }]}
      />
      <nav
        aria-label={t("jumpTo")}
        className="border-b border-line bg-surface-muted"
      >
        <Container>
          <ul className="flex gap-x-7 overflow-x-auto">
            {activities.map(({ slug, name }) => (
              <li key={slug}>
                <a
                  href={`#${slug}`}
                  className="flex min-h-14 items-center font-semibold whitespace-nowrap hover:text-primary-ink"
                >
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </nav>
      <Section>
        <Container className="grid gap-24 lg:gap-32">
          {activities.map((activity, index) => (
            <ActivityRow
              key={activity.slug}
              activity={activity}
              flipped={index % 2 === 1}
            />
          ))}
        </Container>
      </Section>
      <TripCta photo={ctaPhoto} />
    </>
  );
}
