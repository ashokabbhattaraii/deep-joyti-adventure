import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { PhotoResolverService } from '../common/photo-resolver.service.js';
import {
  buildPaginatedResponse,
  type PaginatedResponse,
  type PaginationParams,
} from '../common/pagination.util.js';
import {
  isUniqueViolation,
  optionalBoolean,
  optionalNullableNumber,
  optionalString,
  requireLocalized,
  requireNumber,
  requireObject,
  requireString,
  requireStringArray,
  type Localized,
  type PhotoDto,
} from '../common/validation.js';

type ItineraryDay = {
  day: string;
  title: Localized;
  detail?: Localized;
  altitude?: number;
};

export type TourStatus = 'published' | 'draft';

function parseTourStatus(
  value: unknown,
  fallback: TourStatus = 'published',
): TourStatus {
  return value === 'draft' || value === 'published' ? value : fallback;
}

type TourRow = {
  id: number;
  slug: string;
  category: string;
  destinations: string[];
  place: Localized;
  title: Localized;
  summary: Localized;
  description: Localized;
  days: number;
  priceNpr: number | null;
  sample: boolean;
  featured: boolean;
  status: TourStatus;
  difficulty: string | null;
  groupSizeMin: number;
  groupSizeMax: number;
  season: Localized;
  highlights: Localized<string[]>;
  included: Localized<string[]>;
  excluded: Localized<string[]>;
  itinerary: ItineraryDay[];
  accommodation: Localized;
  transport: Localized;
  photoKey: string;
  galleryKeys: string[];
  sortOrder: number;
};

export type TourDto = {
  slug: string;
  category: string;
  destinations: string[];
  place: Localized;
  title: Localized;
  summary: Localized;
  description: Localized;
  days: number;
  priceNpr: number | null;
  sample: boolean;
  featured: boolean;
  status: TourStatus;
  difficulty?: string;
  groupSize: { min: number; max: number };
  season: Localized;
  highlights: Localized<string[]>;
  included: Localized<string[]>;
  excluded: Localized<string[]>;
  itinerary: ItineraryDay[];
  accommodation: Localized;
  transport: Localized;
  photoKey: string;
  galleryKeys: string[];
  photo: PhotoDto;
  gallery: PhotoDto[];
};

export type TourFilter = {
  category?: string;
  destination?: string;
  featured?: boolean;
  status?: TourStatus;
};

