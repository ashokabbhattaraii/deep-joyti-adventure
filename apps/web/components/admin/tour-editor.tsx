"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  FileEdit,
  Mountain,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { Button, cn } from "@repo/ui";
import type { AdminCategory } from "@/components/admin/category-manager";
import { CopyButton } from "@/components/admin/copy-button";
import { useConfirm } from "@/components/admin/confirm-dialog";
import { ImagePositionField } from "@/components/admin/image-position-field";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { StatusBadge } from "@/components/admin/status-badge";
import {
  createTourAction,
  deleteTourAction,
  saveTourTemplatesAction,
  updateTourAction,
  type TourItineraryInput,
} from "@/lib/admin/actions";
import type {
  AdminItineraryStep,
  AdminPhotoOption,
  AdminTourDetail,
  SavedTourTemplate,
} from "@/lib/admin/data";
import {
  DEFAULT_IMAGE_FOCUS,
  formatPhotoFocus,
  getPhotoFocusStyle,
  parsePhotoFocus,
  type ImageFocus,
} from "@/lib/photo-focus";
import { routes } from "@/lib/routes";

type GalleryDraft = {
  id: string;
  key?: string;
  url?: string;
  previewSrc: string;
  alt: string;
};

type ItineraryDraft = {
  id: string;
  day: string;
  title: string;
  altitude: string;
  detail: string;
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

const SECTION_LINKS = [
  { id: "sec-details", label: "Details" },
  { id: "sec-story", label: "Story" },
  { id: "sec-cover", label: "Cover" },
  { id: "sec-gallery", label: "Gallery" },
  { id: "sec-itinerary", label: "Itinerary" },
  { id: "sec-logistics", label: "Logistics" },
] as const;

const TREK_TEMPLATE = {
  category: "trekking",
  days: 5,
  difficulty: "moderate",
  season: "March to May, October to November",
  groupSizeMin: 2,
  groupSizeMax: 12,
  accommodation: "Mountain tea houses along the trail, hotel in Pokhara.",
  transport: "Private vehicle to and from the trailhead.",
  highlights:
    "Sunrise panorama from the viewpoint\nTraditional mountain villages and terraced hills\nExperienced licensed trekking guide",
  included:
    "Licensed trekking guide\nConservation area permits\nTea house accommodation during trek\nPrivate trailhead transfers",
  excluded:
    "Meals not listed above\nPersonal gear and trekking poles\nTravel insurance\nTips for guide and porter",
  itinerary: [
    {
      day: "1",
      title: "Drive to trailhead and trek to first village",
      altitude: "1940",
      detail: "Easy warm-up walk through stone steps and forest.",
    },
    {
      day: "2",
      title: "Forest climb to upper ridge camp",
      altitude: "2860",
      detail: "Steady ascent through rhododendron trees.",
    },
    {
      day: "3",
      title: "Sunrise viewpoint and descend to valley lodge",
      altitude: "2170",
      detail: "Early start for mountain views before descending.",
    },
    {
      day: "4",
      title: "Cross suspension bridge and hot springs",
      altitude: "1780",
      detail: "Scenic village trail ending by natural hot pools.",
    },
    {
      day: "5",
      title: "Short walk out and drive back to Pokhara",
      altitude: "822",
      detail: "Return by private vehicle in time for afternoon rest.",
    },
  ],
};

const TOUR_TEMPLATE = {
  category: "nepal",
  days: 3,
  difficulty: "easy",
  season: "Year-round (best October to April)",
  groupSizeMin: 1,
  groupSizeMax: 15,
  accommodation: "Comfort boutique hotel with breakfast included.",
  transport: "Private air-conditioned car or SUV with driver.",
  highlights:
    "UNESCO heritage squares and cultural highlights\nFlexible daily pace with private driver\nCurated local dining suggestions",
  included:
    "Private vehicle and driver\nHotel accommodation with breakfast\nAirport pickup and drop-off",
  excluded:
    "Lunch and dinner\nMonument entry fees\nPersonal expenses and tips",
  itinerary: [
    {
      day: "1",
      title: "Arrival and evening heritage walk",
      altitude: "1400",
      detail: "Meet at the airport, transfer to hotel, relaxed stroll.",
    },
    {
      day: "2",
      title: "Full-day guided sightseeing",
      altitude: "1400",
      detail: "Visit iconic temples, squares, and panoramic viewpoints.",
    },
    {
      day: "3",
      title: "Local market morning and departure",
      altitude: "1400",
      detail: "Free morning for shopping before airport transfer.",
    },
  ],
};

export function TourEditor({
  mode,
  initial,
  categories,
  destinations,
  photoOptions,
  initialTemplates = [],
}: {
  mode: "create" | "edit";
  initial?: AdminTourDetail;
  categories: AdminCategory[];
  destinations: Array<{ slug: string; name: string }>;
  photoOptions: AdminPhotoOption[];
  initialTemplates?: SavedTourTemplate[];
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, startTransition] = useTransition();
  const [savingMode, setSavingMode] = useState<
    "published" | "draft" | "template" | null
  >(null);
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Saved named templates (persisted in Postgres SiteConfig)
  const [savedTemplates, setSavedTemplates] =
    useState<SavedTourTemplate[]>(initialTemplates);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [templateName, setTemplateName] = useState("");

  // Core fields
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [tourStatus, setTourStatus] = useState<"published" | "draft">(
    initial?.status ?? "published",
  );
  const [place, setPlace] = useState(initial?.place ?? "");
  const [category, setCategory] = useState(
    initial?.category ?? categories[0]?.id ?? "nepal",
  );
  const [days, setDays] = useState(String(initial?.days ?? 1));
  const [priceNpr, setPriceNpr] = useState(
    initial?.priceNpr !== null && initial?.priceNpr !== undefined
      ? String(initial.priceNpr)
      : "",
  );
  const [difficulty, setDifficulty] = useState(initial?.difficulty ?? "");
  const [groupMin, setGroupMin] = useState(
    String(initial?.groupSize.min ?? 1),
  );
  const [groupMax, setGroupMax] = useState(
    String(initial?.groupSize.max ?? 12),
  );
  const [season, setSeason] = useState(
    initial?.season ?? "March to May, October to November",
  );
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [sample, setSample] = useState(initial?.sample ?? false);
  const [selectedDestinations, setSelectedDestinations] = useState<string[]>(
    initial?.destinations ?? [],
  );

  // Descriptions & lists
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [accommodation, setAccommodation] = useState(
    initial?.accommodation ?? "",
  );
  const [transport, setTransport] = useState(initial?.transport ?? "");
  const [highlights, setHighlights] = useState(
    (initial?.highlights ?? []).join("\n"),
  );
  const [included, setIncluded] = useState((initial?.included ?? []).join("\n"));
  const [excluded, setExcluded] = useState((initial?.excluded ?? []).join("\n"));

  // Cover photo & focal point
  const [photoKey, setPhotoKey] = useState(
    initial?.photoKey ?? photoOptions[0]?.key ?? "everest",
  );
  const [uploadedCoverUrl, setUploadedCoverUrl] = useState("");
  const [coverFocus, setCoverFocus] = useState<ImageFocus>(
    parsePhotoFocus(initial?.photoFocus),
  );

  // Gallery images
  const [gallery, setGallery] = useState<GalleryDraft[]>(
    (initial?.gallery ?? []).map((g) => ({
      id: makeId(),
      key: g.key,
      previewSrc: g.previewSrc,
      alt: g.alt,
    })),
  );
  const [newGalleryUrl, setNewGalleryUrl] = useState("");

  // Day-by-day itinerary
  const [itinerary, setItinerary] = useState<ItineraryDraft[]>(
    (initial?.itinerary ?? []).map((step: AdminItineraryStep) => ({
      id: makeId(),
      day: step.day,
      title: step.title,
      altitude: step.altitude !== null ? String(step.altitude) : "",
      detail: step.detail,
    })),
  );

  const photoMap = useMemo(() => {
    const map = new Map<string, AdminPhotoOption>();
    for (const p of photoOptions) map.set(p.key, p);
    return map;
  }, [photoOptions]);

  const coverPreviewSrc =
    uploadedCoverUrl ||
    (initial && initial.photoKey === photoKey
      ? initial.photoPreviewSrc
      : photoMap.get(photoKey)?.previewSrc ?? "");

  function hasUnsavedContent() {
    return Boolean(
      title.trim() ||
        place.trim() ||
        summary.trim() ||
        description.trim() ||
        itinerary.length > 0 ||
        uploadedCoverUrl.trim(),
    );
  }

  async function applyTemplate(
    template: Omit<SavedTourTemplate, "id" | "name" | "createdAt"> & {
      name?: string;
    },
  ) {
    if (hasUnsavedContent()) {
      const ok = await confirm({
        title: "Apply template?",
        description:
          "This will replace duration, difficulty, logistics, lists, and itinerary days with the template values. Your title and cover photo will stay unchanged.",
        itemName: template.name ?? "Template",
        confirmLabel: "Apply template",
        tone: "warning",
      });
      if (!ok) return;
    }
    setCategory(template.category);
    setDays(String(template.days));
    setDifficulty(template.difficulty);
    setSeason(template.season);
    setGroupMin(String(template.groupSizeMin));
    setGroupMax(String(template.groupSizeMax));
    setAccommodation(template.accommodation);
    setTransport(template.transport);
    setHighlights(template.highlights);
    setIncluded(template.included);
    setExcluded(template.excluded);
    setItinerary(
      template.itinerary.map((step) => ({ ...step, id: makeId() })),
    );
    setFeedback({
      type: "ok",
      text: `Loaded "${template.name ?? "Template"}". Customize details and save when ready.`,
    });
  }

  function handleSaveTemplateSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = templateName.trim();
    if (!cleanName) return;

    const min = Math.max(1, Number(groupMin) || 1);
    const max = Math.max(min, Number(groupMax) || 12);
    const entry: SavedTourTemplate = {
      id: `tpl-${Date.now().toString(36)}`,
      name: cleanName,
      category,
      days: Math.max(1, Number(days) || Math.max(1, itinerary.length)),
      difficulty,
      season,
      groupSizeMin: min,
      groupSizeMax: max,
      accommodation,
      transport,
      highlights,
      included,
      excluded,
      itinerary: itinerary.map(({ day, title: t, altitude, detail }) => ({
        day,
        title: t,
        altitude,
        detail,
      })),
      createdAt: new Date().toISOString(),
    };

    const nextList = [entry, ...savedTemplates];
    setSavingMode("template");
    setFeedback(null);
    startTransition(async () => {
      const res = await saveTourTemplatesAction(nextList);
      setSavingMode(null);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setSavedTemplates(nextList);
      setTemplateName("");
      setTemplateModalOpen(false);
      setFeedback({
        type: "ok",
        text: `Template "${cleanName}" saved for future use.`,
      });
      router.refresh();
    });
  }

  async function handleDeleteTemplate(tpl: SavedTourTemplate) {
    const ok = await confirm({
      title: "Delete saved template?",
      description:
        "This template will be removed from your saved presets. Existing tours are not affected.",
      itemName: tpl.name,
      confirmLabel: "Delete template",
      tone: "danger",
    });
    if (!ok) return;

    const nextList = savedTemplates.filter((t) => t.id !== tpl.id);
    setFeedback(null);
    startTransition(async () => {
      const res = await saveTourTemplatesAction(nextList);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setSavedTemplates(nextList);
      setFeedback({ type: "ok", text: `Template "${tpl.name}" deleted.` });
      router.refresh();
    });
  }

  async function handleClearForm() {
    const ok = await confirm({
      title: mode === "create" ? "Clear entire form?" : "Reset unsaved changes?",
      description:
        mode === "create"
          ? "All fields, uploaded cover selection, gallery photos, and itinerary steps in this form will be cleared."
          : "All unsaved edits will revert back to the last saved version of this package.",
      confirmLabel: mode === "create" ? "Clear form" : "Reset changes",
      tone: "warning",
    });
    if (!ok) return;

    setTitle(initial?.title ?? "");
    setSlug(initial?.slug ?? "");
    setSlugTouched(mode === "edit");
    setTourStatus(initial?.status ?? "published");
    setPlace(initial?.place ?? "");
    setCategory(initial?.category ?? categories[0]?.id ?? "nepal");
    setDays(String(initial?.days ?? 1));
    setPriceNpr(
      initial?.priceNpr !== null && initial?.priceNpr !== undefined
        ? String(initial.priceNpr)
        : "",
    );
    setDifficulty(initial?.difficulty ?? "");
    setGroupMin(String(initial?.groupSize.min ?? 1));
    setGroupMax(String(initial?.groupSize.max ?? 12));
    setSeason(initial?.season ?? "March to May, October to November");
    setFeatured(initial?.featured ?? false);
    setSample(initial?.sample ?? false);
    setSelectedDestinations(initial?.destinations ?? []);
    setSummary(initial?.summary ?? "");
    setDescription(initial?.description ?? "");
    setAccommodation(initial?.accommodation ?? "");
    setTransport(initial?.transport ?? "");
    setHighlights((initial?.highlights ?? []).join("\n"));
    setIncluded((initial?.included ?? []).join("\n"));
    setExcluded((initial?.excluded ?? []).join("\n"));
    setPhotoKey(initial?.photoKey ?? photoOptions[0]?.key ?? "everest");
    setUploadedCoverUrl("");
    setCoverFocus(parsePhotoFocus(initial?.photoFocus));
    setGallery(
      (initial?.gallery ?? []).map((g) => ({
        id: makeId(),
        key: g.key,
        previewSrc: g.previewSrc,
        alt: g.alt,
      })),
    );
    setNewGalleryUrl("");
    setItinerary(
      (initial?.itinerary ?? []).map((step: AdminItineraryStep) => ({
        id: makeId(),
        day: step.day,
        title: step.title,
        altitude: step.altitude !== null ? String(step.altitude) : "",
        detail: step.detail,
      })),
    );
    setFeedback({
      type: "ok",
      text: mode === "create" ? "Form cleared." : "Reverted to last saved version.",
    });
  }

  function toggleDestination(destSlug: string) {
    setSelectedDestinations((prev) =>
      prev.includes(destSlug)
        ? prev.filter((s) => s !== destSlug)
        : [...prev, destSlug],
    );
  }

  function addItineraryStep() {
    setItinerary((prev) => [
      ...prev,
      {
        id: makeId(),
        day: String(prev.length + 1),
        title: "",
        altitude: "",
        detail: "",
      },
    ]);
  }

  function duplicateStep(index: number) {
    const step = itinerary[index];
    if (!step) return;
    const copy: ItineraryDraft = {
      ...step,
      id: makeId(),
      day: String(itinerary.length + 1),
    };
    setItinerary((prev) => [
      ...prev.slice(0, index + 1),
      copy,
      ...prev.slice(index + 1),
    ]);
  }

  function moveStep(index: number, offset: -1 | 1) {
    const target = index + offset;
    if (target < 0 || target >= itinerary.length) return;
    setItinerary((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target]!, next[index]!];
      return next;
    });
  }

  function updateStep(index: number, patch: Partial<ItineraryDraft>) {
    setItinerary((prev) =>
      prev.map((step, i) => (i === index ? { ...step, ...patch } : step)),
    );
  }

  function removeStep(index: number) {
    setItinerary((prev) => prev.filter((_, i) => i !== index));
  }

  function addUploadedGallery(url: string) {
    if (!url) return;
    setGallery((prev) => [
      ...prev,
      {
        id: makeId(),
        url,
        previewSrc: url,
        alt: title || "Tour photo",
      },
    ]);
    setNewGalleryUrl("");
  }

  function addLibraryGallery(key: string) {
    const opt = photoMap.get(key);
    if (!opt) return;
    if (gallery.some((g) => g.key === key)) return;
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

  function submitPackage(targetStatus: "published" | "draft") {
    setFeedback(null);

    if (!title.trim()) {
      setFeedback({
        type: "err",
        text: "Please enter a Package Title before saving.",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (targetStatus === "published") {
      if (!place.trim() || !summary.trim()) {
        setFeedback({
          type: "err",
          text: "Region / Place and Short Summary are required to publish. You can use Save as Draft to save your progress anytime.",
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
    }

    const parsedPrice = priceNpr.trim() ? Number(priceNpr) : null;
    const minGuests = Math.max(1, Number(groupMin) || 1);
    const maxGuests = Math.max(minGuests, Number(groupMax) || 12);
    const mappedItinerary: TourItineraryInput[] = itinerary
      .filter((s) => s.title.trim())
      .map((s) => ({
        day: s.day.trim() || "1",
        titleEn: s.title.trim(),
        detailEn: s.detail.trim() || undefined,
        altitude:
          s.altitude.trim() && Number.isFinite(Number(s.altitude))
            ? Number(s.altitude)
            : null,
      }));

    const existingGalleryKeys = gallery
      .map((g) => g.key)
      .filter((k): k is string => Boolean(k));
    const newGalleryUrls = gallery
      .map((g) => g.url)
      .filter((u): u is string => Boolean(u));

    const payload = {
      slug: mode === "create" ? slug || undefined : undefined,
      titleEn: title.trim(),
      placeEn: place.trim(),
      summaryEn: summary.trim(),
      descriptionEn: description.trim() || summary.trim(),
      category,
      days: Math.max(1, Number(days) || Math.max(1, mappedItinerary.length)),
      priceNpr:
        parsedPrice !== null && Number.isFinite(parsedPrice)
          ? Math.max(0, parsedPrice)
          : null,
      difficulty: difficulty || null,
      groupSizeMin: minGuests,
      groupSizeMax: maxGuests,
      featured: targetStatus === "draft" ? false : featured,
      sample,
      status: targetStatus,
      photoKey,
      remoteUrl: uploadedCoverUrl || undefined,
      focus: formatPhotoFocus(coverFocus),
      galleryKeys: existingGalleryKeys,
      newGalleryUrls,
      seasonEn: season,
      accommodationEn: accommodation,
      transportEn: transport,
      destinations: selectedDestinations,
      highlightsEn: highlights,
      includedEn: included,
      excludedEn: excluded,
      itinerary: mappedItinerary,
    };

    setSavingMode(targetStatus);
    startTransition(async () => {
      const res =
        mode === "edit" && initial
          ? await updateTourAction(initial.slug, payload)
          : await createTourAction(payload);

      setSavingMode(null);

      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (mode === "create") {
        const msg =
          targetStatus === "draft"
            ? `"${title.trim()}" saved as draft.`
            : `"${title.trim()}" created and published.`;
        router.push(`/admin/tours?saved=${encodeURIComponent(msg)}`);
        router.refresh();
        return;
      }

      setTourStatus(targetStatus);
      setUploadedCoverUrl("");
      setFeedback({
        type: "ok",
        text:
          targetStatus === "draft"
            ? "Saved as draft (hidden from public site)."
            : res.message ?? "Changes published.",
      });
      router.refresh();
    });
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    submitPackage("published");
  }

  async function handleDelete() {
    if (!initial) return;
    const ok = await confirm({
      title: "Delete tour package?",
      description:
        "This permanently deletes the package, its itinerary, and removes it from the public site. This cannot be undone.",
      itemName: initial.title,
      confirmLabel: "Delete package",
      tone: "danger",
    });
    if (!ok) return;
    startTransition(async () => {
      const res = await deleteTourAction(initial.slug);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      router.push("/admin/tours");
      router.refresh();
    });
  }

  const parsedPricePreview =
    priceNpr.trim() && Number.isFinite(Number(priceNpr))
      ? Number(priceNpr)
      : null;

  const highlightLines = highlights
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const includedLines = included
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const excludedLines = excluded
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <>
    <form onSubmit={handleSave} noValidate className="space-y-6 pb-16">
      {/* Sticky Top Action Bar */}
      <div className="sticky top-16 z-20 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/admin/tours"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-control border border-line bg-surface-raised px-3 text-xs font-medium text-ink hover:bg-surface-muted"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Back
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate font-display text-lg font-semibold text-ink sm:text-xl">
                {mode === "create" ? "New Tour / Trek" : title || initial?.title}
              </h1>
              {mode === "edit" && (
                <StatusBadge
                  tone={
                    tourStatus === "draft"
                      ? "neutral"
                      : sample
                        ? "warning"
                        : "success"
                  }
                  dot
                >
                  {tourStatus === "draft"
                    ? "Draft"
                    : sample
                      ? "Sample"
                      : "Live"}
                </StatusBadge>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => {
              setTemplateName(title.trim() ? `${title.trim()} Template` : "");
              setTemplateModalOpen(true);
            }}
            className="h-9 gap-1.5"
          >
            <Save className="size-3.5" aria-hidden />
            <span className="hidden md:inline">Save Template</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={handleClearForm}
            className="h-9 gap-1.5"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            <span className="hidden sm:inline">
              {mode === "create" ? "Clear" : "Reset"}
            </span>
          </Button>

          {mode === "edit" && initial && (
            <>
              <CopyButton value={initial.slug} label="Copy slug" />
              {tourStatus !== "draft" && (
                <Link
                  href={routes.tour(initial.slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-control border border-line bg-surface-raised px-3 text-xs font-medium text-ink hover:bg-surface-muted"
                >
                  <ExternalLink className="size-3.5" aria-hidden />
                  <span className="hidden sm:inline">Live page</span>
                </Link>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={handleDelete}
                className="h-9 border-danger/30 text-danger hover:bg-danger-soft"
              >
                <Trash2 className="size-3.5" aria-hidden />
                <span className="hidden sm:inline">Delete</span>
              </Button>
            </>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            loading={savingMode === "draft"}
            onClick={() => submitPackage("draft")}
            className="h-9 gap-1.5"
          >
            <FileEdit className="size-3.5" aria-hidden />
            Save Draft
          </Button>

          <Button
            type="submit"
            size="sm"
            disabled={pending}
            loading={savingMode === "published"}
            className="h-9"
          >
            {mode === "create"
              ? "Publish Package"
              : tourStatus === "draft"
                ? "Publish Now"
                : "Save Changes"}
          </Button>
        </div>
      </div>

      {feedback && (
        <div
          role="alert"
          className={
            feedback.type === "ok"
              ? "flex items-center gap-2 rounded-control border border-success/30 bg-success-soft px-4 py-3 text-sm text-success"
              : "flex items-center gap-2 rounded-control border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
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

      {/* Starter & Saved Templates bar */}
      <div className="space-y-3 rounded-panel border border-dashed border-primary/40 bg-accent-soft/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-medium text-ink">
            <Sparkles className="size-4 shrink-0 text-primary-ink" />
            <span>Templates & Quick Start</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SECTION_LINKS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="rounded-full border border-line bg-surface-raised px-2.5 py-0.5 text-[11px] font-medium text-ink-muted transition-colors hover:border-primary hover:text-ink"
              >
                {sec.label}
              </a>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              applyTemplate({ ...TREK_TEMPLATE, name: "5-Day Trek Template" })
            }
          >
            5-Day Trek
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              applyTemplate({ ...TOUR_TEMPLATE, name: "3-Day Tour Template" })
            }
          >
            3-Day Tour
          </Button>
          {savedTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className="inline-flex items-center overflow-hidden rounded-control border border-primary/35 bg-surface-raised"
            >
              <button
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="cursor-pointer px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-muted"
              >
                {tpl.name}
                <span className="ml-1.5 text-[10px] text-ink-muted tabular-nums">
                  {tpl.days}d
                </span>
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => handleDeleteTemplate(tpl)}
                aria-label={`Delete template ${tpl.name}`}
                className="grid h-full cursor-pointer place-items-center border-l border-line px-2 text-ink-muted transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-40"
              >
                <X className="size-3" aria-hidden />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Edit / Preview Switcher */}
      <div className="inline-flex rounded-panel border border-line bg-surface-raised p-1 xl:hidden">
        <button
          type="button"
          onClick={() => setMobileTab("edit")}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 rounded-control px-4 py-2 text-xs font-medium transition-colors",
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
            "inline-flex cursor-pointer items-center gap-1.5 rounded-control px-4 py-2 text-xs font-medium transition-colors",
            mobileTab === "preview"
              ? "bg-primary text-on-primary"
              : "text-ink-muted hover:text-ink",
          )}
        >
          <Eye className="size-3.5" aria-hidden />
          Live Preview
        </button>
      </div>

      {/* Main Split Layout */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)]">
        {/* LEFT: EDITOR */}
        <div
          className={cn(
            "space-y-6",
            mobileTab === "preview" && "hidden xl:block",
          )}
        >
          {/* Section 1: Core Details */}
          <section
            id="sec-details"
            className="scroll-mt-36 space-y-4 rounded-panel border border-line bg-surface-raised p-5 sm:p-6"
          >
            <h2 className="font-display text-base font-semibold text-ink">
              1. Core Details
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-sm font-medium text-ink">
                  Package Title *
                </label>
                <input
                  value={title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTitle(val);
                    if (mode === "create" && !slugTouched) {
                      setSlug(toSlug(val));
                    }
                  }}
                  placeholder="e.g. Annapurna Base Camp Trek"
                  className={inputClass}
                />
              </div>

              {mode === "create" && (
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-sm font-medium text-ink">
                    URL Slug{" "}
                    <span className="font-normal text-ink-muted">
                      (auto-generated from title)
                    </span>
                  </label>
                  <input
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(toSlug(e.target.value));
                    }}
                    placeholder="annapurna-base-camp-trek"
                    className={`${inputClass} font-mono text-xs`}
                  />
                  <p className="text-xs text-ink-muted">
                    Public URL: /tours/{slug || "your-package-slug"}
                  </p>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Region / Place *
                </label>
                <input
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                  placeholder="e.g. Annapurna region"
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
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Duration (days) *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Price / Person (NPR, optional)
                </label>
                <input
                  type="number"
                  min={0}
                  value={priceNpr}
                  onChange={(e) => setPriceNpr(e.target.value)}
                  placeholder="Leave blank to show 'DM for price'"
                  className={inputClass}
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
                  <option value="">Not specified</option>
                  <option value="easy">Easy</option>
                  <option value="moderate">Moderate</option>
                  <option value="demanding">Demanding</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Best Season
                </label>
                <input
                  value={season}
                  onChange={(e) => setSeason(e.target.value)}
                  placeholder="March to May, October to November"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Min Guests
                </label>
                <input
                  type="number"
                  min={1}
                  value={groupMin}
                  onChange={(e) => setGroupMin(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Max Guests
                </label>
                <input
                  type="number"
                  min={1}
                  value={groupMax}
                  onChange={(e) => setGroupMax(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-5 border-t border-line pt-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="size-4 accent-primary"
                />
                Feature in “Popular tours in Nepal” on homepage
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={sample}
                  onChange={(e) => setSample(e.target.checked)}
                  className="size-4 accent-primary"
                />
                Mark as sample data
              </label>
            </div>

            {destinations.length > 0 && (
              <div className="space-y-2 border-t border-line pt-4">
                <p className="text-sm font-medium text-ink">
                  Linked Destinations
                </p>
                <div className="flex flex-wrap gap-2">
                  {destinations.map((d) => {
                    const active = selectedDestinations.includes(d.slug);
                    return (
                      <button
                        key={d.slug}
                        type="button"
                        onClick={() => toggleDestination(d.slug)}
                        className={cn(
                          "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                          active
                            ? "border-primary bg-primary text-on-primary"
                            : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink",
                        )}
                      >
                        {d.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Section 2: Summary & Description */}
          <section
            id="sec-story"
            className="scroll-mt-36 space-y-4 rounded-panel border border-line bg-surface-raised p-5 sm:p-6"
          >
            <h2 className="font-display text-base font-semibold text-ink">
              2. Overview & Description
            </h2>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Short Summary *
              </label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Concise hook shown on cards and search results."
                className={textareaClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Full Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed overview displayed on the tour page."
                className={textareaClass}
              />
            </div>
          </section>

          {/* Section 3: Cover Photo & Framing */}
          <section
            id="sec-cover"
            className="scroll-mt-36 space-y-5 rounded-panel border border-line bg-surface-raised p-5 sm:p-6"
          >
            <h2 className="font-display text-base font-semibold text-ink">
              3. Cover Image & Position
            </h2>

            <ImageUploadField
              label="Upload cover image (Supabase Storage) or paste URL"
              folder="tours"
              value={uploadedCoverUrl}
              onChange={(url) => setUploadedCoverUrl(url)}
            />

            {!uploadedCoverUrl && (
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Or pick from existing library
                </label>
                <select
                  value={photoKey}
                  onChange={(e) => {
                    setPhotoKey(e.target.value);
                    setCoverFocus({ ...DEFAULT_IMAGE_FOCUS });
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
                  alt={title || "Cover image preview"}
                  focus={coverFocus}
                  onChange={setCoverFocus}
                />
              </div>
            )}
          </section>

          {/* Section 4: Gallery Photos */}
          <section
            id="sec-gallery"
            className="scroll-mt-36 space-y-4 rounded-panel border border-line bg-surface-raised p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-ink">
                4. Gallery Images ({gallery.length})
              </h2>
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) addLibraryGallery(e.target.value);
                }}
                aria-label="Add library photo to gallery"
                className="h-9 rounded-control border border-line bg-surface px-2.5 text-xs text-ink outline-none focus:border-primary"
              >
                <option value="">+ Add from library…</option>
                {photoOptions.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.key}
                  </option>
                ))}
              </select>
            </div>

            <ImageUploadField
              label="Upload extra gallery image"
              folder="tours"
              value={newGalleryUrl}
              onChange={(url) => {
                if (url) addUploadedGallery(url);
                else setNewGalleryUrl("");
              }}
            />

            {gallery.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {gallery.map((item, idx) => (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-control border border-line bg-surface"
                  >
                    <div className="aspect-[4/3] bg-surface-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.previewSrc}
                        alt={item.alt}
                        className="size-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1 p-1.5">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveGallery(idx, -1)}
                          aria-label="Move photo left"
                          className="grid size-7 cursor-pointer place-items-center rounded border border-line text-ink hover:bg-surface-muted disabled:opacity-40"
                        >
                          <ArrowUp className="size-3.5 -rotate-90" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === gallery.length - 1}
                          onClick={() => moveGallery(idx, 1)}
                          aria-label="Move photo right"
                          className="grid size-7 cursor-pointer place-items-center rounded border border-line text-ink hover:bg-surface-muted disabled:opacity-40"
                        >
                          <ArrowDown className="size-3.5 -rotate-90" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setGallery((prev) =>
                            prev.filter((g) => g.id !== item.id),
                          )
                        }
                        aria-label="Remove gallery photo"
                        className="grid size-7 cursor-pointer place-items-center rounded border border-line text-danger hover:bg-danger-soft"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Section 5: Day-by-Day Itinerary Timeline Builder */}
          <section
            id="sec-itinerary"
            className="scroll-mt-36 space-y-4 rounded-panel border border-line bg-surface-raised p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold text-ink">
                  5. Day-by-Day Itinerary ({itinerary.length})
                </h2>
                <p className="text-xs text-ink-muted">
                  Drives the scroll-linked vertical timeline on the public page.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addItineraryStep}
                className="gap-1.5"
              >
                <Plus className="size-4" aria-hidden />
                Add Day
              </Button>
            </div>

            {itinerary.length === 0 ? (
              <div className="rounded-control border border-dashed border-line bg-surface p-6 text-center text-sm text-ink-muted">
                No itinerary days added yet. Click <strong>Add Day</strong> or
                load a starter template above.
              </div>
            ) : (
              <ol className="space-y-3">
                {itinerary.map((step, index) => (
                  <li
                    key={step.id}
                    className="space-y-3 rounded-control border border-line bg-surface p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-primary-ink uppercase">
                        <span className="size-2.5 rounded-full bg-primary" />
                        Step {index + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => moveStep(index, -1)}
                          aria-label="Move day up"
                          className="grid size-8 cursor-pointer place-items-center rounded border border-line bg-surface-raised text-ink hover:bg-surface-muted disabled:opacity-40"
                        >
                          <ArrowUp className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === itinerary.length - 1}
                          onClick={() => moveStep(index, 1)}
                          aria-label="Move day down"
                          className="grid size-8 cursor-pointer place-items-center rounded border border-line bg-surface-raised text-ink hover:bg-surface-muted disabled:opacity-40"
                        >
                          <ArrowDown className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateStep(index)}
                          aria-label="Duplicate day"
                          className="grid size-8 cursor-pointer place-items-center rounded border border-line bg-surface-raised text-ink-muted hover:bg-surface-muted hover:text-ink"
                        >
                          <Copy className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeStep(index)}
                          aria-label="Remove day"
                          className="grid size-8 cursor-pointer place-items-center rounded border border-line bg-surface-raised text-danger hover:bg-danger-soft"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-[5.5rem_minmax(0,1fr)_7rem]">
                      <div className="space-y-1">
                        <label className="block text-[11px] font-medium text-ink-muted uppercase">
                          Day
                        </label>
                        <input
                          value={step.day}
                          onChange={(e) =>
                            updateStep(index, { day: e.target.value })
                          }
                          placeholder="1"
                          className={inputClass}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[11px] font-medium text-ink-muted uppercase">
                          Title *
                        </label>
                        <input
                          value={step.title}
                          onChange={(e) =>
                            updateStep(index, { title: e.target.value })
                          }
                          placeholder="e.g. Pokhara to Ghandruk"
                          className={inputClass}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[11px] font-medium text-ink-muted uppercase">
                          Altitude (m)
                        </label>
                        <input
                          type="number"
                          value={step.altitude}
                          onChange={(e) =>
                            updateStep(index, { altitude: e.target.value })
                          }
                          placeholder="1940"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-medium text-ink-muted uppercase">
                        Detail notes (optional)
                      </label>
                      <textarea
                        rows={2}
                        value={step.detail}
                        onChange={(e) =>
                          updateStep(index, { detail: e.target.value })
                        }
                        placeholder="Walking hours, trail highlights, overnight stay…"
                        className={textareaClass}
                      />
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {/* Section 6: Logistics & Inclusions */}
          <section
            id="sec-logistics"
            className="scroll-mt-36 space-y-4 rounded-panel border border-line bg-surface-raised p-5 sm:p-6"
          >
            <h2 className="font-display text-base font-semibold text-ink">
              6. Logistics & Inclusions
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Accommodation
                </label>
                <input
                  value={accommodation}
                  onChange={(e) => setAccommodation(e.target.value)}
                  placeholder="Simple tea houses on the trail, hotel in city."
                  className={inputClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Transport
                </label>
                <input
                  value={transport}
                  onChange={(e) => setTransport(e.target.value)}
                  placeholder="Private vehicle with driver."
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Highlights (one per line)
              </label>
              <textarea
                rows={4}
                value={highlights}
                onChange={(e) => setHighlights(e.target.value)}
                className={textareaClass}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Included (one per line)
                </label>
                <textarea
                  rows={4}
                  value={included}
                  onChange={(e) => setIncluded(e.target.value)}
                  className={textareaClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Excluded (one per line)
                </label>
                <textarea
                  rows={4}
                  value={excluded}
                  onChange={(e) => setExcluded(e.target.value)}
                  className={textareaClass}
                />
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT: STICKY LIVE PREVIEW */}
        <aside
          className={cn(
            "space-y-5 xl:sticky xl:top-32",
            mobileTab === "edit" && "hidden xl:block",
          )}
        >
          <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
            Live Public Preview
          </p>

          {/* Hero Preview Card */}
          <div className="overflow-hidden rounded-panel border border-line bg-surface-raised shadow-sm">
            <div className="relative aspect-[16/10] overflow-hidden bg-surface-muted text-white">
              {coverPreviewSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={coverPreviewSrc}
                  alt={title || "Tour cover"}
                  style={getPhotoFocusStyle(formatPhotoFocus(coverFocus))}
                  className="size-full object-cover"
                />
              ) : (
                <div className="grid size-full place-items-center text-xs text-ink-muted">
                  No cover image selected
                </div>
              )}
              <span
                aria-hidden
                className="absolute inset-0 bg-linear-to-t from-black/85 via-black/30 to-transparent"
              />
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-medium capitalize backdrop-blur-sm">
                  {category}
                </span>
                {tourStatus === "draft" && (
                  <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Draft
                  </span>
                )}
                {featured && tourStatus !== "draft" && (
                  <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-on-primary">
                    Featured
                  </span>
                )}
              </div>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <h3 className="font-display text-2xl font-semibold">
                  {title || "Your Tour / Trek Title"}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-white/85">
                  {summary || "Short summary appears here for visitors."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 text-xs sm:grid-cols-4">
              <div>
                <span className="block text-ink-muted">Duration</span>
                <span className="font-semibold text-ink tabular-nums">
                  {days || "1"} days
                </span>
              </div>
              <div>
                <span className="block text-ink-muted">Price</span>
                <span className="font-semibold text-ink tabular-nums">
                  {parsedPricePreview !== null && parsedPricePreview > 0
                    ? `NPR ${parsedPricePreview.toLocaleString("en-US")}`
                    : "DM for price"}
                </span>
              </div>
              <div>
                <span className="block text-ink-muted">Difficulty</span>
                <span className="font-semibold text-ink capitalize">
                  {difficulty || "—"}
                </span>
              </div>
              <div>
                <span className="block text-ink-muted">Group</span>
                <span className="inline-flex items-center gap-1 font-semibold text-ink tabular-nums">
                  <Users className="size-3 text-ink-muted" />
                  {groupMin}–{groupMax}
                </span>
              </div>
            </div>
          </div>

          {/* Vertical Itinerary Timeline Preview (matches public site!) */}
          <div className="rounded-panel border border-line bg-surface-strong p-5 text-on-strong sm:p-6">
            <h3 className="font-display text-xl font-semibold">Day by day</h3>
            {itinerary.length === 0 ? (
              <p className="mt-4 text-xs text-on-strong-muted">
                Add itinerary days on the left to preview the vertical timeline.
              </p>
            ) : (
              <ol className="relative mt-5 space-y-5 before:absolute before:top-2 before:bottom-2 before:left-[5px] before:w-[2px] before:bg-primary/60">
                {itinerary.map((step) => (
                  <li key={step.id} className="relative pl-7">
                    <span
                      aria-hidden
                      className="absolute top-1.5 left-0 size-3 rounded-full bg-primary ring-4 ring-surface-strong"
                    />
                    <p className="flex flex-wrap items-center gap-1.5 text-xs text-on-strong-muted">
                      <span>Day {step.day || "?"}</span>
                      {step.altitude.trim() && (
                        <>
                          <span>,</span>
                          <span className="inline-flex items-center gap-0.5 tabular-nums">
                            <Mountain className="size-3" aria-hidden />
                            {Number(step.altitude).toLocaleString("en-US")} m
                          </span>
                        </>
                      )}
                    </p>
                    <p className="mt-0.5 font-medium text-on-strong">
                      {step.title || "Untitled day"}
                    </p>
                    {step.detail && (
                      <p className="mt-1 text-xs leading-relaxed text-on-strong-muted">
                        {step.detail}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </div>

          {/* Highlights & Inclusions summary */}
          {(highlightLines.length > 0 ||
            includedLines.length > 0 ||
            excludedLines.length > 0) && (
            <div className="space-y-4 rounded-panel border border-line bg-surface-raised p-5 text-sm">
              {highlightLines.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                    Highlights
                  </h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-muted">
                    {highlightLines.slice(0, 6).map((line, idx) => (
                      <li key={`${idx}-${line}`}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                {includedLines.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold tracking-wide text-success uppercase">
                      Included ({includedLines.length})
                    </h4>
                    <ul className="mt-1.5 space-y-1 text-xs text-ink-muted">
                      {includedLines.slice(0, 5).map((line, idx) => (
                        <li key={`${idx}-${line}`}>✓ {line}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {excludedLines.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold tracking-wide text-danger uppercase">
                      Excluded ({excludedLines.length})
                    </h4>
                    <ul className="mt-1.5 space-y-1 text-xs text-ink-muted">
                      {excludedLines.slice(0, 5).map((line, idx) => (
                        <li key={`${idx}-${line}`}>× {line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </form>

    {templateModalOpen && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Save tour template"
      >
        <button
          type="button"
          aria-label="Close modal"
          disabled={savingMode === "template"}
          onClick={() => setTemplateModalOpen(false)}
          className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-[2px]"
        />
        <form
          onSubmit={handleSaveTemplateSubmit}
          className="relative z-10 w-full max-w-md space-y-4 rounded-panel border border-line bg-surface-raised p-6 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">
                Save as template
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Saves category, duration, difficulty, logistics, inclusions, and
                itinerary days so you can reuse them anytime.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTemplateModalOpen(false)}
              aria-label="Close"
              className="grid size-8 cursor-pointer place-items-center rounded-control text-ink-muted hover:bg-surface-muted hover:text-ink"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="tpl-name-input"
              className="block text-sm font-medium text-ink"
            >
              Template Name *
            </label>
            <input
              id="tpl-name-input"
              autoFocus
              required
              maxLength={60}
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="e.g. 7-Day Classic Trek"
              className={inputClass}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={savingMode === "template"}
              onClick={() => setTemplateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              loading={savingMode === "template"}
              disabled={!templateName.trim()}
            >
              Save template
            </Button>
          </div>
        </form>
      </div>
    )}
    </>
  );
}
