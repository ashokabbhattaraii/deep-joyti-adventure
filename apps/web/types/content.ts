import type { StaticImageData } from "next/image";
import type { Locale } from "@/i18n/config";

/** A value written once per language, e.g. { en: "Lake", ne: "ताल" }. */
export type Localized<T = string> = Record<Locale, T>;

/** The same record after one language has been picked. */
export type Resolved<T> =
  T extends Localized<infer V>
    ? V
    : T extends readonly (infer Item)[]
      ? Resolved<Item>[]
      : T extends object
        ? { [K in keyof T]: Resolved<T[K]> }
        : T;

export type PhotoRecord = {
  /** A bundled image now, or a Supabase Storage URL later. */
  src: StaticImageData;
  alt: Localized;
  credit: { author: string; license: string; url: string };
  /** CSS object-position, for photos whose subject is off-centre. */
  focus?: string;
};

export type DestinationSlug =
  | "kathmandu"
  | "pokhara"
  | "chitwan"
  | "lumbini"
  | "mustang"
  | "annapurna"
  | "everest";

export type DestinationRecord = {
  slug: DestinationSlug;
  name: Localized;
  region: Localized;
  /** Metres above sea level at the usual visiting point. */
  altitude: number;
  altitudePoint: Localized;
  bestSeason: Localized;
  gettingThere: Localized;
  summary: Localized;
  description: Localized;
  highlights: Localized<string[]>;
  photo: PhotoRecord;
  gallery: PhotoRecord[];
};

export type TourCategory = "nepal" | "trekking" | "sightseeing";

export type Difficulty = "easy" | "moderate" | "demanding";

export type ItineraryDayRecord = {
  /** "1", or a range such as "3-4". */
  day: string;
  title: Localized;
  detail?: Localized;
  /** Overnight altitude in metres. Two or more draw an elevation profile. */
  altitude?: number;
};

export type TourRecord = {
  slug: string;
  category: TourCategory;
  destinations: DestinationSlug[];
  place: Localized;
  title: Localized;
  summary: Localized;
  description: Localized;
  days: number;
  /** Per person, in Nepalese rupees. Null shows "Price on request". */
  priceNpr: number | null;
  /** True until an administrator replaces the sample details. */
  sample: boolean;
  featured: boolean;
  difficulty?: Difficulty;
  groupSize: { min: number; max: number };
  season: Localized;
  highlights: Localized<string[]>;
  included: Localized<string[]>;
  excluded: Localized<string[]>;
  itinerary: ItineraryDayRecord[];
  accommodation: Localized;
  transport: Localized;
  photo: PhotoRecord;
  gallery: PhotoRecord[];
};

export type VehicleCategory =
  "car" | "suv" | "jeep" | "hiace" | "minibus" | "bus";

export type VehicleRecord = {
  slug: VehicleCategory;
  name: Localized;
  passengers: number;
  luggage: number;
  pricePerDayNpr: number | null;
  sample: boolean;
  availability: "onRequest" | "unavailable";
  description: Localized;
  features: Localized<string[]>;
  bestFor: Localized;
  photo: PhotoRecord;
};

export type HotelRecord = {
  slug: string;
  name: Localized;
  location: Localized;
  type: Localized;
  rooms: Localized<string[]>;
  amenities: Localized<string[]>;
  pricePerNightNpr: number | null;
  sample: boolean;
  description: Localized;
  checkIn: string;
  checkOut: string;
  photo: PhotoRecord;
};

export type ActivityRecord = {
  slug: string;
  name: Localized;
  location: Localized;
  duration: Localized;
  difficulty?: Difficulty;
  priceNpr: number | null;
  sample: boolean;
  summary: Localized;
  goodToKnow: Localized<string[]>;
  photo: PhotoRecord;
};

export type GalleryCategory =
  "culture" | "himalaya" | "adventure" | "festivals" | "wildlife" | "vehicles";

export type GalleryRecord = {
  id: string;
  category: GalleryCategory;
  photo: PhotoRecord;
};

export type TestimonialRecord = {
  id: string;
  name: string;
  country: Localized;
  trip: Localized;
  quote: Localized;
  rating?: number;
  status?: "pending" | "approved" | "rejected";
  pinned?: boolean;
  createdAt?: string;
};

export type Photo = Resolved<PhotoRecord>;
export type Destination = Resolved<DestinationRecord>;
export type Tour = Resolved<TourRecord>;
export type ItineraryDay = Resolved<ItineraryDayRecord>;
export type Vehicle = Resolved<VehicleRecord>;
export type Hotel = Resolved<HotelRecord>;
export type Activity = Resolved<ActivityRecord>;
export type GalleryItem = Resolved<GalleryRecord>;
export type Testimonial = Resolved<TestimonialRecord>;
