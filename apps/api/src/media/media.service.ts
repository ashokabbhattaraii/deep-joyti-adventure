import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import * as path from 'node:path';

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_FOLDERS = new Set([
  'gallery',
  'tours',
  'destinations',
  'vehicles',
  'hotels',
  'activities',
  'general',
]);

type DetectedFormat = {
  ext: string;
  mime: string;
};

/**
 * Validates actual file magic bytes so spoofed MIME types, SVGs, HTML,
 * or executables can never be uploaded or served.
 */
function detectImageFormat(buffer: Buffer): DetectedFormat | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  // GIF: GIF87a or GIF89a
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38 &&
    (buffer[4] === 0x37 || buffer[4] === 0x39) &&
    buffer[5] === 0x61
  ) {
    return { ext: 'gif', mime: 'image/gif' };
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  // AVIF: ....ftypavif / ....ftypavis / ....ftypmif1
  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buffer.subarray(8, 12).toString('ascii');
    if (brand === 'avif' || brand === 'avis' || brand === 'mif1') {
      return { ext: 'avif', mime: 'image/avif' };
    }
  }

  return null;
}

const MIME_BY_EXT: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
};

export type UploadedFileInput = {
  buffer?: Buffer;
  originalname?: string;
  mimetype?: string;
  size?: number;
};

export type MediaUploadResult = {
  url: string;
  path: string;
  mimeType: string;
  sizeBytes: number;
  storage: 'supabase' | 'local';
};

@Injectable()
export class MediaService {
  private readonly uploadsRoot = path.resolve(process.cwd(), 'uploads');
  private readonly supabaseUrl = (process.env.SUPABASE_URL?.trim() ?? '').replace(
    /\/$/,
    '',
  );
  private readonly serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? '';
  private readonly bucket =
    process.env.SUPABASE_STORAGE_BUCKET?.trim() || 'assets';
  private readonly publicBaseUrl = (
    process.env.MEDIA_PUBLIC_URL?.trim() ||
    process.env.API_PUBLIC_URL?.trim() ||
    `http://localhost:${process.env.PORT ?? 4000}`
  ).replace(/\/$/, '');

  isSupabaseConfigured(): boolean {
    return Boolean(this.supabaseUrl && this.serviceRoleKey);
  }

  getStatus() {
    const supabase = this.isSupabaseConfigured();
    return {
      configured: supabase || !process.env.VERCEL,
      storage: supabase ? 'supabase' : 'local',
      bucket: this.bucket,
      maxBytes: MAX_UPLOAD_BYTES,
      allowedFormats: ['jpg', 'png', 'webp', 'gif', 'avif'],
    };
  }

  private sanitizeFolder(folder?: string): string {
    const candidate = (folder ?? 'general').trim().toLowerCase();
    return ALLOWED_FOLDERS.has(candidate) ? candidate : 'general';
  }

  private sanitizeFilename(filename: string): string {
    if (!/^[a-zA-Z0-9-]+\.(jpg|jpeg|png|webp|gif|avif)$/.test(filename)) {
      throw new BadRequestException('Invalid media filename');
    }
    return filename;
  }

  private buildObjectPath(folder: string, ext: string): string {
    const now = new Date();
    const ym = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
    return `${folder}/${ym}/${randomUUID()}.${ext}`;
  }

  private buildAuthHeaders(): Record<string, string> {
    // New Supabase `sb_secret_...` keys use `apikey` only; legacy JWT keys also take Bearer.
    if (this.serviceRoleKey.startsWith('sb_')) {
      return { apikey: this.serviceRoleKey };
    }
    return {
      Authorization: `Bearer ${this.serviceRoleKey}`,
      apikey: this.serviceRoleKey,
    };
  }

  private extractSupabaseObjectPath(urlOrPath: string): string | null {
    const marker = `/storage/v1/object/public/${this.bucket}/`;
    const idx = urlOrPath.indexOf(marker);
    const candidate = idx !== -1 ? urlOrPath.slice(idx + marker.length) : urlOrPath;
    const clean = candidate.replace(/^\/+/, '');
    if (!clean || clean.includes('..') || !/^[a-z0-9/_-]+\.(jpg|jpeg|png|webp|gif|avif)$/i.test(clean)) {
      return null;
    }
    return clean;
  }

