import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Container, Section, SectionHeader } from "@repo/ui";
import { LinkButton } from "@/components/common/link-button";
import { Photo } from "@/components/common/photo";
import { routes } from "@/lib/routes";
import type { GalleryItem } from "@/types/content";

type StripProps = { items: GalleryItem[]; from: string; to: string };

/** One row of photos, wider than the page, that slides while it is in view. */
function Strip({ items, from, to }: StripProps) {
  return (
    <ul
      style={{ marginLeft: from, "--slide": to } as CSSProperties}
      className="flex w-[190%] scene-slide gap-2 dim-siblings sm:w-[130%] sm:gap-3"
    >
      {items.map(({ id, photo }) => (
        <li
          key={id}
          style={{ flexGrow: photo.src.width / photo.src.height }}
          className="group lamp-light relative h-48 basis-0 overflow-clip rounded-media sm:h-72 lg:h-80"
        >
          <Photo
            photo={photo}
            sizes="(min-width: 640px) 40vw, 70vw"
            className="photo-zoom"
          />
        </li>
      ))}
    </ul>
  );
}

export function GalleryPreview({ items }: { items: GalleryItem[] }) {
  const t = useTranslations("Home.gallery");
  const half = Math.ceil(items.length / 2);

  return (
    <Section className="overflow-x-clip">
      <Container>
        <SectionHeader
          title={t("title")}
          action={
            <LinkButton href={routes.gallery} variant="outline">
              {t("action")}
            </LinkButton>
          }
        />
      </Container>
      <div className="mt-12 grid gap-2 scroll-scene sm:gap-3">
        <Strip items={items.slice(0, half)} from="0%" to="-18%" />
        <Strip items={items.slice(half)} from="-25%" to="16%" />
      </div>
    </Section>
  );
}
