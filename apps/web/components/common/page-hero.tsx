import type { ReactNode } from "react";
import { Container } from "@repo/ui";
import type { Photo as PhotoData } from "@/types/content";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";
import { Photo } from "./photo";

type PageHeroProps = {
  title: string;
  lead?: string;
  photo: PhotoData;
  crumbs: Crumb[];
  children?: ReactNode;
};

/** Photo header for inner pages. `data-photo-hero` turns the nav transparent. */
export function PageHero({
  title,
  lead,
  photo,
  crumbs,
  children,
}: PageHeroProps) {
  return (
    <section
      data-photo-hero
      className="relative isolate flex min-h-[26rem] items-end overflow-clip bg-surface-strong pt-40 pb-12 text-white sm:min-h-[32rem] sm:pb-16"
    >
      <Photo
        photo={photo}
        sizes="100vw"
        preload
        className="-z-20 scroll-recede"
      />
      <div aria-hidden className="absolute inset-0 -z-10 photo-scrim" />
      <Container>
        <Breadcrumbs items={crumbs} />
        <h1 className="mt-4 max-w-4xl font-display text-display font-medium">
          {title}
        </h1>
        {lead && <p className="mt-4 max-w-2xl text-lead">{lead}</p>}
        {children && (
          <div className="mt-8 flex flex-wrap gap-3">{children}</div>
        )}
      </Container>
    </section>
  );
}
