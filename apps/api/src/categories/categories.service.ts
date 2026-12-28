import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  requireObject,
  requireString,
  requireStringArray,
} from '../common/validation.js';

export type CategoryScope = 'gallery' | 'tours';

export type StoredCategory = {
  id: string;
  name: string;
  sortOrder: number;
};

export type CategoryDto = StoredCategory & {
  itemCount: number;
};

const DEFAULT_CATEGORIES: Record<CategoryScope, StoredCategory[]> = {
  gallery: [
    { id: 'culture', name: 'Culture', sortOrder: 0 },
    { id: 'himalaya', name: 'Himalaya', sortOrder: 1 },
    { id: 'adventure', name: 'Adventure', sortOrder: 2 },
    { id: 'festivals', name: 'Festivals', sortOrder: 3 },
    { id: 'wildlife', name: 'Wildlife', sortOrder: 4 },
    { id: 'vehicles', name: 'Vehicles', sortOrder: 5 },
  ],
  tours: [
    { id: 'nepal', name: 'Nepal Tours', sortOrder: 0 },
    { id: 'trekking', name: 'Trekking', sortOrder: 1 },
    { id: 'sightseeing', name: 'Sightseeing', sortOrder: 2 },
  ],
};

function configKey(scope: CategoryScope): string {
  return `categories:${scope}`;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function parseScope(raw?: string): CategoryScope {
  if (raw === 'gallery' || raw === 'tours') return raw;
  throw new BadRequestException('scope must be "gallery" or "tours"');
}

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  private async readList(scope: CategoryScope): Promise<StoredCategory[]> {
    const { rows } = await this.prisma.query<{ value: unknown }>(
      `SELECT "value" FROM "SiteConfig" WHERE "key" = $1`,
      [configKey(scope)],
    );
    const val = rows[0]?.value;
    if (Array.isArray(val) && val.length > 0) {
      return val
        .filter(
          (item): item is StoredCategory =>
            typeof item === 'object' &&
            item !== null &&
            typeof (item as StoredCategory).id === 'string' &&
            typeof (item as StoredCategory).name === 'string',
        )
        .map((item, idx) => ({
          id: item.id,
          name: item.name,
          sortOrder:
            typeof item.sortOrder === 'number' ? item.sortOrder : idx,
        }))
        .sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return [...DEFAULT_CATEGORIES[scope]];
  }

  private async writeList(
    scope: CategoryScope,
    items: StoredCategory[],
  ): Promise<void> {
    const normalized = items.map((item, idx) => ({
      id: item.id,
      name: item.name,
      sortOrder: idx,
    }));
    await this.prisma.query(
      `INSERT INTO "SiteConfig" ("key", "value", "updatedAt")
       VALUES ($1, $2::json, now())
       ON CONFLICT ("key") DO UPDATE
       SET "value" = EXCLUDED."value", "updatedAt" = now()`,
      [configKey(scope), JSON.stringify(normalized)],
    );
  }

  private async getCounts(scope: CategoryScope): Promise<Map<string, number>> {
    const table = scope === 'gallery' ? '"GalleryItem"' : '"Tour"';
    const { rows } = await this.prisma.query<{
      category: string;
      count: string;
    }>(`SELECT "category", COUNT(*)::text AS count FROM ${table} GROUP BY "category"`);
    const map = new Map<string, number>();
    for (const row of rows) {
      map.set(row.category, Number(row.count) || 0);
    }
    return map;
  }

  async list(scope: CategoryScope): Promise<CategoryDto[]> {
    const [categories, counts] = await Promise.all([
      this.readList(scope),
      this.getCounts(scope),
    ]);

    // Ensure any categories currently used in DB rows are always surfaced.
    const existingIds = new Set(categories.map((c) => c.id));
    for (const catId of counts.keys()) {
      if (!existingIds.has(catId)) {
        categories.push({
          id: catId,
          name: catId.charAt(0).toUpperCase() + catId.slice(1).replace(/-/g, ' '),
          sortOrder: categories.length,
        });
      }
    }

    return categories.map((cat) => ({
      ...cat,
      itemCount: counts.get(cat.id) ?? 0,
    }));
  }

  async create(body: unknown): Promise<CategoryDto[]> {
    const d = requireObject(body);
    const scope = parseScope(requireString(d, 'scope'));
    const name = requireString(d, 'name').slice(0, 80);
    const id = slugify(typeof d.id === 'string' && d.id.trim() ? d.id : name);
    if (!id) throw new BadRequestException('Invalid category name');

    const current = await this.readList(scope);
    if (current.some((c) => c.id === id)) {
      throw new ConflictException(`Category "${name}" already exists`);
    }

    current.push({ id, name, sortOrder: current.length });
    await this.writeList(scope, current);
    return this.list(scope);
  }

  async rename(id: string, body: unknown): Promise<CategoryDto[]> {
    const d = requireObject(body);
    const scope = parseScope(requireString(d, 'scope'));
    const name = requireString(d, 'name').slice(0, 80);

    const current = await this.readList(scope);
    const target = current.find((c) => c.id === id);
    if (!target) throw new NotFoundException(`Category "${id}" not found`);

    target.name = name;
    await this.writeList(scope, current);
    return this.list(scope);
  }

  async reorder(body: unknown): Promise<CategoryDto[]> {
    const d = requireObject(body);
    const scope = parseScope(requireString(d, 'scope'));
    const ids = requireStringArray(d, 'ids');

    const current = await this.readList(scope);
    const byId = new Map(current.map((c) => [c.id, c]));
    const next: StoredCategory[] = [];
    for (const id of ids) {
      const item = byId.get(id);
      if (item) {
        next.push(item);
        byId.delete(id);
      }
    }
    for (const leftover of byId.values()) {
      next.push(leftover);
    }

    await this.writeList(scope, next);
    return this.list(scope);
  }

  async remove(
    id: string,
    scope: CategoryScope,
    moveTo?: string,
  ): Promise<CategoryDto[]> {
    const current = await this.readList(scope);
    if (current.length <= 1) {
      throw new BadRequestException('At least one category must remain');
    }
    if (!current.some((c) => c.id === id)) {
      throw new NotFoundException(`Category "${id}" not found`);
    }

    const counts = await this.getCounts(scope);
    const itemCount = counts.get(id) ?? 0;

    if (itemCount > 0) {
      if (!moveTo || moveTo === id || !current.some((c) => c.id === moveTo)) {
        throw new BadRequestException(
          `Choose a valid destination category for the ${itemCount} item(s) in "${id}"`,
        );
      }
      const table = scope === 'gallery' ? '"GalleryItem"' : '"Tour"';
      await this.prisma.query(
        `UPDATE ${table} SET "category" = $2, "updatedAt" = now() WHERE "category" = $1`,
        [id, moveTo],
      );
    }

    const next = current.filter((c) => c.id !== id);
    await this.writeList(scope, next);
    return this.list(scope);
  }
}
