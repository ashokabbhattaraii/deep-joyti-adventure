"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@repo/ui";
import { AdminDrawer } from "@/components/admin/admin-drawer";
import {
  createDestinationAction,
  deleteDestinationAction,
  updateDestinationAction,
} from "@/lib/admin/actions";
import type { AdminDestinationRow } from "@/lib/admin/data";

const inputClass =
  "h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function DestinationsCrudPanel({
  destinations,
  photoKeys,
}: {
  destinations: AdminDestinationRow[];
  photoKeys: string[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<AdminDestinationRow | null>(null);
  const [manageSlug, setManageSlug] = useState("");

  const [nameEn, setNameEn] = useState("");
  const [regionEn, setRegionEn] = useState("");
  const [altitude, setAltitude] = useState("1400");
  const [altitudePointEn, setAltitudePointEn] = useState("");
  const [bestSeasonEn, setBestSeasonEn] = useState("October to April");
  const [gettingThereEn, setGettingThereEn] = useState("");
  const [summaryEn, setSummaryEn] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [highlightsEn, setHighlightsEn] = useState("");
  const [photoKey, setPhotoKey] = useState(photoKeys[0] ?? "phewa");

  function openCreate() {
    setEditing(null);
    setNameEn("");
    setRegionEn("");
    setAltitude("1400");
    setAltitudePointEn("");
    setBestSeasonEn("October to April");
    setGettingThereEn("");
    setSummaryEn("");
    setDescriptionEn("");
    setHighlightsEn("");
    setPhotoKey(photoKeys[0] ?? "phewa");
    setFeedback(null);
    setDrawerOpen(true);
  }

  function openEdit(dest: AdminDestinationRow) {
    setEditing(dest);
    setNameEn(dest.name);
    setRegionEn(dest.region);
    setAltitude(String(dest.altitude));
    setAltitudePointEn(dest.altitudePoint);
    setBestSeasonEn(dest.bestSeason);
    setGettingThereEn(dest.gettingThere);
    setSummaryEn(dest.summary);
    setDescriptionEn(dest.description);
    setHighlightsEn(dest.highlights.join("\n"));
    setPhotoKey(dest.photoKey);
    setFeedback(null);
    setDrawerOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        nameEn,
        regionEn,
        altitude: Number(altitude) || 0,
        altitudePointEn: altitudePointEn || nameEn,
        bestSeasonEn,
        gettingThereEn,
        summaryEn,
        descriptionEn: descriptionEn || summaryEn,
        highlightsEn,
        photoKey,
      };
      const res = editing
        ? await updateDestinationAction(editing.slug, payload)
        : await createDestinationAction(payload);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setDrawerOpen(false);
      setFeedback({ type: "ok", text: res.message ?? "Saved." });
      router.refresh();
    });
  }

  function handleDelete(dest: AdminDestinationRow) {
    if (!window.confirm(`Delete destination "${dest.name}"?`)) return;
    startTransition(async () => {
      const res = await deleteDestinationAction(dest.slug);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setManageSlug("");
      setFeedback({ type: "ok", text: res.message ?? "Deleted." });
      router.refresh();
    });
  }

  const selected = destinations.find((d) => d.slug === manageSlug);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-panel border border-line bg-surface-raised p-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={manageSlug}
            onChange={(e) => setManageSlug(e.target.value)}
            className="h-9 rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-primary"
          >
            <option value="">Select destination to edit or delete…</option>
            {destinations.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name} ({d.altitude} m)
              </option>
            ))}
          </select>
          {selected && (
            <>
              <Button
                size="sm"
                variant="outline"
                disabled={pending}
                onClick={() => openEdit(selected)}
                className="gap-1"
              >
                <Pencil className="size-3.5" aria-hidden />
                Edit
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={pending}
                onClick={() => handleDelete(selected)}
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
          Add Destination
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
        title={editing ? `Edit ${editing.name}` : "Add Destination"}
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
              form="dest-crud-form"
              size="sm"
              loading={pending}
            >
              {editing ? "Save Changes" : "Create Destination"}
            </Button>
          </>
        }
      >
        <form id="dest-crud-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">Name</label>
              <input
                required
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Region
              </label>
              <input
                required
                value={regionEn}
                onChange={(e) => setRegionEn(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Altitude (m)
              </label>
              <input
                required
                type="number"
                value={altitude}
                onChange={(e) => setAltitude(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Altitude point
              </label>
              <input
                value={altitudePointEn}
                onChange={(e) => setAltitudePointEn(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Best season
              </label>
              <input
                value={bestSeasonEn}
                onChange={(e) => setBestSeasonEn(e.target.value)}
                className={inputClass}
              />
            </div>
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
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Getting there
            </label>
            <input
              value={gettingThereEn}
              onChange={(e) => setGettingThereEn(e.target.value)}
              className={inputClass}
            />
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
        </form>
      </AdminDrawer>
    </div>
  );
}
