"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ExternalLink,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { cn } from "@repo/ui";
import { AdminDrawer } from "@/components/admin/admin-drawer";
import { CopyButton } from "@/components/admin/copy-button";
import { ExportCsvButton } from "@/components/admin/export-csv-button";
import { StatusBadge } from "@/components/admin/status-badge";
import type { AdminTourRow } from "@/lib/admin/data";
import { routes } from "@/lib/routes";

type SortKey = "title" | "days" | "priceNpr";
type StatusFilter = "all" | "live" | "sample" | "featured";

function formatNpr(amount: number | null) {
  return amount !== null
    ? `NPR ${amount.toLocaleString("en-US")}`
    : "On request";
}

function SortIcon({
  active,
  direction,
}: {
  active: boolean;
  direction: "asc" | "desc";
}) {
  if (!active) return <ArrowUpDown className="size-3.5 opacity-50" aria-hidden />;
  return direction === "asc" ? (
    <ArrowUp className="size-3.5 text-primary-ink" aria-hidden />
  ) : (
    <ArrowDown className="size-3.5 text-primary-ink" aria-hidden />
  );
}

export function ToursTable({
  tours,
  initialQuery = "",
}: {
  tours: AdminTourRow[];
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<string>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("title");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [selected, setSelected] = useState<AdminTourRow | null>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tour of tours) {
      counts.set(tour.category, (counts.get(tour.category) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [tours]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tours.filter((tour) => {
      if (category !== "all" && tour.category !== category) return false;
      if (status === "live" && tour.sample) return false;
      if (status === "sample" && !tour.sample) return false;
      if (status === "featured" && !tour.featured) return false;
      if (!q) return true;
      return (
        tour.title.toLowerCase().includes(q) ||
        tour.slug.toLowerCase().includes(q) ||
        tour.place.toLowerCase().includes(q) ||
        tour.category.toLowerCase().includes(q) ||
        tour.destinations.some((d) => d.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "title") {
        cmp = a.title.localeCompare(b.title);
      } else if (sortKey === "days") {
        cmp = a.days - b.days;
      } else {
        const av = a.priceNpr ?? Number.MAX_SAFE_INTEGER;
        const bv = b.priceNpr ?? Number.MAX_SAFE_INTEGER;
        cmp = av - bv;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [tours, query, category, status, sortKey, sortDir]);

  const hasFilters =
    query.trim() !== "" || category !== "all" || status !== "all";

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  function clearFilters() {
    setQuery("");
    setCategory("all");
    setStatus("all");
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="rounded-panel border border-line bg-surface-raised p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, slug, place, or destination…"
              aria-label="Search tours"
              className="h-10 w-full rounded-control border border-line bg-surface pr-9 pl-9 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted/80 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-0.5 text-ink-muted hover:text-ink"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusFilter)}
              aria-label="Filter by status"
              className="h-10 cursor-pointer rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option value="all">All statuses</option>
              <option value="live">Live only</option>
              <option value="sample">Sample only</option>
              <option value="featured">Featured only</option>
            </select>

            <ExportCsvButton
              filename="tours-export.csv"
              headers={[
                "Slug",
                "Title",
                "Category",
                "Days",
                "Difficulty",
                "Price (NPR)",
                "Featured",
                "Status",
                "Destinations",
              ]}
              rows={filtered.map((t) => [
                t.slug,
                t.title,
                t.category,
                t.days,
                t.difficulty ?? "",
                t.priceNpr ?? "On request",
                t.featured ? "Yes" : "No",
                t.sample ? "Sample" : "Live",
                t.destinations.join("; "),
              ])}
            />
          </div>
        </div>

        {/* Category chips */}
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              category === "all"
                ? "border-primary bg-primary text-on-primary"
                : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink",
            )}
          >
            All
            <span className="tabular-nums opacity-80">{tours.length}</span>
          </button>
          {categories.map(([cat, count]) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors",
                category === cat
                  ? "border-primary bg-primary text-on-primary"
                  : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink",
              )}
            >
              {cat}
              <span className="tabular-nums opacity-80">{count}</span>
            </button>
          ))}

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-auto inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-primary-ink hover:underline"
            >
              <RotateCcw className="size-3" aria-hidden />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs text-ink-muted">
        <p>
          Showing{" "}
          <span className="font-semibold text-ink tabular-nums">
            {filtered.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-ink tabular-nums">
            {tours.length}
          </span>{" "}
          packages
        </p>
        <p className="hidden sm:block">Click any row to inspect details</p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-panel border border-dashed border-line bg-surface-raised p-10 text-center">
          <p className="font-display text-base font-semibold text-ink">
            No tours match your filters
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Try adjusting your search term or resetting the active filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-control border border-line bg-surface px-3.5 text-sm font-medium text-ink hover:bg-surface-muted"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            Clear filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-panel border border-line bg-surface-raised md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-muted/60 text-xs font-medium tracking-wide text-ink-muted uppercase">
                <tr>
                  <th className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort("title")}
                      className="inline-flex cursor-pointer items-center gap-1.5 hover:text-ink"
                    >
                      Title
                      <SortIcon active={sortKey === "title"} direction={sortDir} />
                    </button>
                  </th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort("days")}
                      className="inline-flex cursor-pointer items-center gap-1.5 hover:text-ink"
                    >
                      Days
                      <SortIcon active={sortKey === "days"} direction={sortDir} />
                    </button>
                  </th>
                  <th className="px-5 py-3">Difficulty</th>
                  <th className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort("priceNpr")}
                      className="inline-flex cursor-pointer items-center gap-1.5 hover:text-ink"
                    >
                      Price
                      <SortIcon
                        active={sortKey === "priceNpr"}
                        direction={sortDir}
                      />
                    </button>
                  </th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((tour) => (
                  <tr
                    key={tour.slug}
                    onClick={() => setSelected(tour)}
                    className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-ink">
                          {tour.title}
                        </span>
                        {tour.featured && (
                          <Sparkles
                            className="size-3.5 shrink-0 text-primary-ink"
                            aria-label="Featured"
                          />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {tour.place}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 capitalize text-ink-muted">
                      {tour.category}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-ink-muted">
                      {tour.days}d
                    </td>
                    <td className="px-5 py-3.5 capitalize text-ink-muted">
                      {tour.difficulty ?? "—"}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-ink-muted whitespace-nowrap">
                      {formatNpr(tour.priceNpr)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge
                        tone={tour.sample ? "warning" : "success"}
                        dot
                      >
                        {tour.sample ? "Sample" : "Live"}
                      </StatusBadge>
                    </td>
                    <td
                      className="px-5 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Link
                        href={routes.tour(tour.slug)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-control px-2 py-1 text-xs font-medium text-primary-ink hover:bg-accent-soft"
                      >
                        Open
                        <ExternalLink className="size-3" aria-hidden />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="grid gap-3 md:hidden">
            {filtered.map((tour) => (
              <button
                key={tour.slug}
                type="button"
                onClick={() => setSelected(tour)}
                className="w-full cursor-pointer rounded-panel border border-line bg-surface-raised p-4 text-left transition-colors hover:border-primary/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-ink">{tour.title}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {tour.place} ·{" "}
                      <span className="capitalize">{tour.category}</span>
                    </p>
                  </div>
                  <StatusBadge tone={tour.sample ? "warning" : "success"} dot>
                    {tour.sample ? "Sample" : "Live"}
                  </StatusBadge>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-ink-muted">
                  <span className="tabular-nums">
                    {tour.days} days
                    {tour.difficulty ? ` · ${tour.difficulty}` : ""}
                  </span>
                  <span className="font-semibold text-ink tabular-nums">
                    {formatNpr(tour.priceNpr)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      {/* Detail Drawer */}
      <AdminDrawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.title ?? ""}
        subtitle={selected ? `${selected.place} · ${selected.category}` : undefined}
        badge={
          selected && (
            <StatusBadge tone={selected.sample ? "warning" : "success"} dot>
              {selected.sample ? "Sample" : "Live"}
            </StatusBadge>
          )
        }
        footer={
          selected && (
            <>
              <CopyButton value={selected.slug} label="Copy slug" />
              <Link
                href={routes.tour(selected.slug)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-control bg-primary px-3.5 text-xs font-semibold text-on-primary transition-colors hover:bg-primary-hover"
              >
                Open live page
                <ExternalLink className="size-3.5" aria-hidden />
              </Link>
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-6 text-sm">
            <p className="leading-relaxed text-ink-muted">{selected.summary}</p>

            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-control border border-line bg-surface p-3">
                <dt className="text-[11px] font-medium tracking-wide text-ink-muted uppercase">
                  Price / Person
                </dt>
                <dd className="mt-1 font-semibold text-ink tabular-nums">
                  {formatNpr(selected.priceNpr)}
                </dd>
              </div>
              <div className="rounded-control border border-line bg-surface p-3">
                <dt className="text-[11px] font-medium tracking-wide text-ink-muted uppercase">
                  Duration
                </dt>
                <dd className="mt-1 font-semibold text-ink tabular-nums">
                  {selected.days} days ({selected.itineraryCount} steps)
                </dd>
              </div>
              <div className="rounded-control border border-line bg-surface p-3">
                <dt className="text-[11px] font-medium tracking-wide text-ink-muted uppercase">
                  Group Size
                </dt>
                <dd className="mt-1 inline-flex items-center gap-1.5 font-semibold text-ink tabular-nums">
                  <Users className="size-3.5 text-ink-muted" aria-hidden />
                  {selected.groupSize.min}–{selected.groupSize.max} guests
                </dd>
              </div>
              <div className="rounded-control border border-line bg-surface p-3">
                <dt className="text-[11px] font-medium tracking-wide text-ink-muted uppercase">
                  Difficulty
                </dt>
                <dd className="mt-1 font-semibold text-ink capitalize">
                  {selected.difficulty ?? "Not specified"}
                </dd>
              </div>
            </dl>

            <div className="space-y-2.5 border-t border-line pt-4">
              <h3 className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                Trip Logistics
              </h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Best season</dt>
                  <dd className="text-right font-medium text-ink">
                    {selected.season}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Accommodation</dt>
                  <dd className="text-right font-medium text-ink">
                    {selected.accommodation}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Transport</dt>
                  <dd className="text-right font-medium text-ink">
                    {selected.transport}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Inclusions / Exclusions</dt>
                  <dd className="text-right font-medium text-ink tabular-nums">
                    {selected.includedCount} included · {selected.excludedCount}{" "}
                    excluded
                  </dd>
                </div>
              </dl>
            </div>

            {selected.destinations.length > 0 && (
              <div className="space-y-2 border-t border-line pt-4">
                <h3 className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                  Linked Destinations
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {selected.destinations.map((dest) => (
                    <Link
                      key={dest}
                      href={`/admin/destinations?q=${encodeURIComponent(dest)}`}
                      className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-medium capitalize text-ink hover:border-primary/50 hover:bg-accent-soft"
                    >
                      <MapPin className="size-3 text-ink-muted" aria-hidden />
                      {dest}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {selected.highlights.length > 0 && (
              <div className="space-y-2 border-t border-line pt-4">
                <h3 className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                  Highlights
                </h3>
                <ul className="list-disc space-y-1 pl-5 text-ink-muted">
                  {selected.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </AdminDrawer>
    </div>
  );
}
