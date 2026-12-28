import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  isUniqueViolation,
  requireLocalized,
  requireNumber,
  requireObject,
  requireString,
  type Localized,
} from '../common/validation.js';

export type TestimonialStatus = 'pending' | 'approved' | 'rejected';

const ALLOWED_STATUSES = new Set<TestimonialStatus>([
  'pending',
  'approved',
  'rejected',
]);

type TestimonialRow = {
  id: number;
  itemId: string;
  name: string;
  country: Localized;
  trip: Localized;
  quote: Localized;
  rating: number;
  status: TestimonialStatus;
  pinned: boolean;
  sortOrder: number;
  createdAt: Date;
};

export type TestimonialDto = {
  id: string;
  name: string;
  country: Localized;
  trip: Localized;
  quote: Localized;
  rating: number;
  status: TestimonialStatus;
  pinned: boolean;
  createdAt: string;
};

function clampRating(value: unknown, fallback = 5): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(1, Math.min(5, Math.round(value)));
}

function parseStatus(
  value: unknown,
  fallback: TestimonialStatus,
): TestimonialStatus {
  if (typeof value === 'string' && ALLOWED_STATUSES.has(value as TestimonialStatus)) {
    return value as TestimonialStatus;
  }
  return fallback;
}

@Injectable()
export class TestimonialsService {
  constructor(private readonly prisma: PrismaService) {}

  private map(row: TestimonialRow): TestimonialDto {
    return {
      id: row.itemId,
      name: row.name,
      country: row.country,
      trip: row.trip,
      quote: row.quote,
      rating: clampRating(row.rating, 5),
      status: parseStatus(row.status, 'approved'),
      pinned: Boolean(row.pinned),
      createdAt:
        row.createdAt instanceof Date
          ? row.createdAt.toISOString()
          : String(row.createdAt ?? ''),
    };
  }

  /** Public list: only admin-approved testimonials appear on the live site, pinned first. */
  async findApproved(): Promise<TestimonialDto[]> {
    const { rows } = await this.prisma.query<TestimonialRow>(
      `SELECT * FROM "Testimonial"
       WHERE "status" = 'approved'
       ORDER BY "pinned" DESC, "sortOrder" ASC, "id" DESC`,
    );
    return rows.map((r) => this.map(r));
  }

  /** Alias kept for internal callers such as HomeService. */
  async findAll(): Promise<TestimonialDto[]> {
    return this.findApproved();
  }

  /** Admin list: shows pending submissions first, then pinned approved reviews. */
  async findAllForAdmin(): Promise<TestimonialDto[]> {
    const { rows } = await this.prisma.query<TestimonialRow>(
      `SELECT * FROM "Testimonial"
       ORDER BY
         CASE "status"
           WHEN 'pending' THEN 0
           WHEN 'approved' THEN 1
           ELSE 2
         END ASC,
         "pinned" DESC,
         "sortOrder" ASC,
         "id" DESC`,
    );
    return rows.map((r) => this.map(r));
  }

