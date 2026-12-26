"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ExternalLink,
  Mountain,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { AdminDrawer } from "@/components/admin/admin-drawer";
import { CopyButton } from "@/components/admin/copy-button";
import { ExportCsvButton } from "@/components/admin/export-csv-button";
import type { AdminDestinationRow } from "@/lib/admin/data";
import { routes } from "@/lib/routes";

type SortKey = "name" | "altitude" | "tourCount";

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

export function DestinationsTable({
  destinations,
  initialQuery = "",
}: {
  destinations: AdminDestinationRow[];
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [selected, setSelected] = useState<AdminDestinationRow | null>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = destinations.filter((dest) => {
      if (!q) return true;
      return (
        dest.name.toLowerCase().includes(q) ||
        dest.slug.toLowerCase().includes(q) ||
        dest.region.toLowerCase().includes(q) ||
        dest.bestSeason.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.name.localeCompare(b.name);
      else if (sortKey === "altitude") cmp = a.altitude - b.altitude;
      else cmp = a.tourCount - b.tourCount;
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [destinations, query, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-panel border border-line bg-surface-raised p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, region, or season…"
            aria-label="Search destinations"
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

        <ExportCsvButton
          filename="destinations-export.csv"
          headers={[
            "Slug",
            "Name",
            "Region",
            "Altitude (m)",
            "Best Season",
            "Linked Tours",
          ]}
          rows={filtered.map((d) => [
            d.slug,
            d.name,
            d.region,
            d.altitude,
            d.bestSeason,
            d.tourCount,
          ])}
        />
      </div>

      <div className="flex items-center justify-between text-xs text-ink-muted">
        <p>
          Showing{" "}
          <span className="font-semibold text-ink tabular-nums">
            {filtered.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-ink tabular-nums">
            {destinations.length}
          </span>{" "}
          destinations
        </p>
        <p className="hidden sm:block">Click any row to inspect details</p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-panel border border-dashed border-line bg-surface-raised p-10 text-center">
          <p className="font-display text-base font-semibold text-ink">
            No destinations match “{query}”
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-4 inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-control border border-line bg-surface px-3.5 text-sm font-medium text-ink hover:bg-surface-muted"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            Clear search
          </button>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-panel border border-line bg-surface-raised md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-muted/60 text-xs font-medium tracking-wide text-ink-muted uppercase">
                <tr>
                  <th className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort("name")}
                      className="inline-flex cursor-pointer items-center gap-1.5 hover:text-ink"
                    >
                      Destination
                      <SortIcon active={sortKey === "name"} direction={sortDir} />
                    </button>
                  </th>
                  <th className="px-5 py-3">Region</th>
                  <th className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort("altitude")}
                      className="inline-flex cursor-pointer items-center gap-1.5 hover:text-ink"
                    >
                      Altitude
                      <SortIcon
                        active={sortKey === "altitude"}
                        direction={sortDir}
                      />
                    </button>
                  </th>
                  <th className="px-5 py-3">Best Season</th>
                  <th className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort("tourCount")}
                      className="inline-flex cursor-pointer items-center gap-1.5 hover:text-ink"
                    >
                      Linked Tours
                      <SortIcon
                        active={sortKey === "tourCount"}
                        direction={sortDir}
                      />
                    </button>
                  </th>
                  <th className="px-5 py-3 text-right">Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((dest) => (
                  <tr
                    key={dest.slug}
                    onClick={() => setSelected(dest)}
                    className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                  >
                    <td className="px-5 py-3.5 font-medium text-ink">
                      {dest.name}
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">{dest.region}</td>
                    <td className="px-5 py-3.5 tabular-nums text-ink-muted">
                      {dest.altitude.toLocaleString("en-US")} m
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">
                      {dest.bestSeason}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-ink-muted">
                      {dest.tourCount}
                    </td>
                    <td
                      className="px-5 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Link
                        href={routes.destination(dest.slug)}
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

          <div className="grid gap-3 md:hidden">
            {filtered.map((dest) => (
              <button
                key={dest.slug}
                type="button"
                onClick={() => setSelected(dest)}
                className="w-full cursor-pointer rounded-panel border border-line bg-surface-raised p-4 text-left transition-colors hover:border-primary/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-ink">{dest.name}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {dest.region}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-muted px-2.5 py-0.5 text-xs font-medium tabular-nums text-ink">
                    <Mountain className="size-3 text-ink-muted" aria-hidden />
                    {dest.altitude.toLocaleString("en-US")} m
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs text-ink-muted">
                  <span>{dest.bestSeason}</span>
                  <span className="font-semibold text-ink tabular-nums">
                    {dest.tourCount} tours
                  </span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      <AdminDrawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ""}
        subtitle={selected?.region}
        footer={
          selected && (
            <>
              <CopyButton value={selected.slug} label="Copy slug" />
              <Link
                href={`/admin/tours?q=${encodeURIComponent(selected.slug)}`}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-control border border-line bg-surface px-3 text-xs font-medium text-ink hover:bg-surface-muted"
              >
                View {selected.tourCount} tours
              </Link>
              <Link
                href={routes.destination(selected.slug)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-control bg-primary px-3.5 text-xs font-semibold text-on-primary hover:bg-primary-hover"
              >
                Open live page
                <ExternalLink className="size-3.5" aria-hidden />
              </Link>
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-5 text-sm">
            <p className="leading-relaxed text-ink-muted">{selected.summary}</p>
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-control border border-line bg-surface p-3">
                <dt className="text-[11px] font-medium tracking-wide text-ink-muted uppercase">
                  Altitude
                </dt>
                <dd className="mt-1 font-semibold text-ink tabular-nums">
                  {selected.altitude.toLocaleString("en-US")} m
                </dd>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {selected.altitudePoint}
                </p>
              </div>
              <div className="rounded-control border border-line bg-surface p-3">
                <dt className="text-[11px] font-medium tracking-wide text-ink-muted uppercase">
                  Best Season
                </dt>
                <dd className="mt-1 font-semibold text-ink">
                  {selected.bestSeason}
                </dd>
              </div>
            </dl>
            <div className="border-t border-line pt-4">
              <h3 className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                Getting There
              </h3>
              <p className="mt-1.5 text-ink-muted">{selected.gettingThere}</p>
            </div>
            {selected.highlights.length > 0 && (
              <div className="border-t border-line pt-4">
                <h3 className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                  Highlights
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-muted">
                  {selected.highlights.map((h) => (
                    <li key={h}>{h}</li>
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
