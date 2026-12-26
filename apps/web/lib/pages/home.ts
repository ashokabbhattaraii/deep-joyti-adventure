import "server-only";
import { cache } from "react";
import { getLocale } from "next-intl/server";
import type { Service } from "@/components/home/services";
import type { HeroSlide } from "@/components/home/hero";
import type { JourneyStop } from "@/components/journey";
import { heroSlides, homeActivities, homeGallery } from "@/content/home";
import { journeyChangeAt, journeyStops } from "@/content/journey";
import {
  getActivities,
  getDestinations,
  getGallery,
  getHotels,
  getPhoto,
  getTestimonials,
  getTours,
  getVehicles,
} from "@/lib/catalog";
import { localize } from "@/lib/localize";
import { routes } from "@/lib/routes";

async function getServices(): Promise<Service[]> {
  const entries = [
    ["nepalTours", routes.nepalTours, "patan"],
    ["trekking", routes.trekking, "everestTrail"],
    ["sightseeing", routes.sightseeing, "swayambhu"],
    ["activities", routes.activities, "paragliding"],
    ["vehicles", routes.vehicles, "jeep"],
    ["transfers", routes.transfers, "airport"],
    ["hotels", routes.hotels, "stayLakeside"],
    ["internationalTours", routes.internationalTours, "bhutan"],
    ["corporate", routes.corporate, "phewa"],
  ] as const;

  return Promise.all(
    entries.map(async ([key, href, photo]) => ({
      key,
      href,
      photo: await getPhoto(photo),
    })),
  );
}

/** The road trip, with names and altitudes taken from the destinations. */
async function getJourney() {
  const [locale, destinations] = await Promise.all([
    getLocale(),
    getDestinations(),
  ]);
  const stops: JourneyStop[] = localize(journeyStops, locale).flatMap(
    ({ destination, photo, note }) => {
      const place = destinations.find(({ slug }) => slug === destination);
      if (!place) return [];
      return { name: place.name, altitude: place.altitude, photo, note };
    },
  );
  const changeAt = journeyStops.findIndex(
    ({ destination }) => destination === journeyChangeAt,
  );
  return { stops, changeAt };
}

/** Keeps the order given in content/home.ts and skips unknown ids. */
function pickInOrder<T>(items: T[], ids: string[], getId: (item: T) => string) {
  return ids.flatMap((id) => items.find((item) => getId(item) === id) ?? []);
}

/** Everything the homepage shows, loaded together. */
export const getHomePage = cache(async () => {
  const locale = await getLocale();
  const [
    welcomePhoto,
    ctaPhoto,
    services,
    journey,
    popularTours,
    destinations,
    treks,
    activities,
    vehicles,
    sightseeing,
    international,
    hotels,
    testimonials,
    gallery,
  ] = await Promise.all([
    getPhoto("boudhanath"),
    getPhoto("kagbeni"),
    getServices(),
    getJourney(),
    getTours({ featured: true }),
    getDestinations(),
    getTours({ category: "trekking" }),
    getActivities(),
    getVehicles(),
    getTours({ category: "sightseeing" }),
    getTours({ category: "international" }),
    getHotels(),
    getTestimonials(),
    getGallery(),
  ]);

  return {
    journey,
    slides: localize(heroSlides, locale) as HeroSlide[],
    welcomePhoto,
    ctaPhoto,
    services,
    popularTours,
    destinations,
    treks,
    activities: pickInOrder(activities, homeActivities, ({ slug }) => slug),
    vehicles,
    sightseeing,
    international,
    hotels,
    testimonials,
    gallery: pickInOrder(gallery, homeGallery, ({ id }) => id),
  };
});
