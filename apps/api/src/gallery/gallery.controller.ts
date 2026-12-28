import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminApiKeyGuard } from '../common/admin-api-key.guard.js';
import {
  isPaginationRequested,
  parsePagination,
} from '../common/pagination.util.js';
import { GalleryService } from './gallery.service.js';

@Controller('gallery')
export class GalleryController {
  constructor(private readonly galleryService: GalleryService) {}

  @Get()
  findAll(
    @Query('category') category?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    if (isPaginationRequested({ page, limit })) {
      return this.galleryService.findPaginated(
        category,
        parsePagination({ page, limit }),
      );
    }
    return this.galleryService.findAll(category);
  }

  @Post()
  @UseGuards(AdminApiKeyGuard)
  create(@Body() body: unknown) {
    return this.galleryService.create(body);
  }

  @Patch('reorder')
  @UseGuards(AdminApiKeyGuard)
  reorder(@Body() body: unknown) {
    return this.galleryService.reorder(body);
  }

  @Patch(':id')
  @UseGuards(AdminApiKeyGuard)
  update(@Param('id') id: string, @Body() body: unknown) {
    return this.galleryService.update(id, body);
  }

  @Delete(':id')
  @UseGuards(AdminApiKeyGuard)
  remove(@Param('id') id: string) {
    return this.galleryService.remove(id);
  }
}
