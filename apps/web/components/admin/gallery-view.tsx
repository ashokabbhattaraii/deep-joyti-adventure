"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Crop,
  Plus,
  Trash2,
} from "lucide-react";
import { Button, cn } from "@repo/ui";
import { AdminDrawer } from "@/components/admin/admin-drawer";
import {
  CategoryManager,
  type AdminCategory,
} from "@/components/admin/category-manager";
import { useConfirm } from "@/components/admin/confirm-dialog";
import { ImagePositionField } from "@/components/admin/image-position-field";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { StatusBadge } from "@/components/admin/status-badge";
import {
  createGalleryItemAction,
  deleteGalleryItemAction,
  reorderGalleryAction,
  updateGalleryItemAction,
} from "@/lib/admin/actions";
import type { AdminGalleryRow } from "@/lib/admin/data";
import {
  DEFAULT_IMAGE_FOCUS,
  formatPhotoFocus,
  getPhotoFocusStyle,
  parsePhotoFocus,
  type ImageFocus,
} from "@/lib/photo-focus";
import { useFormState } from "@/lib/use-form-state";

const inputClass =
  "h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20";

type GalleryAddForm = {
  id: string;
  category: string;
  photoKey: string;
  uploadedUrl: string;
  altEn: string;
  credit: string;
  focus: ImageFocus;
};

type GalleryEditForm = {
  category: string;
  altEn: string;
  focus: ImageFocus;
};

