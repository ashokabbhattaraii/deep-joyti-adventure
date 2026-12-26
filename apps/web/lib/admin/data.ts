import "server-only";
import { activities } from "@/content/activities";
import { destinations } from "@/content/destinations";
import { gallery } from "@/content/gallery";
import { hotels } from "@/content/hotels";
import { tours } from "@/content/tours";
import { vehicles } from "@/content/vehicles";
import { requireAdminSession } from "@/lib/auth/session";
import { listInquiries } from "@/lib/inquiries/store";

export type AdminNavCounts = {
  inquiries: number;
  openInquiries: number;
  tours: number;
  destinations: number;
  fleet: number;
};

export type AdminSearchItem = {
  id: string;
  label: string;
  subtitle: string;
  group: "Pages" | "Tours" | "Destinations" | "Vehicles" | "Hotels";
  href: string;
  external?: boolean;
};

export type AdminTourRow = {
  slug: string;
  title: string;
  place: string;
  summary: string;
  category: string;
  days: number;
  difficulty: string | null;
  priceNpr: number | null;
  featured: boolean;
  sample: boolean;
  destinations: string[];
  season: string;
  groupSize: { min: number; max: number };
  accommodation: string;
  transport: string;
  itineraryCount: number;
  highlights: string[];
  includedCount: number;
  excludedCount: number;
};

export type AdminDestinationRow = {
  slug: string;
  name: string;
  region: string;
  altitude: number;
  altitudePoint: string;
  bestSeason: string;
  gettingThere: string;
  summary: string;
  highlights: string[];
  tourCount: number;
};

export type AdminVehicleRow = {
  slug: string;
  name: string;
  passengers: number;
  luggage: number;
  bestFor: string;
  description: string;
  features: string[];
  pricePerDayNpr: number | null;
  availability: "onRequest" | "unavailable";
  sample: boolean;
};

export type AdminHotelRow = {
  slug: string;
  name: string;
  location: string;
  type: string;
  description: string;
  rooms: string[];
  amenities: string[];
  checkIn: string;
  checkOut: string;
  pricePerNightNpr: number | null;
  sample: boolean;
};

export type AdminInquiryRow = {
  reference: string;
  type: string;
  status: string;
  locale: string;
  createdAt: string;
};

export async function getAdminNavCounts(): Promise<AdminNavCounts> {
  await requireAdminSession();
  const inquiries = await listInquiries();
  return {
    inquiries: inquiries.length,
    openInquiries: inquiries.filter((i) => i.status === "new").length,
    tours: tours.length,
    destinations: destinations.length,
    fleet: vehicles.length + hotels.length,
  };
}

export async function getAdminQuickSearch(): Promise<AdminSearchItem[]> {
  await requireAdminSession();
  return [
    ...tours.map((t) => ({
      id: `tour-${t.slug}`,
      label: t.title.en,
      subtitle: `${t.category} · ${t.days}d${t.sample ? " · Sample" : ""}`,
      group: "Tours" as const,
      href: `/admin/tours?q=${encodeURIComponent(t.slug)}`,
    })),
    ...destinations.map((d) => ({
      id: `dest-${d.slug}`,
      label: d.name.en,
      subtitle: `${d.region.en} · ${d.altitude.toLocaleString("en-US")} m`,
      group: "Destinations" as const,
      href: `/admin/destinations?q=${encodeURIComponent(d.slug)}`,
    })),
    ...vehicles.map((v) => ({
      id: `veh-${v.slug}`,
      label: v.name.en,
      subtitle: `${v.passengers} seats · ${v.bestFor.en}`,
      group: "Vehicles" as const,
      href: `/admin/fleet?tab=vehicles&q=${encodeURIComponent(v.slug)}`,
    })),
    ...hotels.map((h) => ({
      id: `hotel-${h.slug}`,
      label: h.name.en,
      subtitle: `${h.location.en} · ${h.type.en}`,
      group: "Hotels" as const,
      href: `/admin/fleet?tab=hotels&q=${encodeURIComponent(h.slug)}`,
    })),
  ];
}

