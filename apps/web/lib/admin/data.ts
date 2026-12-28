import "server-only";
import { apiFetch, resolveApiPhoto, type ApiPhoto } from "@/lib/api";
import { requireAdminSession } from "@/lib/auth/session";
import type {
  ApiActivity,
  ApiDestination,
  ApiGalleryItem,
  ApiHotel,
  ApiTour,
  ApiVehicle,
} from "@/lib/catalog";
import { listInquiries } from "@/lib/inquiries/store";

export type AdminNavCounts = {
  inquiries: number;
  openInquiries: number;
  tours: number;
  destinations: number;
  fleet: number;
  activities: number;
  gallery: number;
  reviews: number;
  users: number;
};

export type AdminSearchItem = {
  id: string;
  label: string;
  subtitle: string;
  group: "Pages" | "Tours" | "Destinations" | "Vehicles" | "Hotels";
  href: string;
  external?: boolean;
};

export type AdminUserRow = {
  id: number;
  email: string;
  name: string;
  role: "admin" | "editor" | "viewer";
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

export type AdminItineraryStep = {
  day: string;
  title: string;
  detail: string;
  altitude: number | null;
};

export type AdminTourDetail = AdminTourRow & {
  itinerary: AdminItineraryStep[];
  included: string[];
  excluded: string[];
  photoPreviewSrc: string;
  photoFocus: string | null;
  gallery: Array<{ key: string; previewSrc: string; alt: string }>;
};

export type AdminPhotoOption = {
  key: string;
  alt: string;
  previewSrc: string;
};

export type AdminTourRow = {
  slug: string;
  title: string;
  place: string;
  summary: string;
  description: string;
  category: string;
  days: number;
  difficulty: string | null;
  priceNpr: number | null;
  featured: boolean;
  sample: boolean;
  status: "published" | "draft";
  destinations: string[];
  season: string;
  groupSize: { min: number; max: number };
  accommodation: string;
  transport: string;
  itineraryCount: number;
  highlights: string[];
  includedCount: number;
  excludedCount: number;
  photoKey: string;
};

export type SavedTourTemplate = {
  id: string;
  name: string;
  category: string;
  days: number;
  difficulty: string;
  season: string;
  groupSizeMin: number;
  groupSizeMax: number;
  accommodation: string;
  transport: string;
  highlights: string;
  included: string;
  excluded: string;
  itinerary: Array<{
    day: string;
    title: string;
    altitude: string;
    detail: string;
  }>;
  createdAt: string;
};

export type AdminDestinationDetail = AdminDestinationRow & {
  photoPreviewSrc: string;
  photoFocus: string | null;
  gallery: Array<{ key: string; previewSrc: string; alt: string }>;
};

export type AdminTestimonialRow = {
  id: string;
  name: string;
  country: string;
  trip: string;
  quote: string;
  rating: number;
  status: "pending" | "approved" | "rejected";
  pinned: boolean;
  createdAt: string;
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
  description: string;
  highlights: string[];
  tourCount: number;
  photoKey: string;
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
  photoKey: string;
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
  photoKey: string;
};

export type AdminActivityRow = {
  slug: string;
  name: string;
  location: string;
  duration: string;
  difficulty: string | null;
  priceNpr: number | null;
  sample: boolean;
  summary: string;
  goodToKnow: string[];
  photoKey: string;
  previewSrc: string;
  focus: string | null;
};

export type AdminCategoryRow = {
  id: string;
  name: string;
  sortOrder: number;
  itemCount: number;
};

export type AdminGalleryRow = {
  id: string;
  category: string;
  photoKey: string;
  alt: string;
  url: string | null;
  previewSrc: string;
  focus: string | null;
  creditAuthor: string;
};

export type AdminInquiryRow = {
  reference: string;
  type: string;
  status: string;
  locale: string;
  values: Record<string, string>;
  createdAt: string;
};

async function fetchCatalog() {
  const [tours, destinations, vehicles, hotels, activities, gallery] =
    await Promise.all([
      apiFetch<ApiTour[]>("/tours"),
      apiFetch<ApiDestination[]>("/destinations"),
      apiFetch<ApiVehicle[]>("/vehicles"),
      apiFetch<ApiHotel[]>("/hotels"),
      apiFetch<ApiActivity[]>("/activities"),
      apiFetch<ApiGalleryItem[]>("/gallery"),
    ]);
  return { tours, destinations, vehicles, hotels, activities, gallery };
}

export async function getAdminNavCounts(): Promise<AdminNavCounts> {
  await requireAdminSession();
  const [inquiries, tours, destinations, vehicles, hotels, activities, gallery, reviews, users] =
    await Promise.all([
      listInquiries(),
      apiFetch<ApiTour[]>("/tours/all", { admin: true }).catch(() =>
        apiFetch<ApiTour[]>("/tours"),
      ),
      apiFetch<ApiDestination[]>("/destinations"),
      apiFetch<ApiVehicle[]>("/vehicles"),
      apiFetch<ApiHotel[]>("/hotels"),
      apiFetch<ApiActivity[]>("/activities"),
      apiFetch<ApiGalleryItem[]>("/gallery"),
      apiFetch<Array<{ id: string; status?: string }>>("/testimonials/all", {
        admin: true,
      }).catch(() => []),
      apiFetch<AdminUserRow[]>("/users", { admin: true }).catch(() => []),
    ]);
  const pendingReviews = reviews.filter((r) => r.status === "pending").length;
  return {
    inquiries: inquiries.length,
    openInquiries: inquiries.filter((i) => i.status === "new").length,
    tours: tours.length,
    destinations: destinations.length,
    fleet: vehicles.length + hotels.length,
    activities: activities.length,
    gallery: gallery.length,
    reviews: pendingReviews > 0 ? pendingReviews : reviews.length,
    users: users.length,
  };
}

export async function getAdminQuickSearch(): Promise<AdminSearchItem[]> {
  await requireAdminSession();
  const [tours, destinations, vehicles, hotels] = await Promise.all([
    apiFetch<ApiTour[]>("/tours"),
    apiFetch<ApiDestination[]>("/destinations"),
    apiFetch<ApiVehicle[]>("/vehicles"),
    apiFetch<ApiHotel[]>("/hotels"),
  ]);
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

export async function getAdminOverview() {
  await requireAdminSession();
  const [inquiries, { tours, destinations, vehicles, hotels, activities, gallery }] =
    await Promise.all([listInquiries(), fetchCatalog()]);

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

export async function getAdminUsers(): Promise<AdminUserRow[]> {
  await requireAdminSession();
  return apiFetch<AdminUserRow[]>("/users", { admin: true });
}

export async function getAdminPhotoKeys(): Promise<string[]> {
  await requireAdminSession();
  const photos = await apiFetch<ApiPhoto[]>("/photos");
  return photos.map((p) => p.key);
}

export async function getAdminInquiries(): Promise<AdminInquiryRow[]> {
  await requireAdminSession();
  const inquiries = await listInquiries();
  return inquiries.map((i) => ({
    reference: i.reference,
    type: i.type,
    status: i.status,
    locale: i.locale,
    values: Object.fromEntries(
      Object.entries(i.values ?? {}).filter(
        (entry): entry is [string, string] =>
          typeof entry[1] === "string" && entry[1].trim().length > 0,
      ),
    ),
    createdAt: i.createdAt,
  }));
}

export async function getAdminPhotoOptions(): Promise<AdminPhotoOption[]> {
  await requireAdminSession();
  const photos = await apiFetch<ApiPhoto[]>("/photos");
  return photos.map((p) => ({
    key: p.key,
    alt: p.alt.en,
    previewSrc: resolveApiPhoto(p).src.src,
  }));
}

export async function getAdminTourTemplates(): Promise<SavedTourTemplate[]> {
  await requireAdminSession();
  try {
    const res = await apiFetch<{
      key: string;
      value?: { templates?: SavedTourTemplate[] };
    }>("/site-config/tour-templates");
    return Array.isArray(res.value?.templates) ? res.value.templates : [];
  } catch {
    return [];
  }
}

export async function getAdminTour(
  slug: string,
): Promise<AdminTourDetail | null> {
  await requireAdminSession();
  let t: ApiTour & { status?: "published" | "draft" };
  try {
    t = await apiFetch<ApiTour & { status?: "published" | "draft" }>(
      `/tours/admin/${encodeURIComponent(slug)}`,
      { admin: true },
    );
  } catch {
    return null;
  }
  const cover = resolveApiPhoto(t.photo);
  return {
    slug: t.slug,
    title: t.title.en,
    place: t.place.en,
    summary: t.summary.en,
    description: t.description.en,
    category: t.category,
    days: t.days,
    difficulty: t.difficulty ?? null,
    priceNpr: t.priceNpr,
    featured: t.featured,
    sample: t.sample,
    status: t.status === "draft" ? "draft" : "published",
    destinations: [...t.destinations],
    season: t.season.en,
    groupSize: t.groupSize,
    accommodation: t.accommodation.en,
    transport: t.transport.en,
    itineraryCount: t.itinerary.length,
    highlights: t.highlights.en,
    includedCount: t.included.en.length,
    excludedCount: t.excluded.en.length,
    photoKey: t.photoKey,
    photoPreviewSrc: cover.src.src,
    photoFocus: t.photo.focus ?? null,
    included: t.included.en,
    excluded: t.excluded.en,
    itinerary: t.itinerary.map((step) => ({
      day: step.day,
      title: step.title.en,
      detail: step.detail?.en ?? "",
      altitude: typeof step.altitude === "number" ? step.altitude : null,
    })),
    gallery: t.gallery.map((photo, index) => ({
      key: t.galleryKeys[index] ?? photo.key,
      previewSrc: resolveApiPhoto(photo).src.src,
      alt: photo.alt.en,
    })),
  };
}

export async function getAdminTours(): Promise<AdminTourRow[]> {
  await requireAdminSession();
  const tours = await apiFetch<Array<ApiTour & { status?: "published" | "draft" }>>(
    "/tours/all",
    { admin: true },
  );
  return tours.map((t) => ({
    slug: t.slug,
    title: t.title.en,
    place: t.place.en,
    summary: t.summary.en,
    description: t.description.en,
    category: t.category,
    days: t.days,
    difficulty: t.difficulty ?? null,
    priceNpr: t.priceNpr,
    featured: t.featured,
    sample: t.sample,
    status: t.status === "draft" ? "draft" : "published",
    destinations: [...t.destinations],
    season: t.season.en,
    groupSize: t.groupSize,
    accommodation: t.accommodation.en,
    transport: t.transport.en,
    itineraryCount: t.itinerary.length,
    highlights: t.highlights.en,
    includedCount: t.included.en.length,
    excludedCount: t.excluded.en.length,
    photoKey: t.photoKey,
  }));
}

export async function getAdminDestination(
  slug: string,
): Promise<AdminDestinationDetail | null> {
  await requireAdminSession();
  let d: ApiDestination;
  try {
    d = await apiFetch<ApiDestination>(
      `/destinations/${encodeURIComponent(slug)}`,
    );
  } catch {
    return null;
  }
  const tours = await apiFetch<ApiTour[]>("/tours");
  const cover = resolveApiPhoto(d.photo);
  return {
    slug: d.slug,
    name: d.name.en,
    region: d.region.en,
    altitude: d.altitude,
    altitudePoint: d.altitudePoint.en,
    bestSeason: d.bestSeason.en,
    gettingThere: d.gettingThere.en,
    summary: d.summary.en,
    description: d.description.en,
    highlights: d.highlights.en,
    tourCount: tours.filter((t) => t.destinations.includes(d.slug)).length,
    photoKey: d.photoKey,
    photoPreviewSrc: cover.src.src,
    photoFocus: d.photo.focus ?? null,
    gallery: d.gallery.map((photo, index) => ({
      key: d.galleryKeys[index] ?? photo.key,
      previewSrc: resolveApiPhoto(photo).src.src,
      alt: photo.alt.en,
    })),
  };
}

export async function getAdminTestimonials(): Promise<AdminTestimonialRow[]> {
  await requireAdminSession();
  const rows = await apiFetch<
    Array<{
      id: string;
      name: string;
      country: { en: string };
      trip: { en: string };
      quote: { en: string };
      rating?: number;
      status?: "pending" | "approved" | "rejected";
      pinned?: boolean;
      createdAt?: string;
    }>
  >("/testimonials/all", { admin: true });
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    country: r.country.en,
    trip: r.trip.en,
    quote: r.quote.en,
    rating: typeof r.rating === "number" ? r.rating : 5,
    status: r.status ?? "approved",
    pinned: Boolean(r.pinned),
    createdAt: r.createdAt ?? "",
  }));
}

