import { cn } from "@repo/ui";
import type { Photo as PhotoData } from "@/types/content";
import { Photo } from "./photo";

type WindowPhotoProps = {
  photo: PhotoData;
  sizes: string;
  className?: string;
};

/** Crops a photo to the outline of a Newari window: wide lintel, wide sill. */
export function WindowPhoto({ photo, sizes, className }: WindowPhotoProps) {
  return (
    <div
      className={cn(
        "relative scroll-window overflow-clip bg-surface-muted",
        className,
      )}
    >
      <Photo photo={photo} sizes={sizes} className="scroll-drift" />
    </div>
  );
}
