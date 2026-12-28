"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  EyeOff,
  Pencil,
  Pin,
  Plus,
  Quote,
  Star,
  Trash2,
} from "lucide-react";
import { Button, cn } from "@repo/ui";
import { AdminDrawer } from "@/components/admin/admin-drawer";
import { useConfirm } from "@/components/admin/confirm-dialog";
import { StatusBadge, type StatusTone } from "@/components/admin/status-badge";
import {
  createTestimonialAction,
  deleteTestimonialAction,
  updateTestimonialAction,
} from "@/lib/admin/actions";
import type { AdminTestimonialRow } from "@/lib/admin/data";

type StatusFilter = "all" | "pending" | "approved" | "rejected";

const STATUS_META: Record<
  AdminTestimonialRow["status"],
  { label: string; tone: StatusTone }
> = {
  pending: { label: "Pending", tone: "warning" },
  approved: { label: "Approved", tone: "success" },
  rejected: { label: "Hidden", tone: "neutral" },
};

const inputClass =
  "h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

function initialsOf(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");
}

function Stars({ rating }: { rating: number }) {
  const safe = Math.max(1, Math.min(5, Math.round(rating)));
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${safe} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          aria-hidden
          className={cn(
            "size-3.5",
            i <= safe
              ? "fill-amber-400 text-amber-400"
              : "text-line-strong",
          )}
        />
      ))}
    </div>
  );
}

