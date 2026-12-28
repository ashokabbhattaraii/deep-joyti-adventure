import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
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
  // AVIF: ....ftypavif / ....ftypavis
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
};

@Injectable()
export class MediaService {
  private readonly uploadsRoot = path.resolve(process.cwd(), 'uploads');
  private readonly publicBaseUrl = (
    process.env.MEDIA_PUBLIC_URL ??
    process.env.API_PUBLIC_URL ??
    `http://localhost:${process.env.PORT ?? 4000}`
  ).replace(/\/$/, '');

  getStatus() {
    return {
      configured: true,
      storage: 'local',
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
