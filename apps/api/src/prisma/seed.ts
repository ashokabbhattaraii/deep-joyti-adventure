import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { hashPassword } from '../common/password.util.js';

type SeedData = {
  photos: Array<{
    key: string;
    url: string | null;
    alt: unknown;
    creditAuthor: string;
    creditLicense: string;
    creditUrl: string;
    focus: string | null;
  }>;
  destinations: Array<{
    slug: string;
    name: unknown;
    region: unknown;
    altitude: number;
    altitudePoint: unknown;
    bestSeason: unknown;
    gettingThere: unknown;
    summary: unknown;
    description: unknown;
    highlights: unknown;
    photoKey: string;
    galleryKeys: string[];
    sortOrder: number;
  }>;
  tours: Array<{
    slug: string;
    category: string;
    destinations: string[];
    place: unknown;
    title: unknown;
    summary: unknown;
    description: unknown;
    days: number;
    priceNpr: number | null;
    sample: boolean;
    featured: boolean;
    difficulty: string | null;
    groupSizeMin: number;
    groupSizeMax: number;
    season: unknown;
    highlights: unknown;
    included: unknown;
    excluded: unknown;
    itinerary: unknown;
    accommodation: unknown;
    transport: unknown;
    photoKey: string;
    galleryKeys: string[];
    sortOrder: number;
  }>;
  vehicles: Array<{
    slug: string;
    name: unknown;
    passengers: number;
    luggage: number;
    pricePerDayNpr: number | null;
    sample: boolean;
    availability: string;
    description: unknown;
    features: unknown;
    bestFor: unknown;
    photoKey: string;
    sortOrder: number;
  }>;
  hotels: Array<{
    slug: string;
    name: unknown;
    location: unknown;
    type: unknown;
    rooms: unknown;
    amenities: unknown;
    pricePerNightNpr: number | null;
    sample: boolean;
    description: unknown;
    checkIn: string;
    checkOut: string;
    photoKey: string;
    sortOrder: number;
  }>;
  activities: Array<{
    slug: string;
    name: unknown;
    location: unknown;
    duration: unknown;
    difficulty: string | null;
    priceNpr: number | null;
    sample: boolean;
    summary: unknown;
    goodToKnow: unknown;
    photoKey: string;
    sortOrder: number;
  }>;
  gallery: Array<{
    itemId: string;
    category: string;
    photoKey: string;
    sortOrder: number;
  }>;
  testimonials: Array<{
    itemId: string;
    name: string;
    country: unknown;
    trip: unknown;
    quote: unknown;
    sortOrder: number;
  }>;
  siteConfigs: Array<{
    key: string;
    value: unknown;
  }>;
};

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set');
  }

  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const dataPath = path.join(currentDir, 'seed-data.json');
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8')) as SeedData;

  const client = new pg.Client({ connectionString });
  await client.connect();

  try {
    await client.query('BEGIN');

    for (const p of data.photos) {
      await client.query(
        `INSERT INTO "Photo" ("key", "url", "alt", "creditAuthor", "creditLicense", "creditUrl", "focus", "updatedAt")
         VALUES ($1, $2, $3::json, $4, $5, $6, $7, now())
         ON CONFLICT ("key") DO UPDATE SET
           "url" = EXCLUDED."url",
           "alt" = EXCLUDED."alt",
           "creditAuthor" = EXCLUDED."creditAuthor",
           "creditLicense" = EXCLUDED."creditLicense",
           "creditUrl" = EXCLUDED."creditUrl",
           "focus" = EXCLUDED."focus",
           "updatedAt" = now()`,
        [
          p.key,
          p.url,
          JSON.stringify(p.alt),
          p.creditAuthor,
          p.creditLicense,
          p.creditUrl,
          p.focus,
        ],
      );
    }

    for (const d of data.destinations) {
      await client.query(
        `INSERT INTO "Destination" (
           "slug", "name", "region", "altitude", "altitudePoint", "bestSeason",
           "gettingThere", "summary", "description", "highlights",
           "photoKey", "galleryKeys", "sortOrder", "updatedAt"
         ) VALUES (
           $1, $2::json, $3::json, $4, $5::json, $6::json,
           $7::json, $8::json, $9::json, $10::json,
           $11, $12::text[], $13, now()
         )
         ON CONFLICT ("slug") DO UPDATE SET
           "name" = EXCLUDED."name",
           "region" = EXCLUDED."region",
           "altitude" = EXCLUDED."altitude",
           "altitudePoint" = EXCLUDED."altitudePoint",
           "bestSeason" = EXCLUDED."bestSeason",
           "gettingThere" = EXCLUDED."gettingThere",
           "summary" = EXCLUDED."summary",
           "description" = EXCLUDED."description",
           "highlights" = EXCLUDED."highlights",
           "photoKey" = EXCLUDED."photoKey",
           "galleryKeys" = EXCLUDED."galleryKeys",
           "sortOrder" = EXCLUDED."sortOrder",
           "updatedAt" = now()`,
        [
          d.slug,
          JSON.stringify(d.name),
          JSON.stringify(d.region),
          d.altitude,
          JSON.stringify(d.altitudePoint),
          JSON.stringify(d.bestSeason),
          JSON.stringify(d.gettingThere),
          JSON.stringify(d.summary),
          JSON.stringify(d.description),
          JSON.stringify(d.highlights),
          d.photoKey,
          d.galleryKeys,
          d.sortOrder,
        ],
      );
    }

    for (const t of data.tours) {
      await client.query(
        `INSERT INTO "Tour" (
           "slug", "category", "destinations", "place", "title", "summary",
           "description", "days", "priceNpr", "sample", "featured", "difficulty",
           "groupSizeMin", "groupSizeMax", "season", "highlights", "included",
           "excluded", "itinerary", "accommodation", "transport",
           "photoKey", "galleryKeys", "sortOrder", "updatedAt"
         ) VALUES (
           $1, $2, $3::text[], $4::json, $5::json, $6::json,
           $7::json, $8, $9, $10, $11, $12,
           $13, $14, $15::json, $16::json, $17::json,
           $18::json, $19::json, $20::json, $21::json,
           $22, $23::text[], $24, now()
         )
         ON CONFLICT ("slug") DO UPDATE SET
           "category" = EXCLUDED."category",
           "destinations" = EXCLUDED."destinations",
           "place" = EXCLUDED."place",
           "title" = EXCLUDED."title",
           "summary" = EXCLUDED."summary",
           "description" = EXCLUDED."description",
           "days" = EXCLUDED."days",
           "priceNpr" = EXCLUDED."priceNpr",
           "sample" = EXCLUDED."sample",
           "featured" = EXCLUDED."featured",
           "difficulty" = EXCLUDED."difficulty",
           "groupSizeMin" = EXCLUDED."groupSizeMin",
           "groupSizeMax" = EXCLUDED."groupSizeMax",
           "season" = EXCLUDED."season",
           "highlights" = EXCLUDED."highlights",
           "included" = EXCLUDED."included",
           "excluded" = EXCLUDED."excluded",
           "itinerary" = EXCLUDED."itinerary",
           "accommodation" = EXCLUDED."accommodation",
           "transport" = EXCLUDED."transport",
           "photoKey" = EXCLUDED."photoKey",
           "galleryKeys" = EXCLUDED."galleryKeys",
           "sortOrder" = EXCLUDED."sortOrder",
           "updatedAt" = now()`,
        [
          t.slug,
          t.category,
          t.destinations,
          JSON.stringify(t.place),
          JSON.stringify(t.title),
          JSON.stringify(t.summary),
          JSON.stringify(t.description),
          t.days,
          t.priceNpr,
          t.sample,
          t.featured,
          t.difficulty,
          t.groupSizeMin,
          t.groupSizeMax,
          JSON.stringify(t.season),
          JSON.stringify(t.highlights),
          JSON.stringify(t.included),
          JSON.stringify(t.excluded),
          JSON.stringify(t.itinerary),
          JSON.stringify(t.accommodation),
          JSON.stringify(t.transport),
          t.photoKey,
          t.galleryKeys,
          t.sortOrder,
        ],
      );
    }

    for (const v of data.vehicles) {
      await client.query(
        `INSERT INTO "Vehicle" (
           "slug", "name", "passengers", "luggage", "pricePerDayNpr",
           "sample", "availability", "description", "features", "bestFor",
           "photoKey", "sortOrder", "updatedAt"
         ) VALUES (
           $1, $2::json, $3, $4, $5,
           $6, $7, $8::json, $9::json, $10::json,
           $11, $12, now()
         )
         ON CONFLICT ("slug") DO UPDATE SET
           "name" = EXCLUDED."name",
           "passengers" = EXCLUDED."passengers",
           "luggage" = EXCLUDED."luggage",
           "pricePerDayNpr" = EXCLUDED."pricePerDayNpr",
           "sample" = EXCLUDED."sample",
           "availability" = EXCLUDED."availability",
           "description" = EXCLUDED."description",
           "features" = EXCLUDED."features",
           "bestFor" = EXCLUDED."bestFor",
           "photoKey" = EXCLUDED."photoKey",
           "sortOrder" = EXCLUDED."sortOrder",
           "updatedAt" = now()`,
        [
          v.slug,
          JSON.stringify(v.name),
          v.passengers,
          v.luggage,
          v.pricePerDayNpr,
          v.sample,
          v.availability,
          JSON.stringify(v.description),
          JSON.stringify(v.features),
          JSON.stringify(v.bestFor),
          v.photoKey,
          v.sortOrder,
        ],
      );
    }

    for (const h of data.hotels) {
      await client.query(
        `INSERT INTO "Hotel" (
           "slug", "name", "location", "type", "rooms", "amenities",
           "pricePerNightNpr", "sample", "description", "checkIn", "checkOut",
           "photoKey", "sortOrder", "updatedAt"
         ) VALUES (
           $1, $2::json, $3::json, $4::json, $5::json, $6::json,
           $7, $8, $9::json, $10, $11,
           $12, $13, now()
         )
         ON CONFLICT ("slug") DO UPDATE SET
           "name" = EXCLUDED."name",
           "location" = EXCLUDED."location",
           "type" = EXCLUDED."type",
           "rooms" = EXCLUDED."rooms",
           "amenities" = EXCLUDED."amenities",
           "pricePerNightNpr" = EXCLUDED."pricePerNightNpr",
           "sample" = EXCLUDED."sample",
           "description" = EXCLUDED."description",
           "checkIn" = EXCLUDED."checkIn",
           "checkOut" = EXCLUDED."checkOut",
           "photoKey" = EXCLUDED."photoKey",
           "sortOrder" = EXCLUDED."sortOrder",
           "updatedAt" = now()`,
        [
          h.slug,
          JSON.stringify(h.name),
          JSON.stringify(h.location),
          JSON.stringify(h.type),
          JSON.stringify(h.rooms),
          JSON.stringify(h.amenities),
          h.pricePerNightNpr,
          h.sample,
          JSON.stringify(h.description),
          h.checkIn,
          h.checkOut,
          h.photoKey,
          h.sortOrder,
        ],
      );
    }

    for (const a of data.activities) {
      await client.query(
        `INSERT INTO "Activity" (
           "slug", "name", "location", "duration", "difficulty",
           "priceNpr", "sample", "summary", "goodToKnow",
           "photoKey", "sortOrder", "updatedAt"
         ) VALUES (
           $1, $2::json, $3::json, $4::json, $5,
           $6, $7, $8::json, $9::json,
           $10, $11, now()
         )
         ON CONFLICT ("slug") DO UPDATE SET
           "name" = EXCLUDED."name",
           "location" = EXCLUDED."location",
           "duration" = EXCLUDED."duration",
           "difficulty" = EXCLUDED."difficulty",
           "priceNpr" = EXCLUDED."priceNpr",
           "sample" = EXCLUDED."sample",
           "summary" = EXCLUDED."summary",
           "goodToKnow" = EXCLUDED."goodToKnow",
           "photoKey" = EXCLUDED."photoKey",
           "sortOrder" = EXCLUDED."sortOrder",
           "updatedAt" = now()`,
        [
          a.slug,
          JSON.stringify(a.name),
          JSON.stringify(a.location),
          JSON.stringify(a.duration),
          a.difficulty,
          a.priceNpr,
          a.sample,
          JSON.stringify(a.summary),
          JSON.stringify(a.goodToKnow),
          a.photoKey,
          a.sortOrder,
        ],
      );
    }

    for (const g of data.gallery) {
      await client.query(
        `INSERT INTO "GalleryItem" ("itemId", "category", "photoKey", "sortOrder", "updatedAt")
         VALUES ($1, $2, $3, $4, now())
         ON CONFLICT ("itemId") DO UPDATE SET
           "category" = EXCLUDED."category",
           "photoKey" = EXCLUDED."photoKey",
           "sortOrder" = EXCLUDED."sortOrder",
           "updatedAt" = now()`,
        [g.itemId, g.category, g.photoKey, g.sortOrder],
      );
    }

    for (const t of data.testimonials) {
      await client.query(
        `INSERT INTO "Testimonial" ("itemId", "name", "country", "trip", "quote", "sortOrder", "updatedAt")
         VALUES ($1, $2, $3::json, $4::json, $5::json, $6, now())
         ON CONFLICT ("itemId") DO UPDATE SET
           "name" = EXCLUDED."name",
           "country" = EXCLUDED."country",
           "trip" = EXCLUDED."trip",
           "quote" = EXCLUDED."quote",
           "sortOrder" = EXCLUDED."sortOrder",
           "updatedAt" = now()`,
        [
          t.itemId,
          t.name,
          JSON.stringify(t.country),
          JSON.stringify(t.trip),
          JSON.stringify(t.quote),
          t.sortOrder,
        ],
      );
    }

    for (const cfg of data.siteConfigs) {
      await client.query(
        `INSERT INTO "SiteConfig" ("key", "value", "updatedAt")
         VALUES ($1, $2::json, now())
         ON CONFLICT ("key") DO UPDATE SET
           "value" = EXCLUDED."value",
           "updatedAt" = now()`,
        [cfg.key, JSON.stringify(cfg.value)],
      );
    }

    const adminEmail = (
      process.env.SEED_ADMIN_EMAIL ?? 'admin@deepjyoti.com'
    ).toLowerCase();
    const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'Admin@12345';
    await client.query(
      `INSERT INTO "User" ("email", "name", "role", "passwordHash", "isActive", "updatedAt")
       VALUES ($1, $2, 'admin', $3, true, now())
       ON CONFLICT ("email") DO NOTHING`,
      [adminEmail, 'Deep Jyoti Admin', hashPassword(adminPassword)],
    );

    await client.query('COMMIT');
    console.log('Seed completed successfully:', {
      adminEmail,
      photos: data.photos.length,
      destinations: data.destinations.length,
      tours: data.tours.length,
      vehicles: data.vehicles.length,
      hotels: data.hotels.length,
      activities: data.activities.length,
      gallery: data.gallery.length,
      testimonials: data.testimonials.length,
      siteConfigs: data.siteConfigs.length,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
