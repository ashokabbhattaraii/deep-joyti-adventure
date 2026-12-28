import "server-only";
import { getLocale } from "next-intl/server";
import { activities as localActivities } from "@/content/activities";
import { destinations as localDestinations } from "@/content/destinations";
import { gallery as localGallery } from "@/content/gallery";
import { hotels as localHotels } from "@/content/hotels";
import { photos as localPhotos, type PhotoKey } from "@/content/photos";
import { testimonials as localTestimonials } from "@/content/testimonials";
import { tours as localTours } from "@/content/tours";
import { vehicles as localVehicles } from "@/content/vehicles";
import type {
  ActivityRecord,
  DestinationRecord,
  DestinationSlug,
  GalleryRecord,
  HotelRecord,
  PhotoRecord,
  TestimonialRecord,
  TourCategory,
  TourRecord,
  VehicleRecord,
} from "@/types/content";
import {
  apiFetch,
  apiFetchOrNull,
  isApiConfigured,
  resolveApiPhoto,
  type ApiPhoto,
} from "./api";
import { localize } from "./localize";

/*
 * The only door between pages and stored content.
 * Reads live from the NestJS/PostgreSQL API whenever reachable; gracefully
 * falls back to bundled content so public pages never 500 if API_URL is unset
 * or temporarily unreachable (e.g. cold starts on Vercel).
 */

async function withFallback<T>(
  label: string,
  remote: () => Promise<T>,
  fallback: () => T,
): Promise<T> {
  if (!isApiConfigured()) return fallback();
  try {
    return await remote();
  } catch (err) {
    console.warn(`[catalog] Falling back to bundled ${label}:`, err instanceof Error ? err.message : err);
    return fallback();
  }
}

export type ApiDestination = Omit<DestinationRecord, "photo" | "gallery"> & {
  photoKey: string;
  galleryKeys: string[];
  photo: ApiPhoto;
  gallery: ApiPhoto[];
};

export type ApiTour = Omit<TourRecord, "photo" | "gallery"> & {
  photoKey: string;
  galleryKeys: string[];
  photo: ApiPhoto;
  gallery: ApiPhoto[];
};

export type ApiVehicle = Omit<VehicleRecord, "photo"> & {
  photoKey: string;
  photo: ApiPhoto;
};

export type ApiHotel = Omit<HotelRecord, "photo"> & {
  photoKey: string;
  photo: ApiPhoto;
};

export type ApiActivity = Omit<ActivityRecord, "photo"> & {
  photoKey: string;
  photo: ApiPhoto;
};

export type ApiGalleryItem = Omit<GalleryRecord, "photo"> & {
  photoKey: string;
  photo: ApiPhoto;
};

export function mapDestination(d: ApiDestination): DestinationRecord {
  return {
    ...d,
    photo: resolveApiPhoto(d.photo),
    gallery: d.gallery.map(resolveApiPhoto),
  };
}

export function mapTour(t: ApiTour): TourRecord {
  return {
    ...t,
    photo: resolveApiPhoto(t.photo),
    gallery: t.gallery.map(resolveApiPhoto),
  };
}

export function mapVehicle(v: ApiVehicle): VehicleRecord {
  return { ...v, photo: resolveApiPhoto(v.photo) };
}

export function mapHotel(h: ApiHotel): HotelRecord {
  return { ...h, photo: resolveApiPhoto(h.photo) };
}

export function mapActivity(a: ApiActivity): ActivityRecord {
  return { ...a, photo: resolveApiPhoto(a.photo) };
}

export function mapGalleryItem(g: ApiGalleryItem): GalleryRecord {
  return { ...g, photo: resolveApiPhoto(g.photo) };
}

type TourFilter = {
  category?: TourCategory;
  destination?: DestinationSlug;
  featured?: boolean;
};

function filterLocalTours(filter: TourFilter = {}): TourRecord[] {
  return localTours.filter((t) => {
    if (filter.category && t.category !== filter.category) return false;
    if (filter.destination && !t.destinations.includes(filter.destination)) {
      return false;
    }
    if (filter.featured !== undefined && t.featured !== filter.featured) {
      return false;
    }
    return true;
  });
}

export async function getTours(filter: TourFilter = {}) {
  const params = new URLSearchParams();
  if (filter.category) params.set("category", filter.category);
  if (filter.destination) params.set("destination", filter.destination);
  if (filter.featured !== undefined) {
    params.set("featured", String(filter.featured));
  }
  const qs = params.toString();
  const [locale, items] = await Promise.all([
    getLocale(),
    withFallback(
      "tours",
      async () => (await apiFetch<ApiTour[]>(`/tours${qs ? `?${qs}` : ""}`)).map(mapTour),
      () => filterLocalTours(filter),
    ),
  ]);
  return localize(items, locale);
}

export async function getTour(slug: string) {
  const [locale, item] = await Promise.all([
    getLocale(),
    withFallback(
      `tour:${slug}`,
      async () => {
        const res = await apiFetchOrNull<ApiTour>(`/tours/${encodeURIComponent(slug)}`);
        return res ? mapTour(res) : null;
      },
      () => localTours.find((t) => t.slug === slug) ?? null,
    ),
  ]);
  return item ? localize(item, locale) : null;
}

