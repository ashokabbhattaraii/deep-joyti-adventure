"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api";
import { requireAdminSession } from "@/lib/auth/session";

export type ActionResult =
  | { ok: true; message?: string; slug?: string }
  | { ok: false; error: string };

function errMsg(err: unknown): string {
  return err instanceof Error ? err.message : "Operation failed.";
}

function loc(en: string, ne?: string) {
  return { en: en.trim(), ne: (ne?.trim() || en.trim()) };
}

function locList(enLines: string, neLines?: string) {
  const parse = (s: string) =>
    s
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
  const en = parse(enLines);
  const ne = neLines ? parse(neLines) : [];
  return { en, ne: ne.length > 0 ? ne : en };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function revalidateCatalog() {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
}

/* ---------- USERS ---------- */

export async function createUserAction(input: {
  name: string;
  email: string;
  password: string;
  role: string;
  isActive?: boolean;
}): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch("/users", {
      method: "POST",
      admin: true,
      body: JSON.stringify(input),
    });
    revalidatePath("/admin/users");
    return { ok: true, message: "User created." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function updateUserAction(
  id: number,
  input: {
    name?: string;
    email?: string;
    role?: string;
    password?: string;
    isActive?: boolean;
  },
): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch(`/users/${id}`, {
      method: "PATCH",
      admin: true,
      body: JSON.stringify(input),
    });
    revalidatePath("/admin/users");
    return { ok: true, message: "User updated." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function deleteUserAction(id: number): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch(`/users/${id}`, { method: "DELETE", admin: true });
    revalidatePath("/admin/users");
    return { ok: true, message: "User deleted." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

/* ---------- INQUIRIES ---------- */

export async function updateInquiryStatusAction(
  reference: string,
  status: "new" | "contacted" | "booked" | "closed",
): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch(`/inquiries/${encodeURIComponent(reference)}/status`, {
      method: "PATCH",
      admin: true,
      body: JSON.stringify({ status }),
    });
    revalidatePath("/admin/inquiries");
    revalidatePath("/admin");
    return { ok: true, message: `Status updated to ${status}.` };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function deleteInquiryAction(
  reference: string,
): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch(`/inquiries/${encodeURIComponent(reference)}`, {
      method: "DELETE",
      admin: true,
    });
    revalidatePath("/admin/inquiries");
    revalidatePath("/admin");
    return { ok: true, message: "Inquiry deleted." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

/* ---------- TOURS ---------- */

export type TourItineraryInput = {
  day: string;
  titleEn: string;
  detailEn?: string;
  altitude?: number | null;
};

export type TourFormInput = {
  slug?: string;
  titleEn: string;
  titleNe?: string;
  placeEn: string;
  placeNe?: string;
  summaryEn: string;
  summaryNe?: string;
  descriptionEn?: string;
  descriptionNe?: string;
  category: string;
  days: number;
  priceNpr: number | null;
  difficulty?: string | null;
  groupSizeMin?: number;
  groupSizeMax?: number;
  featured: boolean;
  sample: boolean;
  status?: "published" | "draft";
  photoKey: string;
  remoteUrl?: string;
  focus?: string;
  galleryKeys?: string[];
  newGalleryUrls?: string[];
  seasonEn?: string;
  accommodationEn?: string;
  transportEn?: string;
  destinations?: string[];
  highlightsEn?: string;
  includedEn?: string;
  excludedEn?: string;
  itinerary?: TourItineraryInput[];
};

function mapItinerary(items?: TourItineraryInput[]) {
  if (!items) return [];
  return items
    .filter((step) => step.day.trim() || step.titleEn.trim())
    .map((step) => ({
      day: step.day.trim() || "1",
      title: loc(step.titleEn),
      ...(step.detailEn?.trim() ? { detail: loc(step.detailEn) } : {}),
      ...(typeof step.altitude === "number" && Number.isFinite(step.altitude)
        ? { altitude: Math.trunc(step.altitude) }
        : {}),
    }));
}

export async function createTourAction(
  input: TourFormInput,
): Promise<ActionResult> {
  await requireAdminSession();
  const status = input.status === "draft" ? "draft" : "published";
  const titleEn = input.titleEn.trim();
  if (!titleEn) return { ok: false, error: "Package title is required." };
  const slug = slugify(input.slug || titleEn);
  if (!slug) return { ok: false, error: "A valid title or URL slug is required." };

  const placeEn = input.placeEn.trim() || (status === "draft" ? "Nepal" : "");
  const summaryEn =
    input.summaryEn.trim() || (status === "draft" ? "Draft package — details coming soon." : "");
  if (!placeEn || !summaryEn) {
    return {
      ok: false,
      error: "Region/Place and Short Summary are required to publish. Use Save as Draft to save early.",
    };
  }

  const groupMin = Math.max(1, Number(input.groupSizeMin) || 1);
  const groupMax = Math.max(groupMin, Number(input.groupSizeMax) || 12);

  try {
    let photoKey = input.photoKey || "everest";
    if (input.remoteUrl?.trim()) {
      photoKey = slugify(`tour-${slug}-${Date.now()}`);
      await apiFetch("/photos", {
        method: "POST",
        admin: true,
        body: JSON.stringify({
          key: photoKey,
          url: input.remoteUrl.trim(),
          alt: loc(titleEn),
          creditAuthor: "Deep Jyoti Adventure",
          creditLicense: "Proprietary",
          creditUrl: input.remoteUrl.trim(),
          focus: input.focus || null,
        }),
      });
    } else if (input.focus && photoKey) {
      await apiFetch(`/photos/${encodeURIComponent(photoKey)}`, {
        method: "PATCH",
        admin: true,
        body: JSON.stringify({ focus: input.focus }),
      }).catch(() => undefined);
    }

    const extraGalleryKeys: string[] = [];
    for (const [idx, url] of (input.newGalleryUrls ?? []).entries()) {
      const trimmed = url.trim();
      if (!trimmed) continue;
      const key = slugify(`tour-${slug}-gal-${Date.now()}-${idx}`);
      await apiFetch("/photos", {
        method: "POST",
        admin: true,
        body: JSON.stringify({
          key,
          url: trimmed,
          alt: loc(`${titleEn} photo ${idx + 1}`),
          creditAuthor: "Deep Jyoti Adventure",
          creditLicense: "Proprietary",
          creditUrl: trimmed,
        }),
      });
      extraGalleryKeys.push(key);
    }

    const galleryKeys = [
      ...(input.galleryKeys ?? []),
      ...extraGalleryKeys,
    ].filter(Boolean);

    await apiFetch("/tours", {
      method: "POST",
      admin: true,
      body: JSON.stringify({
        slug,
        category: input.category,
        destinations: input.destinations ?? [],
        place: loc(placeEn, input.placeNe),
        title: loc(titleEn, input.titleNe),
        summary: loc(summaryEn, input.summaryNe),
        description: loc(
          input.descriptionEn?.trim() || summaryEn,
          input.descriptionNe || input.summaryNe,
        ),
        days: Math.max(1, Number(input.days) || 1),
        priceNpr: input.priceNpr,
        sample: input.sample,
        featured: status === "draft" ? false : input.featured,
        status,
        difficulty: input.difficulty || null,
        groupSize: {
          min: groupMin,
          max: groupMax,
        },
        season: loc(input.seasonEn?.trim() || "October to April"),
        highlights: locList(input.highlightsEn?.trim() || summaryEn),
        included: locList(
          input.includedEn?.trim() || "Private transport\nLicensed local guide",
        ),
        excluded: locList(
          input.excludedEn?.trim() || "International flights\nPersonal expenses",
        ),
        itinerary: mapItinerary(input.itinerary),
        accommodation: loc(
          input.accommodationEn?.trim() || "Hotel or tea house depending on route.",
        ),
        transport: loc(input.transportEn?.trim() || "Private vehicle with driver."),
        photoKey,
        galleryKeys: galleryKeys.length > 0 ? galleryKeys : [photoKey],
      }),
    });
    revalidateCatalog();
    return {
      ok: true,
      message: status === "draft" ? "Saved as draft." : "Tour package published.",
      slug,
    };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function updateTourAction(
  slug: string,
  input: Partial<TourFormInput>,
): Promise<ActionResult> {
  await requireAdminSession();
  const payload: Record<string, unknown> = {};
  if (input.category !== undefined) payload.category = input.category;
  if (input.titleEn !== undefined)
    payload.title = loc(input.titleEn, input.titleNe);
  if (input.placeEn !== undefined)
    payload.place = loc(input.placeEn, input.placeNe);
  if (input.summaryEn !== undefined)
    payload.summary = loc(input.summaryEn, input.summaryNe);
  if (input.descriptionEn !== undefined)
    payload.description = loc(input.descriptionEn, input.descriptionNe);
  if (input.days !== undefined) payload.days = Number(input.days) || 1;
  if (input.priceNpr !== undefined) payload.priceNpr = input.priceNpr;
  if (input.difficulty !== undefined)
    payload.difficulty = input.difficulty || null;
  if (input.groupSizeMin !== undefined || input.groupSizeMax !== undefined) {
    const min = Math.max(1, Number(input.groupSizeMin) || 1);
    const max = Math.max(min, Number(input.groupSizeMax) || 12);
    payload.groupSize = { min, max };
  }
  if (input.featured !== undefined) payload.featured = input.featured;
  if (input.sample !== undefined) payload.sample = input.sample;
  if (input.status !== undefined) payload.status = input.status;
  if (input.seasonEn !== undefined) payload.season = loc(input.seasonEn);
  if (input.accommodationEn !== undefined)
    payload.accommodation = loc(input.accommodationEn);
  if (input.transportEn !== undefined)
    payload.transport = loc(input.transportEn);
  if (input.destinations !== undefined) payload.destinations = input.destinations;
  if (input.highlightsEn !== undefined)
    payload.highlights = locList(input.highlightsEn);
  if (input.includedEn !== undefined)
    payload.included = locList(input.includedEn);
  if (input.excludedEn !== undefined)
    payload.excluded = locList(input.excludedEn);
  if (input.itinerary !== undefined)
    payload.itinerary = mapItinerary(input.itinerary);

  try {
    let photoKey = input.photoKey;
    if (input.remoteUrl?.trim()) {
      const nextKey = slugify(`tour-${slug}-${Date.now()}`);
      await apiFetch("/photos", {
        method: "POST",
        admin: true,
        body: JSON.stringify({
          key: nextKey,
          url: input.remoteUrl.trim(),
          alt: loc(input.titleEn || slug),
          creditAuthor: "Deep Jyoti Adventure",
          creditLicense: "Proprietary",
          creditUrl: input.remoteUrl.trim(),
          focus: input.focus || null,
        }),
      });
      photoKey = nextKey;
    } else if (input.focus && photoKey) {
      await apiFetch(`/photos/${encodeURIComponent(photoKey)}`, {
        method: "PATCH",
        admin: true,
        body: JSON.stringify({ focus: input.focus }),
      }).catch(() => undefined);
    }
    if (photoKey) payload.photoKey = photoKey;

    if (input.galleryKeys !== undefined || input.newGalleryUrls !== undefined) {
      const extraGalleryKeys: string[] = [];
      for (const [idx, url] of (input.newGalleryUrls ?? []).entries()) {
        const trimmed = url.trim();
        if (!trimmed) continue;
        const key = slugify(`tour-${slug}-gal-${Date.now()}-${idx}`);
        await apiFetch("/photos", {
          method: "POST",
          admin: true,
          body: JSON.stringify({
            key,
            url: trimmed,
            alt: loc(`${input.titleEn || slug} photo ${idx + 1}`),
            creditAuthor: "Deep Jyoti Adventure",
            creditLicense: "Proprietary",
            creditUrl: trimmed,
          }),
        });
        extraGalleryKeys.push(key);
      }
      const nextGallery = [
        ...(input.galleryKeys ?? []),
        ...extraGalleryKeys,
      ].filter(Boolean);
      payload.galleryKeys =
        nextGallery.length > 0 ? nextGallery : photoKey ? [photoKey] : [];
    }

    await apiFetch(`/tours/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      admin: true,
      body: JSON.stringify(payload),
    });
    revalidateCatalog();
    return { ok: true, message: "Tour package updated.", slug };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function deleteTourAction(slug: string): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch(`/tours/${encodeURIComponent(slug)}`, {
      method: "DELETE",
      admin: true,
    });
    revalidateCatalog();
    return { ok: true, message: "Tour package deleted." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function saveTourTemplatesAction(
  templates: Array<{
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
  }>,
): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch("/site-config/tour-templates", {
      method: "PUT",
      admin: true,
      body: JSON.stringify({ templates }),
    });
    revalidatePath("/admin/tours/new");
    revalidatePath("/admin/tours", "layout");
    return { ok: true, message: "Templates saved." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

/* ---------- DESTINATIONS ---------- */

export type DestinationFormInput = {
  slug?: string;
  nameEn: string;
  nameNe?: string;
  regionEn: string;
  regionNe?: string;
  altitude: number;
  altitudePointEn?: string;
  bestSeasonEn?: string;
  gettingThereEn?: string;
  summaryEn: string;
  descriptionEn?: string;
  highlightsEn?: string;
  photoKey: string;
  remoteUrl?: string;
  focus?: string;
  galleryKeys?: string[];
  newGalleryUrls?: string[];
};

export async function createDestinationAction(
  input: DestinationFormInput,
): Promise<ActionResult> {
  await requireAdminSession();
  const slug = slugify(input.slug || input.nameEn);
  if (!slug) return { ok: false, error: "Name or slug is required." };
  try {
    let photoKey = input.photoKey || "phewa";
    if (input.remoteUrl?.trim()) {
      photoKey = slugify(`dest-${slug}-${Date.now()}`);
      await apiFetch("/photos", {
        method: "POST",
        admin: true,
        body: JSON.stringify({
          key: photoKey,
          url: input.remoteUrl.trim(),
          alt: loc(input.nameEn),
          creditAuthor: "Deep Jyoti Adventure",
          creditLicense: "Proprietary",
          creditUrl: input.remoteUrl.trim(),
          focus: input.focus || null,
        }),
      });
    } else if (input.focus && photoKey) {
      await apiFetch(`/photos/${encodeURIComponent(photoKey)}`, {
        method: "PATCH",
        admin: true,
        body: JSON.stringify({ focus: input.focus }),
      }).catch(() => undefined);
    }

    const extraKeys: string[] = [];
    for (const [idx, url] of (input.newGalleryUrls ?? []).entries()) {
      const trimmed = url.trim();
      if (!trimmed) continue;
      const key = slugify(`dest-${slug}-gal-${Date.now()}-${idx}`);
      await apiFetch("/photos", {
        method: "POST",
        admin: true,
        body: JSON.stringify({
          key,
          url: trimmed,
          alt: loc(`${input.nameEn} photo ${idx + 1}`),
          creditAuthor: "Deep Jyoti Adventure",
          creditLicense: "Proprietary",
          creditUrl: trimmed,
        }),
      });
      extraKeys.push(key);
    }

    const galleryKeys = [...(input.galleryKeys ?? []), ...extraKeys].filter(
      Boolean,
    );

    await apiFetch("/destinations", {
      method: "POST",
      admin: true,
      body: JSON.stringify({
        slug,
        name: loc(input.nameEn, input.nameNe),
        region: loc(input.regionEn, input.regionNe),
        altitude: Number(input.altitude) || 0,
        altitudePoint: loc(input.altitudePointEn || input.nameEn),
        bestSeason: loc(input.bestSeasonEn || "October to April"),
        gettingThere: loc(input.gettingThereEn || "Private vehicle or flight."),
        summary: loc(input.summaryEn),
        description: loc(input.descriptionEn || input.summaryEn),
        highlights: locList(input.highlightsEn || input.summaryEn),
        photoKey,
        galleryKeys: galleryKeys.length > 0 ? galleryKeys : [photoKey],
      }),
    });
    revalidateCatalog();
    return { ok: true, message: "Destination created.", slug };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function updateDestinationAction(
  slug: string,
  input: Partial<DestinationFormInput>,
): Promise<ActionResult> {
  await requireAdminSession();
  const payload: Record<string, unknown> = {};
  if (input.nameEn !== undefined) payload.name = loc(input.nameEn, input.nameNe);
  if (input.regionEn !== undefined)
    payload.region = loc(input.regionEn, input.regionNe);
  if (input.altitude !== undefined) payload.altitude = Number(input.altitude) || 0;
  if (input.altitudePointEn !== undefined)
    payload.altitudePoint = loc(input.altitudePointEn);
  if (input.bestSeasonEn !== undefined)
    payload.bestSeason = loc(input.bestSeasonEn);
  if (input.gettingThereEn !== undefined)
    payload.gettingThere = loc(input.gettingThereEn);
  if (input.summaryEn !== undefined) payload.summary = loc(input.summaryEn);
  if (input.descriptionEn !== undefined)
    payload.description = loc(input.descriptionEn);
  if (input.highlightsEn !== undefined)
    payload.highlights = locList(input.highlightsEn);

  try {
    let photoKey = input.photoKey;
    if (input.remoteUrl?.trim()) {
      const nextKey = slugify(`dest-${slug}-${Date.now()}`);
      await apiFetch("/photos", {
        method: "POST",
        admin: true,
        body: JSON.stringify({
          key: nextKey,
          url: input.remoteUrl.trim(),
          alt: loc(input.nameEn || slug),
          creditAuthor: "Deep Jyoti Adventure",
          creditLicense: "Proprietary",
          creditUrl: input.remoteUrl.trim(),
          focus: input.focus || null,
        }),
      });
      photoKey = nextKey;
    } else if (input.focus && photoKey) {
      await apiFetch(`/photos/${encodeURIComponent(photoKey)}`, {
        method: "PATCH",
        admin: true,
        body: JSON.stringify({ focus: input.focus }),
      }).catch(() => undefined);
    }
    if (photoKey) payload.photoKey = photoKey;

    if (input.galleryKeys !== undefined || input.newGalleryUrls !== undefined) {
      const extraKeys: string[] = [];
      for (const [idx, url] of (input.newGalleryUrls ?? []).entries()) {
        const trimmed = url.trim();
        if (!trimmed) continue;
        const key = slugify(`dest-${slug}-gal-${Date.now()}-${idx}`);
        await apiFetch("/photos", {
          method: "POST",
          admin: true,
          body: JSON.stringify({
            key,
            url: trimmed,
            alt: loc(`${input.nameEn || slug} photo ${idx + 1}`),
            creditAuthor: "Deep Jyoti Adventure",
            creditLicense: "Proprietary",
            creditUrl: trimmed,
          }),
        });
        extraKeys.push(key);
      }
      const nextGallery = [...(input.galleryKeys ?? []), ...extraKeys].filter(
        Boolean,
      );
      payload.galleryKeys =
        nextGallery.length > 0 ? nextGallery : photoKey ? [photoKey] : [];
    }

    await apiFetch(`/destinations/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      admin: true,
      body: JSON.stringify(payload),
    });
    revalidateCatalog();
    return { ok: true, message: "Destination updated.", slug };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function deleteDestinationAction(
  slug: string,
): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch(`/destinations/${encodeURIComponent(slug)}`, {
      method: "DELETE",
      admin: true,
    });
    revalidateCatalog();
    return { ok: true, message: "Destination deleted." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

/* ---------- VEHICLES ---------- */

export type VehicleFormInput = {
  slug?: string;
  nameEn: string;
  passengers: number;
  luggage: number;
  pricePerDayNpr: number | null;
  availability: "onRequest" | "unavailable";
  bestForEn: string;
  descriptionEn: string;
  featuresEn?: string;
  sample: boolean;
  photoKey: string;
};

export async function createVehicleAction(
  input: VehicleFormInput,
): Promise<ActionResult> {
  await requireAdminSession();
  const slug = slugify(input.slug || input.nameEn);
  if (!slug) return { ok: false, error: "Name or slug is required." };
  try {
    await apiFetch("/vehicles", {
      method: "POST",
      admin: true,
      body: JSON.stringify({
        slug,
        name: loc(input.nameEn),
        passengers: Number(input.passengers) || 1,
        luggage: Number(input.luggage) || 1,
        pricePerDayNpr: input.pricePerDayNpr,
        availability: input.availability,
        bestFor: loc(input.bestForEn),
        description: loc(input.descriptionEn),
        features: locList(input.featuresEn || "Driver included\nAir conditioning"),
        sample: input.sample,
        photoKey: input.photoKey || "jeep",
      }),
    });
    revalidateCatalog();
    return { ok: true, message: "Vehicle created." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function updateVehicleAction(
  slug: string,
  input: Partial<VehicleFormInput>,
): Promise<ActionResult> {
  await requireAdminSession();
  const payload: Record<string, unknown> = {};
  if (input.nameEn !== undefined) payload.name = loc(input.nameEn);
  if (input.passengers !== undefined)
    payload.passengers = Number(input.passengers) || 1;
  if (input.luggage !== undefined) payload.luggage = Number(input.luggage) || 1;
  if (input.pricePerDayNpr !== undefined)
    payload.pricePerDayNpr = input.pricePerDayNpr;
  if (input.availability !== undefined)
    payload.availability = input.availability;
  if (input.bestForEn !== undefined) payload.bestFor = loc(input.bestForEn);
  if (input.descriptionEn !== undefined)
    payload.description = loc(input.descriptionEn);
  if (input.featuresEn !== undefined)
    payload.features = locList(input.featuresEn);
  if (input.sample !== undefined) payload.sample = input.sample;
  if (input.photoKey !== undefined && input.photoKey)
    payload.photoKey = input.photoKey;

  try {
    await apiFetch(`/vehicles/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      admin: true,
      body: JSON.stringify(payload),
    });
    revalidateCatalog();
    return { ok: true, message: "Vehicle updated." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function deleteVehicleAction(slug: string): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch(`/vehicles/${encodeURIComponent(slug)}`, {
      method: "DELETE",
      admin: true,
    });
    revalidateCatalog();
    return { ok: true, message: "Vehicle deleted." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

/* ---------- HOTELS ---------- */

export type HotelFormInput = {
  slug?: string;
  nameEn: string;
  locationEn: string;
  typeEn: string;
  descriptionEn: string;
  pricePerNightNpr: number | null;
  checkIn: string;
  checkOut: string;
  roomsEn?: string;
  amenitiesEn?: string;
  sample: boolean;
  photoKey: string;
};

export async function createHotelAction(
  input: HotelFormInput,
): Promise<ActionResult> {
  await requireAdminSession();
  const slug = slugify(input.slug || input.nameEn);
  if (!slug) return { ok: false, error: "Name or slug is required." };
  try {
    await apiFetch("/hotels", {
      method: "POST",
      admin: true,
      body: JSON.stringify({
        slug,
        name: loc(input.nameEn),
        location: loc(input.locationEn),
        type: loc(input.typeEn),
        description: loc(input.descriptionEn),
        pricePerNightNpr: input.pricePerNightNpr,
        checkIn: input.checkIn || "14:00",
        checkOut: input.checkOut || "12:00",
        rooms: locList(input.roomsEn || "Double\nTwin"),
        amenities: locList(input.amenitiesEn || "Breakfast\nWi-Fi"),
        sample: input.sample,
        photoKey: input.photoKey || "stayLakeside",
      }),
    });
    revalidateCatalog();
    return { ok: true, message: "Hotel created." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function updateHotelAction(
  slug: string,
  input: Partial<HotelFormInput>,
): Promise<ActionResult> {
  await requireAdminSession();
  const payload: Record<string, unknown> = {};
  if (input.nameEn !== undefined) payload.name = loc(input.nameEn);
  if (input.locationEn !== undefined) payload.location = loc(input.locationEn);
  if (input.typeEn !== undefined) payload.type = loc(input.typeEn);
  if (input.descriptionEn !== undefined)
    payload.description = loc(input.descriptionEn);
  if (input.pricePerNightNpr !== undefined)
    payload.pricePerNightNpr = input.pricePerNightNpr;
  if (input.checkIn !== undefined) payload.checkIn = input.checkIn;
  if (input.checkOut !== undefined) payload.checkOut = input.checkOut;
  if (input.roomsEn !== undefined) payload.rooms = locList(input.roomsEn);
  if (input.amenitiesEn !== undefined)
    payload.amenities = locList(input.amenitiesEn);
  if (input.sample !== undefined) payload.sample = input.sample;
  if (input.photoKey !== undefined && input.photoKey)
    payload.photoKey = input.photoKey;

  try {
    await apiFetch(`/hotels/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      admin: true,
      body: JSON.stringify(payload),
    });
    revalidateCatalog();
    return { ok: true, message: "Hotel updated." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function deleteHotelAction(slug: string): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch(`/hotels/${encodeURIComponent(slug)}`, {
      method: "DELETE",
      admin: true,
    });
    revalidateCatalog();
    return { ok: true, message: "Hotel deleted." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

/* ---------- ACTIVITIES ---------- */

export type ActivityFormInput = {
  slug?: string;
  nameEn: string;
  locationEn: string;
  durationEn: string;
  difficulty?: string | null;
  priceNpr: number | null;
  summaryEn: string;
  goodToKnowEn?: string;
  sample: boolean;
  photoKey: string;
  remoteUrl?: string;
  focus?: string;
};

export async function createActivityAction(
  input: ActivityFormInput,
): Promise<ActionResult> {
  await requireAdminSession();
  const slug = slugify(input.slug || input.nameEn);
  if (!slug) return { ok: false, error: "Name or slug is required." };
  let photoKey = input.photoKey || "paragliding";
  try {
    if (input.remoteUrl?.trim()) {
      photoKey = slugify(`activity-${slug}`);
      await apiFetch("/photos", {
        method: "POST",
        admin: true,
        body: JSON.stringify({
          key: photoKey,
          url: input.remoteUrl.trim(),
          alt: loc(input.nameEn),
          creditAuthor: "Deep Jyoti Adventure",
          creditLicense: "Proprietary",
          creditUrl: input.remoteUrl.trim(),
          focus: input.focus || null,
        }),
      });
    } else if (input.focus && photoKey) {
      await apiFetch(`/photos/${encodeURIComponent(photoKey)}`, {
        method: "PATCH",
        admin: true,
        body: JSON.stringify({ focus: input.focus }),
      }).catch(() => undefined);
    }

    await apiFetch("/activities", {
      method: "POST",
      admin: true,
      body: JSON.stringify({
        slug,
        name: loc(input.nameEn),
        location: loc(input.locationEn),
        duration: loc(input.durationEn),
        difficulty: input.difficulty || null,
        priceNpr: input.priceNpr,
        sample: input.sample,
        summary: loc(input.summaryEn),
        goodToKnow: locList(input.goodToKnowEn || "Weather permitting"),
        photoKey,
      }),
    });
    revalidateCatalog();
    return { ok: true, message: "Activity created." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function updateActivityAction(
  slug: string,
  input: Partial<ActivityFormInput>,
): Promise<ActionResult> {
  await requireAdminSession();
  const payload: Record<string, unknown> = {};
  if (input.nameEn !== undefined) payload.name = loc(input.nameEn);
  if (input.locationEn !== undefined) payload.location = loc(input.locationEn);
  if (input.durationEn !== undefined) payload.duration = loc(input.durationEn);
  if (input.difficulty !== undefined)
    payload.difficulty = input.difficulty || null;
  if (input.priceNpr !== undefined) payload.priceNpr = input.priceNpr;
  if (input.sample !== undefined) payload.sample = input.sample;
  if (input.summaryEn !== undefined) payload.summary = loc(input.summaryEn);
  if (input.goodToKnowEn !== undefined)
    payload.goodToKnow = locList(input.goodToKnowEn);

  try {
    let resolvedPhotoKey = input.photoKey;
    if (input.remoteUrl?.trim()) {
      const nextKey = slugify(`activity-${slug}-${Date.now()}`);
      await apiFetch("/photos", {
        method: "POST",
        admin: true,
        body: JSON.stringify({
          key: nextKey,
          url: input.remoteUrl.trim(),
          alt: loc(input.nameEn || slug),
          creditAuthor: "Deep Jyoti Adventure",
          creditLicense: "Proprietary",
          creditUrl: input.remoteUrl.trim(),
          focus: input.focus || null,
        }),
      });
      resolvedPhotoKey = nextKey;
    } else if (input.focus && resolvedPhotoKey) {
      await apiFetch(`/photos/${encodeURIComponent(resolvedPhotoKey)}`, {
        method: "PATCH",
        admin: true,
        body: JSON.stringify({ focus: input.focus }),
      }).catch(() => undefined);
    }

    if (resolvedPhotoKey) payload.photoKey = resolvedPhotoKey;

    await apiFetch(`/activities/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      admin: true,
      body: JSON.stringify(payload),
    });
    revalidateCatalog();
    return { ok: true, message: "Activity updated." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function deleteActivityAction(slug: string): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch(`/activities/${encodeURIComponent(slug)}`, {
      method: "DELETE",
      admin: true,
    });
    revalidateCatalog();
    return { ok: true, message: "Activity deleted." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

/* ---------- GALLERY & PHOTOS ---------- */

export async function createGalleryItemAction(input: {
  id?: string;
  category: string;
  photoKey: string;
  remoteUrl?: string;
  altEn?: string;
  creditAuthor?: string;
  focus?: string;
}): Promise<ActionResult> {
  await requireAdminSession();
  const id = slugify(input.id || `${input.category}-${Date.now()}`);
  let photoKey = input.photoKey.trim();

  try {
    if (input.remoteUrl?.trim()) {
      photoKey = slugify(`photo-${id}`);
      await apiFetch("/photos", {
        method: "POST",
        admin: true,
        body: JSON.stringify({
          key: photoKey,
          url: input.remoteUrl.trim(),
          alt: loc(input.altEn || id),
          creditAuthor: input.creditAuthor?.trim() || "Deep Jyoti Adventure",
          creditLicense: "Proprietary",
          creditUrl: input.remoteUrl.trim(),
          focus: input.focus || null,
        }),
      });
    } else if (input.focus && photoKey) {
      await apiFetch(`/photos/${encodeURIComponent(photoKey)}`, {
        method: "PATCH",
        admin: true,
        body: JSON.stringify({
          focus: input.focus,
          ...(input.altEn?.trim() ? { alt: loc(input.altEn.trim()) } : {}),
        }),
      });
    }

    await apiFetch("/gallery", {
      method: "POST",
      admin: true,
      body: JSON.stringify({
        id,
        category: input.category,
        photoKey: photoKey || "everest",
      }),
    });
    revalidateCatalog();
    return { ok: true, message: "Gallery item added." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function updateGalleryItemAction(
  id: string,
  input: { category?: string; photoKey?: string; focus?: string; altEn?: string },
): Promise<ActionResult> {
  await requireAdminSession();
  try {
    if (input.photoKey && (input.focus !== undefined || input.altEn !== undefined)) {
      const photoPayload: Record<string, unknown> = {};
      if (input.focus !== undefined) photoPayload.focus = input.focus;
      if (input.altEn !== undefined && input.altEn.trim()) {
        photoPayload.alt = loc(input.altEn.trim());
      }
      await apiFetch(`/photos/${encodeURIComponent(input.photoKey)}`, {
        method: "PATCH",
        admin: true,
        body: JSON.stringify(photoPayload),
      });
    }
    await apiFetch(`/gallery/${encodeURIComponent(id)}`, {
      method: "PATCH",
      admin: true,
      body: JSON.stringify({
        ...(input.category ? { category: input.category } : {}),
        ...(input.photoKey ? { photoKey: input.photoKey } : {}),
      }),
    });
    revalidateCatalog();
    return { ok: true, message: "Gallery item updated." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function reorderGalleryAction(ids: string[]): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch("/gallery/reorder", {
      method: "PATCH",
      admin: true,
      body: JSON.stringify({ ids }),
    });
    revalidateCatalog();
    return { ok: true, message: "Gallery order saved." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function updatePhotoAction(
  key: string,
  input: {
    url?: string | null;
    altEn?: string;
    focus?: string | null;
    creditAuthor?: string;
  },
): Promise<ActionResult> {
  await requireAdminSession();
  const payload: Record<string, unknown> = {};
  if (input.url !== undefined) payload.url = input.url;
  if (input.altEn !== undefined) payload.alt = loc(input.altEn);
  if (input.focus !== undefined) payload.focus = input.focus;
  if (input.creditAuthor !== undefined) payload.creditAuthor = input.creditAuthor;
  try {
    await apiFetch(`/photos/${encodeURIComponent(key)}`, {
      method: "PATCH",
      admin: true,
      body: JSON.stringify(payload),
    });
    revalidateCatalog();
    return { ok: true, message: "Image updated." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

/* ---------- CATEGORIES ---------- */

export async function createCategoryAction(
  scope: "gallery" | "tours",
  name: string,
): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch("/categories", {
      method: "POST",
      admin: true,
      body: JSON.stringify({ scope, name }),
    });
    revalidateCatalog();
    return { ok: true, message: `Category "${name.trim()}" added.` };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function renameCategoryAction(
  scope: "gallery" | "tours",
  id: string,
  name: string,
): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch(`/categories/${encodeURIComponent(id)}`, {
      method: "PATCH",
      admin: true,
      body: JSON.stringify({ scope, name }),
    });
    revalidateCatalog();
    return { ok: true, message: `Renamed to "${name.trim()}".` };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function reorderCategoriesAction(
  scope: "gallery" | "tours",
  ids: string[],
): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch("/categories/reorder", {
      method: "PATCH",
      admin: true,
      body: JSON.stringify({ scope, ids }),
    });
    revalidateCatalog();
    return { ok: true, message: "Category order saved." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function deleteCategoryAction(
  scope: "gallery" | "tours",
  id: string,
  moveTo?: string,
): Promise<ActionResult> {
  await requireAdminSession();
  try {
    const params = new URLSearchParams({ scope });
    if (moveTo) params.set("moveTo", moveTo);
    await apiFetch(`/categories/${encodeURIComponent(id)}?${params.toString()}`, {
      method: "DELETE",
      admin: true,
    });
    revalidateCatalog();
    return { ok: true, message: "Category removed." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

/* ---------- TESTIMONIALS / REVIEWS ---------- */

export async function createTestimonialAction(input: {
  id?: string;
  name: string;
  countryEn: string;
  tripEn: string;
  quoteEn: string;
  rating?: number;
  status?: "pending" | "approved" | "rejected";
  pinned?: boolean;
}): Promise<ActionResult> {
  await requireAdminSession();
  const id = slugify(input.id || `${input.name}-${Date.now()}`);
  try {
    await apiFetch("/testimonials", {
      method: "POST",
      admin: true,
      body: JSON.stringify({
        id,
        name: input.name.trim(),
        country: loc(input.countryEn),
        trip: loc(input.tripEn),
        quote: loc(input.quoteEn),
        rating: input.rating ?? 5,
        status: input.status ?? "approved",
        pinned: Boolean(input.pinned),
      }),
    });
    revalidateCatalog();
    return {
      ok: true,
      message:
        (input.status ?? "approved") === "approved"
          ? "Review published."
          : "Review saved.",
    };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function updateTestimonialAction(
  id: string,
  input: {
    name?: string;
    countryEn?: string;
    tripEn?: string;
    quoteEn?: string;
    rating?: number;
    status?: "pending" | "approved" | "rejected";
    pinned?: boolean;
  },
): Promise<ActionResult> {
  await requireAdminSession();
  const payload: Record<string, unknown> = {};
  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.countryEn !== undefined) payload.country = loc(input.countryEn);
  if (input.tripEn !== undefined) payload.trip = loc(input.tripEn);
  if (input.quoteEn !== undefined) payload.quote = loc(input.quoteEn);
  if (input.rating !== undefined) payload.rating = input.rating;
  if (input.status !== undefined) payload.status = input.status;
  if (input.pinned !== undefined) payload.pinned = input.pinned;
  try {
    await apiFetch(`/testimonials/${encodeURIComponent(id)}`, {
      method: "PATCH",
      admin: true,
      body: JSON.stringify(payload),
    });
    revalidateCatalog();
    const label =
      input.pinned === true && Object.keys(input).length === 1
        ? "Review pinned to the front."
        : input.pinned === false && Object.keys(input).length === 1
          ? "Review unpinned."
          : input.status === "approved"
            ? "Review approved and published."
            : input.status === "rejected"
              ? "Review hidden from the site."
              : input.status === "pending"
                ? "Review moved to pending."
                : "Review updated.";
    return { ok: true, message: label };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function deleteTestimonialAction(
  id: string,
): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch(`/testimonials/${encodeURIComponent(id)}`, {
      method: "DELETE",
      admin: true,
    });
    revalidateCatalog();
    return { ok: true, message: "Review deleted." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}

export async function deleteGalleryItemAction(
  id: string,
): Promise<ActionResult> {
  await requireAdminSession();
  try {
    await apiFetch(`/gallery/${encodeURIComponent(id)}`, {
      method: "DELETE",
      admin: true,
    });
    revalidateCatalog();
    return { ok: true, message: "Gallery item removed." };
  } catch (err) {
    return { ok: false, error: errMsg(err) };
  }
}