@Injectable()
export class ToursService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly photos: PhotoResolverService,
  ) {}

  private map(row: TourRow, photoMap: Map<string, PhotoDto>): TourDto {
    return {
      slug: row.slug,
      category: row.category,
      destinations: row.destinations,
      place: row.place,
      title: row.title,
      summary: row.summary,
      description: row.description,
      days: row.days,
      priceNpr: row.priceNpr,
      sample: row.sample,
      featured: row.featured,
      status: parseTourStatus(row.status, 'published'),
      ...(row.difficulty ? { difficulty: row.difficulty } : {}),
      groupSize: { min: row.groupSizeMin, max: row.groupSizeMax },
      season: row.season,
      highlights: row.highlights,
      included: row.included,
      excluded: row.excluded,
      itinerary: row.itinerary,
      accommodation: row.accommodation,
      transport: row.transport,
      photoKey: row.photoKey,
      galleryKeys: row.galleryKeys,
      photo: this.photos.resolve(photoMap, row.photoKey),
      gallery: row.galleryKeys.map((k) => this.photos.resolve(photoMap, k)),
    };
  }

  private buildWhereClause(filter: TourFilter): {
    where: string;
    params: unknown[];
  } {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.category) {
      params.push(filter.category);
      conditions.push(`"category" = $${params.length}`);
    }
    if (filter.destination) {
      params.push(filter.destination);
      conditions.push(`$${params.length} = ANY("destinations")`);
    }
    if (filter.featured !== undefined) {
      params.push(filter.featured);
      conditions.push(`"featured" = $${params.length}`);
    }
    if (filter.status) {
      params.push(filter.status);
      conditions.push(`"status" = $${params.length}`);
    }

    return {
      where: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
      params,
    };
  }

  async findAll(filter: TourFilter = {}): Promise<TourDto[]> {
    const { where, params } = this.buildWhereClause(filter);
    const { rows } = await this.prisma.query<TourRow>(
      `SELECT * FROM "Tour" ${where} ORDER BY "sortOrder" ASC, "id" ASC`,
      params,
    );
    const keys = rows.flatMap((r) => [r.photoKey, ...r.galleryKeys]);
    const photoMap = await this.photos.getPhotoMap(keys);
    return rows.map((r) => this.map(r, photoMap));
  }

  async findPaginated(
    filter: TourFilter,
    pagination: PaginationParams,
  ): Promise<PaginatedResponse<TourDto>> {
    const { where, params } = this.buildWhereClause(filter);
    const limitIdx = params.length + 1;
    const offsetIdx = params.length + 2;

    const [countRes, dataRes] = await Promise.all([
      this.prisma.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM "Tour" ${where}`,
        params,
      ),
      this.prisma.query<TourRow>(
        `SELECT * FROM "Tour" ${where} ORDER BY "sortOrder" ASC, "id" ASC LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
        [...params, pagination.limit, pagination.offset],
      ),
    ]);

    const total = Number(countRes.rows[0]?.count ?? 0);
    const keys = dataRes.rows.flatMap((r) => [r.photoKey, ...r.galleryKeys]);
    const photoMap = await this.photos.getPhotoMap(keys);
    return buildPaginatedResponse(
      dataRes.rows.map((r) => this.map(r, photoMap)),
      total,
      pagination,
    );
  }

  async findOne(slug: string, includeDraft = false): Promise<TourDto> {
    const { rows } = await this.prisma.query<TourRow>(
      includeDraft
        ? `SELECT * FROM "Tour" WHERE "slug" = $1`
        : `SELECT * FROM "Tour" WHERE "slug" = $1 AND "status" = 'published'`,
      [slug],
    );
    const row = rows[0];
    if (!row) throw new NotFoundException(`Tour "${slug}" not found`);
    const photoMap = await this.photos.getPhotoMap([row.photoKey, ...row.galleryKeys]);
    return this.map(row, photoMap);
  }

  async findRelated(slug: string, limit = 3): Promise<TourDto[]> {
    const current = await this.prisma.query<{ category: string }>(
      `SELECT "category" FROM "Tour" WHERE "slug" = $1 AND "status" = 'published'`,
      [slug],
    );
    const row = current.rows[0];
    if (!row) return [];

    const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.min(limit, 12) : 3;
    const { rows } = await this.prisma.query<TourRow>(
      `SELECT * FROM "Tour"
       WHERE "slug" <> $1 AND "status" = 'published'
       ORDER BY CASE WHEN "category" = $2 THEN 0 ELSE 1 END, "sortOrder" ASC, "id" ASC
       LIMIT $3`,
      [slug, row.category, safeLimit],
    );
    const keys = rows.flatMap((r) => [r.photoKey, ...r.galleryKeys]);
    const photoMap = await this.photos.getPhotoMap(keys);
    return rows.map((r) => this.map(r, photoMap));
  }

  async create(body: unknown): Promise<TourDto> {
    const d = requireObject(body);
    const slug = requireString(d, 'slug');
    const category = requireString(d, 'category');
    const destinations = 'destinations' in d ? requireStringArray(d, 'destinations') : [];
    const place = requireLocalized(d, 'place');
    const title = requireLocalized(d, 'title');
    const summary = requireLocalized(d, 'summary');
    const description = requireLocalized(d, 'description');
    const days = requireNumber(d, 'days');
    const priceNpr = optionalNullableNumber(d, 'priceNpr') ?? null;
    const sample = optionalBoolean(d, 'sample') ?? false;
    const featured = optionalBoolean(d, 'featured') ?? false;
    const status = parseTourStatus(d['status'], 'published');
    const difficulty = optionalString(d, 'difficulty') ?? null;
    const groupSize = (d.groupSize as { min?: number; max?: number } | undefined) ?? {};
    const groupSizeMin =
      typeof groupSize.min === 'number' && Number.isFinite(groupSize.min)
        ? Math.max(1, Math.trunc(groupSize.min))
        : 1;
    const groupSizeMax = Math.max(
      groupSizeMin,
      typeof groupSize.max === 'number' && Number.isFinite(groupSize.max)
        ? Math.max(1, Math.trunc(groupSize.max))
        : 12,
    );
    const season = requireLocalized(d, 'season');
    const highlights = requireLocalized<string[]>(d, 'highlights');
    const included = requireLocalized<string[]>(d, 'included');
    const excluded = requireLocalized<string[]>(d, 'excluded');
    const itinerary = Array.isArray(d.itinerary) ? d.itinerary : [];
    const accommodation = requireLocalized(d, 'accommodation');
    const transport = requireLocalized(d, 'transport');
    const photoKey = requireString(d, 'photoKey');
    const galleryKeys =
      'galleryKeys' in d ? requireStringArray(d, 'galleryKeys') : [photoKey];
    const sortOrder = 'sortOrder' in d ? requireNumber(d, 'sortOrder') : 0;

    try {
      const { rows } = await this.prisma.query<TourRow>(
        `INSERT INTO "Tour" (
           "slug", "category", "destinations", "place", "title", "summary",
           "description", "days", "priceNpr", "sample", "featured", "status", "difficulty",
           "groupSizeMin", "groupSizeMax", "season", "highlights", "included",
           "excluded", "itinerary", "accommodation", "transport",
           "photoKey", "galleryKeys", "sortOrder", "updatedAt"
         ) VALUES (
           $1, $2, $3::text[], $4::json, $5::json, $6::json,
           $7::json, $8, $9, $10, $11, $12, $13,
           $14, $15, $16::json, $17::json, $18::json,
           $19::json, $20::json, $21::json, $22::json,
           $23, $24::text[], $25, now()
         )
         RETURNING *`,
        [
          slug,
          category,
          destinations,
          JSON.stringify(place),
          JSON.stringify(title),
          JSON.stringify(summary),
          JSON.stringify(description),
          days,
          priceNpr,
          sample,
          featured,
          status,
          difficulty,
          groupSizeMin,
          groupSizeMax,
          JSON.stringify(season),
          JSON.stringify(highlights),
          JSON.stringify(included),
          JSON.stringify(excluded),
          JSON.stringify(itinerary),
          JSON.stringify(accommodation),
          JSON.stringify(transport),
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
        throw new ConflictException(`Tour "${slug}" already exists`);
      }
      throw err;
    }
  }

  async update(slug: string, body: unknown): Promise<TourDto> {
    const existing = await this.prisma.query<TourRow>(
      `SELECT * FROM "Tour" WHERE "slug" = $1`,
      [slug],
    );
    const cur = existing.rows[0];
    if (!cur) throw new NotFoundException(`Tour "${slug}" not found`);

    const d = requireObject(body);
    const groupSize = (d.groupSize as { min?: number; max?: number } | undefined) ?? undefined;
    const category = 'category' in d ? requireString(d, 'category') : cur.category;
    const destinations =
      'destinations' in d ? requireStringArray(d, 'destinations') : cur.destinations;
    const place = 'place' in d ? requireLocalized(d, 'place') : cur.place;
    const title = 'title' in d ? requireLocalized(d, 'title') : cur.title;
    const summary = 'summary' in d ? requireLocalized(d, 'summary') : cur.summary;
    const description =
      'description' in d ? requireLocalized(d, 'description') : cur.description;
    const days = 'days' in d ? requireNumber(d, 'days') : cur.days;
    const priceNpr =
      'priceNpr' in d ? optionalNullableNumber(d, 'priceNpr') ?? null : cur.priceNpr;
    const sample = 'sample' in d ? optionalBoolean(d, 'sample') ?? cur.sample : cur.sample;
    const featured =
      'featured' in d ? optionalBoolean(d, 'featured') ?? cur.featured : cur.featured;
    const status =
      'status' in d ? parseTourStatus(d['status'], cur.status) : parseTourStatus(cur.status, 'published');
    const difficulty =
      'difficulty' in d ? optionalString(d, 'difficulty') ?? null : cur.difficulty;
    const groupSizeMin =
      typeof groupSize?.min === 'number' && Number.isFinite(groupSize.min)
        ? Math.max(1, Math.trunc(groupSize.min))
        : cur.groupSizeMin;
    const groupSizeMax = Math.max(
      groupSizeMin,
      typeof groupSize?.max === 'number' && Number.isFinite(groupSize.max)
        ? Math.max(1, Math.trunc(groupSize.max))
        : cur.groupSizeMax,
    );
    const season = 'season' in d ? requireLocalized(d, 'season') : cur.season;
    const highlights =
      'highlights' in d
        ? requireLocalized<string[]>(d, 'highlights')
        : cur.highlights;
    const included =
      'included' in d ? requireLocalized<string[]>(d, 'included') : cur.included;
    const excluded =
      'excluded' in d ? requireLocalized<string[]>(d, 'excluded') : cur.excluded;
    const itinerary = Array.isArray(d.itinerary) ? d.itinerary : cur.itinerary;
    const accommodation =
      'accommodation' in d ? requireLocalized(d, 'accommodation') : cur.accommodation;
    const transport =
      'transport' in d ? requireLocalized(d, 'transport') : cur.transport;
    const photoKey = 'photoKey' in d ? requireString(d, 'photoKey') : cur.photoKey;
    const galleryKeys =
      'galleryKeys' in d ? requireStringArray(d, 'galleryKeys') : cur.galleryKeys;
    const sortOrder = 'sortOrder' in d ? requireNumber(d, 'sortOrder') : cur.sortOrder;

    const { rows } = await this.prisma.query<TourRow>(
      `UPDATE "Tour"
       SET "category" = $2, "destinations" = $3::text[], "place" = $4::json,
           "title" = $5::json, "summary" = $6::json, "description" = $7::json,
           "days" = $8, "priceNpr" = $9, "sample" = $10, "featured" = $11,
           "status" = $12, "difficulty" = $13, "groupSizeMin" = $14, "groupSizeMax" = $15,
           "season" = $16::json, "highlights" = $17::json, "included" = $18::json,
           "excluded" = $19::json, "itinerary" = $20::json,
           "accommodation" = $21::json, "transport" = $22::json,
           "photoKey" = $23, "galleryKeys" = $24::text[], "sortOrder" = $25,
           "updatedAt" = now()
       WHERE "slug" = $1
       RETURNING *`,
      [
        slug,
        category,
        destinations,
        JSON.stringify(place),
        JSON.stringify(title),
        JSON.stringify(summary),
        JSON.stringify(description),
        days,
        priceNpr,
        sample,
        featured,
        status,
        difficulty,
        groupSizeMin,
        groupSizeMax,
        JSON.stringify(season),
        JSON.stringify(highlights),
        JSON.stringify(included),
        JSON.stringify(excluded),
        JSON.stringify(itinerary),
        JSON.stringify(accommodation),
        JSON.stringify(transport),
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
      `DELETE FROM "Tour" WHERE "slug" = $1`,
      [slug],
    );
    if (!rowCount) throw new NotFoundException(`Tour "${slug}" not found`);
    return { deleted: true, slug };
  }
}
