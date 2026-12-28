import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { AdminApiKeyGuard } from '../common/admin-api-key.guard.js';
import {
  MAX_UPLOAD_BYTES,
  MediaService,
  type UploadedFileInput,
} from './media.service.js';

@Controller('media')
export class MediaController {
  constructor(private readonly media: MediaService) {}

  @Get('status')
  @UseGuards(AdminApiKeyGuard)
  getStatus() {
    return this.media.getStatus();
  }

  @Post('upload')
  @UseGuards(AdminApiKeyGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_UPLOAD_BYTES },
    }),
  )
  uploadImage(
    @UploadedFile() file: UploadedFileInput | undefined,
    @Query('folder') folder?: string,
  ) {
    return this.media.uploadImage(file, folder);
  }

  @Get('file/:folder/:filename')
  async serveFile(
    @Param('folder') folder: string,
    @Param('filename') filename: string,
    @Res() res: Response,
  ) {
    const { buffer, mime } = await this.media.readFile(folder, filename);
    res.setHeader('Content-Type', mime);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.send(buffer);
  }

  @Delete()
  @UseGuards(AdminApiKeyGuard)
  deleteMedia(@Body() body: { url?: string; path?: string }) {
    return this.media.deleteMedia(body?.path || body?.url || '');
  }
}
