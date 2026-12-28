import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { PhotoResolverService } from '../common/photo-resolver.service.js';
import {
  isUniqueViolation,
  optionalBoolean,
  optionalNullableNumber,
  requireLocalized,
  requireNumber,
  requireObject,
  requireString,
  type Localized,
  type PhotoDto,
} from '../common/validation.js';

type VehicleRow = {
  id: number;
  slug: string;
  name: Localized;
  passengers: number;
  luggage: number;
  pricePerDayNpr: number | null;
  sample: boolean;
  availability: string;
  description: Localized;
  features: Localized<string[]>;
  bestFor: Localized;
  photoKey: string;
  sortOrder: number;
};

export type VehicleDto = Omit<VehicleRow, 'id' | 'sortOrder'> & {
  photo: PhotoDto;
};

@Injectable()
export class VehiclesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly photos: PhotoResolverService,
  ) {}

  private map(row: VehicleRow, photoMap: Map<string, PhotoDto>): VehicleDto {
    return {
      slug: row.slug,
      name: row.name,
      passengers: row.passengers,
      luggage: row.luggage,
      pricePerDayNpr: row.pricePerDayNpr,
      sample: row.sample,
      availability: row.availability,
      description: row.description,
      features: row.features,
      bestFor: row.bestFor,
      photoKey: row.photoKey,
      photo: this.photos.resolve(photoMap, row.photoKey),
    };
  }

  async findAll(): Promise<VehicleDto[]> {
    const { rows } = await this.prisma.query<VehicleRow>(
      `SELECT * FROM "Vehicle" ORDER BY "sortOrder" ASC, "passengers" ASC`,
    );
    const photoMap = await this.photos.getPhotoMap(rows.map((r) => r.photoKey));
    return rows.map((r) => this.map(r, photoMap));
  }

  async findOne(slug: string): Promise<VehicleDto> {
    const { rows } = await this.prisma.query<VehicleRow>(
      `SELECT * FROM "Vehicle" WHERE "slug" = $1`,
      [slug],
    );
    const row = rows[0];
    if (!row) throw new NotFoundException(`Vehicle "${slug}" not found`);
    const photoMap = await this.photos.getPhotoMap([row.photoKey]);
    return this.map(row, photoMap);
  }

  async create(body: unknown): Promise<VehicleDto> {
    const d = requireObject(body);
    const slug = requireString(d, 'slug');
    const name = requireLocalized(d, 'name');
    const passengers = requireNumber(d, 'passengers');
    const luggage = requireNumber(d, 'luggage');
    const pricePerDayNpr = optionalNullableNumber(d, 'pricePerDayNpr') ?? null;
    const sample = optionalBoolean(d, 'sample') ?? false;
    const availability =
      'availability' in d ? requireString(d, 'availability') : 'onRequest';
    const description = requireLocalized(d, 'description');
    const features = requireLocalized<string[]>(d, 'features');
    const bestFor = requireLocalized(d, 'bestFor');
    const photoKey = requireString(d, 'photoKey');
    const sortOrder = 'sortOrder' in d ? requireNumber(d, 'sortOrder') : 0;

    try {
      const { rows } = await this.prisma.query<VehicleRow>(
        `INSERT INTO "Vehicle" (
           "slug", "name", "passengers", "luggage", "pricePerDayNpr",
           "sample", "availability", "description", "features", "bestFor",
           "photoKey", "sortOrder", "updatedAt"
         ) VALUES (
           $1, $2::json, $3, $4, $5,
           $6, $7, $8::json, $9::json, $10::json,
           $11, $12, now()
         )
         RETURNING *`,
        [
          slug,
          JSON.stringify(name),
          passengers,
          luggage,
          pricePerDayNpr,
          sample,
          availability,
          JSON.stringify(description),
          JSON.stringify(features),
          JSON.stringify(bestFor),
          photoKey,
          sortOrder,
        ],
      );
      const row = rows[0]!;
      const photoMap = await this.photos.getPhotoMap([row.photoKey]);
      return this.map(row, photoMap);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictException(`Vehicle "${slug}" already exists`);
      }
      throw err;
    }
  }

  async update(slug: string, body: unknown): Promise<VehicleDto> {
    const existing = await this.prisma.query<VehicleRow>(
      `SELECT * FROM "Vehicle" WHERE "slug" = $1`,
      [slug],
    );
    const cur = existing.rows[0];
    if (!cur) throw new NotFoundException(`Vehicle "${slug}" not found`);

    const d = requireObject(body);
    const name = 'name' in d ? requireLocalized(d, 'name') : cur.name;
    const passengers =
      'passengers' in d ? requireNumber(d, 'passengers') : cur.passengers;
    const luggage = 'luggage' in d ? requireNumber(d, 'luggage') : cur.luggage;
    const pricePerDayNpr =
      'pricePerDayNpr' in d
        ? optionalNullableNumber(d, 'pricePerDayNpr') ?? null
        : cur.pricePerDayNpr;
    const sample = 'sample' in d ? optionalBoolean(d, 'sample') ?? cur.sample : cur.sample;
    const availability =
      'availability' in d ? requireString(d, 'availability') : cur.availability;
    const description =
      'description' in d ? requireLocalized(d, 'description') : cur.description;
    const features =
      'features' in d ? requireLocalized<string[]>(d, 'features') : cur.features;
    const bestFor = 'bestFor' in d ? requireLocalized(d, 'bestFor') : cur.bestFor;
    const photoKey = 'photoKey' in d ? requireString(d, 'photoKey') : cur.photoKey;
    const sortOrder = 'sortOrder' in d ? requireNumber(d, 'sortOrder') : cur.sortOrder;

    const { rows } = await this.prisma.query<VehicleRow>(
      `UPDATE "Vehicle"
       SET "name" = $2::json, "passengers" = $3, "luggage" = $4,
           "pricePerDayNpr" = $5, "sample" = $6, "availability" = $7,
           "description" = $8::json, "features" = $9::json, "bestFor" = $10::json,
           "photoKey" = $11, "sortOrder" = $12, "updatedAt" = now()
       WHERE "slug" = $1
       RETURNING *`,
      [
        slug,
        JSON.stringify(name),
        passengers,
        luggage,
        pricePerDayNpr,
        sample,
        availability,
        JSON.stringify(description),
        JSON.stringify(features),
        JSON.stringify(bestFor),
        photoKey,
        sortOrder,
      ],
    );
    const row = rows[0]!;
    const photoMap = await this.photos.getPhotoMap([row.photoKey]);
    return this.map(row, photoMap);
  }

  async remove(slug: string): Promise<{ deleted: true; slug: string }> {
    const { rowCount } = await this.prisma.query(
      `DELETE FROM "Vehicle" WHERE "slug" = $1`,
      [slug],
    );
    if (!rowCount) throw new NotFoundException(`Vehicle "${slug}" not found`);
    return { deleted: true, slug };
  }
}
