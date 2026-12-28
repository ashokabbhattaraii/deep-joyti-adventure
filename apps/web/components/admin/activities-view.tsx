"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@repo/ui";
import { AdminDrawer } from "@/components/admin/admin-drawer";
import { useConfirm } from "@/components/admin/confirm-dialog";
import { ImagePositionField } from "@/components/admin/image-position-field";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { StatusBadge } from "@/components/admin/status-badge";
import {
  createActivityAction,
  deleteActivityAction,
  updateActivityAction,
} from "@/lib/admin/actions";
import type { AdminActivityRow } from "@/lib/admin/data";
import {
  DEFAULT_IMAGE_FOCUS,
  formatPhotoFocus,
  getPhotoFocusStyle,
  parsePhotoFocus,
  type ImageFocus,
} from "@/lib/photo-focus";
import { useFormState } from "@/lib/use-form-state";

const inputClass =
  "h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

type ActivityFormData = {
  nameEn: string;
  locationEn: string;
  durationEn: string;
  difficulty: string;
  priceNpr: string;
  summaryEn: string;
  goodToKnowEn: string;
  photoKey: string;
  uploadedUrl: string;
  focus: ImageFocus;
  sample: boolean;
};

export function ActivitiesView({
  activities,
  photoKeys,
}: {
  activities: AdminActivityRow[];
  photoKeys: string[];
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<AdminActivityRow | null>(null);

  const defaultPhotoKey = photoKeys[0] ?? "paragliding";
  const { form, updateField, resetForm } = useFormState<ActivityFormData>({
    nameEn: "",
    locationEn: "",
    durationEn: "2–3 hours",
    difficulty: "",
    priceNpr: "",
    summaryEn: "",
    goodToKnowEn: "",
    photoKey: defaultPhotoKey,
    uploadedUrl: "",
    focus: { ...DEFAULT_IMAGE_FOCUS },
    sample: false,
  });

  const previewSrc =
    form.uploadedUrl ||
    (editing && editing.photoKey === form.photoKey ? editing.previewSrc : "");

  function openCreate() {
    setEditing(null);
    resetForm({
      nameEn: "",
      locationEn: "",
      durationEn: "2–3 hours",
      difficulty: "",
      priceNpr: "",
      summaryEn: "",
      goodToKnowEn: "",
      photoKey: defaultPhotoKey,
      uploadedUrl: "",
      focus: { ...DEFAULT_IMAGE_FOCUS },
      sample: false,
    });
    setFeedback(null);
    setDrawerOpen(true);
  }

  function openEdit(item: AdminActivityRow) {
    setEditing(item);
    resetForm({
      nameEn: item.name,
      locationEn: item.location,
      durationEn: item.duration,
      difficulty: item.difficulty ?? "",
      priceNpr: item.priceNpr !== null ? String(item.priceNpr) : "",
      summaryEn: item.summary,
      goodToKnowEn: item.goodToKnow.join("\n"),
      photoKey: item.photoKey,
      uploadedUrl: "",
      focus: parsePhotoFocus(item.focus),
      sample: item.sample,
    });
    setFeedback(null);
    setDrawerOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const parsedPrice = form.priceNpr.trim() ? Number(form.priceNpr) : null;
    startTransition(async () => {
      const input = {
        nameEn: form.nameEn,
        locationEn: form.locationEn,
        durationEn: form.durationEn,
        difficulty: form.difficulty || null,
        priceNpr:
          parsedPrice !== null && Number.isFinite(parsedPrice)
            ? parsedPrice
            : null,
        summaryEn: form.summaryEn,
        goodToKnowEn: form.goodToKnowEn,
        photoKey: form.photoKey,
        remoteUrl: form.uploadedUrl || undefined,
        focus: formatPhotoFocus(form.focus),
        sample: form.sample,
      };
      const res = editing
        ? await updateActivityAction(editing.slug, input)
        : await createActivityAction(input);

      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setDrawerOpen(false);
      setFeedback({ type: "ok", text: res.message ?? "Saved." });
      router.refresh();
    });
  }

  async function handleDelete(item: AdminActivityRow) {
    const ok = await confirm({
      title: "Delete activity?",
      description:
        "This activity will be permanently removed from the homepage showcase and /activities page.",
      itemName: item.name,
      confirmLabel: "Delete activity",
      tone: "danger",
    });
    if (!ok) return;
    startTransition(async () => {
      const res = await deleteActivityAction(item.slug);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setDrawerOpen(false);
      setFeedback({ type: "ok", text: res.message ?? "Deleted." });
      router.refresh();
    });
  }

  const parsedPreviewPrice =
    form.priceNpr.trim() && Number.isFinite(Number(form.priceNpr))
      ? Number(form.priceNpr)
      : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">
          {activities.length} activities shown on the public homepage showcase
          and /activities page.
        </p>
        <Button size="sm" onClick={openCreate} className="gap-1.5">
          <Plus className="size-4" aria-hidden />
          Add Activity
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

      {/* Visual Card Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {activities.map((item) => (
          <article
            key={item.slug}
            className="group flex flex-col overflow-hidden rounded-panel border border-line bg-surface-raised transition-shadow hover:shadow-md"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-surface-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.previewSrc}
                alt={item.name}
                style={getPhotoFocusStyle(item.focus)}
                className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                <StatusBadge tone={item.sample ? "warning" : "success"} dot>
                  {item.sample ? "Sample" : "Live"}
                </StatusBadge>
                {item.difficulty && (
                  <StatusBadge tone="neutral">{item.difficulty}</StatusBadge>
                )}
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-3 p-4">
              <div className="min-w-0">
                <h3 className="truncate font-display text-base font-semibold text-ink">
                  {item.name}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" aria-hidden />
                    {item.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" aria-hidden />
                    {item.duration}
                  </span>
                </div>
              </div>

              <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
                <span className="text-xs font-semibold text-ink tabular-nums">
                  {item.priceNpr !== null
                    ? `NPR ${item.priceNpr.toLocaleString("en-US")}`
                    : "On request"}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    disabled={pending}
                    aria-label={`Edit ${item.name}`}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-control border border-line bg-surface px-2.5 text-xs font-medium text-ink hover:border-primary hover:text-primary-ink"
                  >
                    <Pencil className="size-3.5" aria-hidden />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    disabled={pending}
                    aria-label={`Delete ${item.name}`}
                    className="grid size-8 cursor-pointer place-items-center rounded-control border border-line bg-surface text-danger hover:bg-danger-soft disabled:opacity-50"
                  >
                    <Trash2 className="size-3.5" aria-hidden />
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Add / Edit Drawer with Live Public Card Preview */}
      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? `Edit ${editing.name}` : "Add Activity"}
        subtitle="Preview updates live as you type and reposition the image."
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
              form="activity-crud-form"
              size="sm"
              loading={pending}
            >
              {editing ? "Save Changes" : "Create Activity"}
            </Button>
          </>
        }
      >
        <form
          id="activity-crud-form"
          onSubmit={handleSave}
          className="space-y-5"
        >
          {/* Live Public Card Preview */}
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
              Live Homepage Card Preview
            </p>
            <div className="relative aspect-[4/3] overflow-hidden rounded-panel border border-line bg-surface-muted text-white">
              {previewSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={previewSrc}
                  alt={form.nameEn || "Activity preview"}
                  style={getPhotoFocusStyle(formatPhotoFocus(form.focus))}
                  className="size-full object-cover"
                />
              ) : (
                <div className="grid size-full place-items-center text-xs text-ink-muted">
                  Upload an image below to preview
                </div>
              )}
              <span
                aria-hidden
                className="absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-transparent"
              />
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                {form.difficulty && (
                  <span className="rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-medium capitalize backdrop-blur-sm">
                    {form.difficulty}
                  </span>
                )}
                {parsedPreviewPrice !== null && !form.sample && (
                  <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-on-primary tabular-nums">
                    NPR {parsedPreviewPrice.toLocaleString("en-US")}
                  </span>
                )}
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="font-display text-lg font-semibold">
                  {form.nameEn || "Activity title"}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-white/85">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" aria-hidden />
                    {form.locationEn || "Location"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" aria-hidden />
                    {form.durationEn || "Duration"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <ImageUploadField
            label="Upload activity image or paste URL"
            folder="activities"
            value={form.uploadedUrl}
            onChange={(url) => updateField("uploadedUrl", url)}
          />

          {previewSrc && (
            <div className="space-y-2 border-t border-line pt-4">
              <p className="text-sm font-medium text-ink">
                Adjust Image Position & Zoom
              </p>
              <ImagePositionField
                src={previewSrc}
                alt={form.nameEn || "Activity preview"}
                focus={form.focus}
                onChange={(next) => updateField("focus", next)}
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">Name</label>
            <input
              required
              value={form.nameEn}
              onChange={(e) => updateField("nameEn", e.target.value)}
              placeholder="e.g. Trishuli River Rafting"
              className={inputClass}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Location
              </label>
              <input
                required
                value={form.locationEn}
                onChange={(e) => updateField("locationEn", e.target.value)}
                placeholder="e.g. Chitwan / Pokhara"
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Duration
              </label>
              <input
                required
                value={form.durationEn}
                onChange={(e) => updateField("durationEn", e.target.value)}
                placeholder="e.g. Full day"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Price (NPR, optional)
              </label>
              <input
                type="number"
                value={form.priceNpr}
                onChange={(e) => updateField("priceNpr", e.target.value)}
                className={inputClass}
                placeholder="Leave blank for DM for price"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Difficulty
              </label>
              <select
                value={form.difficulty}
                onChange={(e) => updateField("difficulty", e.target.value)}
                className={inputClass}
              >
                <option value="">None</option>
                <option value="easy">Easy</option>
                <option value="moderate">Moderate</option>
                <option value="demanding">Demanding</option>
              </select>
            </div>
          </div>

          {!form.uploadedUrl && (
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Or pick an existing photo key
              </label>
              <select
                value={form.photoKey}
                onChange={(e) => updateField("photoKey", e.target.value)}
                className={inputClass}
              >
                {photoKeys.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Summary
            </label>
            <textarea
              required
              rows={3}
              value={form.summaryEn}
              onChange={(e) => updateField("summaryEn", e.target.value)}
              className="w-full rounded-control border border-line bg-surface p-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Good to know (one per line)
            </label>
            <textarea
              rows={3}
              value={form.goodToKnowEn}
              onChange={(e) => updateField("goodToKnowEn", e.target.value)}
              className="w-full rounded-control border border-line bg-surface p-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.sample}
              onChange={(e) => updateField("sample", e.target.checked)}
              className="size-4 accent-primary"
            />
            Mark as sample data
          </label>
        </form>
      </AdminDrawer>
    </div>
  );
}
