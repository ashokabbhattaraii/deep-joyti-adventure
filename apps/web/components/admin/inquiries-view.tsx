"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Inbox,
  Mail,
  MessageCircle,
  Phone,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Button, cn } from "@repo/ui";
import { AdminDrawer } from "@/components/admin/admin-drawer";
import { useConfirm } from "@/components/admin/confirm-dialog";
import { CopyButton } from "@/components/admin/copy-button";
import { ExportCsvButton } from "@/components/admin/export-csv-button";
import { StatusBadge, type StatusTone } from "@/components/admin/status-badge";
import {
  deleteInquiryAction,
  updateInquiryStatusAction,
} from "@/lib/admin/actions";
import type { AdminInquiryRow } from "@/lib/admin/data";

const STATUSES = ["new", "contacted", "booked", "closed"] as const;

const statusToneMap: Record<string, StatusTone> = {
  new: "warning",
  contacted: "info",
  booked: "success",
  closed: "neutral",
};

const FIELD_LABELS: Record<string, string> = {
  name: "Name",
  email: "Email",
  phone: "Phone",
  whatsapp: "WhatsApp",
  country: "Country",
  organization: "Organization",
  subject: "Subject",
  tour: "Tour / Package",
  destination: "Destination",
  vehicle: "Vehicle",
  transport: "Transport",
  direction: "Direction",
  airport: "Airport",
  flightNumber: "Flight No.",
  pickup: "Pickup",
  dropoff: "Drop-off",
  pickupDate: "Pickup Date",
  pickupTime: "Pickup Time",
  returnDate: "Return Date",
  arrivalDate: "Arrival Date",
  arrivalTime: "Arrival Time",
  startDate: "Start Date",
  endDate: "End Date",
  checkIn: "Check-in",
  checkOut: "Check-out",
  days: "Days",
  travelers: "Travelers",
  passengers: "Passengers",
  rooms: "Rooms",
  guests: "Guests",
  luggage: "Luggage",
  accommodation: "Accommodation",
  travelStyle: "Travel Style",
  budget: "Budget",
  purpose: "Purpose",
  requirements: "Requirements",
  message: "Message",
};

function labelForField(key: string): string {
  return (
    FIELD_LABELS[key] ??
    key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())
  );
}

function getSummary(inq: AdminInquiryRow): string {
  return (
    inq.values.tour ||
    inq.values.destination ||
    inq.values.vehicle ||
    inq.values.organization ||
    inq.values.subject ||
    "—"
  );
}

function whatsappHref(phone: string, reference: string): string {
  const digits = phone.replace(/\D/g, "");
  const text = encodeURIComponent(
    `Hello! Following up on your inquiry (${reference}) with Deep Jyoti Adventure.`,
  );
  return `https://wa.me/${digits}?text=${text}`;
}

