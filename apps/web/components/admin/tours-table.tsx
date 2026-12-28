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
  Pencil,
  RotateCcw,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@repo/ui";
import { useConfirm } from "@/components/admin/confirm-dialog";
import { ExportCsvButton } from "@/components/admin/export-csv-button";
import { StatusBadge } from "@/components/admin/status-badge";
import { deleteTourAction, updateTourAction } from "@/lib/admin/actions";
import type { AdminTourRow } from "@/lib/admin/data";
import { routes } from "@/lib/routes";

type SortKey = "title" | "days" | "priceNpr";
type StatusFilter = "all" | "live" | "draft" | "sample" | "featured";

function formatNpr(amount: number | null) {
  return amount !== null && amount > 0
    ? `NPR ${amount.toLocaleString("en-US")}`
    : "DM for price";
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
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<string>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("title");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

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
      if (status === "live" && (tour.sample || tour.status === "draft"))
        return false;
      if (status === "draft" && tour.status !== "draft") return false;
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

  function handleToggleFeatured(tour: AdminTourRow) {
    if (tour.status === "draft") return;
    setFeedback(null);
    startTransition(async () => {
      const res = await updateTourAction(tour.slug, {
        featured: !tour.featured,
      });
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setFeedback({
        type: "ok",
        text: tour.featured
          ? `Removed "${tour.title}" from Popular tours.`
          : `Added "${tour.title}" to Popular tours on the homepage.`,
      });
      router.refresh();
    });
  }

  async function handleDeleteTour(tour: AdminTourRow) {
    const ok = await confirm({
      title: "Delete tour package?",
      description:
        "This permanently deletes the package, its itinerary, and removes it from the public site. This cannot be undone.",
      itemName: tour.title,
      confirmLabel: "Delete package",
      tone: "danger",
    });
    if (!ok) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteTourAction(tour.slug);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setFeedback({
        type: "ok",
        text: `Deleted "${tour.title}".`,
      });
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
              <option value="draft">Drafts only</option>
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
                t.status === "draft" ? "Draft" : t.sample ? "Sample" : "Live",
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
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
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
        <p className="inline-flex items-center gap-1.5">
          <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden />
          <span>
            Starred published tours show in “Popular tours in Nepal” on the
            homepage (first 4).
          </span>
        </p>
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
                  <th className="px-5 py-3">Itinerary</th>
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
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((tour) => (
                  <tr
                    key={tour.slug}
                    onClick={() =>
                      router.push(`/admin/tours/${encodeURIComponent(tour.slug)}`)
                    }
                    className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={pending || tour.status === "draft"}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleFeatured(tour);
                          }}
                          title={
                            tour.status === "draft"
                              ? "Publish first to feature on homepage"
                              : tour.featured
                                ? "Remove from Popular tours on homepage"
                                : "Show in Popular tours on homepage"
                          }
                          aria-label={
                            tour.featured
                              ? `Unfeature ${tour.title}`
                              : `Feature ${tour.title} on homepage`
                          }
                          className="cursor-pointer rounded p-0.5 transition-transform hover:scale-110 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Star
                            className={cn(
                              "size-4 transition-colors",
                              tour.featured
                                ? "fill-amber-400 text-amber-400"
                                : "text-line-strong hover:text-amber-400",
                            )}
                            aria-hidden
                          />
                        </button>
                        <span className="font-medium text-ink">
                          {tour.title}
                        </span>
                      </div>
                      <p className="mt-0.5 pl-6 text-xs text-ink-muted">
                        {tour.place}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 capitalize text-ink-muted">
                      {tour.category}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-ink-muted">
                      {tour.days}d
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-ink-muted">
                      {tour.itineraryCount} steps
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-ink-muted whitespace-nowrap">
                      {formatNpr(tour.priceNpr)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge
                        tone={
                          tour.status === "draft"
                            ? "neutral"
                            : tour.sample
                              ? "warning"
                              : "success"
                        }
                        dot
                      >
                        {tour.status === "draft"
                          ? "Draft"
                          : tour.sample
                            ? "Sample"
                            : "Live"}
                      </StatusBadge>
                    </td>
                    <td
                      className="px-5 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admin/tours/${encodeURIComponent(tour.slug)}`}
                          className="inline-flex items-center gap-1 rounded-control border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink hover:border-primary hover:text-primary-ink"
                        >
                          <Pencil className="size-3" aria-hidden />
                          Edit
                        </Link>
                        {tour.status !== "draft" && (
                          <Link
                            href={routes.tour(tour.slug)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open live ${tour.title}`}
                            title="Open live page"
                            className="grid size-7 place-items-center rounded-control border border-line bg-surface text-ink-muted hover:text-primary-ink"
                          >
                            <ExternalLink className="size-3.5" aria-hidden />
                          </Link>
                        )}
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() => handleDeleteTour(tour)}
                          aria-label={`Delete ${tour.title}`}
                          title="Delete package"
                          className="grid size-7 cursor-pointer place-items-center rounded-control border border-line bg-surface text-danger hover:bg-danger-soft disabled:opacity-40"
                        >
                          <Trash2 className="size-3.5" aria-hidden />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="grid gap-3 md:hidden">
            {filtered.map((tour) => (
              <div
                key={tour.slug}
                className="rounded-panel border border-line bg-surface-raised p-4 transition-colors hover:border-primary/40"
              >
                <Link
                  href={`/admin/tours/${encodeURIComponent(tour.slug)}`}
                  className="block text-left"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{tour.title}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {tour.place} ·{" "}
                        <span className="capitalize">{tour.category}</span>
                      </p>
                    </div>
                    <StatusBadge
                      tone={
                        tour.status === "draft"
                          ? "neutral"
                          : tour.sample
                            ? "warning"
                            : "success"
                      }
                      dot
                    >
                      {tour.status === "draft"
                        ? "Draft"
                        : tour.sample
                          ? "Sample"
                          : "Live"}
                    </StatusBadge>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-ink-muted">
                    <span className="tabular-nums">
                      {tour.days} days · {tour.itineraryCount} steps
                    </span>
                    <span className="font-semibold text-ink tabular-nums">
                      {formatNpr(tour.priceNpr)}
                    </span>
                  </div>
                </Link>
                <div className="mt-3 flex items-center justify-end gap-2 border-t border-line pt-3">
                  <Link
                    href={`/admin/tours/${encodeURIComponent(tour.slug)}`}
                    className="inline-flex h-8 items-center gap-1 rounded-control border border-line bg-surface px-2.5 text-xs font-medium text-ink hover:border-primary hover:text-primary-ink"
                  >
                    <Pencil className="size-3" aria-hidden />
                    Edit
                  </Link>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => handleDeleteTour(tour)}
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
