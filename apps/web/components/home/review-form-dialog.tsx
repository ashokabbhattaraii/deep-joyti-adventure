"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  Star,
  X,
} from "lucide-react";
import { Button, cn } from "@repo/ui";
import { submitPublicReviewAction } from "@/lib/reviews/actions";
import { useFormState } from "@/lib/use-form-state";

const RATING_LABELS = ["", "Poor", "Fair", "Good", "Great", "Loved it!"];

type PublicReviewForm = {
  rating: number;
  name: string;
  country: string;
  trip: string;
  quote: string;
  website: string;
};

const initialReviewForm: PublicReviewForm = {
  rating: 5,
  name: "",
  country: "",
  trip: "",
  quote: "",
  website: "",
};

export function ReviewFormButton({
  label = "Write a review",
  variant = "primary",
  className,
}: {
  label?: string;
  variant?: "primary" | "outline";
  className?: string;
}) {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pending, startTransition] = useTransition();

  const { form, updateField, resetForm } = useFormState(initialReviewForm);
  const [hoverRating, setHoverRating] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !pending) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, pending]);

  function openModal() {
    setError(null);
    setDoneMsg(null);
    setOpen(true);
  }

  function resetAndClose() {
    setOpen(false);
    setTimeout(() => {
      resetForm();
      setHoverRating(0);
      setError(null);
      setDoneMsg(null);
    }, 150);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await submitPublicReviewAction(form);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setDoneMsg(res.message);
    });
  }

  const displayRating = hoverRating || form.rating;

  return (
    <>
      <Button
        type="button"
        variant={variant}
        onClick={openModal}
        className={cn("gap-2", className)}
      >
        <MessageSquarePlus className="size-4" aria-hidden />
        {label}
      </Button>

      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
          >
            <button
              type="button"
              aria-label="Close review form"
              disabled={pending}
              onClick={resetAndClose}
              className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-[2px]"
            />

            <div className="relative z-10 w-full max-w-md overflow-hidden rounded-panel border border-line bg-surface-raised shadow-2xl">
              <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
                <div>
                  <h2
                    id={titleId}
                    className="font-display text-lg font-semibold text-ink"
                  >
                    Share your experience
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Short and sweet — takes less than 30 seconds.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetAndClose}
                  aria-label="Close"
                  className="grid size-8 cursor-pointer place-items-center rounded-control text-ink-muted hover:bg-surface-muted hover:text-ink"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>

              {doneMsg ? (
                <div className="space-y-4 p-6 text-center">
                  <span className="mx-auto grid size-12 place-items-center rounded-full bg-success-soft text-success">
                    <CheckCircle2 className="size-6" aria-hidden />
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-display text-lg font-semibold text-ink">
                      Review submitted!
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-muted">
                      {doneMsg}
                    </p>
                  </div>
                  <Button type="button" onClick={resetAndClose} className="w-full">
                    Done
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-control border border-danger/30 bg-danger-soft px-3 py-2.5 text-xs text-danger"
                    >
                      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* Interactive star picker */}
                  <div className="space-y-1.5">
                    <span className="block text-xs font-medium text-ink">
                      Your rating
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => updateField("rating", star)}
                          aria-label={`Rate ${star} out of 5 stars`}
                          className="cursor-pointer rounded p-1 transition-transform hover:scale-110"
                        >
                          <Star
                            className={cn(
                              "size-6 transition-colors",
                              star <= displayRating
                                ? "fill-amber-400 text-amber-400"
                                : "text-line-strong",
                            )}
                          />
                        </button>
                      ))}
                      <span className="ml-2 text-xs font-medium text-ink-muted">
                        {RATING_LABELS[displayRating]}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="review-name"
                      className="block text-xs font-medium text-ink"
                    >
                      Your name *
                    </label>
                    <input
                      id="review-name"
                      required
                      maxLength={80}
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className="h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="review-country"
                        className="block text-xs font-medium text-ink"
                      >
                        City / Country
                      </label>
                      <input
                        id="review-country"
                        maxLength={80}
                        value={form.country}
                        onChange={(e) => updateField("country", e.target.value)}
                        placeholder="e.g. Pokhara / UK"
                        className="h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="review-trip"
                        className="block text-xs font-medium text-ink"
                      >
                        Trip / Service
                      </label>
                      <input
                        id="review-trip"
                        maxLength={100}
                        value={form.trip}
                        onChange={(e) => updateField("trip", e.target.value)}
                        placeholder="e.g. ABC Trek"
                        className="h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="review-quote"
                        className="block text-xs font-medium text-ink"
                      >
                        Short review *
                      </label>
                      <span className="text-[11px] text-ink-muted tabular-nums">
                        {form.quote.length}/400
                      </span>
                    </div>
                    <textarea
                      id="review-quote"
                      required
                      rows={3}
                      maxLength={400}
                      value={form.quote}
                      onChange={(e) => updateField("quote", e.target.value)}
                      placeholder="How was your trip, driver, or guide?"
                      className="w-full resize-none rounded-control border border-line bg-surface p-3 text-sm text-ink outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  {/* Hidden spam honeypot */}
                  <div className="sr-only" aria-hidden>
                    <label htmlFor="review-website">Website</label>
                    <input
                      id="review-website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={(e) => updateField("website", e.target.value)}
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={pending}
                      onClick={resetAndClose}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      size="sm"
                      disabled={pending}
                      className="gap-1.5"
                    >
                      {pending && (
                        <Loader2 className="size-3.5 animate-spin" aria-hidden />
                      )}
                      {pending ? "Sending…" : "Submit review"}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