export function InquiriesView({
  inquiries,
}: {
  inquiries: AdminInquiryRow[];
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selected, setSelected] = useState<AdminInquiryRow | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: inquiries.length };
    for (const s of STATUSES) map[s] = 0;
    for (const inq of inquiries) {
      map[inq.status] = (map[inq.status] ?? 0) + 1;
    }
    return map;
  }, [inquiries]);

  function handleStatusChange(reference: string, status: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateInquiryStatusAction(
        reference,
        status as (typeof STATUSES)[number],
      );
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      if (selected?.reference === reference) {
        setSelected({ ...selected, status });
      }
      setFeedback({ type: "ok", text: res.message ?? "Status updated." });
      router.refresh();
    });
  }

  async function handleDelete(reference: string) {
    const ok = await confirm({
      title: "Delete inquiry?",
      description:
        "This customer inquiry record will be permanently deleted from the inbox.",
      itemName: reference,
      confirmLabel: "Delete inquiry",
      tone: "danger",
    });
    if (!ok) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteInquiryAction(reference);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      if (selected?.reference === reference) setSelected(null);
      setFeedback({ type: "ok", text: res.message ?? "Inquiry deleted." });
      router.refresh();
    });
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (statusFilter !== "all" && inq.status !== statusFilter) return false;
      if (!q) return true;
      const haystack = [
        inq.reference,
        inq.type,
        inq.locale,
        ...Object.values(inq.values),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [inquiries, query, statusFilter]);

  if (inquiries.length === 0) {
    return (
      <div className="rounded-panel border border-dashed border-line bg-surface-raised p-8 text-center sm:p-12">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-accent-soft text-primary-ink">
          <Inbox className="size-6" aria-hidden />
        </span>
        <h2 className="mt-4 font-display text-lg font-semibold text-ink">
          No inquiries yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
          New submissions from your streamlined public forms will appear here
          ready for one-click WhatsApp, phone, or email follow-up.
        </p>
        <div className="mx-auto mt-5 flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-control border border-line bg-surface-muted px-3.5 py-2 text-xs text-ink-muted">
            <Database className="size-3.5" aria-hidden />
            API endpoint:{" "}
            <code className="font-mono text-ink">/inquiries</code>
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
              placeholder="Search name, email, phone, tour, or ref…"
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
            headers={[
              "Reference",
              "Type",
              "Status",
              "Name",
              "Email",
              "Phone",
              "Summary",
              "Received",
            ]}
            rows={filtered.map((i) => [
              i.reference,
              i.type,
              i.status,
              i.values.name ?? "",
              i.values.email ?? "",
              i.values.phone ?? i.values.whatsapp ?? "",
              getSummary(i),
              i.createdAt,
            ])}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
          {(["all", ...STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors",
                statusFilter === st
                  ? "border-primary bg-primary text-on-primary"
                  : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink",
              )}
            >
              {st}
              <span className="tabular-nums opacity-80">
                {counts[st] ?? 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div
          role="alert"
          className={
            feedback.type === "ok"
              ? "flex items-center gap-2 rounded-control border border-success/30 bg-success-soft px-3.5 py-2.5 text-sm text-success"
              : "flex items-center gap-2 rounded-control border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
          }
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="size-4 shrink-0" />
          ) : (
            <AlertCircle className="size-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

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
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Request</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Received</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((inquiry) => (
                  <tr
                    key={inquiry.reference}
                    onClick={() => setSelected(inquiry)}
                    className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-ink">
                        {inquiry.values.name ?? inquiry.reference}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {inquiry.values.phone ??
                          inquiry.values.email ??
                          inquiry.reference}
                      </p>
                    </td>
                    <td className="max-w-xs truncate px-5 py-3.5 text-ink-muted">
                      {getSummary(inquiry)}
                    </td>
                    <td className="px-5 py-3.5 capitalize text-ink-muted">
                      {inquiry.type}
                    </td>
                    <td
                      className="px-5 py-3.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        disabled={pending}
                        value={inquiry.status}
                        aria-label={`Status for ${inquiry.reference}`}
                        onChange={(e) =>
                          handleStatusChange(inquiry.reference, e.target.value)
                        }
                        className="h-8 cursor-pointer rounded-control border border-line bg-surface px-2 text-xs font-medium text-ink capitalize outline-none focus:border-primary"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-xs tabular-nums text-ink-muted whitespace-nowrap">
                      {new Date(inquiry.createdAt).toLocaleDateString()}
                    </td>
                    <td
                      className="px-5 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => handleDelete(inquiry.reference)}
                        title="Delete inquiry"
                        aria-label={`Delete ${inquiry.reference}`}
                        className="cursor-pointer rounded-control border border-line p-1.5 text-danger hover:bg-danger-soft disabled:opacity-50"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-3 md:hidden">
            {filtered.map((inquiry) => (
              <button
                key={inquiry.reference}
                type="button"
                onClick={() => setSelected(inquiry)}
                className="w-full cursor-pointer rounded-panel border border-line bg-surface-raised p-4 text-left transition-colors hover:border-primary/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">
                      {inquiry.values.name ?? inquiry.reference}
                    </p>
                    <p className="mt-0.5 truncate text-xs capitalize text-ink-muted">
                      {inquiry.type} · {getSummary(inquiry)}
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
              </button>
            ))}
          </div>
        </>
      )}

      {/* Detail & Quick Follow-up Drawer */}
      <AdminDrawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.values.name ?? selected?.reference ?? ""}
        subtitle={
          selected
            ? `${selected.reference} · ${selected.type} (${selected.locale.toUpperCase()})`
            : undefined
        }
        badge={
          selected && (
            <StatusBadge
              tone={statusToneMap[selected.status] ?? "info"}
              dot
            >
              {selected.status}
            </StatusBadge>
          )
        }
        footer={
          selected && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleDelete(selected.reference)}
                className="mr-auto border-danger/30 text-danger hover:bg-danger-soft"
              >
                <Trash2 className="size-4" aria-hidden />
                Delete
              </Button>
              <CopyButton value={selected.reference} label="Copy ref" />
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-5 text-sm">
            {/* One-click contact bar */}
            <div className="flex flex-wrap gap-2">
              {selected.values.phone && (
                <a
                  href={`tel:${selected.values.phone}`}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-control border border-line bg-surface px-3 text-xs font-medium text-ink hover:bg-surface-muted"
                >
                  <Phone className="size-3.5 text-primary-ink" aria-hidden />
                  Call
                </a>
              )}
              {(selected.values.whatsapp || selected.values.phone) && (
                <a
                  href={whatsappHref(
                    selected.values.whatsapp ?? selected.values.phone!,
                    selected.reference,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-control bg-whatsapp px-3 text-xs font-semibold text-white hover:opacity-90"
                >
                  <MessageCircle className="size-3.5" aria-hidden />
                  WhatsApp
                </a>
              )}
              {selected.values.email && (
                <a
                  href={`mailto:${selected.values.email}?subject=${encodeURIComponent(
                    `Deep Jyoti Adventure — ${selected.reference}`,
                  )}`}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-control border border-line bg-surface px-3 text-xs font-medium text-ink hover:bg-surface-muted"
                >
                  <Mail className="size-3.5 text-primary-ink" aria-hidden />
                  Email
                </a>
              )}
            </div>

            {/* Status selector */}
            <div className="space-y-1.5 border-t border-line pt-4">
              <label
                htmlFor="drawer-inq-status"
                className="block text-xs font-semibold tracking-wide text-ink-muted uppercase"
              >
                Status
              </label>
              <select
                id="drawer-inq-status"
                disabled={pending}
                value={selected.status}
                onChange={(e) =>
                  handleStatusChange(selected.reference, e.target.value)
                }
                className="h-10 w-full cursor-pointer rounded-control border border-line bg-surface px-3 text-sm font-medium text-ink capitalize outline-none focus:border-primary"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Submitted fields */}
            <div className="space-y-2 border-t border-line pt-4">
              <h3 className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                Submitted Details
              </h3>
              <dl className="divide-y divide-line rounded-control border border-line bg-surface">
                {Object.entries(selected.values).map(([key, val]) => (
                  <div
                    key={key}
                    className="grid gap-1 px-3.5 py-2.5 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-3"
                  >
                    <dt className="text-xs font-medium text-ink-muted">
                      {labelForField(key)}
                    </dt>
                    <dd className="whitespace-pre-wrap break-words text-sm text-ink">
                      {val}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="text-xs text-ink-muted">
                Received {new Date(selected.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
        )}
      </AdminDrawer>
    </div>
  );
}
