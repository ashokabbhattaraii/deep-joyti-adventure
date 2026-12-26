import "server-only";
import { getLocale } from "next-intl/server";
import { activities } from "@/content/activities";
import { destinations } from "@/content/destinations";
import { gallery } from "@/content/gallery";
import { hotels } from "@/content/hotels";
import { photos, type PhotoKey } from "@/content/photos";
import { testimonials } from "@/content/testimonials";
import { tours } from "@/content/tours";
import { vehicles } from "@/content/vehicles";
import type { DestinationSlug, TourCategory } from "@/types/content";
import { localize } from "./localize";

/*
 * The only door between pages and stored content. Pages never import from
 * content/ directly, so moving to Supabase means rewriting these functions
 * and nothing else. All are async already for that reason.
 */

type TourFilter = {
  category?: TourCategory;
  destination?: DestinationSlug;
  featured?: boolean;
};

export async function getTours(filter: TourFilter = {}) {
  const locale = await getLocale();
  const matches = tours.filter(
    (tour) =>
      (!filter.category || tour.category === filter.category) &&
      (!filter.destination || tour.destinations.includes(filter.destination)) &&
      (filter.featured === undefined || tour.featured === filter.featured),
  );
  return localize(matches, locale);
}

export async function getTour(slug: string) {
  const tour = tours.find((item) => item.slug === slug);
  return tour ? localize(tour, await getLocale()) : null;
}

export async function getRelatedTours(slug: string, limit = 3) {
  const current = tours.find((tour) => tour.slug === slug);
  if (!current) return [];

  const others = tours.filter((tour) => tour.slug !== slug);
  const sameCategory = others.filter(
    ({ category }) => category === current.category,
  );
  const rest = others.filter(({ category }) => category !== current.category);
  return localize(
    [...sameCategory, ...rest].slice(0, limit),
    await getLocale(),
  );
}

export function getTourSlugs() {
  return tours.map(({ slug }) => slug);
}

export async function getDestinations() {
  return localize(destinations, await getLocale());
}

export function getDestinationSlugs() {
  return destinations.map(({ slug }) => slug);
}

export async function getDestination(slug: string) {
  const destination = destinations.find((item) => item.slug === slug);
  return destination ? localize(destination, await getLocale()) : null;
}

export async function getVehicles() {
  return localize(vehicles, await getLocale());
}

export async function getHotels() {
  return localize(hotels, await getLocale());
}

export async function getActivities() {
  return localize(activities, await getLocale());
}

export async function getGallery() {
  return localize(gallery, await getLocale());
}

export async function getTestimonials() {
  return localize(testimonials, await getLocale());
}

export async function getPhoto(key: PhotoKey) {
  return localize(photos[key], await getLocale());
}

export async function getAllPhotos() {
  return localize(Object.values(photos), await getLocale());
}
