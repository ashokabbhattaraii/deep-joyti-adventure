import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { mapPhotoRow, type PhotoDto, type PhotoRow } from './validation.js';

@Injectable()
export class PhotoResolverService {
  constructor(private readonly prisma: PrismaService) {}

  async getPhotoMap(keys?: string[]): Promise<Map<string, PhotoDto>> {
    const map = new Map<string, PhotoDto>();
    const uniqueKeys = keys ? [...new Set(keys.filter(Boolean))] : null;

    if (uniqueKeys && uniqueKeys.length === 0) {
      return map;
    }

    const result = uniqueKeys
      ? await this.prisma.query<PhotoRow>(
          `SELECT * FROM "Photo" WHERE "key" = ANY($1::text[])`,
          [uniqueKeys],
        )
      : await this.prisma.query<PhotoRow>(
          `SELECT * FROM "Photo" ORDER BY "key" ASC`,
        );

    for (const row of result.rows) {
      map.set(row.key, mapPhotoRow(row));
    }
    return map;
  }

  resolve(map: Map<string, PhotoDto>, key: string): PhotoDto {
    const found = map.get(key);
    if (found) return found;
    return {
      key,
      url: null,
      alt: { en: key, ne: key },
      credit: { author: '', license: '', url: '' },
    };
  }
}
