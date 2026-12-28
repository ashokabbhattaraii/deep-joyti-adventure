import {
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

type TestimonialRow = {
  id: number;
  itemId: string;
  name: string;
  country: Localized;
  trip: Localized;
  quote: Localized;
  sortOrder: number;
};

export type TestimonialDto = {
  id: string;
  name: string;
  country: Localized;
  trip: Localized;
  quote: Localized;
};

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
    };
  }

  async findAll(): Promise<TestimonialDto[]> {
    const { rows } = await this.prisma.query<TestimonialRow>(
      `SELECT * FROM "Testimonial" ORDER BY "sortOrder" ASC, "id" ASC`,
    );
    return rows.map((r) => this.map(r));
  }

  async create(body: unknown): Promise<TestimonialDto> {
    const d = requireObject(body);
    const itemId = requireString(d, 'id');
    const name = requireString(d, 'name');
    const country = requireLocalized(d, 'country');
    const trip = requireLocalized(d, 'trip');
    const quote = requireLocalized(d, 'quote');
    const sortOrder = 'sortOrder' in d ? requireNumber(d, 'sortOrder') : 0;

    try {
      const { rows } = await this.prisma.query<TestimonialRow>(
        `INSERT INTO "Testimonial" ("itemId", "name", "country", "trip", "quote", "sortOrder", "updatedAt")
         VALUES ($1, $2, $3::json, $4::json, $5::json, $6, now())
         RETURNING *`,
        [
          itemId,
          name,
          JSON.stringify(country),
          JSON.stringify(trip),
          JSON.stringify(quote),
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
    const sortOrder = 'sortOrder' in d ? requireNumber(d, 'sortOrder') : cur.sortOrder;

    const { rows } = await this.prisma.query<TestimonialRow>(
      `UPDATE "Testimonial"
       SET "name" = $2, "country" = $3::json, "trip" = $4::json,
           "quote" = $5::json, "sortOrder" = $6, "updatedAt" = now()
       WHERE "itemId" = $1
       RETURNING *`,
      [
        itemId,
        name,
        JSON.stringify(country),
        JSON.stringify(trip),
        JSON.stringify(quote),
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
