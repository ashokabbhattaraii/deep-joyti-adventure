"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Compass,
  ExternalLink,
  Eye,
  MapPin,
  Mountain,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Button, cn } from "@repo/ui";
import { CopyButton } from "@/components/admin/copy-button";
import { useConfirm } from "@/components/admin/confirm-dialog";
import { ImagePositionField } from "@/components/admin/image-position-field";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import {
  createDestinationAction,
  deleteDestinationAction,
  updateDestinationAction,
} from "@/lib/admin/actions";
import type {
  AdminDestinationDetail,
  AdminPhotoOption,
} from "@/lib/admin/data";
import {
  DEFAULT_IMAGE_FOCUS,
  formatPhotoFocus,
  getPhotoFocusStyle,
  parsePhotoFocus,
  type ImageFocus,
} from "@/lib/photo-focus";
import { routes } from "@/lib/routes";
import { useFormState } from "@/lib/use-form-state";

type GalleryDraft = {
  id: string;
  key?: string;
  url?: string;
  previewSrc: string;
  alt: string;
};

type DestinationFormData = {
  name: string;
  slug: string;
  region: string;
  altitude: string;
  altitudePoint: string;
  bestSeason: string;
  gettingThere: string;
  summary: string;
  description: string;
  highlights: string;
  photoKey: string;
  uploadedCoverUrl: string;
  coverFocus: ImageFocus;
};

const inputClass =
  "h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20";
const textareaClass =
  "w-full rounded-control border border-line bg-surface p-3 text-sm text-ink outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20";

