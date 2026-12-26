"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Dialog, IconButton, cn } from "@repo/ui";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { Photo } from "@/components/common/photo";
import type { GalleryCategory, GalleryItem } from "@/types/content";

type Filter = GalleryCategory | "all";

export function GalleryBrowser({ items }: { items: GalleryItem[] }) {
  const t = useTranslations("Gallery");
  const common = useTranslations("Common");
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const filters: Filter[] = [
    "all",
    ...new Set(items.map(({ category }) => category)),
  ];
  const shown = items.filter(
    ({ category }) => filter === "all" || category === filter,
  );
  const openIndex = shown.findIndex(({ id }) => id === openId);
  const open = shown[openIndex];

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
              "min-h-11 rounded-control border px-4 font-semibold transition-colors",
              name === filter
                ? "border-primary bg-primary text-on-primary"
                : "border-line-strong hover:border-ink",
            )}
          >
            {name === "all" ? t("all") : t(`categories.${name}`)}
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
                className="group lamp-light relative size-full overflow-clip rounded-media"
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
                placeholder="blur"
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
