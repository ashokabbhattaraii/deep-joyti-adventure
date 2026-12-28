import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { PhotoResolverService } from '../common/photo-resolver.service.js';
import {
  isUniqueViolation,
  requireLocalized,
  requireNumber,
  requireObject,
  requireString,
  requireStringArray,
  type Localized,
  type PhotoDto,
} from '../common/validation.js';

type DestinationRow = {
  id: number;
  slug: string;
  name: Localized;
  region: Localized;
  altitude: number;
  altitudePoint: Localized;
  bestSeason: Localized;
  gettingThere: Localized;
  summary: Localized;
  description: Localized;
  highlights: Localized<string[]>;
  photoKey: string;
  galleryKeys: string[];
  sortOrder: number;
};

export type DestinationDto = {
  slug: string;
  name: Localized;
  region: Localized;
  altitude: number;
  altitudePoint: Localized;
  bestSeason: Localized;
  gettingThere: Localized;
  summary: Localized;
  description: Localized;
  highlights: Localized<string[]>;
  photoKey: string;
  galleryKeys: string[];
  photo: PhotoDto;
  gallery: PhotoDto[];
};

@Injectable()
export class DestinationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly photos: PhotoResolverService,
  ) {}

  private map(row: DestinationRow, photoMap: Map<string, PhotoDto>): DestinationDto {
    return {
      slug: row.slug,
      name: row.name,
      region: row.region,
      altitude: row.altitude,
      altitudePoint: row.altitudePoint,
      bestSeason: row.bestSeason,
      gettingThere: row.gettingThere,
      summary: row.summary,
      description: row.description,
      highlights: row.highlights,
      photoKey: row.photoKey,
      galleryKeys: row.galleryKeys,
      photo: this.photos.resolve(photoMap, row.photoKey),
      gallery: row.galleryKeys.map((k) => this.photos.resolve(photoMap, k)),
    };
  }

  async findAll(): Promise<DestinationDto[]> {
    const { rows } = await this.prisma.query<DestinationRow>(
      `SELECT * FROM "Destination" ORDER BY "sortOrder" ASC, "altitude" ASC`,
    );
    const keys = rows.flatMap((r) => [r.photoKey, ...r.galleryKeys]);
    const photoMap = await this.photos.getPhotoMap(keys);
    return rows.map((r) => this.map(r, photoMap));
  }

  async findOne(slug: string): Promise<DestinationDto> {
    const { rows } = await this.prisma.query<DestinationRow>(
      `SELECT * FROM "Destination" WHERE "slug" = $1`,
      [slug],
    );
    const row = rows[0];
    if (!row) throw new NotFoundException(`Destination "${slug}" not found`);
    const photoMap = await this.photos.getPhotoMap([row.photoKey, ...row.galleryKeys]);
    return this.map(row, photoMap);
  }

  async create(body: unknown): Promise<DestinationDto> {
    const data = requireObject(body);
    const slug = requireString(data, 'slug');
    const name = requireLocalized(data, 'name');
    const region = requireLocalized(data, 'region');
    const altitude = requireNumber(data, 'altitude');
    const altitudePoint = requireLocalized(data, 'altitudePoint');
    const bestSeason = requireLocalized(data, 'bestSeason');
    const gettingThere = requireLocalized(data, 'gettingThere');
    const summary = requireLocalized(data, 'summary');
    const description = requireLocalized(data, 'description');
    const highlights = requireLocalized<string[]>(data, 'highlights');
    const photoKey = requireString(data, 'photoKey');
    const galleryKeys =
      'galleryKeys' in data ? requireStringArray(data, 'galleryKeys') : [photoKey];
    const sortOrder = 'sortOrder' in data ? requireNumber(data, 'sortOrder') : 0;

    try {
      const { rows } = await this.prisma.query<DestinationRow>(
        `INSERT INTO "Destination" (
           "slug", "name", "region", "altitude", "altitudePoint", "bestSeason",
           "gettingThere", "summary", "description", "highlights",
           "photoKey", "galleryKeys", "sortOrder", "updatedAt"
         ) VALUES (
           $1, $2::json, $3::json, $4, $5::json, $6::json,
           $7::json, $8::json, $9::json, $10::json,
           $11, $12::text[], $13, now()
         )
         RETURNING *`,
        [
          slug,
          JSON.stringify(name),
          JSON.stringify(region),
          altitude,
          JSON.stringify(altitudePoint),
          JSON.stringify(bestSeason),
          JSON.stringify(gettingThere),
          JSON.stringify(summary),
          JSON.stringify(description),
          JSON.stringify(highlights),
          photoKey,
          galleryKeys,
          sortOrder,
        ],
      );
      const row = rows[0]!;
      const photoMap = await this.photos.getPhotoMap([row.photoKey, ...row.galleryKeys]);
      return this.map(row, photoMap);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictException(`Destination "${slug}" already exists`);
      }
      throw err;
    }
  }

  async update(slug: string, body: unknown): Promise<DestinationDto> {
    const existing = await this.prisma.query<DestinationRow>(
      `SELECT * FROM "Destination" WHERE "slug" = $1`,
      [slug],
    );
    const cur = existing.rows[0];
    if (!cur) throw new NotFoundException(`Destination "${slug}" not found`);

    const d = requireObject(body);
    const name = 'name' in d ? requireLocalized(d, 'name') : cur.name;
    const region = 'region' in d ? requireLocalized(d, 'region') : cur.region;
    const altitude = 'altitude' in d ? requireNumber(d, 'altitude') : cur.altitude;
    const altitudePoint =
      'altitudePoint' in d ? requireLocalized(d, 'altitudePoint') : cur.altitudePoint;
    const bestSeason =
      'bestSeason' in d ? requireLocalized(d, 'bestSeason') : cur.bestSeason;
    const gettingThere =
      'gettingThere' in d ? requireLocalized(d, 'gettingThere') : cur.gettingThere;
    const summary = 'summary' in d ? requireLocalized(d, 'summary') : cur.summary;
    const description =
      'description' in d ? requireLocalized(d, 'description') : cur.description;
    const highlights =
      'highlights' in d
        ? requireLocalized<string[]>(d, 'highlights')
        : cur.highlights;
    const photoKey = 'photoKey' in d ? requireString(d, 'photoKey') : cur.photoKey;
    const galleryKeys =
      'galleryKeys' in d ? requireStringArray(d, 'galleryKeys') : cur.galleryKeys;
    const sortOrder = 'sortOrder' in d ? requireNumber(d, 'sortOrder') : cur.sortOrder;

    const { rows } = await this.prisma.query<DestinationRow>(
      `UPDATE "Destination"
       SET "name" = $2::json, "region" = $3::json, "altitude" = $4,
           "altitudePoint" = $5::json, "bestSeason" = $6::json,
           "gettingThere" = $7::json, "summary" = $8::json,
           "description" = $9::json, "highlights" = $10::json,
           "photoKey" = $11, "galleryKeys" = $12::text[], "sortOrder" = $13,
           "updatedAt" = now()
       WHERE "slug" = $1
       RETURNING *`,
      [
        slug,
        JSON.stringify(name),
        JSON.stringify(region),
        altitude,
        JSON.stringify(altitudePoint),
        JSON.stringify(bestSeason),
        JSON.stringify(gettingThere),
        JSON.stringify(summary),
        JSON.stringify(description),
        JSON.stringify(highlights),
        photoKey,
        galleryKeys,
        sortOrder,
      ],
    );
    const row = rows[0]!;
    const photoMap = await this.photos.getPhotoMap([row.photoKey, ...row.galleryKeys]);
    return this.map(row, photoMap);
  }

  async remove(slug: string): Promise<{ deleted: true; slug: string }> {
    const { rowCount } = await this.prisma.query(
      `DELETE FROM "Destination" WHERE "slug" = $1`,
      [slug],
    );
    if (!rowCount) throw new NotFoundException(`Destination "${slug}" not found`);
    return { deleted: true, slug };
  }
}
