import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { PhotoResolverService } from '../common/photo-resolver.service.js';
import { requireObject, type Localized } from '../common/validation.js';
import { ActivitiesService } from '../activities/activities.service.js';
import { DestinationsService } from '../destinations/destinations.service.js';
import { GalleryService } from '../gallery/gallery.service.js';
import { HotelsService } from '../hotels/hotels.service.js';
import { TestimonialsService } from '../testimonials/testimonials.service.js';
import { ToursService } from '../tours/tours.service.js';
import { VehiclesService } from '../vehicles/vehicles.service.js';

type HomeConfigValue = {
  welcomePhotoKey: string;
  ctaPhotoKey: string;
  heroSlides: Array<{ name: Localized; photoKey: string }>;
  homeActivities: string[];
  homeGallery: string[];
  journeyChangeAt: string;
  journeyStops: Array<{
    destination: string;
    photoKey: string;
    note: Localized;
  }>;
};

type SiteConfigRow = {
  key: string;
  value: unknown;
  updatedAt: Date;
};

function pickInOrder<T>(items: T[], ids: string[], getId: (item: T) => string) {
  return ids.flatMap((id) => items.find((item) => getId(item) === id) ?? []);
}

@Injectable()
export class HomeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly photos: PhotoResolverService,
    private readonly destinations: DestinationsService,
    private readonly tours: ToursService,
    private readonly vehicles: VehiclesService,
    private readonly hotels: HotelsService,
    private readonly activities: ActivitiesService,
    private readonly gallery: GalleryService,
    private readonly testimonials: TestimonialsService,
  ) {}

  async getConfig(key: string): Promise<{ key: string; value: unknown }> {
    const { rows } = await this.prisma.query<SiteConfigRow>(
      `SELECT "key", "value", "updatedAt" FROM "SiteConfig" WHERE "key" = $1`,
      [key],
    );
    const row = rows[0];
    if (!row) throw new NotFoundException(`Config "${key}" not found`);
    return { key: row.key, value: row.value };
  }

  async upsertConfig(
    key: string,
    body: unknown,
  ): Promise<{ key: string; value: unknown }> {
    const data = requireObject(body);
    const { rows } = await this.prisma.query<SiteConfigRow>(
      `INSERT INTO "SiteConfig" ("key", "value", "updatedAt")
       VALUES ($1, $2::json, now())
       ON CONFLICT ("key") DO UPDATE SET
         "value" = EXCLUDED."value",
         "updatedAt" = now()
       RETURNING "key", "value", "updatedAt"`,
      [key, JSON.stringify(data)],
    );
    return { key: rows[0]!.key, value: rows[0]!.value };
  }

  async getHome() {
    const [
      homeCfgRes,
      allDestinations,
      allTours,
      allActivities,
      allVehicles,
      allHotels,
      allTestimonials,
      allGallery,
      allPhotos,
    ] = await Promise.all([
      this.getConfig('home'),
      this.destinations.findAll(),
      this.tours.findAll({ status: 'published' }),
      this.activities.findAll(),
      this.vehicles.findAll(),
      this.hotels.findAll(),
      this.testimonials.findAll(),
      this.gallery.findAll(),
      this.photos.getPhotoMap(),
    ]);

    const cfg = homeCfgRes.value as HomeConfigValue;

    const serviceEntries = [
      ['nepalTours', '/nepal-tours', 'patan'],
      ['trekking', '/trekking', 'everestTrail'],
      ['sightseeing', '/sightseeing', 'swayambhu'],
      ['activities', '/activities', 'paragliding'],
      ['vehicles', '/vehicle-rental', 'jeep'],
      ['transfers', '/airport-transfers', 'airport'],
      ['hotels', '/hotels', 'stayLakeside'],
      ['corporate', '/corporate-tours', 'phewa'],
    ] as const;

    const services = serviceEntries.map(([key, href, photoKey]) => ({
      key,
      href,
      photo: this.photos.resolve(allPhotos, photoKey),
    }));

    const stops = (cfg.journeyStops ?? []).flatMap(
      ({ destination, photoKey, note }) => {
        const place = allDestinations.find((d) => d.slug === destination);
        if (!place) return [];
        return {
          name: place.name,
          altitude: place.altitude,
          photo: this.photos.resolve(allPhotos, photoKey),
          note,
        };
      },
    );
    const changeAt = (cfg.journeyStops ?? []).findIndex(
      (s) => s.destination === cfg.journeyChangeAt,
    );

    const featuredTours = allTours.filter((t) => t.featured);

    return {
      journey: { stops, changeAt },
      slides: (cfg.heroSlides ?? []).map((s) => ({
        name: s.name,
        photo: this.photos.resolve(allPhotos, s.photoKey),
      })),
      welcomePhoto: this.photos.resolve(allPhotos, cfg.welcomePhotoKey),
      ctaPhoto: this.photos.resolve(allPhotos, cfg.ctaPhotoKey),
      services,
      popularTours: featuredTours.length > 0 ? featuredTours : allTours.slice(0, 4),
      destinations: allDestinations,
      treks: allTours.filter((t) => t.category === 'trekking'),
      activities: [
        ...pickInOrder(
          allActivities,
          cfg.homeActivities ?? [],
          (a) => a.slug,
        ),
        ...allActivities.filter(
          (a) => !(cfg.homeActivities ?? []).includes(a.slug),
        ),
      ],
      vehicles: allVehicles,
      sightseeing: allTours.filter((t) => t.category === 'sightseeing'),
      hotels: allHotels,
      testimonials: allTestimonials,
      gallery: pickInOrder(allGallery, cfg.homeGallery ?? [], (g) => g.id),
    };
  }
}
