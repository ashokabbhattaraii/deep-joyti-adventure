"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Pencil,
  Plus,
  Quote,
  Trash2,
} from "lucide-react";
import { Button } from "@repo/ui";
import { AdminDrawer } from "@/components/admin/admin-drawer";
import {
  createTestimonialAction,
  deleteTestimonialAction,
  updateTestimonialAction,
} from "@/lib/admin/actions";
import type { AdminTestimonialRow } from "@/lib/admin/data";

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

export function ReviewsView({
  reviews,
}: {
  reviews: AdminTestimonialRow[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<AdminTestimonialRow | null>(null);

  const [name, setName] = useState("");
  const [countryEn, setCountryEn] = useState("");
  const [tripEn, setTripEn] = useState("");
  const [quoteEn, setQuoteEn] = useState("");

  function openCreate() {
    setEditing(null);
    setName("");
    setCountryEn("");
    setTripEn("");
    setQuoteEn("");
    setFeedback(null);
    setDrawerOpen(true);
  }

  function openEdit(item: AdminTestimonialRow) {
    setEditing(item);
    setName(item.name);
    setCountryEn(item.country);
    setTripEn(item.trip);
    setQuoteEn(item.quote);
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
          })
        : await createTestimonialAction({ name, countryEn, tripEn, quoteEn });

      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setDrawerOpen(false);
      setFeedback({ type: "ok", text: res.message ?? "Saved." });
      router.refresh();
    });
  }

  function handleDelete(item: AdminTestimonialRow) {
    if (!window.confirm(`Delete review from "${item.name}"?`)) return;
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">
          {reviews.length} published guest{" "}
          {reviews.length === 1 ? "review" : "reviews"} displayed on the
          homepage.
        </p>
        <Button size="sm" onClick={openCreate} className="gap-1.5">
          <Plus className="size-4" aria-hidden />
          Add Review
        </Button>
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

      {reviews.length === 0 ? (
        <div className="rounded-panel border border-dashed border-line bg-surface-raised p-10 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-accent-soft text-primary-ink">
            <Quote className="size-5" aria-hidden />
          </span>
          <h2 className="mt-4 font-display text-lg font-semibold text-ink">
            No traveller reviews yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            Add real verified feedback from your guests to display it in the
            “What travellers say” section on the homepage.
          </p>
          <Button size="sm" onClick={openCreate} className="mt-5 gap-1.5">
            <Plus className="size-4" aria-hidden />
            Add First Review
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-5 rounded-panel border border-line bg-surface-raised p-5 shadow-xs"
            >
              <div className="space-y-3">
                <span className="grid size-8 place-items-center rounded-full bg-accent-soft text-primary-ink">
                  <Quote className="size-4" aria-hidden />
                </span>
                <p className="font-display text-base leading-relaxed text-ink">
                  {item.quote}
                </p>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-on-primary">
                    {initialsOf(item.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {item.name}
                    </p>
                    <p className="truncate text-xs text-ink-muted">
                      {item.country} · {item.trip}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={`Edit review by ${item.name}`}
                    className="grid size-8 cursor-pointer place-items-center rounded-control border border-line bg-surface text-ink-muted hover:text-ink"
                  >
                    <Pencil className="size-3.5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => handleDelete(item)}
                    aria-label={`Delete review by ${item.name}`}
                    className="grid size-8 cursor-pointer place-items-center rounded-control border border-line bg-surface text-danger hover:bg-danger-soft"
                  >
                    <Trash2 className="size-3.5" aria-hidden />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? `Edit Review` : "Add Guest Review"}
        subtitle="Changes publish directly to the homepage reviews section."
        footer={
          <>
            {editing && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleDelete(editing)}
                className="mr-auto border-danger/30 text-danger hover:bg-danger-soft"
              >
                <Trash2 className="size-4" aria-hidden />
                Delete
              </Button>
            )}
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
              loading={pending}
            >
              {editing ? "Save Changes" : "Publish Review"}
            </Button>
          </>
        }
      >
        <form id="review-cms-form" onSubmit={handleSave} className="space-y-5">
          {/* Live Card Preview */}
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
              Live Homepage Preview
            </p>
            <div className="rounded-panel border border-line bg-surface p-5">
              <span className="grid size-8 place-items-center rounded-full bg-accent-soft text-primary-ink">
                <Quote className="size-4" aria-hidden />
              </span>
              <p className="mt-3 font-display text-base leading-relaxed text-ink">
                {quoteEn || "Guest feedback quote will appear here."}
              </p>
              <div className="mt-4 flex items-center gap-3 border-t border-line pt-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-on-primary">
                  {initialsOf(name || "DJ")}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {name || "Guest Name"}
                  </p>
                  <p className="truncate text-xs text-ink-muted">
                    {countryEn || "Country"} · {tripEn || "Trip name"}
                  </p>
                </div>
              </div>
            </div>
          </div>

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
                Country *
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
                Trip / Trek *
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
              placeholder="Share the guest's verified feedback…"
              className="w-full rounded-control border border-line bg-surface p-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </form>
      </AdminDrawer>
    </div>
  );
}