  /** Public short review submission: always stored as 'pending' for moderation. */
  async submitPublic(body: unknown): Promise<{ ok: true; id: string }> {
    const d = requireObject(body);

    // Honeypot spam trap — pretend success without persisting.
    if (typeof d['website'] === 'string' && d['website'].trim().length > 0) {
      return { ok: true, id: 'submitted' };
    }

    const name = typeof d['name'] === 'string' ? d['name'].trim() : '';
    const countryText =
      typeof d['country'] === 'string' && d['country'].trim()
        ? d['country'].trim()
        : 'Traveller';
    const tripText =
      typeof d['trip'] === 'string' && d['trip'].trim()
        ? d['trip'].trim()
        : 'Nepal trip';
    const quoteText = typeof d['quote'] === 'string' ? d['quote'].trim() : '';

    if (name.length < 2 || name.length > 80) {
      throw new BadRequestException('Please enter your name (2–80 characters).');
    }
    if (quoteText.length < 8 || quoteText.length > 500) {
      throw new BadRequestException(
        'Please write a short review between 8 and 500 characters.',
      );
    }
    if (countryText.length > 80 || tripText.length > 100) {
      throw new BadRequestException('Country or trip name is too long.');
    }

    const rating = clampRating(Number(d['rating'] ?? 5), 5);
    const slugBase = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 24) || 'guest';
    const itemId = `rev-${slugBase}-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;

    const country: Localized = { en: countryText, ne: countryText };
    const trip: Localized = { en: tripText, ne: tripText };
    const quote: Localized = { en: quoteText, ne: quoteText };

    await this.prisma.query<TestimonialRow>(
      `INSERT INTO "Testimonial"
         ("itemId", "name", "country", "trip", "quote", "rating", "status", "sortOrder", "updatedAt")
       VALUES ($1, $2, $3::json, $4::json, $5::json, $6, 'pending', 0, now())`,
      [
        itemId,
        name,
        JSON.stringify(country),
        JSON.stringify(trip),
        JSON.stringify(quote),
        rating,
      ],
    );

    return { ok: true, id: itemId };
  }

  async create(body: unknown): Promise<TestimonialDto> {
    const d = requireObject(body);
    const itemId = requireString(d, 'id');
    const name = requireString(d, 'name');
    const country = requireLocalized(d, 'country');
    const trip = requireLocalized(d, 'trip');
    const quote = requireLocalized(d, 'quote');
    const rating = clampRating(Number(d['rating'] ?? 5), 5);
    const status = parseStatus(d['status'], 'approved');
    const pinned = Boolean(d['pinned']);
    const sortOrder = 'sortOrder' in d ? requireNumber(d, 'sortOrder') : 0;

    try {
      const { rows } = await this.prisma.query<TestimonialRow>(
        `INSERT INTO "Testimonial"
           ("itemId", "name", "country", "trip", "quote", "rating", "status", "pinned", "sortOrder", "updatedAt")
         VALUES ($1, $2, $3::json, $4::json, $5::json, $6, $7, $8, $9, now())
         RETURNING *`,
        [
          itemId,
          name,
          JSON.stringify(country),
          JSON.stringify(trip),
          JSON.stringify(quote),
          rating,
          status,
          pinned,
          sortOrder,
        ],
      );
      return this.map(rows[0]!);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictException(`Testimonial "${itemId}" already exists`);
      }
      throw err;
    }
  }

  async update(itemId: string, body: unknown): Promise<TestimonialDto> {
    const existing = await this.prisma.query<TestimonialRow>(
      `SELECT * FROM "Testimonial" WHERE "itemId" = $1`,
      [itemId],
    );
    const cur = existing.rows[0];
    if (!cur) throw new NotFoundException(`Testimonial "${itemId}" not found`);

    const d = requireObject(body);
    const name = 'name' in d ? requireString(d, 'name') : cur.name;
    const country = 'country' in d ? requireLocalized(d, 'country') : cur.country;
    const trip = 'trip' in d ? requireLocalized(d, 'trip') : cur.trip;
    const quote = 'quote' in d ? requireLocalized(d, 'quote') : cur.quote;
    const rating =
      'rating' in d ? clampRating(Number(d['rating']), cur.rating) : cur.rating;
    const status = 'status' in d ? parseStatus(d['status'], cur.status) : cur.status;
    const pinned = 'pinned' in d ? Boolean(d['pinned']) : Boolean(cur.pinned);
    const sortOrder = 'sortOrder' in d ? requireNumber(d, 'sortOrder') : cur.sortOrder;

    const { rows } = await this.prisma.query<TestimonialRow>(
      `UPDATE "Testimonial"
       SET "name" = $2, "country" = $3::json, "trip" = $4::json,
           "quote" = $5::json, "rating" = $6, "status" = $7,
           "pinned" = $8, "sortOrder" = $9, "updatedAt" = now()
       WHERE "itemId" = $1
       RETURNING *`,
      [
        itemId,
        name,
        JSON.stringify(country),
        JSON.stringify(trip),
        JSON.stringify(quote),
        rating,
        status,
        pinned,
        sortOrder,
      ],
    );
    return this.map(rows[0]!);
  }

  async remove(itemId: string): Promise<{ deleted: true; id: string }> {
    const { rowCount } = await this.prisma.query(
      `DELETE FROM "Testimonial" WHERE "itemId" = $1`,
      [itemId],
    );
    if (!rowCount) throw new NotFoundException(`Testimonial "${itemId}" not found`);
    return { deleted: true, id: itemId };
  }
}
