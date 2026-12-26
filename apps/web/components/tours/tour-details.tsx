import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { CheckList } from "@/components/common/check-list";
import { Photo } from "@/components/common/photo";
import type { Tour } from "@/types/content";
import { AltitudeProfile, altitudeStops } from "./altitude-profile";
import { Itinerary } from "./itinerary";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-w-0">
      <h2 className="font-display text-[clamp(1.625rem,1.4rem+1vw,2.25rem)] leading-tight font-medium">
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function TourDetails({ tour }: { tour: Tour }) {
  const t = useTranslations("Tour");
  const extraPhotos = tour.gallery.slice(1);

  return (
    <div className="grid min-w-0 gap-14">
      <Block title={t("overview")}>
        <p className="text-lead">{tour.description}</p>
      </Block>

      <Block title={t("highlights")}>
        <CheckList items={tour.highlights} />
      </Block>

      {altitudeStops(tour.itinerary).length > 1 && (
        <Block title={t("altitudeTitle")}>
          <AltitudeProfile days={tour.itinerary} />
        </Block>
      )}

      <Block title={t("itinerary")}>
        <Itinerary days={tour.itinerary} />
      </Block>

      <div className="grid gap-10 sm:grid-cols-2">
        <Block title={t("included")}>
          <CheckList items={tour.included} />
        </Block>
        <Block title={t("excluded")}>
          <CheckList items={tour.excluded} kind="excluded" />
        </Block>
        <Block title={t("accommodation")}>
          <p>{tour.accommodation}</p>
        </Block>
        <Block title={t("transport")}>
          <p>{tour.transport}</p>
        </Block>
      </div>

      {extraPhotos.length > 0 && (
        <Block title={t("gallery")}>
          <ul className="grid gap-3 sm:grid-cols-2">
            {extraPhotos.map((photo) => (
              <li
                key={photo.src.src}
                className="relative aspect-[3/2] scroll-unfold overflow-clip rounded-media"
              >
                <Photo
                  photo={photo}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                />
              </li>
            ))}
          </ul>
        </Block>
      )}
    </div>
  );
}
