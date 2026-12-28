import Image from "next/image";
import { cn } from "@repo/ui";
import {
  getImagePlaceholder,
  getPhotoFocusStyle,
} from "@/lib/photo-focus";
import type { Photo as PhotoData } from "@/types/content";

type PhotoProps = {
  photo: PhotoData;
  /** How wide the photo is drawn, so the browser fetches the right file. */
  sizes: string;
  /** Set on the first photo a visitor sees. Loads it before anything else. */
  preload?: boolean;
  /** For photos that only repeat what the text beside them already says. */
  decorative?: boolean;
  className?: string;
};

/** Fills its parent, which must be positioned and sized. */
export function Photo({
  photo,
  sizes,
  preload,
  decorative,
  className,
}: PhotoProps) {
  return (
    <Image
      src={photo.src}
      alt={decorative ? "" : photo.alt}
      fill
      sizes={sizes}
      quality={70}
      placeholder={getImagePlaceholder(photo.src)}
      preload={preload}
      style={getPhotoFocusStyle(photo.focus)}
      className={cn("object-cover", className)}
    />
  );
}
