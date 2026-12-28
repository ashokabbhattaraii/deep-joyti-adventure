export type PaginationQuery = {
  page?: string | number;
  limit?: string | number;
};

export type PaginationParams = {
  page: number;
  limit: number;
  offset: number;
};

export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export type PaginatedResponse<T> = {
  data: T[];
  meta: PaginationMeta;
};

export const DEFAULT_PAGE_LIMIT = 20;
export const MAX_PAGE_LIMIT = 100;

/** Returns true when the caller explicitly requested pagination via query params. */
export function isPaginationRequested(query: PaginationQuery): boolean {
  return query.page !== undefined || query.limit !== undefined;
}

/** Clamps any incoming limit value safely between 1 and `max`. */
export function clampLimit(
  raw: string | number | undefined,
  fallback = DEFAULT_PAGE_LIMIT,
  max = MAX_PAGE_LIMIT,
): number {
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(Math.trunc(parsed), max);
}

/** Parses and bounds page/limit query parameters into safe SQL LIMIT/OFFSET values. */
export function parsePagination(
  query: PaginationQuery,
  defaults: { limit?: number; maxLimit?: number } = {},
): PaginationParams {
  const rawPage = typeof query.page === 'number' ? query.page : Number(query.page);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.trunc(rawPage) : 1;
  const limit = clampLimit(
    query.limit,
    defaults.limit ?? DEFAULT_PAGE_LIMIT,
    defaults.maxLimit ?? MAX_PAGE_LIMIT,
  );
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

/** Wraps a page of records with standardized pagination metadata. */
export function buildPaginatedResponse<T>(
  data: T[],
  total: number,
  params: PaginationParams,
): PaginatedResponse<T> {
  const safeTotal = Math.max(0, Math.trunc(total));
  const totalPages = Math.max(1, Math.ceil(safeTotal / params.limit));
  return {
    data,
    meta: {
      total: safeTotal,
      page: params.page,
      limit: params.limit,
      totalPages,
      hasNext: params.page < totalPages,
      hasPrev: params.page > 1,
    },
  };
}