export function ReviewsView({
  reviews,
}: {
  reviews: AdminTestimonialRow[];
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<AdminTestimonialRow | null>(null);

  const [name, setName] = useState("");
  const [countryEn, setCountryEn] = useState("");
  const [tripEn, setTripEn] = useState("");
  const [quoteEn, setQuoteEn] = useState("");
  const [rating, setRating] = useState(5);
  const [pinned, setPinned] = useState(false);
  const [status, setStatus] =
    useState<AdminTestimonialRow["status"]>("approved");

  const counts = useMemo(() => {
    const c = { all: reviews.length, pending: 0, approved: 0, rejected: 0 };
    for (const r of reviews) c[r.status] += 1;
    return c;
  }, [reviews]);

  const filtered = useMemo(() => {
    if (filter === "all") return reviews;
    return reviews.filter((r) => r.status === filter);
  }, [reviews, filter]);

  function openCreate() {
    setEditing(null);
    setName("");
    setCountryEn("");
    setTripEn("");
    setQuoteEn("");
    setRating(5);
    setPinned(false);
    setStatus("approved");
    setFeedback(null);
    setDrawerOpen(true);
  }

  function openEdit(item: AdminTestimonialRow) {
    setEditing(item);
    setName(item.name);
    setCountryEn(item.country);
    setTripEn(item.trip);
    setQuoteEn(item.quote);
    setRating(item.rating);
    setPinned(Boolean(item.pinned));
    setStatus(item.status);
    setFeedback(null);
    setDrawerOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = editing
        ? await updateTestimonialAction(editing.id, {
            name,
            countryEn,
            tripEn,
            quoteEn,
            rating,
            pinned,
            status,
          })
        : await createTestimonialAction({
            name,
            countryEn,
            tripEn,
            quoteEn,
            rating,
            pinned,
            status,
          });

      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setDrawerOpen(false);
      setFeedback({ type: "ok", text: res.message ?? "Saved." });
      router.refresh();
    });
  }

  async function handleSetStatus(
    item: AdminTestimonialRow,
    nextStatus: AdminTestimonialRow["status"],
  ) {
    if (nextStatus === "rejected" && item.status === "approved") {
      const ok = await confirm({
        title: "Hide published review?",
        description:
          "This review will be removed from the live homepage carousel until you approve it again.",
        itemName: item.name,
        confirmLabel: "Hide review",
        tone: "warning",
      });
      if (!ok) return;
    }
    setFeedback(null);
    startTransition(async () => {
      const res = await updateTestimonialAction(item.id, {
        status: nextStatus,
      });
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setFeedback({ type: "ok", text: res.message ?? "Status updated." });
      router.refresh();
    });
  }

  function handleTogglePin(item: AdminTestimonialRow) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateTestimonialAction(item.id, {
        pinned: !item.pinned,
      });
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setFeedback({ type: "ok", text: res.message ?? "Updated." });
      router.refresh();
    });
  }

  async function handleDelete(item: AdminTestimonialRow) {
    const ok = await confirm({
      title: "Delete guest review?",
      description:
        "This review will be permanently removed from the database and public site.",
      itemName: item.name,
      confirmLabel: "Delete review",
      tone: "danger",
    });
    if (!ok) return;
    startTransition(async () => {
      const res = await deleteTestimonialAction(item.id);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setDrawerOpen(false);
      setFeedback({ type: "ok", text: res.message ?? "Deleted." });
      router.refresh();
    });
  }

  const tabs: Array<{ id: StatusFilter; label: string; count: number }> = [
    { id: "all", label: "All", count: counts.all },
    { id: "pending", label: "Pending approval", count: counts.pending },
    { id: "approved", label: "Published", count: counts.approved },
    { id: "rejected", label: "Hidden", count: counts.rejected },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                filter === tab.id
                  ? "border-primary bg-primary text-on-primary"
                  : "border-line bg-surface-raised text-ink-muted hover:border-line-strong hover:text-ink",
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                  filter === tab.id
                    ? "bg-white/20 text-on-primary"
                    : tab.id === "pending" && tab.count > 0
                      ? "bg-amber-500/20 text-amber-700 dark:text-amber-300"
                      : "bg-surface-muted text-ink-muted",
                )}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <Button size="sm" onClick={openCreate} className="gap-1.5">
          <Plus className="size-4" aria-hidden />
          Add Review
        </Button>
      </div>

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

      {filtered.length === 0 ? (
        <div className="rounded-panel border border-dashed border-line-strong bg-surface-raised p-10 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-accent-soft text-primary-ink">
            <Quote className="size-5" aria-hidden />
          </span>
          <h3 className="mt-4 font-display text-base font-semibold text-ink">
            {filter === "pending"
              ? "No reviews waiting for approval"
              : filter === "approved"
                ? "No published reviews yet"
                : filter === "rejected"
                  ? "No hidden reviews"
                  : "No reviews yet"}
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-muted">
            Travellers can submit short reviews directly from the homepage.
            Approve any submission here to publish it under “What travellers
            say”.
          </p>
          {filter === "all" && (
            <Button size="sm" onClick={openCreate} className="mt-5 gap-1.5">
              <Plus className="size-4" aria-hidden />
              Add first review
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => {
            const meta = STATUS_META[item.status];
            return (
              <div
                key={item.id}
                className={cn(
                  "flex h-full flex-col justify-between gap-4 rounded-panel border bg-surface-raised p-5 transition-colors",
                  item.status === "pending"
                    ? "border-amber-500/40"
                    : "border-line",
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Stars rating={item.rating} />
                    <div className="flex items-center gap-1.5">
                      {item.pinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-primary-ink">
                          <Pin className="size-2.5" aria-hidden />
                          Pinned
                        </span>
                      )}
                      <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-ink">
                    “{item.quote}”
                  </p>
                </div>

                <div className="space-y-3 border-t border-line pt-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-on-primary">
                      {initialsOf(item.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1 truncate text-sm font-semibold text-ink">
                        <span className="truncate">{item.name}</span>
                        {item.status === "approved" && (
                          <BadgeCheck
                            className="size-3.5 shrink-0 text-primary-ink"
                            aria-hidden
                          />
                        )}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {[item.country, item.trip].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.status !== "approved" && (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => handleSetStatus(item, "approved")}
                        className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1 rounded-control bg-success-soft px-2.5 text-xs font-semibold text-success transition-opacity hover:opacity-85 disabled:opacity-50"
                      >
                        <Check className="size-3.5" aria-hidden />
                        Approve
                      </button>
                    )}
                    {item.status !== "rejected" && (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => handleSetStatus(item, "rejected")}
                        className="inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-control border border-line bg-surface px-2.5 text-xs font-medium text-ink-muted hover:text-ink disabled:opacity-50"
                      >
                        <EyeOff className="size-3.5" aria-hidden />
                        Hide
                      </button>
                    )}
                    {item.status === "rejected" && (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => handleSetStatus(item, "pending")}
                        className="inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-control border border-line bg-surface px-2.5 text-xs font-medium text-ink-muted hover:text-ink disabled:opacity-50"
                      >
                        <Clock className="size-3.5" aria-hidden />
                        Pending
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => handleTogglePin(item)}
                      title={
                        item.pinned
                          ? "Unpin from start of carousel"
                          : "Pin to start of carousel"
                      }
                      aria-label={
                        item.pinned
                          ? `Unpin review from ${item.name}`
                          : `Pin review from ${item.name}`
                      }
                      className={cn(
                        "grid size-8 cursor-pointer place-items-center rounded-control border transition-colors disabled:opacity-50",
                        item.pinned
                          ? "border-primary bg-accent-soft text-primary-ink"
                          : "border-line bg-surface text-ink-muted hover:text-ink",
                      )}
                    >
                      <Pin className="size-3.5" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      aria-label={`Edit review from ${item.name}`}
                      className="grid size-8 cursor-pointer place-items-center rounded-control border border-line bg-surface text-ink-muted hover:text-ink"
                    >
                      <Pencil className="size-3.5" aria-hidden />
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => handleDelete(item)}
                      aria-label={`Delete review from ${item.name}`}
                      className="grid size-8 cursor-pointer place-items-center rounded-control border border-line bg-surface text-danger hover:bg-danger-soft disabled:opacity-50"
                    >
                      <Trash2 className="size-3.5" aria-hidden />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? `Edit review — ${editing.name}` : "Add guest review"}
        subtitle="Approved reviews appear live in “What travellers say”."
        footer={
          <div className="flex w-full items-center justify-between gap-2">
            {editing ? (
              <button
                type="button"
                disabled={pending}
                onClick={() => handleDelete(editing)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-control border border-line px-3 text-xs font-medium text-danger hover:bg-danger-soft disabled:opacity-50"
              >
                <Trash2 className="size-3.5" aria-hidden />
                Delete
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDrawerOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="review-cms-form"
                size="sm"
                disabled={pending}
              >
                {pending ? "Saving…" : editing ? "Save changes" : "Save review"}
              </Button>
            </div>
          </div>
        }
      >
        <form id="review-cms-form" onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-ink">Rating</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Set rating to ${star} stars`}
                  className="cursor-pointer rounded p-1"
                >
                  <Star
                    className={cn(
                      "size-5",
                      star <= rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-line-strong",
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Status
            </label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as AdminTestimonialRow["status"])
              }
              className={inputClass}
            >
              <option value="approved">Approved (visible on homepage)</option>
              <option value="pending">Pending approval</option>
              <option value="rejected">Hidden</option>
            </select>
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              className="size-4 accent-primary"
            />
            <span>Pin to the front of the reviews carousel</span>
          </label>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Guest Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sarah Mitchell"
              className={inputClass}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Country / City *
              </label>
              <input
                required
                value={countryEn}
                onChange={(e) => setCountryEn(e.target.value)}
                placeholder="e.g. United Kingdom"
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Trip / Service *
              </label>
              <input
                required
                value={tripEn}
                onChange={(e) => setTripEn(e.target.value)}
                placeholder="e.g. Annapurna Base Camp"
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Review Quote *
            </label>
            <textarea
              required
              rows={4}
              value={quoteEn}
              onChange={(e) => setQuoteEn(e.target.value)}
              placeholder="Short, genuine quote from the traveller."
              className="w-full rounded-control border border-line bg-surface p-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Live Homepage Preview */}
          <div className="space-y-2 border-t border-line pt-4">
            <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
              Live Homepage Preview
            </p>
            <figure className="flex flex-col gap-5 rounded-panel border border-line bg-surface p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Stars rating={rating} />
                  {pinned && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-primary-ink">
                      <Pin className="size-2.5" aria-hidden />
                      Featured
                    </span>
                  )}
                </div>
                <span className="grid size-7 place-items-center rounded-full bg-accent-soft text-primary-ink">
                  <Quote className="size-3.5" aria-hidden />
                </span>
              </div>
              <blockquote className="font-display text-base leading-relaxed font-medium text-ink">
                “{quoteEn || "Your traveller quote will appear here."}”
              </blockquote>
              <figcaption className="flex items-center gap-3 border-t border-line pt-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-on-primary">
                  {initialsOf(name || "DJ")}
                </span>
                <div className="min-w-0">
                  <span className="flex items-center gap-1 text-sm font-semibold text-ink">
                    <span className="truncate">{name || "Guest Name"}</span>
                    <BadgeCheck
                      className="size-3.5 shrink-0 text-primary-ink"
                      aria-hidden
                    />
                  </span>
                  <span className="block truncate text-xs text-ink-muted">
                    {[countryEn || "Country", tripEn || "Trip"].join(" · ")}
                  </span>
                </div>
              </figcaption>
            </figure>
          </div>
        </form>
      </AdminDrawer>
    </div>
  );
}
