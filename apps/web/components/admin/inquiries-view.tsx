"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Database, Inbox, RotateCcw, Search, X } from "lucide-react";
import { cn } from "@repo/ui";
import { ExportCsvButton } from "@/components/admin/export-csv-button";
import { StatusBadge, type StatusTone } from "@/components/admin/status-badge";
import type { AdminInquiryRow } from "@/lib/admin/data";

const statusToneMap: Record<string, StatusTone> = {
  new: "warning",
  contacted: "info",
  booked: "success",
  closed: "neutral",
};

export function InquiriesView({
  inquiries,
}: {
  inquiries: AdminInquiryRow[];
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (statusFilter !== "all" && inq.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inq.reference.toLowerCase().includes(q) ||
        inq.type.toLowerCase().includes(q) ||
        inq.locale.toLowerCase().includes(q)
      );
    });
  }, [inquiries, query, statusFilter]);

  if (inquiries.length === 0) {
    return (
      <div className="rounded-panel border border-dashed border-line bg-surface-raised p-8 text-center sm:p-12">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-accent-soft text-primary-ink">
          <Inbox className="size-6" aria-hidden />
        </span>
        <h2 className="mt-4 font-display text-lg font-semibold text-ink">
          No inquiries stored yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
          Public inquiry forms currently hand visitors off to WhatsApp and email
          until a database is connected.
        </p>
        <div className="mx-auto mt-5 flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-control border border-line bg-surface-muted px-3.5 py-2 text-xs text-ink-muted">
            <Database className="size-3.5" aria-hidden />
            Wire Supabase into{" "}
            <code className="font-mono text-ink">lib/inquiries/store.ts</code>
          </div>
          <Link
            href="/admin/tours"
            className="inline-flex min-h-9 items-center rounded-control border border-line bg-surface px-3.5 text-xs font-medium text-ink transition-colors hover:bg-surface-muted"
          >
            Browse Tours & Treks
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-panel border border-line bg-surface-raised p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by reference or type…"
              aria-label="Search inquiries"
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
            filename="inquiries-export.csv"
            headers={["Reference", "Type", "Language", "Status", "Received"]}
            rows={filtered.map((i) => [
              i.reference,
              i.type,
              i.locale,
              i.status,
              i.createdAt,
            ])}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
          {["all", "new", "contacted", "booked", "closed"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors",
                statusFilter === st
                  ? "border-primary bg-primary text-on-primary"
                  : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink",
              )}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-panel border border-dashed border-line bg-surface-raised p-10 text-center">
          <p className="font-display text-base font-semibold text-ink">
            No inquiries match your filters
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setStatusFilter("all");
            }}
            className="mt-4 inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-control border border-line bg-surface px-3.5 text-sm font-medium text-ink hover:bg-surface-muted"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-panel border border-line bg-surface-raised md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-muted/60 text-xs font-medium tracking-wide text-ink-muted uppercase">
                <tr>
                  <th className="px-5 py-3">Reference</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Language</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((inquiry) => (
                  <tr
                    key={inquiry.reference}
                    className="transition-colors hover:bg-surface-muted/50"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-medium text-ink">
                      {inquiry.reference}
                    </td>
                    <td className="px-5 py-3.5 capitalize text-ink-muted">
                      {inquiry.type}
                    </td>
                    <td className="px-5 py-3.5 uppercase text-ink-muted">
                      {inquiry.locale}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge
                        tone={statusToneMap[inquiry.status] ?? "info"}
                        dot
                      >
                        {inquiry.status}
                      </StatusBadge>
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-ink-muted">
                      {new Date(inquiry.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-3 md:hidden">
            {filtered.map((inquiry) => (
              <div
                key={inquiry.reference}
                className="rounded-panel border border-line bg-surface-raised p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-semibold text-ink">
                      {inquiry.reference}
                    </p>
                    <p className="mt-0.5 text-xs capitalize text-ink-muted">
                      {inquiry.type} · {inquiry.locale.toUpperCase()}
                    </p>
                  </div>
                  <StatusBadge
                    tone={statusToneMap[inquiry.status] ?? "info"}
                    dot
                  >
                    {inquiry.status}
                  </StatusBadge>
                </div>
                <p className="mt-3 border-t border-line pt-2.5 text-xs tabular-nums text-ink-muted">
                  {new Date(inquiry.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