function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function DestinationEditor({
  mode,
  initial,
  photoOptions,
}: {
  mode: "create" | "edit";
  initial?: AdminDestinationDetail;
  photoOptions: AdminPhotoOption[];
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, startTransition] = useTransition();
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const { form, updateField } = useFormState<DestinationFormData>({
    name: initial?.name ?? "",
    slug: initial?.slug ?? "",
    region: initial?.region ?? "",
    altitude:
      initial?.altitude !== undefined ? String(initial.altitude) : "1400",
    altitudePoint: initial?.altitudePoint ?? "",
    bestSeason: initial?.bestSeason ?? "October to April",
    gettingThere:
      initial?.gettingThere ?? "Private vehicle or domestic flight.",
    summary: initial?.summary ?? "",
    description: initial?.description ?? "",
    highlights: (initial?.highlights ?? []).join("\n"),
    photoKey: initial?.photoKey ?? photoOptions[0]?.key ?? "phewa",
    uploadedCoverUrl: "",
    coverFocus: parsePhotoFocus(initial?.photoFocus),
  });

  const [gallery, setGallery] = useState<GalleryDraft[]>(
    (initial?.gallery ?? []).map((g) => ({
      id: makeId(),
      key: g.key,
      previewSrc: g.previewSrc,
      alt: g.alt,
    })),
  );
  const [newGalleryUrl, setNewGalleryUrl] = useState("");

  const photoMap = useMemo(() => {
    const map = new Map<string, AdminPhotoOption>();
    for (const p of photoOptions) map.set(p.key, p);
    return map;
  }, [photoOptions]);

  const coverPreviewSrc =
    form.uploadedCoverUrl.trim() ||
    photoMap.get(form.photoKey)?.previewSrc ||
    initial?.photoPreviewSrc ||
    "";

  function handleNameChange(value: string) {
    updateField("name", value);
    if (mode === "create" && !slugTouched) {
      updateField("slug", toSlug(value));
    }
  }

  function addUploadedGallery() {
    const trimmed = newGalleryUrl.trim();
    if (!trimmed) return;
    setGallery((prev) => [
      ...prev,
      {
        id: makeId(),
        url: trimmed,
        previewSrc: trimmed,
        alt: form.name || "Destination photo",
      },
    ]);
    setNewGalleryUrl("");
  }

  function addLibraryGallery(key: string) {
    const opt = photoMap.get(key);
    if (!opt || gallery.some((g) => g.key === key)) return;
    setGallery((prev) => [
      ...prev,
      { id: makeId(), key: opt.key, previewSrc: opt.previewSrc, alt: opt.alt },
    ]);
  }

  function moveGallery(index: number, offset: -1 | 1) {
    const target = index + offset;
    if (target < 0 || target >= gallery.length) return;
    setGallery((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target]!, next[index]!];
      return next;
    });
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const existingGalleryKeys = gallery
      .map((g) => g.key)
      .filter((k): k is string => Boolean(k));
    const newGalleryUrls = gallery
      .map((g) => g.url)
      .filter((u): u is string => Boolean(u));

    const payload = {
      slug: mode === "create" ? form.slug || undefined : undefined,
      nameEn: form.name,
      regionEn: form.region,
      altitude: Number(form.altitude) || 0,
      altitudePointEn: form.altitudePoint || form.name,
      bestSeasonEn: form.bestSeason,
      gettingThereEn: form.gettingThere,
      summaryEn: form.summary,
      descriptionEn: form.description || form.summary,
      highlightsEn: form.highlights,
      photoKey: form.photoKey,
      remoteUrl: form.uploadedCoverUrl.trim() || undefined,
      focus: formatPhotoFocus(form.coverFocus),
      galleryKeys: existingGalleryKeys,
      newGalleryUrls,
    };

    startTransition(async () => {
      const res =
        mode === "edit" && initial
          ? await updateDestinationAction(initial.slug, payload)
          : await createDestinationAction(payload);

      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }

      if (mode === "create" && res.slug) {
        router.push(`/admin/destinations/${encodeURIComponent(res.slug)}`);
        router.refresh();
        return;
      }

      updateField("uploadedCoverUrl", "");
      setFeedback({ type: "ok", text: res.message ?? "Saved." });
      router.refresh();
    });
  }

  async function handleDelete() {
    if (!initial) return;
    const ok = await confirm({
      title: "Delete destination?",
      description:
        "This permanently removes the destination guide. Linked tours will keep working without this destination.",
      itemName: initial.name,
      confirmLabel: "Delete destination",
      tone: "danger",
    });
    if (!ok) return;
    startTransition(async () => {
      const res = await deleteDestinationAction(initial.slug);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      router.push("/admin/destinations");
      router.refresh();
    });
  }

  const parsedAltitude = Number(form.altitude) || 0;
  const highlightLines = form.highlights
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-16">
      {/* Sticky Top Action Bar */}
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/admin/destinations"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-control border border-line bg-surface-raised px-3 text-xs font-medium text-ink transition-colors hover:bg-surface-muted"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            <span className="hidden sm:inline">Destinations</span>
          </Link>
          <div className="min-w-0">
            <h1 className="truncate font-display text-lg font-semibold text-ink">
              {mode === "create"
                ? "New Destination"
                : form.name || initial?.name || "Edit Destination"}
            </h1>
            <p className="truncate text-xs text-ink-muted">
              {mode === "create"
                ? "Create a destination guide with photos and live preview"
                : `/destinations/${initial?.slug ?? ""}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === "edit" && initial && (
            <>
              <CopyButton value={initial.slug} label="Copy slug" />
              <Link
                href={routes.destination(initial.slug)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-control border border-line bg-surface-raised px-3 text-xs font-medium text-ink transition-colors hover:bg-surface-muted"
              >
                <ExternalLink className="size-3.5" aria-hidden />
                <span className="hidden sm:inline">Live page</span>
              </Link>
              <button
                type="button"
                disabled={pending}
                onClick={handleDelete}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-control border border-line bg-surface-raised px-3 text-xs font-medium text-danger transition-colors hover:bg-danger/10 disabled:opacity-50"
              >
                <Trash2 className="size-3.5" aria-hidden />
                <span className="hidden sm:inline">Delete</span>
              </button>
            </>
          )}
          <Button type="submit" disabled={pending} className="h-9 px-4 text-xs">
            {pending
              ? "Saving…"
              : mode === "create"
                ? "Create Destination"
                : "Save Changes"}
          </Button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={cn(
            "flex items-center gap-2 rounded-control border px-4 py-3 text-sm",
            feedback.type === "ok"
              ? "border-success/30 bg-success/10 text-success"
              : "border-danger/30 bg-danger/10 text-danger",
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

      {/* Mobile Edit / Preview Switcher */}
      <div className="flex rounded-control border border-line bg-surface-raised p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab("edit")}
          className={cn(
            "flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-control py-2 text-xs font-semibold transition-colors",
            mobileTab === "edit"
              ? "bg-primary text-on-primary"
              : "text-ink-muted hover:text-ink",
          )}
        >
          <Pencil className="size-3.5" aria-hidden />
          Edit Details
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("preview")}
          className={cn(
            "flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-control py-2 text-xs font-semibold transition-colors",
            mobileTab === "preview"
              ? "bg-primary text-on-primary"
              : "text-ink-muted hover:text-ink",
          )}
        >
          <Eye className="size-3.5" aria-hidden />
          Live Preview
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Form Editor */}
        <div
          className={cn(
            "space-y-6 lg:col-span-7",
            mobileTab === "preview" && "hidden lg:block",
          )}
        >
          {/* Section 1: Core Info */}
          <section className="space-y-4 rounded-panel border border-line bg-surface-raised p-5 sm:p-6">
            <h2 className="font-display text-base font-semibold text-ink">
              1. Destination Details
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-sm font-medium text-ink">
                  Destination Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Upper Mustang"
                  className={inputClass}
                />
              </div>

              {mode === "create" && (
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-sm font-medium text-ink">
                    URL Slug
                  </label>
                  <input
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      updateField("slug", toSlug(e.target.value));
                    }}
                    placeholder="upper-mustang"
                    className={cn(inputClass, "font-mono text-xs")}
                  />
                  <p className="text-xs text-ink-muted">
                    Public URL: /destinations/{form.slug || "destination-slug"}
                  </p>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Region *
                </label>
                <input
                  required
                  value={form.region}
                  onChange={(e) => updateField("region", e.target.value)}
                  placeholder="e.g. Gandaki Province"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Elevation (m) *
                </label>
                <input
                  required
                  type="number"
                  min={0}
                  value={form.altitude}
                  onChange={(e) => updateField("altitude", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Reference Point
                </label>
                <input
                  value={form.altitudePoint}
                  onChange={(e) => updateField("altitudePoint", e.target.value)}
                  placeholder="e.g. Lo Manthang walled town"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Best Season
                </label>
                <input
                  value={form.bestSeason}
                  onChange={(e) => updateField("bestSeason", e.target.value)}
                  placeholder="March to November"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-sm font-medium text-ink">
                  Getting There
                </label>
                <input
                  value={form.gettingThere}
                  onChange={(e) => updateField("gettingThere", e.target.value)}
                  placeholder="e.g. Drive via Beni and Jomsom, or fly from Pokhara."
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Section 2: Overview & Highlights */}
          <section className="space-y-4 rounded-panel border border-line bg-surface-raised p-5 sm:p-6">
            <h2 className="font-display text-base font-semibold text-ink">
              2. Story & Highlights
            </h2>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Short Summary *
              </label>
              <textarea
                required
                rows={2}
                value={form.summary}
                onChange={(e) => updateField("summary", e.target.value)}
                placeholder="One- or two-line introduction shown on cards and search results."
                className={textareaClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Full Description
              </label>
              <textarea
                rows={5}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Detailed destination guide displayed on the public page."
                className={textareaClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Highlights (one per line)
              </label>
              <textarea
                rows={4}
                value={form.highlights}
                onChange={(e) => updateField("highlights", e.target.value)}
                placeholder={
                  "Ancient walled city of Lo Manthang\nDramatic rain-shadow canyon landscapes\nCenturies-old Buddhist monasteries"
                }
                className={textareaClass}
              />
            </div>
          </section>

          {/* Section 3: Cover Image & Framing */}
          <section className="space-y-5 rounded-panel border border-line bg-surface-raised p-5 sm:p-6">
            <h2 className="font-display text-base font-semibold text-ink">
              3. Cover Image & Position
            </h2>

            <ImageUploadField
              label="Upload cover image or paste URL"
              folder="destinations"
              value={form.uploadedCoverUrl}
              onChange={(url) => updateField("uploadedCoverUrl", url)}
            />

            {!form.uploadedCoverUrl && (
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Or pick from existing library
                </label>
                <select
                  value={form.photoKey}
                  onChange={(e) => {
                    updateField("photoKey", e.target.value);
                    updateField("coverFocus", { ...DEFAULT_IMAGE_FOCUS });
                  }}
                  className={inputClass}
                >
                  {photoOptions.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.key} — {p.alt}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {coverPreviewSrc && (
              <div className="space-y-2 border-t border-line pt-4">
                <p className="text-sm font-medium text-ink">
                  Image Position & Zoom
                </p>
                <ImagePositionField
                  src={coverPreviewSrc}
                  alt={form.name || "Destination cover preview"}
                  focus={form.coverFocus}
                  onChange={(next) => updateField("coverFocus", next)}
                />
              </div>
            )}
          </section>

          {/* Section 4: Gallery Images */}
          <section className="space-y-4 rounded-panel border border-line bg-surface-raised p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-ink">
                4. Gallery Photos
              </h2>
              <span className="text-xs text-ink-muted tabular-nums">
                {gallery.length} photo{gallery.length === 1 ? "" : "s"}
              </span>
            </div>

            {gallery.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {gallery.map((item, idx) => (
                  <div
                    key={item.id}
                    className="group relative overflow-hidden rounded-control border border-line bg-surface"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.previewSrc}
                      alt={item.alt}
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <div className="flex items-center justify-between gap-1 border-t border-line bg-surface-raised px-2 py-1.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveGallery(idx, -1)}
                          aria-label="Move photo left"
                          className="cursor-pointer rounded px-1.5 py-0.5 text-xs text-ink-muted hover:bg-surface-muted hover:text-ink disabled:opacity-30"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          disabled={idx === gallery.length - 1}
                          onClick={() => moveGallery(idx, 1)}
                          aria-label="Move photo right"
                          className="cursor-pointer rounded px-1.5 py-0.5 text-xs text-ink-muted hover:bg-surface-muted hover:text-ink disabled:opacity-30"
                        >
                          →
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setGallery((prev) =>
                            prev.filter((g) => g.id !== item.id),
                          )
                        }
                        aria-label="Remove photo"
                        className="cursor-pointer rounded p-1 text-danger hover:bg-danger/10"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-3 border-t border-line pt-4">
              <ImageUploadField
                label="Upload additional photo"
                folder="destinations"
                value={newGalleryUrl}
                onChange={(url) => setNewGalleryUrl(url)}
              />
              {newGalleryUrl.trim() && (
                <button
                  type="button"
                  onClick={addUploadedGallery}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-control bg-primary px-3.5 text-xs font-semibold text-on-primary hover:bg-primary-hover"
                >
                  <Plus className="size-3.5" aria-hidden />
                  Add to gallery
                </button>
              )}

              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1 space-y-1.5">
                  <label className="block text-xs font-medium text-ink-muted">
                    Or add from existing media library
                  </label>
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        addLibraryGallery(e.target.value);
                        e.target.value = "";
                      }
                    }}
                    className={inputClass}
                  >
                    <option value="">Select photo to add…</option>
                    {photoOptions.map((p) => (
                      <option key={p.key} value={p.key}>
                        {p.key} — {p.alt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Sticky Live Preview */}
        <aside
          className={cn(
            "lg:sticky lg:top-20 lg:col-span-5",
            mobileTab === "edit" && "hidden lg:block",
          )}
        >
          <div className="overflow-hidden rounded-panel border border-line bg-surface-raised shadow-sm">
            <div className="flex items-center justify-between border-b border-line bg-surface-muted/60 px-4 py-2.5 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                <Eye className="size-3.5 text-primary-ink" aria-hidden />
                Live Page Preview
              </span>
              <span className="font-mono text-[11px]">
                /{form.slug || initial?.slug || "destination"}
              </span>
            </div>

            {/* Hero */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-muted">
              {coverPreviewSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={coverPreviewSrc}
                  alt={form.name || "Destination preview"}
                  style={getPhotoFocusStyle(formatPhotoFocus(form.coverFocus))}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-ink-muted">
                  No cover image selected
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute right-4 bottom-4 left-4 text-white">
                <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                  {form.region && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-sm">
                      <MapPin className="size-3" aria-hidden />
                      {form.region}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/90 px-2.5 py-0.5 text-[11px] font-semibold text-on-primary tabular-nums">
                    <Mountain className="size-3" aria-hidden />
                    {parsedAltitude.toLocaleString("en-US")} m
                  </span>
                </div>
                <h3 className="font-display text-2xl leading-tight font-semibold">
                  {form.name || "Destination Name"}
                </h3>
              </div>
            </div>

            <div className="space-y-5 p-5 text-sm">
              <p className="leading-relaxed text-ink-muted">
                {form.summary ||
                  "Write a short summary to preview how this destination introduces itself on cards and the public page."}
              </p>

              {/* Facts Grid */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="rounded-control border border-line bg-surface p-3">
                  <p className="flex items-center gap-1 text-[10px] font-semibold tracking-wide text-ink-muted uppercase">
                    <Mountain className="size-3" aria-hidden />
                    Altitude
                  </p>
                  <p className="mt-1 text-xs font-semibold text-ink tabular-nums">
                    {parsedAltitude.toLocaleString("en-US")} m
                  </p>
                  {form.altitudePoint && (
                    <p className="mt-0.5 truncate text-[11px] text-ink-muted">
                      {form.altitudePoint}
                    </p>
                  )}
                </div>
                <div className="rounded-control border border-line bg-surface p-3">
                  <p className="flex items-center gap-1 text-[10px] font-semibold tracking-wide text-ink-muted uppercase">
                    <Calendar className="size-3" aria-hidden />
                    Best Season
                  </p>
                  <p className="mt-1 text-xs font-semibold text-ink">
                    {form.bestSeason || "—"}
                  </p>
                </div>
                <div className="rounded-control border border-line bg-surface p-3">
                  <p className="flex items-center gap-1 text-[10px] font-semibold tracking-wide text-ink-muted uppercase">
                    <Compass className="size-3" aria-hidden />
                    Getting There
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs font-medium text-ink">
                    {form.gettingThere || "—"}
                  </p>
                </div>
              </div>

              {highlightLines.length > 0 && (
                <div className="space-y-2 border-t border-line pt-4">
                  <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                    Highlights
                  </p>
                  <ul className="space-y-1.5 text-xs text-ink">
                    {highlightLines.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {gallery.length > 0 && (
                <div className="space-y-2 border-t border-line pt-4">
                  <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                    Gallery ({gallery.length})
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {gallery.slice(0, 4).map((g) => (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        key={g.id}
                        src={g.previewSrc}
                        alt={g.alt}
                        className="aspect-square w-full rounded-control object-cover"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
}
