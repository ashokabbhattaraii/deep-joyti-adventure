import { BadRequestException } from '@nestjs/common';

export type Localized<T = string> = {
  en: T;
  ne: T;
};

export type PhotoDto = {
  key: string;
  url: string | null;
  alt: Localized;
  credit: {
    author: string;
    license: string;
    url: string;
  };
  focus?: string;
};

export type PhotoRow = {
  id: number;
  key: string;
  url: string | null;
  alt: Localized;
  creditAuthor: string;
  creditLicense: string;
  creditUrl: string;
  focus: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export function mapPhotoRow(row: PhotoRow): PhotoDto {
  return {
    key: row.key,
    url: row.url ?? null,
    alt: row.alt,
    credit: {
      author: row.creditAuthor,
      license: row.creditLicense,
      url: row.creditUrl,
    },
    ...(row.focus ? { focus: row.focus } : {}),
  };
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function requireObject(
  body: unknown,
  label = 'Request body',
): Record<string, unknown> {
  if (!isRecord(body)) {
    throw new BadRequestException(`${label} must be a JSON object`);
  }
  return body;
}

export function requireString(
  obj: Record<string, unknown>,
  field: string,
): string {
  const val = obj[field];
  if (typeof val !== 'string' || !val.trim()) {
    throw new BadRequestException(`${field} must be a non-empty string`);
  }
  return val.trim();
}

export function optionalString(
  obj: Record<string, unknown>,
  field: string,
): string | null | undefined {
  if (!(field in obj)) return undefined;
  const val = obj[field];
  if (val === null) return null;
  if (typeof val !== 'string') {
    throw new BadRequestException(`${field} must be a string or null`);
  }
  return val.trim() || null;
}

export function requireLocalized<T = string>(
  obj: Record<string, unknown>,
  field: string,
): Localized<T> {
  const val = obj[field];
  if (!isRecord(val) || !('en' in val) || !('ne' in val)) {
    throw new BadRequestException(
      `${field} must be a localized object with "en" and "ne" keys`,
    );
  }
  return val as Localized<T>;
}

export function requireNumber(
  obj: Record<string, unknown>,
  field: string,
): number {
  const val = obj[field];
  if (typeof val !== 'number' || !Number.isFinite(val)) {
    throw new BadRequestException(`${field} must be a finite number`);
  }
  return Math.trunc(val);
}

export function optionalNullableNumber(
  obj: Record<string, unknown>,
  field: string,
): number | null | undefined {
  if (!(field in obj)) return undefined;
  const val = obj[field];
  if (val === null) return null;
  if (typeof val !== 'number' || !Number.isFinite(val)) {
    throw new BadRequestException(`${field} must be a finite number or null`);
  }
  return Math.trunc(val);
}

export function optionalBoolean(
  obj: Record<string, unknown>,
  field: string,
): boolean | undefined {
  if (!(field in obj)) return undefined;
  const val = obj[field];
  if (typeof val !== 'boolean') {
    throw new BadRequestException(`${field} must be a boolean`);
  }
  return val;
}

export function requireStringArray(
  obj: Record<string, unknown>,
  field: string,
): string[] {
  const val = obj[field];
  if (!Array.isArray(val) || !val.every((item) => typeof item === 'string')) {
    throw new BadRequestException(`${field} must be an array of strings`);
  }
  return val;
}

export function isUniqueViolation(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: string }).code === '23505'
  );
}