  async uploadImage(
    file: UploadedFileInput | undefined,
    folder = 'general',
  ): Promise<MediaUploadResult> {
    if (!file || !file.buffer || file.buffer.length === 0) {
      throw new BadRequestException('No image file provided.');
    }
    if (file.buffer.length > MAX_UPLOAD_BYTES) {
      throw new BadRequestException('Image exceeds the 10 MB upload limit.');
    }

    const detected = detectImageFormat(file.buffer);
    if (!detected) {
      throw new BadRequestException(
        'Unsupported or invalid image file. Upload JPG, PNG, WebP, GIF, or AVIF.',
      );
    }

    const safeFolder = this.sanitizeFolder(folder);

    // Prefer Supabase Storage whenever configured (required on Vercel serverless).
    if (this.isSupabaseConfigured()) {
      const objectPath = this.buildObjectPath(safeFolder, detected.ext);
      const endpoint = `${this.supabaseUrl}/storage/v1/object/${encodeURIComponent(this.bucket)}/${objectPath}`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          ...this.buildAuthHeaders(),
          'Content-Type': detected.mime,
          'Cache-Control': 'max-age=31536000',
          'x-upsert': 'false',
        },
        body: new Uint8Array(file.buffer),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        throw new InternalServerErrorException(
          `Supabase Storage upload failed (${res.status}): ${errBody || res.statusText}`,
        );
      }

      return {
        url: `${this.supabaseUrl}/storage/v1/object/public/${this.bucket}/${objectPath}`,
        path: objectPath,
        mimeType: detected.mime,
        sizeBytes: file.buffer.length,
        storage: 'supabase',
      };
    }

    if (process.env.VERCEL) {
      throw new ServiceUnavailableException(
        'Supabase Storage is not configured. Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and SUPABASE_STORAGE_BUCKET on this Vercel API project.',
      );
    }

    // Local filesystem fallback for offline dev only.
    const dir = path.join(this.uploadsRoot, safeFolder);
    await mkdir(dir, { recursive: true });
    const filename = `${randomUUID()}.${detected.ext}`;
    const fullPath = path.resolve(dir, filename);
    if (!fullPath.startsWith(this.uploadsRoot + path.sep)) {
      throw new BadRequestException('Invalid upload destination.');
    }

    await writeFile(fullPath, file.buffer);
    const objectPath = `${safeFolder}/${filename}`;
    return {
      url: `${this.publicBaseUrl}/media/file/${objectPath}`,
      path: objectPath,
      mimeType: detected.mime,
      sizeBytes: file.buffer.length,
      storage: 'local',
    };
  }

  async readFile(
    folder: string,
    filename: string,
  ): Promise<{ buffer: Buffer; mime: string }> {
    const safeFolder = this.sanitizeFolder(folder);
    const safeName = this.sanitizeFilename(filename);
    const fullPath = path.resolve(this.uploadsRoot, safeFolder, safeName);

    if (!fullPath.startsWith(this.uploadsRoot + path.sep)) {
      throw new BadRequestException('Invalid media path');
    }
    if (!existsSync(fullPath)) {
      throw new NotFoundException('Media file not found');
    }

    const buffer = await readFile(fullPath);
    const ext = path.extname(safeName).slice(1).toLowerCase();
    const mime = MIME_BY_EXT[ext] ?? 'application/octet-stream';
    return { buffer, mime };
  }

  async deleteMedia(urlOrPath: string): Promise<{ ok: true }> {
    const trimmed = urlOrPath.trim();
    if (!trimmed) {
      throw new BadRequestException('Media path or URL is required.');
    }

    // Supabase Storage object removal
    if (
      this.isSupabaseConfigured() &&
      (trimmed.includes(`/storage/v1/object/public/${this.bucket}/`) ||
        trimmed.split('/').length === 3)
    ) {
      const objectPath = this.extractSupabaseObjectPath(trimmed);
      if (!objectPath) {
        throw new BadRequestException('Invalid Supabase media path.');
      }
      const endpoint = `${this.supabaseUrl}/storage/v1/object/${encodeURIComponent(this.bucket)}/${objectPath}`;
      const res = await fetch(endpoint, {
        method: 'DELETE',
        headers: this.buildAuthHeaders(),
      });
      if (!res.ok && res.status !== 404) {
        const errBody = await res.text().catch(() => '');
        throw new InternalServerErrorException(
          `Supabase Storage delete failed (${res.status}): ${errBody || res.statusText}`,
        );
      }
      return { ok: true };
    }

    // Local fallback deletion
    const marker = '/media/file/';
    const idx = trimmed.indexOf(marker);
    const rel = idx !== -1 ? trimmed.slice(idx + marker.length) : trimmed;
    const parts = rel.split('/');
    if (parts.length !== 2) {
      throw new BadRequestException('Invalid media path.');
    }
    const [folder, filename] = parts;
    const safeFolder = this.sanitizeFolder(folder);
    const safeName = this.sanitizeFilename(filename!);
    const fullPath = path.resolve(this.uploadsRoot, safeFolder, safeName);
    if (!fullPath.startsWith(this.uploadsRoot + path.sep)) {
      throw new BadRequestException('Invalid media path.');
    }

    if (existsSync(fullPath)) {
      await unlink(fullPath);
    }
    return { ok: true };
  }
}
