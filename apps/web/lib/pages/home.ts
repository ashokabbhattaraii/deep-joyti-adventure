import "server-only";
import { cache } from "react";
import { getLocale } from "next-intl/server";
import type { HeroSlide } from "@/components/home/hero";
import type { Service } from "@/components/home/services";
import type { JourneyStop } from "@/components/journey";
import { activities as localActivities } from "@/content/activities";
import { destinations as localDestinations } from "@/content/destinations";
import { gallery as localGallery } from "@/content/gallery";
import {
  heroSlides as localHeroSlides,
  homeActivities,
  homeGallery,
} from "@/content/home";
import { hotels as localHotels } from "@/content/hotels";
import { journeyChangeAt, journeyStops } from "@/content/journey";
import { photos as localPhotos } from "@/content/photos";
import { testimonials as localTestimonials } from "@/content/testimonials";
import { tours as localTours } from "@/content/tours";
import { vehicles as localVehicles } from "@/content/vehicles";
import {
  apiFetch,
  isApiConfigured,
  resolveApiPhoto,
  type ApiPhoto,
} from "@/lib/api";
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
import { routes } from "@/lib/routes";
import type { Locale } from "@/i18n/config";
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

function pickInOrder<T>(items: T[], ids: string[], getId: (item: T) => string) {
  return ids.flatMap((id) => items.find((item) => getId(item) === id) ?? []);
}

function buildLocalHome(locale: Locale) {
  const stops = journeyStops.flatMap(({ destination, photo, note }) => {
    const place = localDestinations.find((d) => d.slug === destination);
    if (!place) return [];
    return { name: place.name, altitude: place.altitude, photo, note };
  });
  const changeAt = journeyStops.findIndex(
    (s) => s.destination === journeyChangeAt,
  );

  const services = [
    { key: "nepalTours", href: routes.nepalTours, photo: localPhotos.patan },
    { key: "trekking", href: routes.trekking, photo: localPhotos.everestTrail },
    { key: "sightseeing", href: routes.sightseeing, photo: localPhotos.swayambhu },
    { key: "activities", href: routes.activities, photo: localPhotos.paragliding },
    { key: "vehicles", href: routes.vehicles, photo: localPhotos.jeep },
    { key: "transfers", href: routes.transfers, photo: localPhotos.airport },
    { key: "hotels", href: routes.hotels, photo: localPhotos.stayLakeside },
    { key: "corporate", href: routes.corporate, photo: localPhotos.phewa },
  ] as const;

  return {
    journey: {
      changeAt,
      stops: localize(stops, locale) as JourneyStop[],
    },
    slides: localize(localHeroSlides, locale) as HeroSlide[],
    welcomePhoto: localize(localPhotos.boudhanath, locale),
    ctaPhoto: localize(localPhotos.amaDablam, locale),
    services: localize([...services], locale) as Service[],
    popularTours: localize(
      localTours.filter((t) => t.featured),
      locale,
    ),
    destinations: localize(localDestinations, locale),
    treks: localize(
      localTours.filter((t) => t.category === "trekking"),
      locale,
    ),
    activities: localize(
      [
        ...pickInOrder(localActivities, homeActivities, (a) => a.slug),
        ...localActivities.filter((a) => !homeActivities.includes(a.slug)),
      ],
      locale,
    ),
    vehicles: localize(localVehicles, locale),
    sightseeing: localize(
      localTours.filter((t) => t.category === "sightseeing"),
      locale,
    ),
    hotels: localize(localHotels, locale),
    testimonials: localize(localTestimonials, locale),
    gallery: localize(
      pickInOrder(localGallery, homeGallery, (g) => g.id),
      locale,
    ),
  };
}

/**
 * Everything the homepage shows, loaded dynamically in one API call.
 * Falls back cleanly to bundled content if API_URL is unset or unreachable.
 */
export const getHomePage = cache(async () => {
  const locale = await getLocale();

  if (!isApiConfigured()) {
    return buildLocalHome(locale);
  }

  let data: ApiHomeResponse;
  try {
    data = await apiFetch<ApiHomeResponse>("/home");
  } catch (err) {
    console.warn(
      "[home] Falling back to bundled homepage content:",
      err instanceof Error ? err.message : err,
    );
    return buildLocalHome(locale);
  }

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
