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
  optionalString,
  requireLocalized,
  requireNumber,
  requireObject,
  requireString,
  type Localized,
  type PhotoDto,
} from '../common/validation.js';

type ActivityRow = {
  id: number;
  slug: string;
  name: Localized;
  location: Localized;
  duration: Localized;
  difficulty: string | null;
  priceNpr: number | null;
  sample: boolean;
  summary: Localized;
  goodToKnow: Localized<string[]>;
  photoKey: string;
  sortOrder: number;
};

export type ActivityDto = {
  slug: string;
  name: Localized;
  location: Localized;
  duration: Localized;
  difficulty?: string;
  priceNpr: number | null;
  sample: boolean;
  summary: Localized;
  goodToKnow: Localized<string[]>;
  photoKey: string;
  photo: PhotoDto;
};

@Injectable()
export class ActivitiesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly photos: PhotoResolverService,
  ) {}

  private map(row: ActivityRow, photoMap: Map<string, PhotoDto>): ActivityDto {
    return {
      slug: row.slug,
      name: row.name,
      location: row.location,
      duration: row.duration,
      ...(row.difficulty ? { difficulty: row.difficulty } : {}),
      priceNpr: row.priceNpr,
      sample: row.sample,
      summary: row.summary,
      goodToKnow: row.goodToKnow,
      photoKey: row.photoKey,
      photo: this.photos.resolve(photoMap, row.photoKey),
    };
  }

  async findAll(): Promise<ActivityDto[]> {
    const { rows } = await this.prisma.query<ActivityRow>(
      `SELECT * FROM "Activity" ORDER BY "sortOrder" ASC, "id" ASC`,
    );
    const photoMap = await this.photos.getPhotoMap(rows.map((r) => r.photoKey));
    return rows.map((r) => this.map(r, photoMap));
  }

  async findOne(slug: string): Promise<ActivityDto> {
    const { rows } = await this.prisma.query<ActivityRow>(
      `SELECT * FROM "Activity" WHERE "slug" = $1`,
      [slug],
    );
    const row = rows[0];
    if (!row) throw new NotFoundException(`Activity "${slug}" not found`);
    const photoMap = await this.photos.getPhotoMap([row.photoKey]);
    return this.map(row, photoMap);
  }

  async create(body: unknown): Promise<ActivityDto> {
    const d = requireObject(body);
    const slug = requireString(d, 'slug');
    const name = requireLocalized(d, 'name');
    const location = requireLocalized(d, 'location');
    const duration = requireLocalized(d, 'duration');
    const difficulty = optionalString(d, 'difficulty') ?? null;
    const priceNpr = optionalNullableNumber(d, 'priceNpr') ?? null;
    const sample = optionalBoolean(d, 'sample') ?? false;
    const summary = requireLocalized(d, 'summary');
    const goodToKnow = requireLocalized<string[]>(d, 'goodToKnow');
    const photoKey = requireString(d, 'photoKey');
    const sortOrder = 'sortOrder' in d ? requireNumber(d, 'sortOrder') : 0;

    try {
      const { rows } = await this.prisma.query<ActivityRow>(
        `INSERT INTO "Activity" (
           "slug", "name", "location", "duration", "difficulty",
           "priceNpr", "sample", "summary", "goodToKnow",
           "photoKey", "sortOrder", "updatedAt"
         ) VALUES (
           $1, $2::json, $3::json, $4::json, $5,
           $6, $7, $8::json, $9::json,
           $10, $11, now()
         )
         RETURNING *`,
        [
          slug,
          JSON.stringify(name),
          JSON.stringify(location),
          JSON.stringify(duration),
          difficulty,
          priceNpr,
          sample,
          JSON.stringify(summary),
          JSON.stringify(goodToKnow),
          photoKey,
          sortOrder,
        ],
      );
      const row = rows[0]!;
      const photoMap = await this.photos.getPhotoMap([row.photoKey]);
      return this.map(row, photoMap);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictException(`Activity "${slug}" already exists`);
      }
      throw err;
    }
  }

  async update(slug: string, body: unknown): Promise<ActivityDto> {
    const existing = await this.prisma.query<ActivityRow>(
      `SELECT * FROM "Activity" WHERE "slug" = $1`,
      [slug],
    );
    const cur = existing.rows[0];
    if (!cur) throw new NotFoundException(`Activity "${slug}" not found`);

    const d = requireObject(body);
    const name = 'name' in d ? requireLocalized(d, 'name') : cur.name;
    const location = 'location' in d ? requireLocalized(d, 'location') : cur.location;
    const duration = 'duration' in d ? requireLocalized(d, 'duration') : cur.duration;
    const difficulty =
      'difficulty' in d ? optionalString(d, 'difficulty') ?? null : cur.difficulty;
    const priceNpr =
      'priceNpr' in d ? optionalNullableNumber(d, 'priceNpr') ?? null : cur.priceNpr;
    const sample = 'sample' in d ? optionalBoolean(d, 'sample') ?? cur.sample : cur.sample;
    const summary = 'summary' in d ? requireLocalized(d, 'summary') : cur.summary;
    const goodToKnow =
      'goodToKnow' in d
        ? requireLocalized<string[]>(d, 'goodToKnow')
        : cur.goodToKnow;
    const photoKey = 'photoKey' in d ? requireString(d, 'photoKey') : cur.photoKey;
    const sortOrder = 'sortOrder' in d ? requireNumber(d, 'sortOrder') : cur.sortOrder;

    const { rows } = await this.prisma.query<ActivityRow>(
      `UPDATE "Activity"
       SET "name" = $2::json, "location" = $3::json, "duration" = $4::json,
           "difficulty" = $5, "priceNpr" = $6, "sample" = $7,
           "summary" = $8::json, "goodToKnow" = $9::json,
           "photoKey" = $10, "sortOrder" = $11, "updatedAt" = now()
       WHERE "slug" = $1
       RETURNING *`,
      [
        slug,
        JSON.stringify(name),
        JSON.stringify(location),
        JSON.stringify(duration),
        difficulty,
        priceNpr,
        sample,
        JSON.stringify(summary),
        JSON.stringify(goodToKnow),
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
      `DELETE FROM "Activity" WHERE "slug" = $1`,
      [slug],
    );
    if (!rowCount) throw new NotFoundException(`Activity "${slug}" not found`);
    return { deleted: true, slug };
  }
}