/** All admin data readers enforce session verification on the server. */
export async function getAdminOverview() {
  await requireAdminSession();
  const inquiries = await listInquiries();

  const categoryCounts = tours.reduce(
    (acc, tour) => {
      acc[tour.category] = (acc[tour.category] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const tourCategories = Object.entries(categoryCounts).sort(
    (a, b) => b[1] - a[1],
  );

  const sampleTours = tours.filter((t) => t.sample).length;
  const sampleVehicles = vehicles.filter((v) => v.sample).length;
  const sampleHotels = hotels.filter((h) => h.sample).length;

  return {
    counts: {
      tours: tours.length,
      liveTours: tours.length - sampleTours,
      featuredTours: tours.filter((t) => t.featured).length,
      sampleTours,
      destinations: destinations.length,
      vehicles: vehicles.length,
      hotels: hotels.length,
      sampleFleet: sampleVehicles + sampleHotels,
      activities: activities.length,
      gallery: gallery.length,
      inquiries: inquiries.length,
      openInquiries: inquiries.filter((i) => i.status === "new").length,
    },
    tourCategories,
    recentTours: tours.slice(0, 6).map((t) => ({
      slug: t.slug,
      title: t.title.en,
      category: t.category,
      days: t.days,
      priceNpr: t.priceNpr,
      featured: t.featured,
      sample: t.sample,
    })),
    inquiries: inquiries.slice(0, 5).map((i) => ({
      reference: i.reference,
      type: i.type,
      status: i.status,
      locale: i.locale,
      createdAt: i.createdAt,
    })),
  };
}

export async function getAdminInquiries(): Promise<AdminInquiryRow[]> {
  await requireAdminSession();
  const inquiries = await listInquiries();
  return inquiries.map((i) => ({
    reference: i.reference,
    type: i.type,
    status: i.status,
    locale: i.locale,
    createdAt: i.createdAt,
  }));
}

export async function getAdminTours(): Promise<AdminTourRow[]> {
  await requireAdminSession();
  return tours.map((t) => ({
    slug: t.slug,
    title: t.title.en,
    place: t.place.en,
    summary: t.summary.en,
    category: t.category,
    days: t.days,
    difficulty: t.difficulty ?? null,
    priceNpr: t.priceNpr,
    featured: t.featured,
    sample: t.sample,
    destinations: [...t.destinations],
    season: t.season.en,
    groupSize: t.groupSize,
    accommodation: t.accommodation.en,
    transport: t.transport.en,
    itineraryCount: t.itinerary.length,
    highlights: t.highlights.en,
    includedCount: t.included.en.length,
    excludedCount: t.excluded.en.length,
  }));
}

export async function getAdminDestinations(): Promise<AdminDestinationRow[]> {
  await requireAdminSession();
  return destinations.map((d) => ({
    slug: d.slug,
    name: d.name.en,
    region: d.region.en,
    altitude: d.altitude,
    altitudePoint: d.altitudePoint.en,
    bestSeason: d.bestSeason.en,
    gettingThere: d.gettingThere.en,
    summary: d.summary.en,
    highlights: d.highlights.en,
    tourCount: tours.filter((t) => t.destinations.includes(d.slug)).length,
  }));
}

export async function getAdminFleet(): Promise<{
  vehicles: AdminVehicleRow[];
  hotels: AdminHotelRow[];
}> {
  await requireAdminSession();
  return {
    vehicles: vehicles.map((v) => ({
      slug: v.slug,
      name: v.name.en,
      passengers: v.passengers,
      luggage: v.luggage,
      bestFor: v.bestFor.en,
      description: v.description.en,
      features: v.features.en,
      pricePerDayNpr: v.pricePerDayNpr,
      availability: v.availability,
      sample: v.sample,
    })),
    hotels: hotels.map((h) => ({
      slug: h.slug,
      name: h.name.en,
      location: h.location.en,
      type: h.type.en,
      description: h.description.en,
      rooms: h.rooms.en,
      amenities: h.amenities.en,
      checkIn: h.checkIn,
      checkOut: h.checkOut,
      pricePerNightNpr: h.pricePerNightNpr,
      sample: h.sample,
    })),
  };
}
