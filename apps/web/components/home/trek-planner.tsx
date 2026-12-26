"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Container, Section, SectionHeader, cn } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import {
  AltitudeProfile,
  altitudeStops,
} from "@/components/tours/altitude-profile";
import { routes } from "@/lib/routes";
import type { Tour } from "@/types/content";

export function TrekPlanner({ treks }: { treks: Tour[] }) {
  const t = useTranslations("Home.trekking");
  const common = useTranslations("Common");
  const [slug, setSlug] = useState(treks[0]?.slug);
  const trek = treks.find((item) => item.slug === slug) ?? treks[0];
  if (!trek) return null;

  const highest = Math.max(
    ...altitudeStops(trek.itinerary).map(({ altitude }) => altitude),
  );
  const facts = [
    [t("length"), common("days", { count: trek.days })],
    [t("highestNight"), common("metres", { value: highest })],
    [t("grade"), trek.difficulty && common(`difficulty.${trek.difficulty}`)],
  ];

  return (
    <Section tone="strong">
      <Container>
        <SectionHeader title={t("title")} lead={t("lead")} />

        <div
          role="group"
          aria-label={t("chooseTrek")}
          className="mt-10 flex flex-wrap gap-2"
        >
          {treks.map((item) => (
            <button
              key={item.slug}
              type="button"
              aria-pressed={item.slug === trek.slug}
              onClick={() => setSlug(item.slug)}
              className={cn(
                "min-h-11 rounded-control border px-4 py-2 text-left text-[0.9375rem] font-semibold transition-colors",
                item.slug === trek.slug
                  ? "border-primary bg-primary text-on-primary"
                  : "border-white/35 hover:border-white",
              )}
            >
              {item.title}
            </button>
          ))}
        </div>

        <AltitudeProfile days={trek.itinerary} className="mt-10" />

        <div className="mt-8 flex flex-wrap items-end justify-between gap-8">
          <dl className="flex flex-wrap gap-x-12 gap-y-4">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-on-strong-muted">{label}</dt>
                <dd className="font-display text-heading font-semibold">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-3">
            <LinkButton href={routes.tour(trek.slug)}>{t("action")}</LinkButton>
            <LinkButton href={routes.trekking} variant="glass">
              {t("all")}
            </LinkButton>
          </div>
        </div>
      </Container>
    </Section>
  );
}
