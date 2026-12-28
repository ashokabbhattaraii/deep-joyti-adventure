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
  requireNumber,
  requireObject,
  requireString,
  requireStringArray,
  type PhotoDto,
} from '../common/validation.js';

type GalleryRow = {
  id: number;
  itemId: string;
  category: string;
  photoKey: string;
  sortOrder: number;
};

export type GalleryDto = {
  id: string;
  category: string;
  photoKey: string;
  photo: PhotoDto;
};

@Injectable()
export class GalleryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly photos: PhotoResolverService,
  ) {}

  private map(row: GalleryRow, photoMap: Map<string, PhotoDto>): GalleryDto {
    return {
      id: row.itemId,
      category: row.category,
      photoKey: row.photoKey,
      photo: this.photos.resolve(photoMap, row.photoKey),
    };
  }

  async findAll(category?: string): Promise<GalleryDto[]> {
    const { rows } = category
      ? await this.prisma.query<GalleryRow>(
          `SELECT * FROM "GalleryItem" WHERE "category" = $1 ORDER BY "sortOrder" ASC, "id" ASC`,
          [category],
        )
      : await this.prisma.query<GalleryRow>(
          `SELECT * FROM "GalleryItem" ORDER BY "sortOrder" ASC, "id" ASC`,
        );
    const photoMap = await this.photos.getPhotoMap(rows.map((r) => r.photoKey));
    return rows.map((r) => this.map(r, photoMap));
  }

  async findPaginated(
    category: string | undefined,
    pagination: PaginationParams,
  ): Promise<PaginatedResponse<GalleryDto>> {
    const where = category ? `WHERE "category" = $1` : '';
    const params = category ? [category] : [];
    const limitIdx = params.length + 1;
    const offsetIdx = params.length + 2;

    const [countRes, dataRes] = await Promise.all([
      this.prisma.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM "GalleryItem" ${where}`,
        params,
      ),
      this.prisma.query<GalleryRow>(
        `SELECT * FROM "GalleryItem" ${where} ORDER BY "sortOrder" ASC, "id" ASC LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
        [...params, pagination.limit, pagination.offset],
      ),
    ]);

    const total = Number(countRes.rows[0]?.count ?? 0);
    const photoMap = await this.photos.getPhotoMap(
      dataRes.rows.map((r) => r.photoKey),
    );
    return buildPaginatedResponse(
      dataRes.rows.map((r) => this.map(r, photoMap)),
      total,
      pagination,
    );
  }

  async create(body: unknown): Promise<GalleryDto> {
    const d = requireObject(body);
    const itemId = requireString(d, 'id');
    const category = requireString(d, 'category');
    const photoKey = requireString(d, 'photoKey');
    const sortOrder = 'sortOrder' in d ? requireNumber(d, 'sortOrder') : 0;

    try {
      const { rows } = await this.prisma.query<GalleryRow>(
        `INSERT INTO "GalleryItem" ("itemId", "category", "photoKey", "sortOrder", "updatedAt")
         VALUES ($1, $2, $3, $4, now())
         RETURNING *`,
        [itemId, category, photoKey, sortOrder],
      );
      const row = rows[0]!;
      const photoMap = await this.photos.getPhotoMap([row.photoKey]);
      return this.map(row, photoMap);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictException(`Gallery item "${itemId}" already exists`);
      }
      throw err;
    }
  }

  async update(itemId: string, body: unknown): Promise<GalleryDto> {
    const existing = await this.prisma.query<GalleryRow>(
      `SELECT * FROM "GalleryItem" WHERE "itemId" = $1`,
      [itemId],
    );
    const cur = existing.rows[0];
    if (!cur) throw new NotFoundException(`Gallery item "${itemId}" not found`);

    const d = requireObject(body);
    const category = 'category' in d ? requireString(d, 'category') : cur.category;
    const photoKey = 'photoKey' in d ? requireString(d, 'photoKey') : cur.photoKey;
    const sortOrder = 'sortOrder' in d ? requireNumber(d, 'sortOrder') : cur.sortOrder;

    const { rows } = await this.prisma.query<GalleryRow>(
      `UPDATE "GalleryItem"
       SET "category" = $2, "photoKey" = $3, "sortOrder" = $4, "updatedAt" = now()
       WHERE "itemId" = $1
       RETURNING *`,
      [itemId, category, photoKey, sortOrder],
    );
    const row = rows[0]!;
    const photoMap = await this.photos.getPhotoMap([row.photoKey]);
    return this.map(row, photoMap);
  }

  async reorder(body: unknown): Promise<{ ok: true; count: number }> {
    const d = requireObject(body);
    const ids = requireStringArray(d, 'ids');
    for (let i = 0; i < ids.length; i += 1) {
      await this.prisma.query(
        `UPDATE "GalleryItem" SET "sortOrder" = $2, "updatedAt" = now() WHERE "itemId" = $1`,
        [ids[i], i],
      );
    }
    return { ok: true, count: ids.length };
  }

  async remove(itemId: string): Promise<{ deleted: true; id: string }> {
    const { rowCount } = await this.prisma.query(
      `DELETE FROM "GalleryItem" WHERE "itemId" = $1`,
      [itemId],
    );
    if (!rowCount) throw new NotFoundException(`Gallery item "${itemId}" not found`);
    return { deleted: true, id: itemId };
  }
}
