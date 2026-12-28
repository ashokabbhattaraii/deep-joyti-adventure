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
import { StatusBadge } from "@/components/admin/status-badge";
import {
  createActivityAction,
  deleteActivityAction,
  updateActivityAction,
} from "@/lib/admin/actions";
import type { AdminActivityRow } from "@/lib/admin/data";

const inputClass =
  "h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function ActivitiesView({
  activities,
  photoKeys,
}: {
  activities: AdminActivityRow[];
  photoKeys: string[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<AdminActivityRow | null>(null);

  const [nameEn, setNameEn] = useState("");
  const [locationEn, setLocationEn] = useState("");
  const [durationEn, setDurationEn] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [priceNpr, setPriceNpr] = useState("");
  const [summaryEn, setSummaryEn] = useState("");
  const [goodToKnowEn, setGoodToKnowEn] = useState("");
  const [photoKey, setPhotoKey] = useState(photoKeys[0] ?? "paragliding");
  const [sample, setSample] = useState(false);

  function openCreate() {
    setEditing(null);
    setNameEn("");
    setLocationEn("");
    setDurationEn("2–3 hours");
    setDifficulty("");
    setPriceNpr("");
    setSummaryEn("");
    setGoodToKnowEn("");
    setPhotoKey(photoKeys[0] ?? "paragliding");
    setSample(false);
    setFeedback(null);
    setDrawerOpen(true);
  }

  function openEdit(item: AdminActivityRow) {
    setEditing(item);
    setNameEn(item.name);
    setLocationEn(item.location);
    setDurationEn(item.duration);
    setDifficulty(item.difficulty ?? "");
    setPriceNpr(item.priceNpr !== null ? String(item.priceNpr) : "");
    setSummaryEn(item.summary);
    setGoodToKnowEn(item.goodToKnow.join("\n"));
    setPhotoKey(item.photoKey);
    setSample(item.sample);
    setFeedback(null);
    setDrawerOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const parsedPrice = priceNpr.trim() ? Number(priceNpr) : null;
    startTransition(async () => {
      const input = {
        nameEn,
        locationEn,
        durationEn,
        difficulty: difficulty || null,
        priceNpr:
          parsedPrice !== null && Number.isFinite(parsedPrice)
            ? parsedPrice
            : null,
        summaryEn,
        goodToKnowEn,
        photoKey,
        sample,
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

  function handleDelete(item: AdminActivityRow) {
    if (!window.confirm(`Delete activity "${item.name}"?`)) return;
    startTransition(async () => {
      const res = await deleteActivityAction(item.slug);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setFeedback({ type: "ok", text: res.message ?? "Deleted." });
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">
          {activities.length} activities shown on the public site.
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

      <div className="overflow-x-auto rounded-panel border border-line bg-surface-raised">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-line bg-surface-muted/50 text-xs font-medium tracking-wide text-ink-muted uppercase">
            <tr>
              <th className="px-4 py-3">Activity</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Price (NPR)</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {activities.map((item) => (
              <tr key={item.slug} className="hover:bg-surface-muted/30">
                <td className="px-4 py-3">
                  <div className="font-medium text-ink">{item.name}</div>
                  <div className="text-xs text-ink-muted">{item.slug}</div>
                </td>
                <td className="px-4 py-3 text-ink-muted">{item.location}</td>
                <td className="px-4 py-3 text-ink-muted">{item.duration}</td>
                <td className="px-4 py-3 tabular-nums">
                  {item.priceNpr !== null
                    ? item.priceNpr.toLocaleString("en-US")
                    : "On request"}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge tone={item.sample ? "warning" : "success"}>
                    {item.sample ? "Sample" : "Live"}
                  </StatusBadge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      disabled={pending}
                      className="cursor-pointer rounded-control border border-line p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink"
                    >
                      <Pencil className="size-3.5" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      disabled={pending}
                      className="cursor-pointer rounded-control border border-line p-1.5 text-danger hover:bg-danger-soft"
                    >
                      <Trash2 className="size-3.5" aria-hidden />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? `Edit ${editing.name}` : "Add Activity"}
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
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">Name</label>
            <input
              required
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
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
                value={locationEn}
                onChange={(e) => setLocationEn(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Duration
              </label>
              <input
                required
                value={durationEn}
                onChange={(e) => setDurationEn(e.target.value)}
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
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">Photo</label>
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
              Summary
            </label>
            <textarea
              required
              rows={3}
              value={summaryEn}
              onChange={(e) => setSummaryEn(e.target.value)}
              className="w-full rounded-control border border-line bg-surface p-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Good to know (one per line)
            </label>
            <textarea
              rows={3}
              value={goodToKnowEn}
              onChange={(e) => setGoodToKnowEn(e.target.value)}
              className="w-full rounded-control border border-line bg-surface p-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={sample}
              onChange={(e) => setSample(e.target.checked)}
              className="size-4 accent-primary"
            />
            Mark as sample data
          </label>
        </form>
      </AdminDrawer>
    </div>
  );
}
