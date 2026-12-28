"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Dialog, IconButton, cn } from "@repo/ui";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { Photo } from "@/components/common/photo";
import { getImagePlaceholder } from "@/lib/photo-focus";
import type { GalleryItem } from "@/types/content";

export type GalleryCategoryOption = {
  id: string;
  name: string;
  sortOrder: number;
  itemCount: number;
};

export function GalleryBrowser({
  items,
  categories,
}: {
  items: GalleryItem[];
  categories?: GalleryCategoryOption[];
}) {
  const t = useTranslations("Gallery");
  const common = useTranslations("Common");
  const [filter, setFilter] = useState<string>("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const usedCategoryIds = new Set<string>(items.map(({ category }) => category));
  const categoryNameMap = new Map<string, string>();

  let orderedCategoryIds: string[];
  if (categories && categories.length > 0) {
    for (const cat of categories) categoryNameMap.set(cat.id, cat.name);
    orderedCategoryIds = categories
      .map((cat) => cat.id)
      .filter((id) => usedCategoryIds.has(id));
    for (const id of usedCategoryIds) {
      if (!orderedCategoryIds.includes(id)) orderedCategoryIds.push(id);
    }
  } else {
    orderedCategoryIds = [...usedCategoryIds];
  }

  const filters: string[] = ["all", ...orderedCategoryIds];
  const shown = items.filter(
    ({ category }) => filter === "all" || category === filter,
  );
  const openIndex = shown.findIndex(({ id }) => id === openId);
  const open = shown[openIndex];

  function labelFor(id: string): string {
    if (id === "all") return t("all");
    const customName = categoryNameMap.get(id);
    if (customName) return customName;
    try {
      return t(`categories.${id}` as never);
    } catch {
      return id.charAt(0).toUpperCase() + id.slice(1).replace(/-/g, " ");
    }
  }

  function step(offset: number) {
    const next = shown[(openIndex + offset + shown.length) % shown.length];
    if (next) setOpenId(next.id);
  }

  return (
    <>
      <div
        role="group"
        aria-label={t("filter")}
        className="flex flex-wrap gap-2"
      >
        {filters.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === filter}
            onClick={() => setFilter(name)}
            className={cn(
              "min-h-11 cursor-pointer rounded-control border px-4 font-semibold transition-colors",
              name === filter
                ? "border-primary bg-primary text-on-primary"
                : "border-line-strong hover:border-ink",
            )}
          >
            {labelFor(name)}
          </button>
        ))}
      </div>

      <ul className="mt-8 flex flex-wrap gap-2 dim-siblings after:grow-[999] sm:gap-3">
        {shown.map(({ id, photo }) => {
          const ratio = photo.src.width / photo.src.height;
          return (
            <li
              key={id}
              style={{ flexGrow: ratio * 10, flexBasis: `${ratio * 15}rem` }}
              className="h-56 sm:h-72"
            >
              <button
                type="button"
                aria-label={t("open", { alt: photo.alt })}
                onClick={() => setOpenId(id)}
                className="group lamp-light relative size-full cursor-pointer overflow-clip rounded-media"
              >
                <Photo
                  photo={photo}
                  decorative
                  sizes="(min-width: 1024px) 40vw, (min-width: 640px) 60vw, 100vw"
                  className="photo-zoom"
                />
              </button>
            </li>
          );
        })}
      </ul>

      <Dialog
        open={Boolean(open)}
        onClose={() => setOpenId(null)}
        label={t("viewer")}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-(--brand-night) text-white"
      >
        {open && (
          <div
            className="flex h-full flex-col"
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") step(-1);
              if (event.key === "ArrowRight") step(1);
            }}
          >
            <div className="flex justify-end p-3">
              <IconButton
                label={common("close")}
                onClick={() => setOpenId(null)}
              >
                <X aria-hidden />
              </IconButton>
            </div>
            <div className="relative min-h-0 flex-1">
              <Image
                key={open.id}
                src={open.photo.src}
                alt={open.photo.alt}
                fill
                sizes="100vw"
                quality={80}
                placeholder={getImagePlaceholder(open.photo.src)}
                className="object-contain"
              />
            </div>
            <div className="flex items-center gap-2 p-3 sm:p-5">
              <IconButton label={common("previous")} onClick={() => step(-1)}>
                <ChevronLeft aria-hidden />
              </IconButton>
              <p className="flex-1 text-center" aria-live="polite">
                {open.photo.alt}
                <span className="block text-sm text-white/70">
                  {t("photoBy", open.photo.credit)}
                </span>
              </p>
              <IconButton label={common("next")} onClick={() => step(1)}>
                <ChevronRight aria-hidden />
              </IconButton>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}
