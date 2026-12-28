import "server-only";
import { cache } from "react";
import { getLocale } from "next-intl/server";
import type { HeroSlide } from "@/components/home/hero";
import type { Service } from "@/components/home/services";
import type { JourneyStop } from "@/components/journey";
import { apiFetch, resolveApiPhoto, type ApiPhoto } from "@/lib/api";
import {
  mapActivity,
  mapDestination,
  mapGalleryItem,
  mapHotel,
  mapTour,
  mapVehicle,
  type ApiActivity,
  type ApiDestination,
  type ApiGalleryItem,
  type ApiHotel,
  type ApiTour,
  type ApiVehicle,
} from "@/lib/catalog";
import { localize } from "@/lib/localize";
import type { Localized, TestimonialRecord } from "@/types/content";

type ApiHomeResponse = {
  journey: {
    stops: Array<{
      name: Localized;
      altitude: number;
      photo: ApiPhoto;
      note: Localized;
    }>;
    changeAt: number;
  };
  slides: Array<{ name: Localized; photo: ApiPhoto }>;
  welcomePhoto: ApiPhoto;
  ctaPhoto: ApiPhoto;
  services: Array<{ key: Service["key"]; href: string; photo: ApiPhoto }>;
  popularTours: ApiTour[];
  destinations: ApiDestination[];
  treks: ApiTour[];
  activities: ApiActivity[];
  vehicles: ApiVehicle[];
  sightseeing: ApiTour[];
  hotels: ApiHotel[];
  testimonials: TestimonialRecord[];
  gallery: ApiGalleryItem[];
};

/** Everything the homepage shows, loaded dynamically in one API call. */
export const getHomePage = cache(async () => {
  const [locale, data] = await Promise.all([
    getLocale(),
    apiFetch<ApiHomeResponse>("/home"),
  ]);

  const journey = {
    changeAt: data.journey.changeAt,
    stops: localize(
      data.journey.stops.map((s) => ({
        ...s,
        photo: resolveApiPhoto(s.photo),
      })),
      locale,
    ) as JourneyStop[],
  };

  const services: Service[] = localize(
    data.services.map((s) => ({
      ...s,
      photo: resolveApiPhoto(s.photo),
    })),
    locale,
  ) as Service[];

  const slides: HeroSlide[] = localize(
    data.slides.map((s) => ({
      ...s,
      photo: resolveApiPhoto(s.photo),
    })),
    locale,
  ) as HeroSlide[];

  return {
    journey,
    slides,
    welcomePhoto: localize(resolveApiPhoto(data.welcomePhoto), locale),
    ctaPhoto: localize(resolveApiPhoto(data.ctaPhoto), locale),
    services,
    popularTours: localize(data.popularTours.map(mapTour), locale),
    destinations: localize(data.destinations.map(mapDestination), locale),
    treks: localize(data.treks.map(mapTour), locale),
    activities: localize(data.activities.map(mapActivity), locale),
    vehicles: localize(data.vehicles.map(mapVehicle), locale),
    sightseeing: localize(data.sightseeing.map(mapTour), locale),
    hotels: localize(data.hotels.map(mapHotel), locale),
    testimonials: localize(data.testimonials, locale),
    gallery: localize(data.gallery.map(mapGalleryItem), locale),
  };
});