export async function getAdminDestinations(): Promise<AdminDestinationRow[]> {
  await requireAdminSession();
  const [destinations, tours] = await Promise.all([
    apiFetch<ApiDestination[]>("/destinations"),
    apiFetch<ApiTour[]>("/tours"),
  ]);
  return destinations.map((d) => ({
    slug: d.slug,
    name: d.name.en,
    region: d.region.en,
    altitude: d.altitude,
    altitudePoint: d.altitudePoint.en,
    bestSeason: d.bestSeason.en,
    gettingThere: d.gettingThere.en,
    summary: d.summary.en,
    description: d.description.en,
    highlights: d.highlights.en,
    tourCount: tours.filter((t) => t.destinations.includes(d.slug)).length,
    photoKey: d.photoKey,
  }));
}

export async function getAdminFleet(): Promise<{
  vehicles: AdminVehicleRow[];
  hotels: AdminHotelRow[];
}> {
  await requireAdminSession();
  const [vehicles, hotels] = await Promise.all([
    apiFetch<ApiVehicle[]>("/vehicles"),
    apiFetch<ApiHotel[]>("/hotels"),
  ]);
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
      photoKey: v.photoKey,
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
      photoKey: h.photoKey,
    })),
  };
}

export async function getAdminActivities(): Promise<AdminActivityRow[]> {
  await requireAdminSession();
  const activities = await apiFetch<ApiActivity[]>("/activities");
  return activities.map((a) => {
    const resolved = resolveApiPhoto(a.photo);
    return {
      slug: a.slug,
      name: a.name.en,
      location: a.location.en,
      duration: a.duration.en,
      difficulty: a.difficulty ?? null,
      priceNpr: a.priceNpr,
      sample: a.sample,
      summary: a.summary.en,
      goodToKnow: a.goodToKnow.en,
      photoKey: a.photoKey,
      previewSrc: resolved.src.src,
      focus: a.photo.focus ?? null,
    };
  });
}

export async function getAdminCategories(
  scope: "gallery" | "tours",
): Promise<AdminCategoryRow[]> {
  await requireAdminSession();
  return apiFetch<AdminCategoryRow[]>(`/categories?scope=${scope}`);
}

export async function getAdminGallery(): Promise<AdminGalleryRow[]> {
  await requireAdminSession();
  const gallery = await apiFetch<ApiGalleryItem[]>("/gallery");
  return gallery.map((g) => {
    const resolved = resolveApiPhoto(g.photo);
    return {
      id: g.id,
      category: g.category,
      photoKey: g.photoKey,
      alt: g.photo.alt.en,
      url: g.photo.url,
      previewSrc: resolved.src.src,
      focus: g.photo.focus ?? null,
      creditAuthor: g.photo.credit.author,
    };
  });
}
