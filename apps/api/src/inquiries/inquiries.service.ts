import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  buildPaginatedResponse,
  type PaginatedResponse,
  type PaginationParams,
} from '../common/pagination.util.js';
import {
  isRecord,
  isUniqueViolation,
  requireObject,
  requireString,
} from '../common/validation.js';

const VALID_STATUSES = ['new', 'contacted', 'booked', 'closed'] as const;
type InquiryStatus = (typeof VALID_STATUSES)[number];

type InquiryRow = {
  id: number;
  reference: string;
  type: string;
  status: string;
  locale: string;
  values: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
};

export type InquiryDto = {
  reference: string;
  type: string;
  status: InquiryStatus;
  locale: string;
  values: Record<string, unknown>;
  createdAt: string;
};

@Injectable()
export class InquiriesService {
  constructor(private readonly prisma: PrismaService) {}

  private map(row: InquiryRow): InquiryDto {
    return {
      reference: row.reference,
      type: row.type,
      status: row.status as InquiryStatus,
      locale: row.locale,
      values: row.values,
      createdAt:
        row.createdAt instanceof Date
          ? row.createdAt.toISOString()
          : String(row.createdAt),
    };
  }

  async findAll(status?: string): Promise<InquiryDto[]> {
    const { rows } = status
      ? await this.prisma.query<InquiryRow>(
          `SELECT * FROM "Inquiry" WHERE "status" = $1 ORDER BY "createdAt" DESC`,
          [status],
        )
      : await this.prisma.query<InquiryRow>(
          `SELECT * FROM "Inquiry" ORDER BY "createdAt" DESC`,
        );
    return rows.map((r) => this.map(r));
  }

  async findPaginated(
    status: string | undefined,
    pagination: PaginationParams,
  ): Promise<PaginatedResponse<InquiryDto>> {
    const where = status ? `WHERE "status" = $1` : '';
    const params = status ? [status] : [];
    const limitIdx = params.length + 1;
    const offsetIdx = params.length + 2;

    const [countRes, dataRes] = await Promise.all([
      this.prisma.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM "Inquiry" ${where}`,
        params,
      ),
      this.prisma.query<InquiryRow>(
        `SELECT * FROM "Inquiry" ${where} ORDER BY "createdAt" DESC LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
        [...params, pagination.limit, pagination.offset],
      ),
    ]);

    const total = Number(countRes.rows[0]?.count ?? 0);
    return buildPaginatedResponse(
      dataRes.rows.map((r) => this.map(r)),
      total,
      pagination,
    );
  }

  async findOne(reference: string): Promise<InquiryDto> {
    const { rows } = await this.prisma.query<InquiryRow>(
      `SELECT * FROM "Inquiry" WHERE "reference" = $1`,
      [reference],
    );
    const row = rows[0];
    if (!row) throw new NotFoundException(`Inquiry "${reference}" not found`);
    return this.map(row);
  }

  async create(body: unknown): Promise<InquiryDto> {
    const d = requireObject(body);
    const reference = requireString(d, 'reference');
    const type = requireString(d, 'type');
    const locale = typeof d.locale === 'string' && d.locale ? d.locale : 'en';
    const status =
      typeof d.status === 'string' &&
      (VALID_STATUSES as readonly string[]).includes(d.status)
        ? d.status
        : 'new';
    if (!isRecord(d.values)) {
      throw new BadRequestException('values must be a JSON object');
    }

    try {
      const { rows } = await this.prisma.query<InquiryRow>(
        `INSERT INTO "Inquiry" ("reference", "type", "status", "locale", "values", "updatedAt")
         VALUES ($1, $2, $3, $4, $5::json, now())
         RETURNING *`,
        [reference, type, status, locale, JSON.stringify(d.values)],
      );
      return this.map(rows[0]!);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictException(`Inquiry "${reference}" already exists`);
      }
      throw err;
    }
  }

  async updateStatus(reference: string, body: unknown): Promise<InquiryDto> {
    const d = requireObject(body);
    const status = requireString(d, 'status');
    if (!(VALID_STATUSES as readonly string[]).includes(status)) {
      throw new BadRequestException(
        `status must be one of: ${VALID_STATUSES.join(', ')}`,
      );
    }

    const { rows } = await this.prisma.query<InquiryRow>(
      `UPDATE "Inquiry" SET "status" = $2, "updatedAt" = now()
       WHERE "reference" = $1
       RETURNING *`,
      [reference, status],
    );
    const row = rows[0];
    if (!row) throw new NotFoundException(`Inquiry "${reference}" not found`);
    return this.map(row);
  }

  async remove(reference: string): Promise<{ deleted: true; reference: string }> {
    const { rowCount } = await this.prisma.query(
      `DELETE FROM "Inquiry" WHERE "reference" = $1`,
      [reference],
    );
    if (!rowCount) {
      throw new NotFoundException(`Inquiry "${reference}" not found`);
    }
    return { deleted: true, reference };
  }
}
