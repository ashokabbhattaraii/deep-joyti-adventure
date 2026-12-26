"use client";

import { useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Container, Section, SectionHeader, cn } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { Photo } from "@/components/common/photo";
import { Price } from "@/components/common/price";
import { SampleBadge } from "@/components/common/sample-badge";
import { formatNumber } from "@/lib/format";
import { routes } from "@/lib/routes";
import type { Vehicle } from "@/types/content";

/** Large enough to open on the tourist bus. */
const INITIAL_GROUP = 30;

export function VehicleFinder({ vehicles }: { vehicles: Vehicle[] }) {
  const t = useTranslations("Home.vehicles");
  const common = useTranslations("Common");
  const locale = useLocale();
  const id = useId();
  const [group, setGroup] = useState(INITIAL_GROUP);

  const largest = Math.max(...vehicles.map(({ passengers }) => passengers));
  const match =
    vehicles.find(({ passengers }) => passengers >= group) ?? vehicles.at(-1);
  if (!match) return null;

  const facts = [
    [t("seats"), common("people", { count: match.passengers })],
    [t("luggage"), common("bags", { count: match.luggage })],
    [t("bestFor"), match.bestFor],
  ];

  return (
    <Section tone="muted" className="overflow-x-clip">
      <Container className="grid items-center gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
        <div>
          <SectionHeader title={t("title")} lead={t("lead")} />
          <div className="mt-10">
            <label htmlFor={id} className="flex items-baseline justify-between">
              <span className="font-semibold">{t("groupSize")}</span>
              <output
                htmlFor={id}
                className="font-display text-display font-medium text-primary-ink tabular-nums"
              >
                {formatNumber(group, locale)}
              </output>
            </label>
            <input
              id={id}
              type="range"
              min={1}
              max={largest}
              value={group}
              onChange={(event) => setGroup(Number(event.target.value))}
              className="mt-4 h-11 w-full cursor-pointer accent-primary"
            />
          </div>
          <LinkButton
            href={routes.vehicles}
            variant="quiet"
            size="inline"
            className="mt-4"
          >
            {t("action")}
          </LinkButton>
        </div>

        <article
          aria-live="polite"
          className="scroll-arrive overflow-clip rounded-panel border border-line bg-surface-raised [--from:12rem]"
        >
          <div className="lamp-light relative aspect-[16/9] bg-surface-muted">
            {vehicles.map(({ slug, photo }) => (
              <Photo
                key={slug}
                photo={photo}
                decorative={slug !== match.slug}
                sizes="(min-width: 1024px) 55vw, 100vw"
                className={cn(
                  "transition-opacity duration-300",
                  slug === match.slug ? "opacity-100" : "opacity-0",
                )}
              />
            ))}
          </div>
          <div className="p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-heading font-semibold">
                {match.name}
              </h3>
              <SampleBadge show={match.sample} />
            </div>
            <dl className="mt-4 grid gap-4 sm:grid-cols-[auto_auto_1fr] sm:gap-x-10">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-ink-muted">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <Price amount={match.pricePerDayNpr} unit="perDay" />
              <LinkButton
                href={`${routes.vehicles}?vehicle=${match.slug}&passengers=${group}#inquiry`}
              >
                {t("inquire")}
              </LinkButton>
            </div>
          </div>
        </article>
      </Container>
    </Section>
  );
}
