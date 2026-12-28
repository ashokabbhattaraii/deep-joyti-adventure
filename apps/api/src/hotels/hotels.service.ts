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

type HotelRow = {
  id: number;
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
  photoKey: string;
  sortOrder: number;
};

export type HotelDto = Omit<HotelRow, 'id' | 'sortOrder'> & {
  photo: PhotoDto;
};

@Injectable()
export class HotelsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly photos: PhotoResolverService,
  ) {}

  private map(row: HotelRow, photoMap: Map<string, PhotoDto>): HotelDto {
    return {
      slug: row.slug,
      name: row.name,
      location: row.location,
      type: row.type,
      rooms: row.rooms,
      amenities: row.amenities,
      pricePerNightNpr: row.pricePerNightNpr,
      sample: row.sample,
      description: row.description,
      checkIn: row.checkIn,
      checkOut: row.checkOut,
      photoKey: row.photoKey,
      photo: this.photos.resolve(photoMap, row.photoKey),
    };
  }

  async findAll(): Promise<HotelDto[]> {
    const { rows } = await this.prisma.query<HotelRow>(
      `SELECT * FROM "Hotel" ORDER BY "sortOrder" ASC, "id" ASC`,
    );
    const photoMap = await this.photos.getPhotoMap(rows.map((r) => r.photoKey));
    return rows.map((r) => this.map(r, photoMap));
  }

  async findOne(slug: string): Promise<HotelDto> {
    const { rows } = await this.prisma.query<HotelRow>(
      `SELECT * FROM "Hotel" WHERE "slug" = $1`,
      [slug],
    );
    const row = rows[0];
    if (!row) throw new NotFoundException(`Hotel "${slug}" not found`);
    const photoMap = await this.photos.getPhotoMap([row.photoKey]);
    return this.map(row, photoMap);
  }

  async create(body: unknown): Promise<HotelDto> {
    const d = requireObject(body);
    const slug = requireString(d, 'slug');
    const name = requireLocalized(d, 'name');
    const location = requireLocalized(d, 'location');
    const type = requireLocalized(d, 'type');
    const rooms = requireLocalized<string[]>(d, 'rooms');
    const amenities = requireLocalized<string[]>(d, 'amenities');
    const pricePerNightNpr = optionalNullableNumber(d, 'pricePerNightNpr') ?? null;
    const sample = optionalBoolean(d, 'sample') ?? false;
    const description = requireLocalized(d, 'description');
    const checkIn = requireString(d, 'checkIn');
    const checkOut = requireString(d, 'checkOut');
    const photoKey = requireString(d, 'photoKey');
    const sortOrder = 'sortOrder' in d ? requireNumber(d, 'sortOrder') : 0;

    try {
      const { rows } = await this.prisma.query<HotelRow>(
        `INSERT INTO "Hotel" (
           "slug", "name", "location", "type", "rooms", "amenities",
           "pricePerNightNpr", "sample", "description", "checkIn", "checkOut",
           "photoKey", "sortOrder", "updatedAt"
         ) VALUES (
           $1, $2::json, $3::json, $4::json, $5::json, $6::json,
           $7, $8, $9::json, $10, $11,
           $12, $13, now()
         )
         RETURNING *`,
        [
          slug,
          JSON.stringify(name),
          JSON.stringify(location),
          JSON.stringify(type),
          JSON.stringify(rooms),
          JSON.stringify(amenities),
          pricePerNightNpr,
          sample,
          JSON.stringify(description),
          checkIn,
          checkOut,
          photoKey,
          sortOrder,
        ],
      );
      const row = rows[0]!;
      const photoMap = await this.photos.getPhotoMap([row.photoKey]);
      return this.map(row, photoMap);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictException(`Hotel "${slug}" already exists`);
      }
      throw err;
    }
  }

  async update(slug: string, body: unknown): Promise<HotelDto> {
    const existing = await this.prisma.query<HotelRow>(
      `SELECT * FROM "Hotel" WHERE "slug" = $1`,
      [slug],
    );
    const cur = existing.rows[0];
    if (!cur) throw new NotFoundException(`Hotel "${slug}" not found`);

    const d = requireObject(body);
    const name = 'name' in d ? requireLocalized(d, 'name') : cur.name;
    const location = 'location' in d ? requireLocalized(d, 'location') : cur.location;
    const type = 'type' in d ? requireLocalized(d, 'type') : cur.type;
    const rooms = 'rooms' in d ? requireLocalized<string[]>(d, 'rooms') : cur.rooms;
    const amenities =
      'amenities' in d ? requireLocalized<string[]>(d, 'amenities') : cur.amenities;
    const pricePerNightNpr =
      'pricePerNightNpr' in d
        ? optionalNullableNumber(d, 'pricePerNightNpr') ?? null
        : cur.pricePerNightNpr;
    const sample = 'sample' in d ? optionalBoolean(d, 'sample') ?? cur.sample : cur.sample;
    const description =
      'description' in d ? requireLocalized(d, 'description') : cur.description;
    const checkIn = 'checkIn' in d ? requireString(d, 'checkIn') : cur.checkIn;
    const checkOut = 'checkOut' in d ? requireString(d, 'checkOut') : cur.checkOut;
    const photoKey = 'photoKey' in d ? requireString(d, 'photoKey') : cur.photoKey;
    const sortOrder = 'sortOrder' in d ? requireNumber(d, 'sortOrder') : cur.sortOrder;

    const { rows } = await this.prisma.query<HotelRow>(
      `UPDATE "Hotel"
       SET "name" = $2::json, "location" = $3::json, "type" = $4::json,
           "rooms" = $5::json, "amenities" = $6::json,
           "pricePerNightNpr" = $7, "sample" = $8, "description" = $9::json,
           "checkIn" = $10, "checkOut" = $11, "photoKey" = $12,
           "sortOrder" = $13, "updatedAt" = now()
       WHERE "slug" = $1
       RETURNING *`,
      [
        slug,
        JSON.stringify(name),
        JSON.stringify(location),
        JSON.stringify(type),
        JSON.stringify(rooms),
        JSON.stringify(amenities),
        pricePerNightNpr,
        sample,
        JSON.stringify(description),
        checkIn,
        checkOut,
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
      `DELETE FROM "Hotel" WHERE "slug" = $1`,
      [slug],
    );
    if (!rowCount) throw new NotFoundException(`Hotel "${slug}" not found`);
    return { deleted: true, slug };
  }
}