export async function getRelatedTours(slug: string, limit = 3) {
  const [locale, items] = await Promise.all([
    getLocale(),
    withFallback(
      `related-tours:${slug}`,
      async () =>
        (
          await apiFetch<ApiTour[]>(
            `/tours/${encodeURIComponent(slug)}/related?limit=${limit}`,
          )
        ).map(mapTour),
      () => {
        const current = localTours.find((t) => t.slug === slug);
        const others = localTours.filter((t) => t.slug !== slug);
        if (!current) return others.slice(0, limit);
        return [...others]
          .sort(
            (a, b) =>
              Number(b.category === current.category) -
              Number(a.category === current.category),
          )
          .slice(0, limit);
      },
    ),
  ]);
  return localize(items, locale);
}

export async function getTourSlugs(): Promise<string[]> {
  return withFallback(
    "tour-slugs",
    async () => (await apiFetch<ApiTour[]>("/tours")).map(({ slug }) => slug),
    () => localTours.map(({ slug }) => slug),
  );
}

export async function getDestinations() {
  const [locale, items] = await Promise.all([
    getLocale(),
    withFallback(
      "destinations",
      async () => (await apiFetch<ApiDestination[]>("/destinations")).map(mapDestination),
      () => localDestinations,
    ),
  ]);
  return localize(items, locale);
}

export async function getDestinationSlugs(): Promise<string[]> {
  return withFallback(
    "destination-slugs",
    async () => (await apiFetch<ApiDestination[]>("/destinations")).map(({ slug }) => slug),
    () => localDestinations.map(({ slug }) => slug),
  );
}

export async function getDestination(slug: string) {
  const [locale, item] = await Promise.all([
    getLocale(),
    withFallback(
      `destination:${slug}`,
      async () => {
        const res = await apiFetchOrNull<ApiDestination>(
          `/destinations/${encodeURIComponent(slug)}`,
        );
        return res ? mapDestination(res) : null;
      },
      () => localDestinations.find((d) => d.slug === slug) ?? null,
    ),
  ]);
  return item ? localize(item, locale) : null;
}

export async function getVehicles() {
  const [locale, items] = await Promise.all([
    getLocale(),
    withFallback(
      "vehicles",
      async () => (await apiFetch<ApiVehicle[]>("/vehicles")).map(mapVehicle),
      () => localVehicles,
    ),
  ]);
  return localize(items, locale);
}

export async function getHotels() {
  const [locale, items] = await Promise.all([
    getLocale(),
    withFallback(
      "hotels",
      async () => (await apiFetch<ApiHotel[]>("/hotels")).map(mapHotel),
      () => localHotels,
    ),
  ]);
  return localize(items, locale);
}

export async function getActivities() {
  const [locale, items] = await Promise.all([
    getLocale(),
    withFallback(
      "activities",
      async () => (await apiFetch<ApiActivity[]>("/activities")).map(mapActivity),
      () => localActivities,
    ),
  ]);
  return localize(items, locale);
}

export type ApiCategory = {
  id: string;
  name: string;
  sortOrder: number;
  itemCount: number;
};

function buildLocalCategories(scope: "gallery" | "tours"): ApiCategory[] {
  const list =
    scope === "gallery"
      ? [
          { id: "culture", name: "Culture" },
          { id: "himalaya", name: "Himalaya" },
          { id: "adventure", name: "Adventure" },
          { id: "festivals", name: "Festivals" },
          { id: "wildlife", name: "Wildlife" },
          { id: "vehicles", name: "Vehicles" },
        ]
      : [
          { id: "nepal", name: "Nepal Tours" },
          { id: "trekking", name: "Trekking" },
          { id: "sightseeing", name: "Sightseeing" },
        ];
  const counts = new Map<string, number>();
  const source = scope === "gallery" ? localGallery : localTours;
  for (const item of source) {
    counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
  }
  return list.map((c, sortOrder) => ({
    ...c,
    sortOrder,
    itemCount: counts.get(c.id) ?? 0,
  }));
}

export async function getCategories(
  scope: "gallery" | "tours",
): Promise<ApiCategory[]> {
  return withFallback(
    `categories:${scope}`,
    () => apiFetch<ApiCategory[]>(`/categories?scope=${scope}`),
    () => buildLocalCategories(scope),
  );
}

export async function getGallery() {
  const [locale, items] = await Promise.all([
    getLocale(),
    withFallback(
      "gallery",
      async () => (await apiFetch<ApiGalleryItem[]>("/gallery")).map(mapGalleryItem),
      () => localGallery,
    ),
  ]);
  return localize(items, locale);
}

export async function getTestimonials() {
  const [locale, items] = await Promise.all([
    getLocale(),
    withFallback(
      "testimonials",
      () => apiFetch<TestimonialRecord[]>("/testimonials"),
      () => localTestimonials,
    ),
  ]);
  return localize(items, locale);
}

export async function getPhoto(key: string) {
  const [locale, item] = await Promise.all([
    getLocale(),
    withFallback(
      `photo:${key}`,
      async () => resolveApiPhoto(await apiFetch<ApiPhoto>(`/photos/${encodeURIComponent(key)}`)),
      () =>
        key in localPhotos
          ? localPhotos[key as PhotoKey]
          : localPhotos.everest,
    ),
  ]);
  return localize(item, locale);
}

export async function getAllPhotos() {
  const [locale, items] = await Promise.all([
    getLocale(),
    withFallback(
      "photos",
      async () => (await apiFetch<ApiPhoto[]>("/photos")).map(resolveApiPhoto),
      (): PhotoRecord[] => Object.values(localPhotos),
    ),
  ]);
  return localize(items, locale);
}
