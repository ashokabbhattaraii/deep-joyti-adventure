"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { Button } from "@repo/ui";
import { AdminDrawer } from "@/components/admin/admin-drawer";
import {
  createTourAction,
  deleteTourAction,
  updateTourAction,
} from "@/lib/admin/actions";
import type { AdminTourRow } from "@/lib/admin/data";

const inputClass =
  "h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function ToursCrudPanel({
  tours,
  photoKeys,
  destinationSlugs,
}: {
  tours: AdminTourRow[];
  photoKeys: string[];
  destinationSlugs: string[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<AdminTourRow | null>(null);
  const [manageSlug, setManageSlug] = useState("");

  const [titleEn, setTitleEn] = useState("");
  const [placeEn, setPlaceEn] = useState("");
  const [category, setCategory] = useState("nepal");
  const [days, setDays] = useState("5");
  const [priceNpr, setPriceNpr] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [summaryEn, setSummaryEn] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [seasonEn, setSeasonEn] = useState("October to April");
  const [highlightsEn, setHighlightsEn] = useState("");
  const [photoKey, setPhotoKey] = useState(photoKeys[0] ?? "everest");
  const [selectedDests, setSelectedDests] = useState<string[]>([]);
  const [featured, setFeatured] = useState(false);
  const [sample, setSample] = useState(false);

  function openCreate() {
    setEditing(null);
    setTitleEn("");
    setPlaceEn("");
    setCategory("nepal");
    setDays("5");
    setPriceNpr("");
    setDifficulty("");
    setSummaryEn("");
    setDescriptionEn("");
    setSeasonEn("October to April");
    setHighlightsEn("");
    setPhotoKey(photoKeys[0] ?? "everest");
    setSelectedDests([]);
    setFeatured(false);
    setSample(false);
    setFeedback(null);
    setDrawerOpen(true);
  }

  function openEdit(tour: AdminTourRow) {
    setEditing(tour);
    setTitleEn(tour.title);
    setPlaceEn(tour.place);
    setCategory(tour.category);
    setDays(String(tour.days));
    setPriceNpr(tour.priceNpr !== null ? String(tour.priceNpr) : "");
    setDifficulty(tour.difficulty ?? "");
    setSummaryEn(tour.summary);
    setDescriptionEn(tour.description);
    setSeasonEn(tour.season);
    setHighlightsEn(tour.highlights.join("\n"));
    setPhotoKey(tour.photoKey);
    setSelectedDests(tour.destinations);
    setFeatured(tour.featured);
    setSample(tour.sample);
    setFeedback(null);
    setDrawerOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const parsedPrice = priceNpr.trim() ? Number(priceNpr) : null;
    startTransition(async () => {
      const payload = {
        titleEn,
        placeEn,
        category,
        days: Number(days) || 1,
        priceNpr:
          parsedPrice !== null && Number.isFinite(parsedPrice)
            ? parsedPrice
            : null,
        difficulty: difficulty || null,
        summaryEn,
        descriptionEn: descriptionEn || summaryEn,
        seasonEn,
        highlightsEn,
        photoKey,
        destinations: selectedDests,
        featured,
        sample,
      };
      const res = editing
        ? await updateTourAction(editing.slug, payload)
        : await createTourAction(payload);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setDrawerOpen(false);
      setFeedback({ type: "ok", text: res.message ?? "Saved." });
      router.refresh();
    });
  }

  function handleDelete(tour: AdminTourRow) {
    if (!window.confirm(`Delete tour package "${tour.title}"?`)) return;
    startTransition(async () => {
      const res = await deleteTourAction(tour.slug);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setManageSlug("");
      setFeedback({ type: "ok", text: res.message ?? "Deleted." });
      router.refresh();
    });
  }

  function handleToggleFeatured(tour: AdminTourRow) {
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
        text: `${tour.title} ${!tour.featured ? "featured" : "unfeatured"}.`,
      });
      router.refresh();
    });
  }

  const selectedTour = tours.find((t) => t.slug === manageSlug);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-panel border border-line bg-surface-raised p-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={manageSlug}
            onChange={(e) => setManageSlug(e.target.value)}
            className="h-9 rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-primary"
          >
            <option value="">Select package to edit or delete…</option>
            {tours.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.title} ({t.category})
              </option>
            ))}
          </select>
          {selectedTour && (
            <>
              <Button
                size="sm"
                variant="outline"
                disabled={pending}
                onClick={() => handleToggleFeatured(selectedTour)}
                className="gap-1"
              >
                <Star className="size-3.5" aria-hidden />
                {selectedTour.featured ? "Unfeature" : "Feature"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={pending}
                onClick={() => openEdit(selectedTour)}
                className="gap-1"
              >
                <Pencil className="size-3.5" aria-hidden />
                Edit
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={pending}
                onClick={() => handleDelete(selectedTour)}
                className="gap-1 text-danger hover:bg-danger-soft"
              >
                <Trash2 className="size-3.5" aria-hidden />
                Delete
              </Button>
            </>
          )}
        </div>
        <Button size="sm" onClick={openCreate} className="gap-1.5">
          <Plus className="size-4" aria-hidden />
          Add Package
        </Button>
      </div>

      {feedback && (
        <div
          role="alert"
          className={
            feedback.type === "ok"
              ? "flex items-center gap-2 rounded-control border border-success/30 bg-success-soft px-3.5 py-2 text-sm text-success"
              : "flex items-center gap-2 rounded-control border border-danger/30 bg-danger-soft px-3.5 py-2 text-sm text-danger"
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

      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? `Edit ${editing.title}` : "Add Tour Package"}
        footer={
          <>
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
              form="tour-crud-form"
              size="sm"
              loading={pending}
            >
              {editing ? "Save Changes" : "Create Package"}
            </Button>
          </>
        }
      >
        <form id="tour-crud-form" onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">Title</label>
            <input
              required
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Place / Route
              </label>
              <input
                required
                value={placeEn}
                onChange={(e) => setPlaceEn(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                <option value="nepal">Nepal Tour</option>
                <option value="trekking">Trekking</option>
                <option value="sightseeing">Sightseeing</option>
              </select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">Days</label>
              <input
                required
                type="number"
                min={1}
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Price (NPR)
              </label>
              <input
                type="number"
                value={priceNpr}
                onChange={(e) => setPriceNpr(e.target.value)}
                className={inputClass}
                placeholder="On request"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className={inputClass}
              >
                <option value="">None</option>
                <option value="easy">Easy</option>
                <option value="moderate">Moderate</option>
                <option value="demanding">Demanding</option>
              </select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Photo
              </label>
              <select
                value={photoKey}
                onChange={(e) => setPhotoKey(e.target.value)}
                className={inputClass}
              >
                {photoKeys.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Best season
              </label>
              <input
                value={seasonEn}
                onChange={(e) => setSeasonEn(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Destinations
            </label>
            <div className="flex flex-wrap gap-2">
              {destinationSlugs.map((slug) => {
                const checked = selectedDests.includes(slug);
                return (
                  <label
                    key={slug}
                    className="flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-xs capitalize"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedDests((prev) =>
                          checked
                            ? prev.filter((s) => s !== slug)
                            : [...prev, slug],
                        )
                      }
                      className="size-3.5 accent-primary"
                    />
                    {slug}
                  </label>
                );
              })}
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Summary
            </label>
            <textarea
              required
              rows={2}
              value={summaryEn}
              onChange={(e) => setSummaryEn(e.target.value)}
              className="w-full rounded-control border border-line bg-surface p-3 text-sm text-ink outline-none focus:border-primary"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Description
            </label>
            <textarea
              rows={3}
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              className="w-full rounded-control border border-line bg-surface p-3 text-sm text-ink outline-none focus:border-primary"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Highlights (one per line)
            </label>
            <textarea
              rows={3}
              value={highlightsEn}
              onChange={(e) => setHighlightsEn(e.target.value)}
              className="w-full rounded-control border border-line bg-surface p-3 text-sm text-ink outline-none focus:border-primary"
            />
          </div>
          <div className="flex flex-wrap gap-5 text-sm text-ink">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="size-4 accent-primary"
              />
              Featured on homepage
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={sample}
                onChange={(e) => setSample(e.target.checked)}
                className="size-4 accent-primary"
              />
              Mark as sample
            </label>
          </div>
        </form>
      </AdminDrawer>
    </div>
  );
}
