"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button, Field, Select } from "@repo/ui";
import type { Tour, TourCategory } from "@/types/content";
import { TourGrid } from "./tour-grid";

const durations = {
  short: [1, 3],
  medium: [4, 7],
  long: [8, Infinity],
} as const;

const prices = {
  low: [0, 49_999],
  mid: [50_000, 100_000],
  high: [100_001, Infinity],
} as const;

const filterNames = ["category", "destination", "duration", "price"] as const;
type FilterName = (typeof filterNames)[number];

const within = (
  value: number | null,
  ranges: Record<string, readonly [number, number]>,
  key: string,
) => {
  const range = ranges[key];
  return !range || (value !== null && value >= range[0] && value <= range[1]);
};

type TourExplorerProps = {
  tours: Tour[];
  destinations: { slug: string; name: string }[];
  /** The category this page starts with. Visitors can widen it. */
  category: TourCategory;
};

/** Filters live in the URL, so a filtered list can be shared or bookmarked. */
function FilteredTours({ tours, destinations, category }: TourExplorerProps) {
  const t = useTranslations("Tours");
  const params = useSearchParams();

  const active: Record<FilterName, string> = {
    category: params.get("category") ?? category,
    destination: params.get("destination") ?? "",
    duration: params.get("duration") ?? "",
    price: params.get("price") ?? "",
  };

  const matches = tours.filter(
    (tour) =>
      (active.category === "all" || tour.category === active.category) &&
      (!active.destination ||
        tour.destinations.some((slug) => slug === active.destination)) &&
      within(tour.days, durations, active.duration) &&
      (!tours.some((t) => t.priceNpr !== null && t.priceNpr > 0) ||
        within(tour.priceNpr, prices, active.price)),
  );

  function update(next: Partial<Record<FilterName, string>>) {
    const query = new URLSearchParams(params);
    for (const [name, value] of Object.entries(next)) {
      if (value) query.set(name, value);
      else query.delete(name);
    }
    const search = query.size > 0 ? `?${query}` : window.location.pathname;
    window.history.replaceState(null, "", search);
  }

  const clear = () =>
    update(Object.fromEntries(filterNames.map((name) => [name, ""])));
  const hasAnyPrice = tours.some((t) => t.priceNpr !== null && t.priceNpr > 0);
  const filtered = filterNames.some(
    (name) => (name !== "price" || hasAnyPrice) && params.get(name),
  );

  const selects = [
    {
      name: "category" as const,
      options: [
        ["all", t("showAllCategories")],
        ["nepal", t("categories.nepal")],
        ["trekking", t("categories.trekking")],
        ["sightseeing", t("categories.sightseeing")],
      ],
    },
    {
      name: "destination" as const,
      options: [
        ["", t("any")],
        ...destinations.map(({ slug, name }) => [slug, name]),
      ],
    },
    {
      name: "duration" as const,
      options: [
        ["", t("any")],
        ["short", t("durationShort")],
        ["medium", t("durationMedium")],
        ["long", t("durationLong")],
      ],
    },
    ...(hasAnyPrice
      ? [
          {
            name: "price" as const,
            options: [
              ["", t("any")],
              ["low", t("priceLow")],
              ["mid", t("priceMid")],
              ["high", t("priceHigh")],
            ],
          },
        ]
      : []),
  ];

  return (
    <>
      <div
        role="group"
        aria-label={t("filters")}
        className={
          hasAnyPrice
            ? "grid grid-cols-2 gap-4 rounded-panel bg-surface-muted p-4 sm:p-6 lg:grid-cols-4"
            : "grid grid-cols-1 gap-4 rounded-panel bg-surface-muted p-4 sm:grid-cols-3 sm:p-6"
        }
      >
        {selects.map(({ name, options }) => (
          <Field key={name} id={`filter-${name}`} label={t(name)}>
            <Select
              id={`filter-${name}`}
              value={active[name]}
              onChange={(event) => update({ [name]: event.target.value })}
            >
              {options.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
        ))}
      </div>

      <div className="mt-6 mb-6 flex min-h-11 items-center justify-between gap-4">
        <p role="status" className="text-ink-muted">
          {t("results", { count: matches.length })}
        </p>
        {filtered && (
          <Button variant="quiet" size="inline" onClick={clear}>
            {t("clear")}
          </Button>
        )}
      </div>

      {matches.length > 0 ? (
        <TourGrid tours={matches} />
      ) : (
        <div className="rounded-panel border border-dashed border-line-strong px-6 py-16 text-center">
          <p className="font-display text-heading font-semibold">
            {t("emptyTitle")}
          </p>
          <p className="mt-2 text-ink-muted">{t("emptyBody")}</p>
        </div>
      )}
    </>
  );
}

export function TourExplorer(props: TourExplorerProps) {
  // Search engines and slow devices get the full unfiltered list first.
  const fallback = props.tours.filter((x) => x.category === props.category);

  return (
    <Suspense fallback={<TourGrid tours={fallback} />}>
      <FilteredTours {...props} />
    </Suspense>
  );
}
