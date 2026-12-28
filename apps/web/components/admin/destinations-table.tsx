"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ExternalLink,
  Mountain,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@repo/ui";
import { useConfirm } from "@/components/admin/confirm-dialog";
import { ExportCsvButton } from "@/components/admin/export-csv-button";
import { deleteDestinationAction } from "@/lib/admin/actions";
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
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [query, setQuery] = useState(initialQuery);
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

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

  async function handleDeleteDestination(dest: AdminDestinationRow) {
    const ok = await confirm({
      title: "Delete destination?",
      description:
        "This permanently removes the destination guide. Linked tours will keep working without this destination.",
      itemName: dest.name,
      confirmLabel: "Delete destination",
      tone: "danger",
    });
    if (!ok) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteDestinationAction(dest.slug);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setFeedback({ type: "ok", text: `Deleted "${dest.name}".` });
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          role="alert"
          className={cn(
            "flex items-center gap-2 rounded-control border px-4 py-3 text-sm",
            feedback.type === "ok"
              ? "border-success/30 bg-success-soft text-success"
              : "border-danger/30 bg-danger-soft text-danger",
          )}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="size-4 shrink-0" aria-hidden />
          ) : (
            <AlertCircle className="size-4 shrink-0" aria-hidden />
          )}
          <span>{feedback.text}</span>
        </div>
      )}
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
        <p className="hidden sm:block">Click any row to open the CMS editor</p>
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
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((dest) => {
                  const editHref = `/admin/destinations/${encodeURIComponent(dest.slug)}`;
                  return (
                    <tr
                      key={dest.slug}
                      onClick={() => router.push(editHref)}
                      className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                    >
                      <td className="px-5 py-3.5 font-medium text-ink">
                        {dest.name}
                      </td>
                      <td className="px-5 py-3.5 text-ink-muted">
                        {dest.region}
                      </td>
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
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={editHref}
                            className="inline-flex items-center gap-1 rounded-control border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:bg-surface-muted"
                          >
                            <Pencil className="size-3" aria-hidden />
                            Edit
                          </Link>
                          <Link
                            href={routes.destination(dest.slug)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open live page for ${dest.name}`}
                            className="inline-flex items-center rounded-control p-1.5 text-primary-ink transition-colors hover:bg-accent-soft"
                          >
                            <ExternalLink className="size-3.5" aria-hidden />
                          </Link>
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => handleDeleteDestination(dest)}
                            aria-label={`Delete ${dest.name}`}
                            title="Delete destination"
                            className="grid size-7 cursor-pointer place-items-center rounded-control border border-line bg-surface text-danger hover:bg-danger-soft disabled:opacity-40"
                          >
                            <Trash2 className="size-3.5" aria-hidden />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid gap-3 md:hidden">
            {filtered.map((dest) => (
              <div
                key={dest.slug}
                className="w-full rounded-panel border border-line bg-surface-raised p-4 text-left transition-colors hover:border-primary/40"
              >
                <Link
                  href={`/admin/destinations/${encodeURIComponent(dest.slug)}`}
                  className="block"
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
                </Link>
                <div className="mt-3 flex items-center justify-end gap-2 border-t border-line pt-3">
                  <Link
                    href={`/admin/destinations/${encodeURIComponent(dest.slug)}`}
                    className="inline-flex h-8 items-center gap-1 rounded-control border border-line bg-surface px-2.5 text-xs font-medium text-ink hover:bg-surface-muted"
                  >
                    <Pencil className="size-3" aria-hidden />
                    Edit
                  </Link>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => handleDeleteDestination(dest)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-control border border-line bg-surface px-2.5 text-xs font-medium text-danger hover:bg-danger-soft disabled:opacity-40"
                  >
                    <Trash2 className="size-3" aria-hidden />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
