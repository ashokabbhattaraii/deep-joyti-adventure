import "server-only";
import { getLocale } from "next-intl/server";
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
import { apiFetch, apiFetchOrNull, resolveApiPhoto, type ApiPhoto } from "./api";
import { localize } from "./localize";

/*
 * The only door between pages and stored content. Every read hits the live
 * NestJS API so updates in PostgreSQL appear immediately on the public site.
 */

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
    apiFetch<ApiTour[]>(`/tours${qs ? `?${qs}` : ""}`),
  ]);
  return localize(items.map(mapTour), locale);
}

export async function getTour(slug: string) {
  const [locale, item] = await Promise.all([
    getLocale(),
    apiFetchOrNull<ApiTour>(`/tours/${encodeURIComponent(slug)}`),
  ]);
  return item ? localize(mapTour(item), locale) : null;
}

export async function getRelatedTours(slug: string, limit = 3) {
  const [locale, items] = await Promise.all([
    getLocale(),
    apiFetch<ApiTour[]>(
      `/tours/${encodeURIComponent(slug)}/related?limit=${limit}`,
    ),
  ]);
  return localize(items.map(mapTour), locale);
}

export async function getTourSlugs(): Promise<string[]> {
  const items = await apiFetch<ApiTour[]>("/tours");
  return items.map(({ slug }) => slug);
}

export async function getDestinations() {
  const [locale, items] = await Promise.all([
    getLocale(),
    apiFetch<ApiDestination[]>("/destinations"),
  ]);
  return localize(items.map(mapDestination), locale);
}

export async function getDestinationSlugs(): Promise<string[]> {
  const items = await apiFetch<ApiDestination[]>("/destinations");
  return items.map(({ slug }) => slug);
}

export async function getDestination(slug: string) {
  const [locale, item] = await Promise.all([
    getLocale(),
    apiFetchOrNull<ApiDestination>(
      `/destinations/${encodeURIComponent(slug)}`,
    ),
  ]);
  return item ? localize(mapDestination(item), locale) : null;
}

export async function getVehicles() {
  const [locale, items] = await Promise.all([
    getLocale(),
    apiFetch<ApiVehicle[]>("/vehicles"),
  ]);
  return localize(items.map(mapVehicle), locale);
}

export async function getHotels() {
  const [locale, items] = await Promise.all([
    getLocale(),
    apiFetch<ApiHotel[]>("/hotels"),
  ]);
  return localize(items.map(mapHotel), locale);
}

export async function getActivities() {
  const [locale, items] = await Promise.all([
    getLocale(),
    apiFetch<ApiActivity[]>("/activities"),
  ]);
  return localize(items.map(mapActivity), locale);
}

export type ApiCategory = {
  id: string;
  name: string;
  sortOrder: number;
  itemCount: number;
};

export async function getCategories(
  scope: "gallery" | "tours",
): Promise<ApiCategory[]> {
  return apiFetch<ApiCategory[]>(`/categories?scope=${scope}`);
}

export async function getGallery() {
  const [locale, items] = await Promise.all([
    getLocale(),
    apiFetch<ApiGalleryItem[]>("/gallery"),
  ]);
  return localize(items.map(mapGalleryItem), locale);
}

export async function getTestimonials() {
  const [locale, items] = await Promise.all([
    getLocale(),
    apiFetch<TestimonialRecord[]>("/testimonials"),
  ]);
  return localize(items, locale);
}

export async function getPhoto(key: string) {
  const [locale, item] = await Promise.all([
    getLocale(),
    apiFetch<ApiPhoto>(`/photos/${encodeURIComponent(key)}`),
  ]);
  return localize(resolveApiPhoto(item), locale);
}

export async function getAllPhotos() {
  const [locale, items] = await Promise.all([
    getLocale(),
    apiFetch<ApiPhoto[]>("/photos"),
  ]);
  const records: PhotoRecord[] = items.map(resolveApiPhoto);
  return localize(records, locale);
}
