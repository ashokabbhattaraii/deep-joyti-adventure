import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AdminApiKeyGuard } from '../common/admin-api-key.guard.js';
import { PhotosService } from './photos.service.js';

@Controller('photos')
export class PhotosController {
  constructor(private readonly photosService: PhotosService) {}

  @Get()
  findAll() {
    return this.photosService.findAll();
  }

  @Get(':key')
  findOne(@Param('key') key: string) {
    return this.photosService.findOne(key);
  }

  @Post()
  @UseGuards(AdminApiKeyGuard)
  create(@Body() body: unknown) {
    return this.photosService.create(body);
  }

  @Patch(':key')
  @UseGuards(AdminApiKeyGuard)
  update(@Param('key') key: string, @Body() body: unknown) {
    return this.photosService.update(key, body);
  }

  @Delete(':key')
  @UseGuards(AdminApiKeyGuard)
  remove(@Param('key') key: string) {
    return this.photosService.remove(key);
  }
}
