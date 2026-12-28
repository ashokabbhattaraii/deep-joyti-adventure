"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Plus,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import { Button, IconButton } from "@repo/ui";
import {
  createCategoryAction,
  deleteCategoryAction,
  renameCategoryAction,
  reorderCategoriesAction,
} from "@/lib/admin/actions";

export type CategoryScope = "gallery" | "tours";

export type AdminCategory = {
  id: string;
  name: string;
  sortOrder: number;
  itemCount: number;
};

const COPY: Record<CategoryScope, { title: string; items: string }> = {
  gallery: { title: "Gallery Categories", items: "photos" },
  tours: { title: "Tour Categories", items: "tours" },
};

const inputClass =
  "h-10 w-full min-w-0 rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20";

/**
 * SkyPrint-style category manager dialog:
 * add, inline-rename, reorder (up/down), and safe delete with reassignment.
 */
export function CategoryManager({
  scope,
  categories,
}: {
  scope: CategoryScope;
  categories: AdminCategory[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [newName, setNewName] = useState("");
  const [removing, setRemoving] = useState<AdminCategory | null>(null);
  const [moveTo, setMoveTo] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const { title, items: itemsLabel } = COPY[scope];

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await createCategoryAction(scope, trimmed);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setNewName("");
      setFeedback({ type: "ok", text: res.message ?? "Category added." });
      router.refresh();
    });
  }

  function handleRename(cat: AdminCategory, nextName: string) {
    const trimmed = nextName.trim();
    if (!trimmed || trimmed === cat.name) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await renameCategoryAction(scope, cat.id, trimmed);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setFeedback({ type: "ok", text: res.message ?? "Category renamed." });
      router.refresh();
    });
  }

  function handleMove(index: number, step: -1 | 1) {
    const ids = categories.map((c) => c.id);
    const target = index + step;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target]!, ids[index]!];
    setFeedback(null);
    startTransition(async () => {
      const res = await reorderCategoriesAction(scope, ids);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setFeedback({ type: "ok", text: res.message ?? "Order saved." });
      router.refresh();
    });
  }

  function handleRemove(cat: AdminCategory) {
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteCategoryAction(
        scope,
        cat.id,
        cat.itemCount > 0 ? moveTo : undefined,
      );
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setRemoving(null);
      setMoveTo("");
      setFeedback({ type: "ok", text: res.message ?? "Category removed." });
      router.refresh();
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          setFeedback(null);
          setOpen(true);
        }}
        className="gap-1.5"
      >
        <Tags className="size-4" aria-hidden />
        Categories
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div className="relative flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-panel border border-line bg-surface-raised shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">
                  {title}
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Add, rename, reorder, or remove. Public filters follow this
                  exact order and hide empty categories.
                </p>
              </div>
              <IconButton
                label="Close categories"
                onClick={() => setOpen(false)}
                className="size-9 text-ink-muted hover:text-ink"
              >
                <X className="size-4" aria-hidden />
              </IconButton>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {feedback && (
                <div
                  role="alert"
                  className={
                    feedback.type === "ok"
                      ? "flex items-center gap-2 rounded-control border border-success/30 bg-success-soft px-3 py-2 text-xs text-success"
                      : "flex items-center gap-2 rounded-control border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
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

              <form onSubmit={handleAdd} className="flex gap-2">
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  aria-label="New category name"
                  placeholder="New category name"
                  className={inputClass}
                />
                <Button
                  type="submit"
                  size="sm"
                  loading={pending}
                  disabled={pending || !newName.trim()}
                  className="shrink-0 gap-1.5"
                >
                  <Plus className="size-4" aria-hidden />
                  Add
                </Button>
              </form>

              <ul className="divide-y divide-line border-y border-line">
                {categories.map((cat, index) => (
                  <li key={cat.id} className="py-2.5">
                    <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                      <input
                        key={`${cat.id}-${cat.name}`}
                        type="text"
                        maxLength={80}
                        defaultValue={cat.name}
                        aria-label={`Name of category ${cat.name}`}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") e.currentTarget.blur();
                        }}
                        onBlur={(e) => {
                          const val = e.target.value.trim();
                          if (!val) e.target.value = cat.name;
                          else if (val !== cat.name) handleRename(cat, val);
                        }}
                        className={`${inputClass} max-sm:basis-full`}
                      />
                      <span className="mr-auto shrink-0 text-xs whitespace-nowrap text-ink-muted tabular-nums sm:mr-0">
                        {cat.itemCount} {itemsLabel}
                      </span>
                      <button
                        type="button"
                        disabled={index === 0 || pending}
                        onClick={() => handleMove(index, -1)}
                        aria-label={`Move ${cat.name} up`}
                        className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-control border border-line bg-surface text-ink hover:border-line-strong disabled:opacity-40"
                      >
                        <ArrowUp className="size-4" aria-hidden />
                      </button>
                      <button
                        type="button"
                        disabled={index === categories.length - 1 || pending}
                        onClick={() => handleMove(index, 1)}
                        aria-label={`Move ${cat.name} down`}
                        className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-control border border-line bg-surface text-ink hover:border-line-strong disabled:opacity-40"
                      >
                        <ArrowDown className="size-4" aria-hidden />
                      </button>
                      <button
                        type="button"
                        disabled={categories.length <= 1 || pending}
                        onClick={() => {
                          setMoveTo("");
                          setRemoving(removing?.id === cat.id ? null : cat);
                        }}
                        aria-expanded={removing?.id === cat.id}
                        aria-label={`Remove ${cat.name}`}
                        className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-control border border-line bg-surface text-danger hover:bg-danger-soft disabled:opacity-40"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>

                    {removing?.id === cat.id && (
                      <div className="mt-2.5 flex flex-col gap-2 rounded-control border border-danger/25 bg-danger-soft p-3 sm:flex-row sm:items-end">
                        {cat.itemCount > 0 ? (
                          <label className="flex flex-1 flex-col gap-1 text-xs font-medium text-ink">
                            Move its {cat.itemCount} {itemsLabel} to:
                            <select
                              value={moveTo}
                              onChange={(e) => setMoveTo(e.target.value)}
                              className={inputClass}
                            >
                              <option value="">Choose a category</option>
                              {categories
                                .filter((other) => other.id !== cat.id)
                                .map((other) => (
                                  <option key={other.id} value={other.id}>
                                    {other.name}
                                  </option>
                                ))}
                            </select>
                          </label>
                        ) : (
                          <p className="flex-1 text-xs text-ink">
                            No {itemsLabel} use this category. Safe to remove.
                          </p>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          disabled={
                            pending || (cat.itemCount > 0 && !moveTo)
                          }
                          onClick={() => handleRemove(cat)}
                          className="shrink-0 bg-danger text-white hover:opacity-90"
                        >
                          Remove
                        </Button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