export function GalleryView({
  items,
  categories,
  photoKeys,
}: {
  items: AdminGalleryRow[];
  categories: AdminCategory[];
  photoKeys: string[];
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, startTransition] = useTransition();
  const [filter, setFilter] = useState("all");
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Add drawer state
  const [addOpen, setAddOpen] = useState(false);
  const addForm = useFormState<GalleryAddForm>({
    id: "",
    category: categories[0]?.id ?? "himalaya",
    photoKey: photoKeys[0] ?? "everest",
    uploadedUrl: "",
    altEn: "",
    credit: "",
    focus: { ...DEFAULT_IMAGE_FOCUS },
  });

  // Edit / Reposition drawer state
  const [editing, setEditing] = useState<AdminGalleryRow | null>(null);
  const editForm = useFormState<GalleryEditForm>({
    category: "",
    altEn: "",
    focus: { ...DEFAULT_IMAGE_FOCUS },
  });

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) map.set(c.id, c.name);
    return map;
  }, [categories]);

  const visible = useMemo(
    () =>
      filter === "all" ? items : items.filter((i) => i.category === filter),
    [items, filter],
  );

  function openEdit(item: AdminGalleryRow) {
    setEditing(item);
    editForm.resetForm({
      category: item.category,
      altEn: item.alt,
      focus: parsePhotoFocus(item.focus),
    });
    setFeedback(null);
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createGalleryItemAction({
        id: addForm.form.id || undefined,
        category: addForm.form.category,
        photoKey: addForm.form.photoKey,
        remoteUrl: addForm.form.uploadedUrl || undefined,
        altEn: addForm.form.altEn || undefined,
        creditAuthor: addForm.form.credit || undefined,
        focus: formatPhotoFocus(addForm.form.focus),
      });
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setAddOpen(false);
      addForm.resetForm({
        id: "",
        category: categories[0]?.id ?? "himalaya",
        photoKey: photoKeys[0] ?? "everest",
        uploadedUrl: "",
        altEn: "",
        credit: "",
        focus: { ...DEFAULT_IMAGE_FOCUS },
      });
      setFeedback({ type: "ok", text: res.message ?? "Photo added." });
      router.refresh();
    });
  }

  function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    startTransition(async () => {
      const res = await updateGalleryItemAction(editing.id, {
        category: editForm.form.category,
        photoKey: editing.photoKey,
        altEn: editForm.form.altEn,
        focus: formatPhotoFocus(editForm.form.focus),
      });
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setEditing(null);
      setFeedback({ type: "ok", text: res.message ?? "Photo updated." });
      router.refresh();
    });
  }

  function handleMove(item: AdminGalleryRow, offset: -1 | 1) {
    const ids = items.map((i) => i.id);
    const currentIndex = ids.indexOf(item.id);
    const targetIndex = currentIndex + offset;
    if (currentIndex === -1 || targetIndex < 0 || targetIndex >= ids.length) {
      return;
    }
    [ids[currentIndex], ids[targetIndex]] = [
      ids[targetIndex]!,
      ids[currentIndex]!,
    ];
    startTransition(async () => {
      const res = await reorderGalleryAction(ids);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setFeedback({ type: "ok", text: res.message ?? "Order saved." });
      router.refresh();
    });
  }

  async function handleDelete(item: AdminGalleryRow) {
    const ok = await confirm({
      title: "Remove gallery photo?",
      description:
        "This photo will be removed from the public gallery.",
      itemName: item.alt || item.id,
      confirmLabel: "Remove photo",
      tone: "danger",
    });
    if (!ok) return;
    startTransition(async () => {
      const res = await deleteGalleryItemAction(item.id);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setEditing(null);
      setFeedback({ type: "ok", text: res.message ?? "Removed." });
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-panel border border-line bg-surface-raised p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              filter === "all"
                ? "border-primary bg-primary text-on-primary"
                : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink",
            )}
          >
            All <span className="tabular-nums opacity-80">{items.length}</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                filter === cat.id
                  ? "border-primary bg-primary text-on-primary"
                  : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink",
              )}
            >
              {cat.name}
              <span className="tabular-nums opacity-80">{cat.itemCount}</span>
            </button>
          ))}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <CategoryManager scope="gallery" categories={categories} />
          <Button
            size="sm"
            onClick={() => {
              addForm.updateField(
                "category",
                filter !== "all" ? filter : (categories[0]?.id ?? "himalaya"),
              );
              setFeedback(null);
              setAddOpen(true);
            }}
            className="gap-1.5"
          >
            <Plus className="size-4" aria-hidden />
            Upload Photo
          </Button>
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

      {/* Responsive Thumbnail Grid */}
      {visible.length === 0 ? (
        <div className="rounded-panel border border-dashed border-line bg-surface-raised p-10 text-center">
          <p className="font-display text-base font-semibold text-ink">
            No photos in this category
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Upload a photo or switch to another category filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((item) => {
            const globalIndex = items.findIndex((i) => i.id === item.id);
            return (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-panel border border-line bg-surface-raised transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-surface-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.previewSrc}
                    alt={item.alt}
                    style={getPhotoFocusStyle(item.focus)}
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute top-2.5 left-2.5">
                    <StatusBadge tone="neutral">
                      {categoryNameMap.get(item.category) ?? item.category}
                    </StatusBadge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-3 p-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {item.alt || item.id}
                    </p>
                    <p className="truncate font-mono text-[11px] text-ink-muted">
                      {item.photoKey}
                    </p>
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-1.5 border-t border-line pt-2.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={globalIndex <= 0 || pending}
                        onClick={() => handleMove(item, -1)}
                        aria-label={`Move ${item.id} earlier`}
                        title="Move earlier"
                        className="grid size-8 cursor-pointer place-items-center rounded-control border border-line bg-surface text-ink hover:border-line-strong disabled:opacity-40"
                      >
                        <ArrowLeft className="size-3.5" aria-hidden />
                      </button>
                      <button
                        type="button"
                        disabled={globalIndex >= items.length - 1 || pending}
                        onClick={() => handleMove(item, 1)}
                        aria-label={`Move ${item.id} later`}
                        title="Move later"
                        className="grid size-8 cursor-pointer place-items-center rounded-control border border-line bg-surface text-ink hover:border-line-strong disabled:opacity-40"
                      >
                        <ArrowRight className="size-3.5" aria-hidden />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-control border border-line bg-surface px-2.5 text-xs font-medium text-ink hover:border-primary hover:text-primary-ink"
                      >
                        <Crop className="size-3.5" aria-hidden />
                        Position
                      </button>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => handleDelete(item)}
                        aria-label={`Delete ${item.id}`}
                        className="grid size-8 cursor-pointer place-items-center rounded-control border border-line bg-surface text-danger hover:bg-danger-soft disabled:opacity-40"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Upload / Add Drawer */}
      <AdminDrawer
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Upload Gallery Photo"
        subtitle="Upload directly, paste an image URL, or pick an existing library photo."
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAddOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="gallery-upload-form"
              size="sm"
              loading={pending}
            >
              Save to Gallery
            </Button>
          </>
        }
      >
        <form
          id="gallery-upload-form"
          onSubmit={handleAdd}
          className="space-y-5"
        >
          <ImageUploadField
            label="Upload or paste image URL"
            folder="gallery"
            value={addForm.form.uploadedUrl}
            onChange={(url) => addForm.updateField("uploadedUrl", url)}
          />

          {addForm.form.uploadedUrl && (
            <div className="space-y-2 border-t border-line pt-4">
              <p className="text-sm font-medium text-ink">
                Image Position & Zoom
              </p>
              <ImagePositionField
                src={addForm.form.uploadedUrl}
                alt={addForm.form.altEn || "New gallery photo"}
                focus={addForm.form.focus}
                onChange={(next) => addForm.updateField("focus", next)}
              />
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Category
              </label>
              <select
                value={addForm.form.category}
                onChange={(e) =>
                  addForm.updateField("category", e.target.value)
                }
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
                ID (optional)
              </label>
              <input
                value={addForm.form.id}
                onChange={(e) => addForm.updateField("id", e.target.value)}
                className={inputClass}
                placeholder="e.g. annapurna-sunrise"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Caption / Alt text
            </label>
            <input
              value={addForm.form.altEn}
              onChange={(e) => addForm.updateField("altEn", e.target.value)}
              className={inputClass}
              placeholder="Describe the photo for visitors and accessibility"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Credit / Photographer
            </label>
            <input
              value={addForm.form.credit}
              onChange={(e) => addForm.updateField("credit", e.target.value)}
              className={inputClass}
              placeholder="Deep Jyoti Adventure"
            />
          </div>

          {!addForm.form.uploadedUrl && (
            <div className="space-y-1.5 border-t border-line pt-4">
              <label className="block text-sm font-medium text-ink">
                Or pick an existing library photo key
              </label>
              <select
                value={addForm.form.photoKey}
                onChange={(e) =>
                  addForm.updateField("photoKey", e.target.value)
                }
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
        </form>
      </AdminDrawer>

      {/* Edit / Reposition Drawer */}
      <AdminDrawer
        open={editing !== null}
        onClose={() => setEditing(null)}
        title="Edit Photo & Position"
        subtitle={editing?.photoKey}
        footer={
          editing && (
            <>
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
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="gallery-edit-form"
                size="sm"
                loading={pending}
              >
                Save Changes
              </Button>
            </>
          )
        }
      >
        {editing && (
          <form
            id="gallery-edit-form"
            onSubmit={handleSaveEdit}
            className="space-y-5"
          >
            <ImagePositionField
              src={editing.previewSrc}
              alt={editForm.form.altEn || editing.alt}
              focus={editForm.form.focus}
              onChange={(next) => editForm.updateField("focus", next)}
            />

            <div className="space-y-1.5 border-t border-line pt-4">
              <label className="block text-sm font-medium text-ink">
                Category
              </label>
              <select
                value={editForm.form.category}
                onChange={(e) =>
                  editForm.updateField("category", e.target.value)
                }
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
                Caption / Alt text
              </label>
              <input
                value={editForm.form.altEn}
                onChange={(e) =>
                  editForm.updateField("altEn", e.target.value)
                }
                className={inputClass}
              />
            </div>
          </form>
        )}
      </AdminDrawer>
    </div>
  );
}
