import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  isUniqueViolation,
  mapPhotoRow,
  optionalString,
  requireLocalized,
  requireObject,
  requireString,
  type PhotoDto,
  type PhotoRow,
} from '../common/validation.js';

@Injectable()
export class PhotosService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<PhotoDto[]> {
    const { rows } = await this.prisma.query<PhotoRow>(
      `SELECT * FROM "Photo" ORDER BY "key" ASC`,
    );
    return rows.map(mapPhotoRow);
  }

  async findOne(key: string): Promise<PhotoDto> {
    const { rows } = await this.prisma.query<PhotoRow>(
      `SELECT * FROM "Photo" WHERE "key" = $1`,
      [key],
    );
    const row = rows[0];
    if (!row) throw new NotFoundException(`Photo "${key}" not found`);
    return mapPhotoRow(row);
  }

  async create(body: unknown): Promise<PhotoDto> {
    const data = requireObject(body);
    const key = requireString(data, 'key');
    const url = optionalString(data, 'url') ?? null;
    const alt = requireLocalized(data, 'alt');
    const creditAuthor = requireString(data, 'creditAuthor');
    const creditLicense = requireString(data, 'creditLicense');
    const creditUrl = requireString(data, 'creditUrl');
    const focus = optionalString(data, 'focus') ?? null;

    try {
      const { rows } = await this.prisma.query<PhotoRow>(
        `INSERT INTO "Photo" ("key", "url", "alt", "creditAuthor", "creditLicense", "creditUrl", "focus", "updatedAt")
         VALUES ($1, $2, $3::json, $4, $5, $6, $7, now())
         RETURNING *`,
        [
          key,
          url,
          JSON.stringify(alt),
          creditAuthor,
          creditLicense,
          creditUrl,
          focus,
        ],
      );
      return mapPhotoRow(rows[0]!);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictException(`Photo "${key}" already exists`);
      }
      throw err;
    }
  }

  async update(key: string, body: unknown): Promise<PhotoDto> {
    const existing = await this.prisma.query<PhotoRow>(
      `SELECT * FROM "Photo" WHERE "key" = $1`,
      [key],
    );
    const current = existing.rows[0];
    if (!current) throw new NotFoundException(`Photo "${key}" not found`);

    const data = requireObject(body);
    const url = 'url' in data ? optionalString(data, 'url') ?? null : current.url;
    const alt = 'alt' in data ? requireLocalized(data, 'alt') : current.alt;
    const creditAuthor =
      'creditAuthor' in data
        ? requireString(data, 'creditAuthor')
        : current.creditAuthor;
    const creditLicense =
      'creditLicense' in data
        ? requireString(data, 'creditLicense')
        : current.creditLicense;
    const creditUrl =
      'creditUrl' in data ? requireString(data, 'creditUrl') : current.creditUrl;
    const focus =
      'focus' in data ? optionalString(data, 'focus') ?? null : current.focus;

    const { rows } = await this.prisma.query<PhotoRow>(
      `UPDATE "Photo"
       SET "url" = $2, "alt" = $3::json, "creditAuthor" = $4,
           "creditLicense" = $5, "creditUrl" = $6, "focus" = $7, "updatedAt" = now()
       WHERE "key" = $1
       RETURNING *`,
      [
        key,
        url,
        JSON.stringify(alt),
        creditAuthor,
        creditLicense,
        creditUrl,
        focus,
      ],
    );
    return mapPhotoRow(rows[0]!);
  }

  async remove(key: string): Promise<{ deleted: true; key: string }> {
    const { rowCount } = await this.prisma.query(
      `DELETE FROM "Photo" WHERE "key" = $1`,
      [key],
    );
    if (!rowCount) throw new NotFoundException(`Photo "${key}" not found`);
    return { deleted: true, key };
  }
}
